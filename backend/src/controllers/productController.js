import Product from "../models/Product.js";
import Invoice from "../models/Invoice.js";
import User from "../models/User.js";
import { uploadBuffer } from "../services/storageService.js";
import { analyzeProductEvidence, mapGeminiDecisionToStatus } from "../services/geminiService.js";
import { ensureProductQr } from "../services/qrService.js";
import { generatePassportHash } from "../services/passportService.js";
import { createAuditLog } from "../services/auditService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { publicId } from "../utils/hash.js";
import { parseJsonField, required } from "../utils/validation.js";
import { sendSuccess } from "../utils/response.js";

const criticalFields = ["materials", "origin", "technique", "images", "careInstructions"];

const buildProductPayload = (body, files = []) => ({
  name: body.productName || body.name,
  category: body.category,
  subCategory: body.subCategory,
  description: body.productDescription || body.description,
  origin: parseJsonField(body.origin, {
    country: body.originCountry,
    state: body.originState,
    district: body.originDistrict,
    village: body.originVillage
  }),
  technique: body.makingTechnique || body.technique,
  productionDate: body.productionDate,
  dimensions: body.dimensions,
  weight: body.weight,
  materials: parseJsonField(body.materials, []),
  careInstructions: body.careInstructions,
  pricing: parseJsonField(body.pricing, {
    sellingPrice: Number(body.productSellingPrice || body.basePrice || 0),
    currency: body.currency || "INR",
    artisanShare: Number(body.artisanShare || 0),
    cooperativeShare: Number(body.cooperativeShare || 0),
    platformShare: Number(body.platformShare || 0),
    otherCosts: Number(body.otherCosts || 0)
  }),
  warranty: parseJsonField(body.warranty, {
    available: body.warrantyAvailable === "true" || body.warrantyAvailable === true,
    duration: Number(body.warrantyDuration || 0),
    unit: body.warrantyUnit || "MONTHS",
    startCondition: body.warrantyStartCondition || "DELIVERY",
    terms: body.warrantyTerms,
    exclusions: body.warrantyExclusions
  })
});

const assertOwnerOrAdmin = (product, user) => {
  if (user.role !== "ADMIN" && product.sellerId.toString() !== user._id.toString()) {
    const error = new Error("You cannot modify this product");
    error.statusCode = 403;
    error.errorCode = "FORBIDDEN";
    throw error;
  }
};

export const createProduct = async (req, res, next) => {
  try {
    required(req.body, ["productName", "category"]);
    const uploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file, "craftpass/products")));
    const payload = buildProductPayload(req.body);
    const priceTotal =
      Number(payload.pricing.artisanShare || 0) +
      Number(payload.pricing.cooperativeShare || 0) +
      Number(payload.pricing.platformShare || 0) +
      Number(payload.pricing.otherCosts || 0);
    if (payload.pricing.sellingPrice && Math.abs(priceTotal - payload.pricing.sellingPrice) > 1) {
      const error = new Error("Fair Compensation breakdown must equal selling price");
      error.statusCode = 400;
      throw error;
    }

    const product = await Product.create({
      ...payload,
      productId: publicId("CP"),
      sellerId: req.user._id,
      images: uploads.filter((file) => file.mimeType?.startsWith("image/")).map((file) => file.url),
      status: req.body.saveAsDraft === "true" ? "DRAFT" : "PENDING"
    });

    await createAuditLog({ action: "PRODUCT_CREATED", actor: req.user, entityType: "Product", entityId: product.productId, newState: product });
    sendSuccess(res, "Product created", { product }, 201);
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("sellerId", "-password -refreshToken");
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    sendSuccess(res, "Product loaded", { product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    assertOwnerOrAdmin(product, req.user);
    const before = product.toObject();
    const payload = buildProductPayload(req.body);
    const uploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file, "craftpass/products")));
    const changedCritical = criticalFields.some((field) => JSON.stringify(payload[field]) !== JSON.stringify(product[field]));
    Object.assign(product, payload);
    if (uploads.length) product.images = [...product.images, ...uploads.filter((file) => file.mimeType?.startsWith("image/")).map((file) => file.url)];
    if (product.status === "APPROVED" && changedCritical) {
      product.passportVersion += 1;
      product.status = "PENDING";
    }
    const seller = await User.findById(product.sellerId);
    product.passportHash = generatePassportHash(product, seller);
    await product.save();
    await createAuditLog({ action: changedCritical ? "PRODUCT_CRITICAL_EDIT" : "PRODUCT_UPDATED", actor: req.user, entityType: "Product", entityId: product.productId, previousState: before, newState: product });
    sendSuccess(res, changedCritical ? "Product updated and sent for reverification" : "Product updated", { product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    assertOwnerOrAdmin(product, req.user);
    await product.deleteOne();
    await createAuditLog({ action: "PRODUCT_DELETED", actor: req.user, entityType: "Product", entityId: product.productId, previousState: product });
    sendSuccess(res, "Product deleted");
  } catch (error) {
    next(error);
  }
};

export const submitProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    assertOwnerOrAdmin(product, req.user);
    product.status = "AI_REVIEW";
    await product.save();

    const invoices = await Invoice.find({ productId: product._id });
    const analysis = await analyzeProductEvidence(product, invoices);
    product.verification = analysis;
    product.status = mapGeminiDecisionToStatus(analysis);
    const seller = await User.findById(product.sellerId);
    product.passportHash = generatePassportHash(product, seller);
    if (product.status === "APPROVED") await ensureProductQr(product, seller);
    await product.save();
    await recalculateSellerTrustScore(product.sellerId);
    await createAuditLog({ action: "PRODUCT_SUBMITTED_FOR_VERIFICATION", actor: req.user, entityType: "Product", entityId: product.productId, newState: product });
    sendSuccess(res, "Product verification completed", { product });
  } catch (error) {
    next(error);
  }
};

export const productVerification = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select("productId status verification passportHash passportVersion qrGenerated qrUrl");
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    sendSuccess(res, "Verification loaded", { verification: product });
  } catch (error) {
    next(error);
  }
};

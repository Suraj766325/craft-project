import Product from "../models/Product.js";
import User from "../models/User.js";
import Invoice from "../models/Invoice.js";
import Complaint from "../models/Complaint.js";
import Review from "../models/Review.js";
import AuditLog from "../models/AuditLog.js";
import TrustScore from "../models/TrustScore.js";
import { ensureProductQr } from "../services/qrService.js";
import { generatePassportHash } from "../services/passportService.js";
import { createAuditLog } from "../services/auditService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { sendSuccess } from "../utils/response.js";

export const adminDashboard = async (req, res, next) => {
  try {
    const [sellers, products, complaints] = await Promise.all([
      User.find({ role: "SELLER" }),
      Product.find(),
      Complaint.find()
    ]);
    sendSuccess(res, "Admin dashboard loaded", {
      summary: {
        totalSellers: sellers.length,
        verifiedSellers: sellers.filter((seller) => seller.verificationStatus === "VERIFIED").length,
        totalProducts: products.length,
        verifiedProducts: products.filter((product) => product.status === "APPROVED").length,
        pendingProducts: products.filter((product) => ["PENDING", "AI_REVIEW", "MANUAL_REVIEW"].includes(product.status)).length,
        activeComplaints: complaints.filter((complaint) => ["OPEN", "UNDER_REVIEW", "SELLER_RESPONSE_REQUIRED"].includes(complaint.status)).length,
        suspendedSellers: sellers.filter((seller) => seller.verificationStatus === "SUSPENDED").length,
        blacklistedSellers: sellers.filter((seller) => seller.verificationStatus === "BLACKLISTED").length
      },
      charts: {
        scanAlerts: products.filter((product) => product.scanRiskStatus !== "NORMAL"),
        productCategories: Object.values(products.reduce((acc, product) => {
          acc[product.category] = acc[product.category] || { category: product.category || "Other", count: 0 };
          acc[product.category].count += 1;
          return acc;
        }, {})),
        approvals: [
          { name: "Approved", value: products.filter((p) => p.status === "APPROVED").length },
          { name: "Rejected", value: products.filter((p) => p.status === "REJECTED").length },
          { name: "Manual Review", value: products.filter((p) => p.status === "MANUAL_REVIEW").length }
        ]
      }
    });
  } catch (error) {
    next(error);
  }
};

export const listSellers = async (req, res, next) => {
  try {
    const sellers = await User.find({ role: "SELLER" }).select("-password -refreshToken").sort({ createdAt: -1 });
    sendSuccess(res, "Sellers loaded", { sellers });
  } catch (error) {
    next(error);
  }
};

export const listProducts = async (req, res, next) => {
  try {
    const products = await Product.find().populate("sellerId", "fullName username artisanDetails verificationStatus trustScore").sort({ createdAt: -1 });
    sendSuccess(res, "Products loaded", { products });
  } catch (error) {
    next(error);
  }
};

export const listInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find().populate("sellerId productId", "fullName name productId").sort({ createdAt: -1 });
    sendSuccess(res, "Invoices loaded", { invoices });
  } catch (error) {
    next(error);
  }
};

export const listComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find().populate("productId sellerId buyerId", "name productId fullName username").sort({ createdAt: -1 });
    sendSuccess(res, "Complaints loaded", { complaints });
  } catch (error) {
    next(error);
  }
};

export const listReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find().populate("productId sellerId buyerId", "name productId fullName").sort({ createdAt: -1 });
    sendSuccess(res, "Reviews loaded", { reviews });
  } catch (error) {
    next(error);
  }
};

export const listAuditLogs = async (req, res, next) => {
  try {
    const auditLogs = await AuditLog.find().sort({ createdAt: -1 }).limit(200);
    sendSuccess(res, "Tamper-Evident Audit Trail loaded", { auditLogs });
  } catch (error) {
    next(error);
  }
};

export const setSellerStatus = (status) => async (req, res, next) => {
  try {
    const seller = await User.findById(req.params.id);
    if (!seller || seller.role !== "SELLER") {
      const error = new Error("Seller not found");
      error.statusCode = 404;
      throw error;
    }
    const before = seller.toObject();
    seller.verificationStatus = status;
    seller.sellerState = status === "VERIFIED" ? "VERIFIED" : status;
    await seller.save();
    await recalculateSellerTrustScore(seller._id);
    await createAuditLog({ action: `SELLER_${status}`, actor: req.user, entityType: "User", entityId: seller._id.toString(), previousState: before, newState: seller });
    sendSuccess(res, "Seller status updated", { seller: seller.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

export const approveProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    const seller = await User.findById(product.sellerId);
    const before = product.toObject();
    product.status = "APPROVED";
    product.verification = {
      ...product.verification,
      decision: "APPROVE",
      summary: req.body.summary || product.verification?.summary || "Approved by manual review based on submitted evidence.",
      checkedAt: new Date()
    };
    product.passportHash = generatePassportHash(product, seller);
    await ensureProductQr(product, seller);
    await product.save();
    await recalculateSellerTrustScore(product.sellerId);
    await createAuditLog({ action: "PRODUCT_APPROVED_BY_ADMIN", actor: req.user, entityType: "Product", entityId: product.productId, previousState: before, newState: product });
    sendSuccess(res, "Product approved", { product });
  } catch (error) {
    next(error);
  }
};

export const rejectProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    const before = product.toObject();
    product.status = "REJECTED";
    product.verification = {
      ...product.verification,
      decision: "REJECT",
      summary: req.body.summary || "Rejected by manual review because submitted evidence was insufficient or contradictory.",
      checkedAt: new Date()
    };
    await product.save();
    await recalculateSellerTrustScore(product.sellerId);
    await createAuditLog({ action: "PRODUCT_REJECTED_BY_ADMIN", actor: req.user, entityType: "Product", entityId: product.productId, previousState: before, newState: product });
    sendSuccess(res, "Product rejected", { product });
  } catch (error) {
    next(error);
  }
};

export const requestEvidence = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { status: "MANUAL_REVIEW" }, { new: true });
    await createAuditLog({ action: "ADMIN_REQUESTED_MORE_EVIDENCE", actor: req.user, entityType: "Product", entityId: product?.productId, metadata: { message: req.body.message } });
    sendSuccess(res, "Evidence requested", { product });
  } catch (error) {
    next(error);
  }
};

export const verifyInvoice = (status) => async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      const error = new Error("Invoice not found");
      error.statusCode = 404;
      throw error;
    }
    invoice.verificationStatus = status;
    invoice.verificationRemarks = req.body.remarks;
    invoice.verifiedBy = req.user._id;
    invoice.verifiedAt = new Date();
    await invoice.save();
    if (invoice.productId) {
      await Product.findByIdAndUpdate(invoice.productId, {
        $set: { "materials.$[material].evidenceStatus": status }
      }, { arrayFilters: [{ "material.materialName": invoice.material }] });
    }
    await createAuditLog({ action: `INVOICE_${status}`, actor: req.user, entityType: "Invoice", entityId: invoice.invoiceId, newState: invoice });
    sendSuccess(res, "Invoice verification updated", { invoice });
  } catch (error) {
    next(error);
  }
};

export const listTrustScores = async (req, res, next) => {
  try {
    const trustScores = await TrustScore.find().populate("sellerId", "fullName username verificationStatus").sort({ score: -1 });
    sendSuccess(res, "Trust scores loaded", { trustScores });
  } catch (error) {
    next(error);
  }
};

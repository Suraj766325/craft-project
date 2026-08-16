import dayjs from "dayjs";
import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import Warranty from "../models/Warranty.js";
import { createAuditLog } from "../services/auditService.js";
import { publicId } from "../utils/hash.js";
import { required } from "../utils/validation.js";
import { sendSuccess } from "../utils/response.js";

const warrantyEndDate = (start, product) => {
  if (!product.warranty?.available || !product.warranty.duration) return null;
  const unit = product.warranty.unit === "YEARS" ? "year" : product.warranty.unit === "DAYS" ? "day" : "month";
  return dayjs(start).add(product.warranty.duration, unit).toDate();
};

export const createPurchase = async (req, res, next) => {
  try {
    required(req.body, ["productId"]);
    const product = await Product.findById(req.body.productId);
    if (!product || product.status !== "APPROVED") {
      const error = new Error("Only approved products can be purchased");
      error.statusCode = 400;
      throw error;
    }

    const purchase = await Purchase.create({
      purchaseId: publicId("PUR"),
      productId: product._id,
      sellerId: product.sellerId,
      buyerId: req.user._id,
      purchaseDate: req.body.purchaseDate || new Date(),
      purchasePrice: Number(req.body.purchasePrice || product.pricing?.sellingPrice || 0),
      transactionReference: req.body.transactionReference,
      sellerConfirmationRequired: true,
      deliveryStatus: req.body.deliveryStatus || "Seller confirmation pending",
      status: "SELLER_PENDING"
    });
    product.totalPurchases += 1;
    await product.save();
    await createAuditLog({ action: "PURCHASE_REGISTERED", actor: req.user, entityType: "Purchase", entityId: purchase.purchaseId, newState: purchase });
    sendSuccess(res, "Purchase submitted. Seller confirmation is pending.", { purchase }, 201);
  } catch (error) {
    next(error);
  }
};

export const getPurchase = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id).populate("productId sellerId buyerId", "name productId fullName username artisanDetails");
    if (!purchase) {
      const error = new Error("Purchase not found");
      error.statusCode = 404;
      throw error;
    }
    if (![purchase.buyerId._id.toString(), purchase.sellerId._id.toString()].includes(req.user._id.toString()) && req.user.role !== "ADMIN") {
      const error = new Error("Forbidden");
      error.statusCode = 403;
      throw error;
    }
    sendSuccess(res, "Purchase loaded", { purchase });
  } catch (error) {
    next(error);
  }
};

export const updatePurchaseStatus = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id).populate("productId");
    if (!purchase) {
      const error = new Error("Purchase not found");
      error.statusCode = 404;
      throw error;
    }
    if (req.user.role !== "ADMIN" && purchase.sellerId.toString() !== req.user._id.toString()) {
      const error = new Error("Only seller or admin can update purchase status");
      error.statusCode = 403;
      throw error;
    }
    const status = req.body.status;
    if (!["CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].includes(status)) {
      const error = new Error("Invalid purchase status");
      error.statusCode = 400;
      throw error;
    }
    const before = purchase.toObject();
    purchase.status = status;
    if (status === "SHIPPED") purchase.shippedAt = new Date();
    if (status === "DELIVERED") {
      purchase.deliveredAt = new Date();
      const start = purchase.productId.warranty?.startCondition === "CONFIRMATION" ? purchase.updatedAt : new Date();
      purchase.warrantyStartDate = start;
      purchase.warrantyEndDate = warrantyEndDate(start, purchase.productId);
      if (purchase.productId.warranty?.available) {
        await Warranty.findOneAndUpdate(
          { purchaseId: purchase._id },
          {
            productId: purchase.productId._id,
            purchaseId: purchase._id,
            buyerId: purchase.buyerId,
            sellerId: purchase.sellerId,
            startDate: purchase.warrantyStartDate,
            endDate: purchase.warrantyEndDate,
            terms: purchase.productId.warranty.terms,
            exclusions: purchase.productId.warranty.exclusions,
            status: "ACTIVE"
          },
          { upsert: true }
        );
      }
    }
    await purchase.save();
    await createAuditLog({ action: "PURCHASE_STATUS_UPDATED", actor: req.user, entityType: "Purchase", entityId: purchase.purchaseId, previousState: before, newState: purchase });
    sendSuccess(res, "Purchase status updated", { purchase });
  } catch (error) {
    next(error);
  }
};

export const buyerPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.find({ buyerId: req.user._id }).populate("productId sellerId", "name productId images fullName artisanDetails").sort({ createdAt: -1 });
    sendSuccess(res, "Buyer purchases loaded", { purchases });
  } catch (error) {
    next(error);
  }
};

import Complaint from "../models/Complaint.js";
import Product from "../models/Product.js";
import { uploadBuffer } from "../services/storageService.js";
import { createAuditLog } from "../services/auditService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { publicId } from "../utils/hash.js";
import { required } from "../utils/validation.js";
import { sendSuccess } from "../utils/response.js";

export const createComplaint = async (req, res, next) => {
  try {
    required(req.body, ["productId", "category", "description"]);
    const product = await Product.findById(req.body.productId);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    const uploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file, "craftpass/complaints")));
    const complaint = await Complaint.create({
      complaintId: publicId("CMP"),
      productId: product._id,
      sellerId: product.sellerId,
      buyerId: req.user._id,
      purchaseId: req.body.purchaseId,
      category: req.body.category,
      description: req.body.description,
      evidenceImages: uploads.filter((file) => file.mimeType?.startsWith("image/")).map((file) => file.url),
      evidenceDocuments: uploads.filter((file) => !file.mimeType?.startsWith("image/")).map((file) => file.url)
    });
    product.totalComplaints += 1;
    await product.save();
    await createAuditLog({ action: "CONCERN_REPORTED", actor: req.user, entityType: "Complaint", entityId: complaint.complaintId, newState: complaint });
    sendSuccess(res, "Concern reported", { complaint }, 201);
  } catch (error) {
    next(error);
  }
};

export const getComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate("productId sellerId buyerId", "name productId fullName artisanDetails verificationStatus trustScore");
    if (!complaint) {
      const error = new Error("Complaint not found");
      error.statusCode = 404;
      throw error;
    }
    sendSuccess(res, "Complaint loaded", { complaint });
  } catch (error) {
    next(error);
  }
};

export const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      const error = new Error("Complaint not found");
      error.statusCode = 404;
      throw error;
    }
    complaint.description = req.body.description || complaint.description;
    await complaint.save();
    sendSuccess(res, "Complaint updated", { complaint });
  } catch (error) {
    next(error);
  }
};

export const respondComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint || complaint.sellerId.toString() !== req.user._id.toString()) {
      const error = new Error("Complaint not found or forbidden");
      error.statusCode = 404;
      throw error;
    }
    complaint.sellerResponse = req.body.sellerResponse;
    complaint.status = "UNDER_REVIEW";
    await complaint.save();
    await createAuditLog({ action: "SELLER_RESPONDED_TO_CONCERN", actor: req.user, entityType: "Complaint", entityId: complaint.complaintId, newState: complaint });
    sendSuccess(res, "Seller response submitted", { complaint });
  } catch (error) {
    next(error);
  }
};

export const resolveComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      const error = new Error("Complaint not found");
      error.statusCode = 404;
      throw error;
    }
    complaint.status = req.body.status || "DISMISSED";
    complaint.adminDecision = req.body.adminDecision;
    complaint.resolution = req.body.resolution;
    complaint.reviewedBy = req.user._id;
    complaint.reviewedAt = new Date();
    await complaint.save();
    await recalculateSellerTrustScore(complaint.sellerId);
    await createAuditLog({ action: "ADMIN_RESOLVED_CONCERN", actor: req.user, entityType: "Complaint", entityId: complaint.complaintId, newState: complaint });
    sendSuccess(res, "Complaint resolved", { complaint });
  } catch (error) {
    next(error);
  }
};

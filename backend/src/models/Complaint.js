import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Purchase" },
    category: {
      type: String,
      enum: [
        "WRONG_MATERIAL",
        "COUNTERFEIT_PRODUCT",
        "WRONG_ORIGIN",
        "FALSE_DESCRIPTION",
        "DAMAGED_PRODUCT",
        "FAKE_EVIDENCE",
        "QR_PROBLEM",
        "SELLER_BEHAVIOR",
        "WARRANTY_ISSUE",
        "OTHER"
      ],
      required: true
    },
    description: String,
    evidenceImages: [String],
    evidenceDocuments: [String],
    sellerResponse: String,
    adminDecision: String,
    status: {
      type: String,
      enum: [
        "OPEN",
        "SELLER_RESPONSE_REQUIRED",
        "UNDER_REVIEW",
        "RESOLVED_BUYER",
        "RESOLVED_SELLER",
        "INSUFFICIENT_EVIDENCE",
        "DISMISSED"
      ],
      default: "OPEN",
      index: true
    },
    resolution: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);

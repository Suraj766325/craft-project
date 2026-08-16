import mongoose from "mongoose";

const warrantySchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Purchase", required: true, unique: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    startDate: Date,
    endDate: Date,
    terms: String,
    exclusions: String,
    status: { type: String, enum: ["ACTIVE", "EXPIRED", "NOT_STARTED", "CLAIMED"], default: "NOT_STARTED" }
  },
  { timestamps: true }
);

const warrantyClaimSchema = new mongoose.Schema(
  {
    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Purchase", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    issueType: String,
    description: String,
    images: [String],
    status: { type: String, enum: ["PENDING", "REVIEWING", "APPROVED", "REJECTED", "RESOLVED"], default: "PENDING" },
    adminRemarks: String,
    resolvedAt: Date
  },
  { timestamps: true }
);

export const WarrantyClaim = mongoose.model("WarrantyClaim", warrantyClaimSchema);
export default mongoose.model("Warranty", warrantySchema);

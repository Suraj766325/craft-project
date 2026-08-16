import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Purchase", required: true, unique: true },
    overallRating: { type: Number, min: 1, max: 5, required: true },
    authenticityRating: { type: Number, min: 1, max: 5 },
    materialAccuracyRating: { type: Number, min: 1, max: 5 },
    qualityRating: { type: Number, min: 1, max: 5 },
    sellerExperienceRating: { type: Number, min: 1, max: 5 },
    passportMatched: Boolean,
    materialMatched: { type: String, enum: ["YES", "NO", "NOT_SURE"], default: "NOT_SURE" },
    materialConfidence: String,
    comment: String,
    images: [String],
    status: { type: String, enum: ["PUBLISHED", "FLAGGED", "HIDDEN"], default: "PUBLISHED" }
  },
  { timestamps: true }
);

reviewSchema.index({ buyerId: 1, productId: 1, purchaseId: 1 });

export default mongoose.model("Review", reviewSchema);

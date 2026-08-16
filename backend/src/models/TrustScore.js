import mongoose from "mongoose";

const trustScoreSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    score: { type: Number, default: 60, min: 0, max: 100 },
    breakdown: {
      authenticity: Number,
      evidenceQuality: Number,
      buyerRating: Number,
      complaintHistory: Number,
      verificationHistory: Number
    },
    state: { type: String, enum: ["VERIFIED", "TRUSTED", "UNDER_REVIEW", "WARNING", "SUSPENDED", "BLACKLISTED"], default: "UNDER_REVIEW" },
    factors: Object,
    lastCalculatedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("TrustScore", trustScoreSchema);

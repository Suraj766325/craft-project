import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Complaint from "../models/Complaint.js";
import TrustScore from "../models/TrustScore.js";
import User from "../models/User.js";

const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)));

export const recalculateSellerTrustScore = async (sellerId) => {
  const [seller, products, reviews, complaints] = await Promise.all([
    User.findById(sellerId),
    Product.find({ sellerId }),
    Review.find({ sellerId, status: "PUBLISHED" }),
    Complaint.find({ sellerId })
  ]);
  if (!seller) return null;

  const approvalRate = products.length
    ? (products.filter((product) => product.status === "APPROVED").length / products.length) * 100
    : 60;
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length) * 20
    : 70;
  const verifiedComplaints = complaints.filter((complaint) =>
    ["RESOLVED_BUYER", "UNDER_REVIEW"].includes(complaint.status)
  ).length;
  const complaintScore = clamp(100 - verifiedComplaints * 15);
  const rejected = products.filter((product) => product.status === "REJECTED").length;
  const evidenceQuality = clamp(90 - rejected * 10);
  const verificationHistory = seller.verificationStatus === "VERIFIED" ? 92 : 62;

  const breakdown = {
    authenticity: clamp(approvalRate),
    evidenceQuality,
    buyerRating: clamp(averageRating),
    complaintHistory: complaintScore,
    verificationHistory
  };
  const score = clamp(
    breakdown.authenticity * 0.25 +
      breakdown.evidenceQuality * 0.25 +
      breakdown.buyerRating * 0.2 +
      breakdown.complaintHistory * 0.15 +
      breakdown.verificationHistory * 0.15
  );
  const state =
    seller.verificationStatus === "BLACKLISTED"
      ? "BLACKLISTED"
      : seller.verificationStatus === "SUSPENDED"
        ? "SUSPENDED"
        : score >= 85
          ? "TRUSTED"
          : score >= 70
            ? "VERIFIED"
            : score >= 50
              ? "UNDER_REVIEW"
              : "WARNING";

  seller.trustScore = score;
  seller.sellerState = state;
  await seller.save();

  return TrustScore.findOneAndUpdate(
    { sellerId },
    {
      score,
      breakdown,
      state,
      factors: {
        productCount: products.length,
        reviewCount: reviews.length,
        complaintCount: complaints.length,
        rejectedEvidenceCount: rejected
      },
      lastCalculatedAt: new Date()
    },
    { upsert: true, new: true }
  );
};

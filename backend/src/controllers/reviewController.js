import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import Review from "../models/Review.js";
import { uploadBuffer } from "../services/storageService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { sendSuccess } from "../utils/response.js";
import { required } from "../utils/validation.js";

const refreshProductRating = async (productId) => {
  const reviews = await Review.find({ productId, status: "PUBLISHED" });
  const averageRating = reviews.length ? reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length : 0;
  await Product.findByIdAndUpdate(productId, { averageRating, totalReviews: reviews.length });
};

export const createReview = async (req, res, next) => {
  try {
    required(req.body, ["purchaseId", "overallRating"]);
    const purchase = await Purchase.findById(req.body.purchaseId);
    if (!purchase || purchase.buyerId.toString() !== req.user._id.toString() || purchase.status !== "DELIVERED") {
      const error = new Error("Only verified buyers with delivered purchases can review");
      error.statusCode = 403;
      throw error;
    }
    const existing = await Review.findOne({ purchaseId: purchase._id });
    if (existing) {
      const error = new Error("Review already submitted for this purchase");
      error.statusCode = 409;
      throw error;
    }
    const uploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file, "craftpass/reviews")));
    const review = await Review.create({
      productId: purchase.productId,
      sellerId: purchase.sellerId,
      buyerId: req.user._id,
      purchaseId: purchase._id,
      overallRating: Number(req.body.overallRating),
      authenticityRating: Number(req.body.authenticityRating || req.body.overallRating),
      materialAccuracyRating: Number(req.body.materialAccuracyRating || req.body.overallRating),
      qualityRating: Number(req.body.qualityRating || req.body.overallRating),
      sellerExperienceRating: Number(req.body.sellerExperienceRating || req.body.overallRating),
      passportMatched: req.body.passportMatched === "true" || req.body.passportMatched === true,
      materialMatched: req.body.materialMatched || "NOT_SURE",
      materialConfidence: req.body.materialConfidence,
      comment: req.body.comment,
      images: uploads.map((file) => file.url)
    });
    await refreshProductRating(purchase.productId);
    await recalculateSellerTrustScore(purchase.sellerId);
    sendSuccess(res, "Verified review published", { review }, 201);
  } catch (error) {
    next(error);
  }
};

export const productReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId, status: "PUBLISHED" }).populate("buyerId", "fullName profilePhoto").sort({ createdAt: -1 });
    sendSuccess(res, "Reviews loaded", { reviews });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review || (review.buyerId.toString() !== req.user._id.toString() && req.user.role !== "ADMIN")) {
      const error = new Error("Review not found or forbidden");
      error.statusCode = 404;
      throw error;
    }
    review.comment = req.body.comment || review.comment;
    review.status = req.user.role === "ADMIN" && req.body.status ? req.body.status : review.status;
    await review.save();
    await refreshProductRating(review.productId);
    sendSuccess(res, "Review updated", { review });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review || (review.buyerId.toString() !== req.user._id.toString() && req.user.role !== "ADMIN")) {
      const error = new Error("Review not found or forbidden");
      error.statusCode = 404;
      throw error;
    }
    await review.deleteOne();
    await refreshProductRating(review.productId);
    sendSuccess(res, "Review deleted");
  } catch (error) {
    next(error);
  }
};

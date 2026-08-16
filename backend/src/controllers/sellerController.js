import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import Review from "../models/Review.js";
import Complaint from "../models/Complaint.js";
import TrustScore from "../models/TrustScore.js";
import { uploadBuffer } from "../services/storageService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { sendSuccess } from "../utils/response.js";
import { parseJsonField } from "../utils/validation.js";

export const getSellerDashboard = async (req, res, next) => {
  try {
    const sellerId = req.user._id;
    const [products, purchases, reviews, complaints, trustScore] = await Promise.all([
      Product.find({ sellerId }).sort({ createdAt: -1 }),
      Purchase.find({ sellerId }).populate("productId", "name productId").sort({ createdAt: -1 }),
      Review.find({ sellerId }).sort({ createdAt: -1 }),
      Complaint.find({ sellerId }).sort({ createdAt: -1 }),
      recalculateSellerTrustScore(sellerId)
    ]);

    const totalRevenue = purchases
      .filter((purchase) => ["CONFIRMED", "SHIPPED", "DELIVERED"].includes(purchase.status))
      .reduce((sum, purchase) => sum + Number(purchase.purchasePrice || 0), 0);

    const byMonth = (items) =>
      Object.values(
        items.reduce((acc, item) => {
          const key = new Date(item.createdAt).toLocaleString("en", { month: "short", year: "2-digit" });
          acc[key] = acc[key] || { month: key, count: 0 };
          acc[key].count += 1;
          return acc;
        }, {})
      );

    sendSuccess(res, "Seller dashboard loaded", {
      summary: {
        totalProducts: products.length,
        verifiedProducts: products.filter((product) => product.status === "APPROVED").length,
        pendingProducts: products.filter((product) => ["PENDING", "AI_REVIEW", "MANUAL_REVIEW"].includes(product.status)).length,
        totalPurchases: purchases.length,
        totalRevenue,
        averageRating: reviews.length ? reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length : 0,
        activeComplaints: complaints.filter((complaint) => ["OPEN", "UNDER_REVIEW", "SELLER_RESPONSE_REQUIRED"].includes(complaint.status)).length,
        trustScore: trustScore?.score || req.user.trustScore
      },
      charts: {
        productsByMonth: byMonth(products),
        purchasesByMonth: byMonth(purchases),
        verifiedVsPending: [
          { name: "Verified", value: products.filter((p) => p.status === "APPROVED").length },
          { name: "Pending", value: products.filter((p) => p.status !== "APPROVED").length }
        ],
        ratingsDistribution: [1, 2, 3, 4, 5].map((rating) => ({ rating, count: reviews.filter((r) => r.overallRating === rating).length })),
        complaintDistribution: Object.values(
          complaints.reduce((acc, complaint) => {
            acc[complaint.category] = acc[complaint.category] || { category: complaint.category, count: 0 };
            acc[complaint.category].count += 1;
            return acc;
          }, {})
        ),
        categoryDistribution: Object.values(
          products.reduce((acc, product) => {
            acc[product.category] = acc[product.category] || { category: product.category || "Other", count: 0 };
            acc[product.category].count += 1;
            return acc;
          }, {})
        )
      },
      recentProducts: products.slice(0, 6),
      pendingPurchases: purchases.filter((purchase) => purchase.status === "SELLER_PENDING")
    });
  } catch (error) {
    next(error);
  }
};

export const getSellerProfile = async (req, res) => {
  sendSuccess(res, "Seller profile loaded", { seller: req.user });
};

export const updateSellerProfile = async (req, res, next) => {
  try {
    const photo = req.file ? await uploadBuffer(req.file, "craftpass/profiles") : null;
    req.user.fullName = req.body.fullName || req.user.fullName;
    req.user.phoneNumber = req.body.phoneNumber || req.user.phoneNumber;
    req.user.location = parseJsonField(req.body.location, req.user.location);
    req.user.artisanDetails = {
      ...req.user.artisanDetails,
      ...parseJsonField(req.body.artisanDetails, {}),
      artisanName: req.body.artisanName || req.user.artisanDetails?.artisanName,
      craftCategory: req.body.craftCategory || req.user.artisanDetails?.craftCategory,
      craftType: req.body.craftType || req.user.artisanDetails?.craftType,
      yearsOfExperience: req.body.yearsOfExperience || req.user.artisanDetails?.yearsOfExperience,
      description: req.body.description || req.user.artisanDetails?.description
    };
    if (photo) req.user.profilePhoto = photo.url;
    await req.user.save();
    sendSuccess(res, "Seller profile updated", { seller: req.user });
  } catch (error) {
    next(error);
  }
};

export const sellerProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
    sendSuccess(res, "Seller products loaded", { products });
  } catch (error) {
    next(error);
  }
};

export const sellerPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.find({ sellerId: req.user._id }).populate("productId buyerId", "name productId fullName username").sort({ createdAt: -1 });
    sendSuccess(res, "Seller purchases loaded", { purchases });
  } catch (error) {
    next(error);
  }
};

export const sellerReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ sellerId: req.user._id }).populate("productId buyerId", "name productId fullName").sort({ createdAt: -1 });
    sendSuccess(res, "Seller reviews loaded", { reviews });
  } catch (error) {
    next(error);
  }
};

export const sellerComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ sellerId: req.user._id }).populate("productId buyerId", "name productId fullName").sort({ createdAt: -1 });
    sendSuccess(res, "Seller complaints loaded", { complaints });
  } catch (error) {
    next(error);
  }
};

export const sellerTrustScore = async (req, res, next) => {
  try {
    const trustScore = await TrustScore.findOne({ sellerId: req.user._id }) || (await recalculateSellerTrustScore(req.user._id));
    sendSuccess(res, "Trust score loaded", { trustScore });
  } catch (error) {
    next(error);
  }
};

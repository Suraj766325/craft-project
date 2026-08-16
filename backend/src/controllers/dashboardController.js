import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import Review from "../models/Review.js";
import Complaint from "../models/Complaint.js";
import Warranty, { WarrantyClaim } from "../models/Warranty.js";
import { sendSuccess } from "../utils/response.js";

export const buyerDashboard = async (req, res, next) => {
  try {
    const [purchases, reviews, complaints, warranties, claims] = await Promise.all([
      Purchase.find({ buyerId: req.user._id }).populate("productId sellerId", "name productId images fullName artisanDetails").sort({ createdAt: -1 }),
      Review.find({ buyerId: req.user._id }),
      Complaint.find({ buyerId: req.user._id }).populate("productId", "name productId"),
      Warranty.find({ buyerId: req.user._id }).populate("productId", "name productId"),
      WarrantyClaim.find({ buyerId: req.user._id })
    ]);
    sendSuccess(res, "Buyer dashboard loaded", {
      summary: {
        purchases: purchases.length,
        delivered: purchases.filter((purchase) => purchase.status === "DELIVERED").length,
        reviews: reviews.length,
        concerns: complaints.length,
        activeWarranty: warranties.filter((warranty) => warranty.status === "ACTIVE").length,
        warrantyClaims: claims.length
      },
      purchases,
      complaints,
      warranties
    });
  } catch (error) {
    next(error);
  }
};

export const marketplacePreview = async (req, res, next) => {
  try {
    const products = await Product.find({ status: "APPROVED" }).populate("sellerId", "fullName artisanDetails trustScore verificationStatus").limit(12).sort({ createdAt: -1 });
    sendSuccess(res, "Marketplace preview loaded", { products });
  } catch (error) {
    next(error);
  }
};

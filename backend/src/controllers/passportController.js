import Product from "../models/Product.js";
import Review from "../models/Review.js";
import { publicPassport } from "../services/passportService.js";
import { registerScanAndDetectRisk } from "../services/verificationService.js";
import { sendSuccess } from "../utils/response.js";

export const getPassport = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId).populate("sellerId", "-password -refreshToken");
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    const reviews = await Review.find({ productId: product._id, status: "PUBLISHED" }).populate("buyerId", "fullName").limit(10);
    sendSuccess(res, "Digital Product Passport loaded", { passport: publicPassport(product, product.sellerId, reviews) });
  } catch (error) {
    next(error);
  }
};

export const verifyPublicPassport = async (req, res, next) => {
  try {
    const product = await Product.findOne({ publicToken: req.params.publicToken }).populate("sellerId", "-password -refreshToken -email -phoneNumber");
    if (!product) {
      const error = new Error("Invalid QR or verification token");
      error.statusCode = 404;
      error.errorCode = "INVALID_QR";
      throw error;
    }
    await registerScanAndDetectRisk(product, req);
    const reviews = await Review.find({ productId: product._id, status: "PUBLISHED" }).populate("buyerId", "fullName").limit(10).sort({ createdAt: -1 });
    sendSuccess(res, "Buyer Verification loaded", { passport: publicPassport(product, product.sellerId, reviews) });
  } catch (error) {
    next(error);
  }
};

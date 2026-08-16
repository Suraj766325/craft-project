import Product from "../models/Product.js";
import User from "../models/User.js";
import { ensureProductQr } from "../services/qrService.js";
import { sendSuccess } from "../utils/response.js";

export const getQr = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }
    if (product.status !== "APPROVED") {
      const error = new Error("QR can be generated only for approved products");
      error.statusCode = 400;
      throw error;
    }
    const seller = await User.findById(product.sellerId);
    await ensureProductQr(product, seller);
    await product.save();
    sendSuccess(res, "QR loaded", { qrUrl: product.qrUrl, qrImageUrl: product.qrImageUrl, qrPdfUrl: product.qrPdfUrl });
  } catch (error) {
    next(error);
  }
};

export const getQrPdf = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product?.qrPdfUrl) {
      const error = new Error("QR PDF not generated");
      error.statusCode = 404;
      throw error;
    }
    sendSuccess(res, "QR PDF loaded", { qrPdfUrl: product.qrPdfUrl });
  } catch (error) {
    next(error);
  }
};

import Warranty, { WarrantyClaim } from "../models/Warranty.js";
import Purchase from "../models/Purchase.js";
import { uploadBuffer } from "../services/storageService.js";
import { sendSuccess } from "../utils/response.js";

export const getWarranty = async (req, res, next) => {
  try {
    const warranty = await Warranty.findOne({ purchaseId: req.params.purchaseId }).populate("productId purchaseId sellerId", "name productId status fullName artisanDetails");
    if (!warranty) {
      const purchase = await Purchase.findById(req.params.purchaseId).populate("productId");
      return sendSuccess(res, "Warranty not started", { warranty: null, purchase });
    }
    if (warranty.endDate && warranty.endDate < new Date()) {
      warranty.status = "EXPIRED";
      await warranty.save();
    }
    sendSuccess(res, "Warranty loaded", { warranty });
  } catch (error) {
    next(error);
  }
};

export const createWarrantyClaim = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.purchaseId);
    if (!purchase || purchase.buyerId.toString() !== req.user._id.toString()) {
      const error = new Error("Purchase not found or forbidden");
      error.statusCode = 404;
      throw error;
    }
    const uploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file, "craftpass/warranty")));
    const claim = await WarrantyClaim.create({
      purchaseId: purchase._id,
      productId: purchase.productId,
      buyerId: req.user._id,
      issueType: req.body.issueType,
      description: req.body.description,
      images: uploads.map((file) => file.url)
    });
    await Warranty.findOneAndUpdate({ purchaseId: purchase._id }, { status: "CLAIMED" });
    sendSuccess(res, "Warranty claim submitted", { claim }, 201);
  } catch (error) {
    next(error);
  }
};

export const getWarrantyClaims = async (req, res, next) => {
  try {
    const filter = req.user.role === "BUYER" ? { buyerId: req.user._id } : {};
    const claims = await WarrantyClaim.find(filter).populate("productId buyerId", "name productId fullName").sort({ createdAt: -1 });
    sendSuccess(res, "Warranty claims loaded", { claims });
  } catch (error) {
    next(error);
  }
};

import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    invoiceId: { type: String, required: true, unique: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", index: true },
    invoiceNumber: { type: String, required: true },
    supplierName: String,
    material: String,
    quantity: Number,
    unit: String,
    purchaseDate: Date,
    documentName: String,
    documentType: String,
    documentUrl: String,
    documentHash: String,
    verificationStatus: { type: String, enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPICIOUS"], default: "PENDING" },
    verificationRemarks: String,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: Date
  },
  { timestamps: true }
);

invoiceSchema.index({ invoiceNumber: 1, sellerId: 1 });

export default mongoose.model("Invoice", invoiceSchema);

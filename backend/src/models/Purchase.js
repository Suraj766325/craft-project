import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    purchaseId: { type: String, required: true, unique: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    purchaseDate: { type: Date, default: Date.now },
    purchasePrice: Number,
    transactionReference: String,
    sellerConfirmationRequired: { type: Boolean, default: true },
    deliveryStatus: String,
    status: {
      type: String,
      enum: ["PURCHASE_REQUESTED", "SELLER_PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "SELLER_PENDING"
    },
    shippedAt: Date,
    deliveredAt: Date,
    warrantyStartDate: Date,
    warrantyEndDate: Date
  },
  { timestamps: true }
);

purchaseSchema.index({ buyerId: 1, sellerId: 1, productId: 1 });

export default mongoose.model("Purchase", purchaseSchema);

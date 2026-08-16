import mongoose from "mongoose";

const materialSchema = new mongoose.Schema(
  {
    materialName: String,
    quantity: Number,
    unit: String,
    sourceType: { type: String, enum: ["PURCHASED", "LOCALLY_SOURCED", "SELF_PRODUCED"], default: "PURCHASED" },
    supplierName: String,
    purchaseDate: Date,
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
    invoiceNumber: String,
    evidenceStatus: { type: String, enum: ["MISSING", "AVAILABLE", "VERIFIED", "REJECTED"], default: "MISSING" }
  },
  { _id: true }
);

const scanLogSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    approximateRegion: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    sessionId: String,
    ipHash: String
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, unique: true, required: true },
    publicToken: { type: String, unique: true, sparse: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cooperativeId: String,
    name: { type: String, required: true },
    category: { type: String, index: true },
    subCategory: String,
    description: String,
    origin: {
      country: String,
      state: String,
      district: String,
      village: String
    },
    technique: String,
    productionDate: Date,
    dimensions: String,
    weight: String,
    materials: [materialSchema],
    images: [String],
    careInstructions: String,
    pricing: {
      sellingPrice: Number,
      currency: { type: String, default: "INR" },
      artisanShare: Number,
      cooperativeShare: Number,
      platformShare: Number,
      otherCosts: Number
    },
    warranty: {
      available: { type: Boolean, default: false },
      duration: Number,
      unit: { type: String, enum: ["DAYS", "MONTHS", "YEARS"], default: "MONTHS" },
      startCondition: { type: String, enum: ["CONFIRMATION", "DELIVERY"], default: "DELIVERY" },
      terms: String,
      exclusions: String
    },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING", "AI_REVIEW", "APPROVED", "MANUAL_REVIEW", "REJECTED", "SUSPENDED", "BLACKLISTED"],
      default: "DRAFT",
      index: true
    },
    verification: {
      decision: String,
      confidence: Number,
      summary: String,
      checks: Array,
      riskFactors: Array,
      missingEvidence: Array,
      recommendations: Array,
      rawResponse: Object,
      checkedAt: Date
    },
    passportVersion: { type: Number, default: 1 },
    passportHash: String,
    qrGenerated: { type: Boolean, default: false },
    qrUrl: String,
    qrImageUrl: String,
    qrPdfUrl: String,
    scanRiskStatus: { type: String, enum: ["NORMAL", "SUSPICIOUS", "UNDER_REVIEW"], default: "NORMAL" },
    scanLogs: [scanLogSchema],
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalPurchases: { type: Number, default: 0 },
    totalComplaints: { type: Number, default: 0 }
  },
  { timestamps: true }
);

productSchema.index({ status: 1, category: 1 });

export default mongoose.model("Product", productSchema);

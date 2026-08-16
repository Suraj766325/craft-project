import { sha256 } from "../utils/hash.js";

export const buildPassportSnapshot = (product, seller) => ({
  productId: product.productId,
  version: product.passportVersion,
  name: product.name,
  category: product.category,
  origin: product.origin,
  technique: product.technique,
  materials: product.materials?.map((material) => ({
    materialName: material.materialName,
    quantity: material.quantity,
    unit: material.unit,
    sourceType: material.sourceType,
    evidenceStatus: material.evidenceStatus
  })),
  careInstructions: product.careInstructions,
  pricing: product.pricing,
  warranty: product.warranty,
  seller: {
    artisanName: seller?.artisanDetails?.artisanName || seller?.fullName,
    craftType: seller?.artisanDetails?.craftType,
    location: seller?.location,
    verificationStatus: seller?.verificationStatus,
    trustScore: seller?.trustScore
  },
  status: product.status,
  verification: product.verification,
  updatedAt: product.updatedAt
});

export const generatePassportHash = (product, seller) => sha256(buildPassportSnapshot(product, seller));

export const publicPassport = (product, seller, reviews = []) => ({
  product: {
    _id: product._id,
    productId: product.productId,
    name: product.name,
    category: product.category,
    subCategory: product.subCategory,
    description: product.description,
    origin: product.origin,
    technique: product.technique,
    productionDate: product.productionDate,
    dimensions: product.dimensions,
    weight: product.weight,
    images: product.images,
    careInstructions: product.careInstructions,
    status: product.status,
    passportVersion: product.passportVersion,
    passportHash: product.passportHash,
    qrUrl: product.qrUrl,
    averageRating: product.averageRating,
    totalReviews: product.totalReviews
  },
  artisan: {
    profilePhoto: seller?.profilePhoto,
    artisanName: seller?.artisanDetails?.artisanName || seller?.fullName,
    craftType: seller?.artisanDetails?.craftType,
    location: {
      state: seller?.location?.state,
      district: seller?.location?.district,
      city: seller?.location?.city,
      village: seller?.location?.village
    },
    verificationStatus: seller?.verificationStatus,
    trustScore: seller?.trustScore,
    averageRating: product.averageRating
  },
  materials: product.materials?.map((material) => ({
    materialName: material.materialName,
    quantity: material.quantity,
    unit: material.unit,
    sourceType: material.sourceType,
    sellerClaim: true,
    purchaseEvidence: material.evidenceStatus !== "MISSING" ? "AVAILABLE" : "MISSING",
    evidenceStatus: material.evidenceStatus,
    physicalMaterialVerification: "NOT_GUARANTEED"
  })),
  evidence: product.materials?.map((material) => ({
    title: "Material Purchase Evidence",
    status: material.evidenceStatus,
    supplier: material.supplierName ? `${material.supplierName.slice(0, 3)}***` : "Redacted",
    material: material.materialName,
    quantity: material.quantity,
    unit: material.unit,
    purchaseDate: material.purchaseDate,
    invoice: material.invoiceNumber ? `${material.invoiceNumber.slice(0, 4)}***` : "Redacted"
  })),
  fairTrade: product.pricing,
  verification: {
    authenticityStatus: product.status,
    explanation:
      product.verification?.summary ||
      "Evidence-backed verification based on seller claims and submitted material evidence.",
    aiVerification: product.verification
  },
  audit: {
    passportCreatedDate: product.createdAt,
    lastVerificationDate: product.verification?.checkedAt || product.updatedAt,
    versionNumber: product.passportVersion
  },
  reviews
});

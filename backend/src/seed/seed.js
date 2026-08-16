import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Invoice from "../models/Invoice.js";
import Purchase from "../models/Purchase.js";
import Review from "../models/Review.js";
import Complaint from "../models/Complaint.js";
import Warranty from "../models/Warranty.js";
import AuditLog from "../models/AuditLog.js";
import TrustScore from "../models/TrustScore.js";
import { ensureProductQr } from "../services/qrService.js";
import { generatePassportHash } from "../services/passportService.js";
import { recalculateSellerTrustScore } from "../services/trustScoreService.js";
import { createAuditLog } from "../services/auditService.js";
import { publicId } from "../utils/hash.js";

const craftExamples = [
  {
    name: "Mithila Tree of Life Painting",
    category: "Madhubani Painting",
    subCategory: "Natural dye painting",
    state: "Bihar",
    district: "Madhubani",
    village: "Ranti",
    technique: "Kachni line work with natural dyes",
    material: "Handmade Paper",
    supplier: "Mithila Craft Supplies",
    price: 2500
  },
  {
    name: "Banarasi Silk Dupatta",
    category: "Banarasi Textile",
    subCategory: "Handwoven textile",
    state: "Uttar Pradesh",
    district: "Varanasi",
    village: "Sarai Mohana",
    technique: "Handloom brocade weaving",
    material: "Silk",
    supplier: "Kashi Silk Cooperative",
    price: 7200
  },
  {
    name: "Assam Bamboo Storage Basket",
    category: "Bamboo Craft",
    subCategory: "Utility basket",
    state: "Assam",
    district: "Jorhat",
    village: "Majuli",
    technique: "Split bamboo weaving",
    material: "Bamboo",
    supplier: "Local community harvest",
    price: 1800
  },
  {
    name: "Bankura Terracotta Horse",
    category: "Terracotta",
    subCategory: "Decorative sculpture",
    state: "West Bengal",
    district: "Bankura",
    village: "Panchmura",
    technique: "Hand-shaped and kiln-fired clay",
    material: "Clay",
    supplier: "Panchmura Clay Yard",
    price: 3200
  },
  {
    name: "Pattachitra Jagannath Scroll",
    category: "Pattachitra",
    subCategory: "Scroll painting",
    state: "Odisha",
    district: "Puri",
    village: "Raghurajpur",
    technique: "Traditional cloth-based mineral painting",
    material: "Natural Cotton",
    supplier: "Raghurajpur Art Materials",
    price: 4100
  }
];

const avatar = (seed) => `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}`;

const run = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Invoice.deleteMany({}),
    Purchase.deleteMany({}),
    Review.deleteMany({}),
    Complaint.deleteMany({}),
    Warranty.deleteMany({}),
    AuditLog.deleteMany({}),
    TrustScore.deleteMany({})
  ]);

  const password = await bcrypt.hash("Password@123", 12);
  const admin = await User.create({
    fullName: "Admin Reviewer",
    username: "admin",
    email: "admin@craftpass.demo",
    password,
    role: "ADMIN",
    verificationStatus: "VERIFIED",
    profilePhoto: avatar("Admin Reviewer")
  });

  const sellers = await User.insertMany([
    {
      fullName: "Sita Devi",
      username: "sita_mithila",
      email: "sita@craftpass.demo",
      password,
      phoneNumber: "9000000001",
      role: "SELLER",
      profilePhoto: avatar("Sita Devi"),
      location: { country: "India", state: "Bihar", district: "Madhubani", city: "Madhubani", village: "Ranti" },
      artisanDetails: { artisanName: "Sita Devi", craftCategory: "Painting", craftType: "Madhubani", yearsOfExperience: 18, description: "Natural dye Mithila artist." },
      cooperativeDetails: { associatedWithCooperative: true, cooperativeName: "Mithila Mahila Kala Samiti" },
      verificationStatus: "VERIFIED",
      sellerState: "TRUSTED"
    },
    {
      fullName: "Rafiq Ansari",
      username: "rafiq_weaves",
      email: "rafiq@craftpass.demo",
      password,
      phoneNumber: "9000000002",
      role: "SELLER",
      profilePhoto: avatar("Rafiq Ansari"),
      location: { country: "India", state: "Uttar Pradesh", district: "Varanasi", city: "Varanasi", village: "Sarai Mohana" },
      artisanDetails: { artisanName: "Rafiq Ansari", craftCategory: "Textile", craftType: "Banarasi Handloom", yearsOfExperience: 24, description: "Second-generation handloom weaver." },
      cooperativeDetails: { associatedWithCooperative: true, cooperativeName: "Kashi Weavers Collective" },
      verificationStatus: "VERIFIED",
      sellerState: "TRUSTED"
    },
    {
      fullName: "Lalita Nayak",
      username: "lalita_crafts",
      email: "lalita@craftpass.demo",
      password,
      phoneNumber: "9000000003",
      role: "SELLER",
      profilePhoto: avatar("Lalita Nayak"),
      location: { country: "India", state: "Odisha", district: "Puri", city: "Puri", village: "Raghurajpur" },
      artisanDetails: { artisanName: "Lalita Nayak", craftCategory: "Painting", craftType: "Pattachitra", yearsOfExperience: 15, description: "Pattachitra artist using traditional pigments." },
      verificationStatus: "PENDING",
      sellerState: "UNDER_REVIEW"
    }
  ]);

  const buyers = await User.insertMany(
    ["Meera Kapoor", "Arjun Rao", "Nisha Menon", "Kabir Shah", "Asha Iyer"].map((name, index) => ({
      fullName: name,
      username: `buyer${index + 1}`,
      email: `buyer${index + 1}@craftpass.demo`,
      password,
      phoneNumber: `911111111${index}`,
      role: "BUYER",
      profilePhoto: avatar(name),
      location: { country: "India", state: ["Delhi", "Karnataka", "Maharashtra", "Gujarat", "Tamil Nadu"][index] }
    }))
  );

  const products = [];
  for (let index = 0; index < craftExamples.length; index += 1) {
    const craft = craftExamples[index];
    const seller = sellers[index % sellers.length];
    const product = await Product.create({
      productId: publicId("CP"),
      sellerId: seller._id,
      name: craft.name,
      category: craft.category,
      subCategory: craft.subCategory,
      description: `${craft.name} registered with seller claim, material evidence, fair compensation details, and a tamper-evident passport hash.`,
      origin: { country: "India", state: craft.state, district: craft.district, village: craft.village },
      technique: craft.technique,
      productionDate: new Date("2026-08-10"),
      dimensions: "30 x 45 cm",
      weight: "0.8 kg",
      materials: [
        {
          materialName: craft.material,
          quantity: 20,
          unit: craft.material === "Silk" ? "meter" : "kg",
          sourceType: craft.supplier.includes("Local") ? "LOCALLY_SOURCED" : "PURCHASED",
          supplierName: craft.supplier,
          purchaseDate: new Date("2026-08-01"),
          invoiceNumber: `DEMO-${index + 101}`,
          evidenceStatus: "VERIFIED"
        }
      ],
      images: [`https://picsum.photos/seed/${encodeURIComponent(craft.name)}/900/700`],
      careInstructions: "Keep dry, dust with a soft cloth, and avoid prolonged direct sunlight.",
      pricing: {
        sellingPrice: craft.price,
        currency: "INR",
        artisanShare: Math.round(craft.price * 0.62),
        cooperativeShare: Math.round(craft.price * 0.18),
        platformShare: Math.round(craft.price * 0.12),
        otherCosts: craft.price - Math.round(craft.price * 0.62) - Math.round(craft.price * 0.18) - Math.round(craft.price * 0.12)
      },
      warranty: {
        available: true,
        duration: 6,
        unit: "MONTHS",
        startCondition: "DELIVERY",
        terms: "Repair or replacement support for workmanship issues.",
        exclusions: "Damage due to water, heat, misuse, or unauthorized alteration."
      },
      status: index === 2 ? "MANUAL_REVIEW" : "APPROVED",
      verification: {
        decision: index === 2 ? "MANUAL_REVIEW" : "APPROVE",
        confidence: index === 2 ? 67 : 89,
        summary: index === 2 ? "Manual review requested for locally sourced evidence details." : "Evidence-backed verification based on submitted demo evidence.",
        checks: [{ field: "material", status: "PASS", reason: "Seller claim has submitted support." }],
        riskFactors: index === 2 ? ["LOCAL_SOURCE_NEEDS_REVIEW"] : [],
        missingEvidence: [],
        recommendations: ["Show evidence-backed claim, not physical proof."],
        checkedAt: new Date()
      }
    });
    product.passportHash = generatePassportHash(product, seller);
    if (product.status === "APPROVED") await ensureProductQr(product, seller);
    await product.save();
    products.push(product);

    await Invoice.create({
      invoiceId: publicId("INV"),
      sellerId: seller._id,
      productId: product._id,
      invoiceNumber: `DEMO-${index + 101}`,
      supplierName: craft.supplier,
      material: craft.material,
      quantity: 20,
      unit: product.materials[0].unit,
      purchaseDate: new Date("2026-08-01"),
      documentName: "Demo sample evidence",
      documentType: "application/pdf",
      documentUrl: "https://example.com/demo-evidence-redacted.pdf",
      documentHash: `demo-hash-${index + 1}`,
      verificationStatus: "VERIFIED",
      verificationRemarks: "Seeded demo/sample evidence, not a government document.",
      verifiedBy: admin._id,
      verifiedAt: new Date()
    });
  }

  const deliveredPurchase = await Purchase.create({
    purchaseId: publicId("PUR"),
    productId: products[0]._id,
    sellerId: products[0].sellerId,
    buyerId: buyers[0]._id,
    purchaseDate: new Date("2026-08-12"),
    purchasePrice: products[0].pricing.sellingPrice,
    transactionReference: "DEMO-UPI-001",
    status: "DELIVERED",
    deliveredAt: new Date("2026-08-14"),
    warrantyStartDate: new Date("2026-08-14"),
    warrantyEndDate: new Date("2027-02-14")
  });
  await Warranty.create({
    productId: products[0]._id,
    purchaseId: deliveredPurchase._id,
    buyerId: buyers[0]._id,
    sellerId: products[0].sellerId,
    startDate: deliveredPurchase.warrantyStartDate,
    endDate: deliveredPurchase.warrantyEndDate,
    terms: products[0].warranty.terms,
    exclusions: products[0].warranty.exclusions,
    status: "ACTIVE"
  });
  await Review.create({
    productId: products[0]._id,
    sellerId: products[0].sellerId,
    buyerId: buyers[0]._id,
    purchaseId: deliveredPurchase._id,
    overallRating: 5,
    authenticityRating: 5,
    materialAccuracyRating: 4,
    qualityRating: 5,
    sellerExperienceRating: 5,
    passportMatched: true,
    materialMatched: "YES",
    comment: "The Digital Product Passport matched the product and the evidence summary was useful."
  });
  await Complaint.create({
    complaintId: publicId("CMP"),
    productId: products[1]._id,
    sellerId: products[1].sellerId,
    buyerId: buyers[1]._id,
    category: "WRONG_MATERIAL",
    description: "Demo concern: material feel did not match the claim.",
    status: "UNDER_REVIEW"
  });

  for (const product of products) {
    product.averageRating = product._id.equals(products[0]._id) ? 5 : 0;
    product.totalReviews = product._id.equals(products[0]._id) ? 1 : 0;
    product.totalPurchases = product._id.equals(products[0]._id) ? 1 : 0;
    await product.save();
  }

  for (const seller of sellers) await recalculateSellerTrustScore(seller._id);
  await createAuditLog({ action: "DEMO_DATA_SEEDED", actor: admin, entityType: "System", entityId: "seed", newState: { products: products.length } });

  console.log("Seed complete");
  console.log("Admin: admin@craftpass.demo / Password@123");
  console.log("Seller: sita@craftpass.demo / Password@123");
  console.log("Buyer: buyer1@craftpass.demo / Password@123");
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

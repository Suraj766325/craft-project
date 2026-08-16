import express from "express";
import {
  getSellerDashboard,
  getSellerProfile,
  sellerComplaints,
  sellerProducts,
  sellerPurchases,
  sellerReviews,
  sellerTrustScore,
  updateSellerProfile
} from "../controllers/sellerController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect, allowRoles("SELLER", "ADMIN"));
router.get("/dashboard", getSellerDashboard);
router.get("/profile", getSellerProfile);
router.put("/profile", upload.single("profilePhoto"), updateSellerProfile);
router.get("/products", sellerProducts);
router.get("/purchases", sellerPurchases);
router.get("/reviews", sellerReviews);
router.get("/complaints", sellerComplaints);
router.get("/trust-score", sellerTrustScore);

export default router;

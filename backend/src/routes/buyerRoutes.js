import express from "express";
import { buyerDashboard } from "../controllers/dashboardController.js";
import { buyerPurchases } from "../controllers/purchaseController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, allowRoles("BUYER", "ADMIN"));
router.get("/dashboard", buyerDashboard);
router.get("/purchases", buyerPurchases);

export default router;

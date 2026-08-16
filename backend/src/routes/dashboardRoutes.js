import express from "express";
import { buyerDashboard, marketplacePreview } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/marketplace", marketplacePreview);
router.get("/buyer", protect, allowRoles("BUYER", "ADMIN"), buyerDashboard);

export default router;

import express from "express";
import { buyerPurchases, createPurchase, getPurchase, updatePurchaseStatus } from "../controllers/purchaseController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("BUYER", "ADMIN"), createPurchase);
router.get("/buyer/list", protect, allowRoles("BUYER", "ADMIN"), buyerPurchases);
router.get("/:id", protect, getPurchase);
router.put("/:id/status", protect, allowRoles("SELLER", "ADMIN"), updatePurchaseStatus);

export default router;

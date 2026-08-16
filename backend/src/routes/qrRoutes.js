import express from "express";
import { getQr, getQrPdf } from "../controllers/qrController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/:productId", protect, allowRoles("SELLER", "ADMIN"), getQr);
router.get("/:productId/pdf", protect, allowRoles("SELLER", "ADMIN"), getQrPdf);

export default router;

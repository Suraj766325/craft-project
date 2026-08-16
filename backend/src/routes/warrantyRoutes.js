import express from "express";
import { createWarrantyClaim, getWarranty, getWarrantyClaims } from "../controllers/warrantyController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/claims", protect, getWarrantyClaims);
router.get("/:purchaseId", protect, getWarranty);
router.post("/:purchaseId/claim", protect, upload.array("images", 5), createWarrantyClaim);

export default router;

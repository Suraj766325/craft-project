import express from "express";
import { createComplaint, getComplaint, resolveComplaint, respondComplaint, updateComplaint } from "../controllers/complaintController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("BUYER", "ADMIN"), upload.array("evidence", 6), createComplaint);
router.get("/:id", protect, getComplaint);
router.put("/:id", protect, updateComplaint);
router.post("/:id/respond", protect, allowRoles("SELLER", "ADMIN"), respondComplaint);
router.post("/:id/resolve", protect, allowRoles("ADMIN"), resolveComplaint);

export default router;

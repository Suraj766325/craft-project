import express from "express";
import { getPassport, verifyPublicPassport } from "../controllers/passportController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/verify/:publicToken", optionalAuth, verifyPublicPassport);
router.get("/:productId", protect, getPassport);

export default router;

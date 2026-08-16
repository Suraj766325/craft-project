import express from "express";
import { createReview, deleteReview, productReviews, updateReview } from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, upload.array("images", 4), createReview);
router.get("/products/:productId/reviews", productReviews);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

export default router;

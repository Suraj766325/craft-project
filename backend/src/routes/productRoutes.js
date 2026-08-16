import express from "express";
import { createProduct, deleteProduct, getProduct, productVerification, submitProduct, updateProduct } from "../controllers/productController.js";
import { productReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("SELLER", "ADMIN"), upload.array("images", 8), createProduct);
router.get("/:id", protect, getProduct);
router.get("/:productId/reviews", productReviews);
router.put("/:id", protect, allowRoles("SELLER", "ADMIN"), upload.array("images", 8), updateProduct);
router.delete("/:id", protect, allowRoles("SELLER", "ADMIN"), deleteProduct);
router.post("/:id/submit", protect, allowRoles("SELLER", "ADMIN"), submitProduct);
router.get("/:id/verification", protect, productVerification);

export default router;

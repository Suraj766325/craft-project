import express from "express";
import { createInvoice, getInvoice, getProductInvoices } from "../controllers/invoiceController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, allowRoles("SELLER", "ADMIN"), upload.single("document"), createInvoice);
router.get("/product/:productId", protect, getProductInvoices);
router.get("/:id", protect, getInvoice);

export default router;

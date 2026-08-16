import express from "express";
import {
  adminDashboard,
  approveProduct,
  listAuditLogs,
  listComplaints,
  listInvoices,
  listProducts,
  listReviews,
  listSellers,
  listTrustScores,
  rejectProduct,
  requestEvidence,
  setSellerStatus,
  verifyInvoice
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, allowRoles("ADMIN"));
router.get("/dashboard", adminDashboard);
router.get("/sellers", listSellers);
router.get("/products", listProducts);
router.get("/invoices", listInvoices);
router.get("/complaints", listComplaints);
router.get("/reviews", listReviews);
router.get("/audit-logs", listAuditLogs);
router.get("/trust-scores", listTrustScores);
router.post("/sellers/:id/verify", setSellerStatus("VERIFIED"));
router.post("/sellers/:id/suspend", setSellerStatus("SUSPENDED"));
router.post("/sellers/:id/blacklist", setSellerStatus("BLACKLISTED"));
router.post("/products/:id/approve", approveProduct);
router.post("/products/:id/reject", rejectProduct);
router.post("/products/:id/request-evidence", requestEvidence);
router.post("/invoices/:id/verify", verifyInvoice("VERIFIED"));
router.post("/invoices/:id/reject", verifyInvoice("REJECTED"));

export default router;

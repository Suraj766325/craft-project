import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import passportRoutes from "./routes/passportRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import warrantyRoutes from "./routes/warrantyRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";
import buyerRoutes from "./routes/buyerRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({ origin: frontendUrl, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 80 });
const verifyLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120 });

app.get("/api/health", (req, res) => res.json({ success: true, message: "CraftPass API healthy" }));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/passport", verifyLimiter, passportRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/warranty", warrantyRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/buyer", buyerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/qr", qrRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

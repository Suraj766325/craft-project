import QRCode from "qrcode";
import { randomToken } from "../utils/hash.js";
import { uploadDataUri } from "./storageService.js";
import { createQrPdf } from "./pdfService.js";

export const ensureProductQr = async (product, seller) => {
  if (!product.publicToken) product.publicToken = randomToken(18);
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const verifyUrl = `${frontendUrl.replace(/\/$/, "")}/verify/${product.publicToken}`;
  const qrDataUri = await QRCode.toDataURL(verifyUrl, {
    width: 512,
    margin: 2,
    color: { dark: "#1f2937", light: "#ffffff" }
  });
  const qrImageUrl = await uploadDataUri(qrDataUri, `${product.productId}-qr`, "craftpass/qr");
  const qrPdfUrl = await createQrPdf(product, seller, verifyUrl, qrDataUri);

  product.qrUrl = verifyUrl;
  product.qrImageUrl = qrImageUrl;
  product.qrPdfUrl = qrPdfUrl;
  product.qrGenerated = true;
  return product;
};

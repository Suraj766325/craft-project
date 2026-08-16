import PDFDocument from "pdfkit";
import { uploadDataUri } from "./storageService.js";

export const createQrPdf = async (product, seller, verifyUrl, qrDataUri) => {
  const doc = new PDFDocument({ size: "A5", margin: 36 });
  const chunks = [];

  doc.on("data", (chunk) => chunks.push(chunk));
  const done = new Promise((resolve) => doc.on("end", resolve));

  doc.rect(0, 0, doc.page.width, doc.page.height).fill("#f8fafc");
  doc.fillColor("#111827").fontSize(20).text("Digital Product Passport", 36, 36);
  doc.fillColor("#6b7280").fontSize(10).text("Scan to verify this product", 36, 64);
  doc.moveDown();
  doc.fillColor("#111827").fontSize(16).text(product.name);
  doc.fontSize(10).fillColor("#374151").text(`Product ID: ${product.productId}`);
  doc.text(`Artisan: ${seller?.artisanDetails?.artisanName || seller?.fullName || "Artisan"}`);
  doc.text(`Authenticity Status: ${product.status}`);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-IN")}`);

  const qrBuffer = Buffer.from(qrDataUri.split(",")[1], "base64");
  doc.image(qrBuffer, 92, 172, { width: 220, height: 220 });
  doc.fillColor("#111827").fontSize(9).text(verifyUrl, 36, 420, { width: 340, align: "center" });
  doc.fillColor("#6b7280").fontSize(8).text("Evidence-backed verification based on submitted evidence. Physical material verification is not guaranteed by AI.", 36, 460, {
    width: 340,
    align: "center"
  });
  doc.end();

  await done;
  const pdfDataUri = `data:application/pdf;base64,${Buffer.concat(chunks).toString("base64")}`;
  return uploadDataUri(pdfDataUri, `${product.productId}-qr-card`, "craftpass/qr-pdf");
};

import Invoice from "../models/Invoice.js";
import Product from "../models/Product.js";
import { uploadBuffer } from "../services/storageService.js";
import { createAuditLog } from "../services/auditService.js";
import { publicId } from "../utils/hash.js";
import { required } from "../utils/validation.js";
import { sendSuccess } from "../utils/response.js";

export const createInvoice = async (req, res, next) => {
  try {
    required(req.body, ["invoiceNumber", "material"]);
    const duplicate = await Invoice.findOne({ sellerId: req.user._id, invoiceNumber: req.body.invoiceNumber });
    const upload = req.file ? await uploadBuffer(req.file, "craftpass/evidence") : null;
    const invoice = await Invoice.create({
      invoiceId: publicId("INV"),
      sellerId: req.user._id,
      productId: req.body.productId,
      invoiceNumber: req.body.invoiceNumber,
      supplierName: req.body.supplierName,
      material: req.body.material,
      quantity: Number(req.body.quantity || 0),
      unit: req.body.unit,
      purchaseDate: req.body.purchaseDate,
      documentName: upload?.originalName || req.body.documentName,
      documentType: upload?.mimeType || req.body.documentType,
      documentUrl: upload?.url,
      documentHash: upload?.documentHash,
      verificationStatus: duplicate ? "SUSPICIOUS" : "PENDING",
      verificationRemarks: duplicate ? "Duplicate invoice number for this seller was flagged." : undefined
    });
    if (req.body.productId) {
      await Product.findByIdAndUpdate(req.body.productId, {
        $set: { "materials.$[material].evidenceStatus": "AVAILABLE", "materials.$[material].invoiceId": invoice._id },
      }, { arrayFilters: [{ "material.materialName": req.body.material }] });
    }
    await createAuditLog({ action: "MATERIAL_EVIDENCE_UPLOADED", actor: req.user, entityType: "Invoice", entityId: invoice.invoiceId, newState: invoice });
    sendSuccess(res, "Material Purchase Proof / Invoice / Receipt uploaded", { invoice }, 201);
  } catch (error) {
    next(error);
  }
};

export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      const error = new Error("Invoice not found");
      error.statusCode = 404;
      throw error;
    }
    sendSuccess(res, "Invoice loaded", { invoice });
  } catch (error) {
    next(error);
  }
};

export const getProductInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ productId: req.params.productId }).sort({ createdAt: -1 });
    sendSuccess(res, "Product invoices loaded", { invoices });
  } catch (error) {
    next(error);
  }
};

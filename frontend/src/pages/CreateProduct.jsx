import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiArrowRight, FiCheck, FiFilePlus, FiSave } from "react-icons/fi";
import { api, uploadConfig } from "../services/api.js";
import { currency, percent } from "../utils/format.js";

const steps = ["Basic Product Details", "Material Details", "Material Evidence", "Product Photos", "Fair-Trade Information", "Submission"];

const initial = {
  productName: "",
  category: "",
  subCategory: "",
  productDescription: "",
  originCountry: "India",
  originState: "",
  originDistrict: "",
  originVillage: "",
  makingTechnique: "",
  productionDate: "",
  dimensions: "",
  weight: "",
  careInstructions: "",
  materialName: "Natural Cotton",
  materialQuantity: 1,
  materialUnit: "kg",
  sourceType: "PURCHASED",
  supplierName: "",
  purchaseDate: "",
  invoiceNumber: "",
  productSellingPrice: 2500,
  currency: "INR",
  artisanShare: 1500,
  cooperativeShare: 500,
  platformShare: 300,
  otherCosts: 200,
  warrantyAvailable: true,
  warrantyDuration: 6,
  warrantyUnit: "MONTHS",
  warrantyTerms: "Repair support for workmanship issues.",
  warrantyExclusions: "Water, heat, misuse, or alteration damage."
};

export default function CreateProduct() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial);
  const [images, setImages] = useState([]);
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const material = useMemo(() => ({
    materialName: form.materialName,
    quantity: Number(form.materialQuantity),
    unit: form.materialUnit,
    sourceType: form.sourceType,
    supplierName: form.supplierName,
    purchaseDate: form.purchaseDate,
    invoiceNumber: form.invoiceNumber,
    evidenceStatus: document ? "AVAILABLE" : "MISSING"
  }), [form, document]);
  const allocationTotal = Number(form.artisanShare) + Number(form.cooperativeShare) + Number(form.platformShare) + Number(form.otherCosts);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (saveAsDraft = false) => {
    setLoading(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    body.append("materials", JSON.stringify([material]));
    body.append("saveAsDraft", saveAsDraft);
    body.append("pricing", JSON.stringify({
      sellingPrice: Number(form.productSellingPrice),
      currency: form.currency,
      artisanShare: Number(form.artisanShare),
      cooperativeShare: Number(form.cooperativeShare),
      platformShare: Number(form.platformShare),
      otherCosts: Number(form.otherCosts)
    }));
    body.append("warranty", JSON.stringify({
      available: form.warrantyAvailable,
      duration: Number(form.warrantyDuration),
      unit: form.warrantyUnit,
      startCondition: "DELIVERY",
      terms: form.warrantyTerms,
      exclusions: form.warrantyExclusions
    }));
    images.forEach((file) => body.append("images", file));

    try {
      const productResponse = await api.post("/products", body, uploadConfig);
      const product = productResponse.data.data.product;
      if (document) {
        const invoiceBody = new FormData();
        invoiceBody.append("productId", product._id);
        invoiceBody.append("invoiceNumber", form.invoiceNumber || `LOCAL-${Date.now()}`);
        invoiceBody.append("supplierName", form.supplierName);
        invoiceBody.append("material", form.materialName);
        invoiceBody.append("quantity", form.materialQuantity);
        invoiceBody.append("unit", form.materialUnit);
        invoiceBody.append("purchaseDate", form.purchaseDate);
        invoiceBody.append("document", document);
        await api.post("/invoices", invoiceBody, uploadConfig);
      }
      if (!saveAsDraft) {
        await api.post(`/products/${product._id}/submit`);
      }
      toast.success(saveAsDraft ? "Draft saved" : "Submitted for AI Verification");
      navigate("/seller/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Product submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase text-turmeric">Create Digital Product Passport</p>
        <h2 className="text-3xl font-black text-ink">{steps[step]}</h2>
      </div>
      <div className="panel p-3">
        <div className="grid gap-2 md:grid-cols-6">
          {steps.map((label, index) => (
            <button type="button" key={label} onClick={() => setStep(index)} className={`rounded-md px-3 py-2 text-xs font-bold ${index === step ? "bg-leaf text-white" : "bg-stone-100 text-stone-600"}`}>
              {index + 1}. {label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <section className="panel p-6">
        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {["productName", "category", "subCategory", "originCountry", "originState", "originDistrict", "originVillage", "makingTechnique", "productionDate", "dimensions", "weight"].map((field) => (
              <label key={field}><span className="label">{field.replace(/([A-Z])/g, " $1")}</span><input className="field" type={field === "productionDate" ? "date" : "text"} value={form[field]} onChange={(e) => update(field, e.target.value)} /></label>
            ))}
            <label className="md:col-span-2"><span className="label">Product description</span><textarea className="field min-h-28" value={form.productDescription} onChange={(e) => update("productDescription", e.target.value)} /></label>
            <label className="md:col-span-2"><span className="label">Care instructions</span><textarea className="field min-h-24" value={form.careInstructions} onChange={(e) => update("careInstructions", e.target.value)} /></label>
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4 md:grid-cols-3">
            <label><span className="label">Material</span><input className="field" value={form.materialName} onChange={(e) => update("materialName", e.target.value)} /></label>
            <label><span className="label">Quantity</span><input className="field" type="number" value={form.materialQuantity} onChange={(e) => update("materialQuantity", e.target.value)} /></label>
            <label><span className="label">Unit</span><input className="field" value={form.materialUnit} onChange={(e) => update("materialUnit", e.target.value)} /></label>
            <label><span className="label">Source</span><select className="field" value={form.sourceType} onChange={(e) => update("sourceType", e.target.value)}><option>PURCHASED</option><option>LOCALLY_SOURCED</option><option>SELF_PRODUCED</option></select></label>
            <label><span className="label">Supplier</span><input className="field" value={form.supplierName} onChange={(e) => update("supplierName", e.target.value)} /></label>
            <label><span className="label">Purchase date</span><input className="field" type="date" value={form.purchaseDate} onChange={(e) => update("purchaseDate", e.target.value)} /></label>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-4 md:grid-cols-2">
            <label><span className="label">Invoice number</span><input className="field" value={form.invoiceNumber} onChange={(e) => update("invoiceNumber", e.target.value)} /></label>
            <label><span className="label">Material Purchase Proof / Invoice / Receipt</span><input className="field" type="file" accept="image/*,application/pdf" onChange={(e) => setDocument(e.target.files?.[0])} /></label>
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 md:col-span-2">
              This creates an evidence-backed claim. AI Verification does not physically prove material composition.
            </div>
          </div>
        )}
        {step === 3 && (
          <label><span className="label">Product photos</span><input className="field" type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files || []))} /></label>
        )}
        {step === 4 && (
          <div className="grid gap-4 md:grid-cols-2">
            {["productSellingPrice", "artisanShare", "cooperativeShare", "platformShare", "otherCosts"].map((field) => (
              <label key={field}><span className="label">{field.replace(/([A-Z])/g, " $1")}</span><input className="field" type="number" value={form[field]} onChange={(e) => update(field, e.target.value)} /></label>
            ))}
            <div className="rounded-md bg-stone-50 p-4 md:col-span-2">
              <p className="font-bold">Fair Compensation: {currency(form.productSellingPrice)}</p>
              <div className="mt-3 grid gap-2 md:grid-cols-4">
                {["artisanShare", "cooperativeShare", "platformShare", "otherCosts"].map((field) => <span key={field} className="rounded-md bg-white p-3 text-sm">{field.replace("Share", "")}: {percent(form[field], form.productSellingPrice)}</span>)}
              </div>
              <p className={`mt-3 text-sm font-bold ${allocationTotal === Number(form.productSellingPrice) ? "text-leaf" : "text-red-700"}`}>Allocation total: {currency(allocationTotal)}</p>
            </div>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-ink">{form.productName || "Untitled product"}</h3>
            <dl className="grid gap-3 text-sm md:grid-cols-2">
              <div><dt className="font-bold">Origin</dt><dd>{form.originVillage}, {form.originDistrict}, {form.originState}</dd></div>
              <div><dt className="font-bold">Technique</dt><dd>{form.makingTechnique}</dd></div>
              <div><dt className="font-bold">Material Evidence</dt><dd>{document ? "AVAILABLE" : "MISSING"}</dd></div>
              <div><dt className="font-bold">Fair Compensation</dt><dd>{currency(form.artisanShare)} artisan share</dd></div>
            </dl>
          </div>
        )}
      </section>

      <div className="flex flex-wrap justify-between gap-3">
        <button className="btn btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}><FiArrowLeft /> Back</button>
        <div className="flex gap-3">
          <button className="btn btn-secondary" disabled={loading} onClick={() => submit(true)}><FiSave /> Save Draft</button>
          {step < steps.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Next <FiArrowRight /></button>
          ) : (
            <button className="btn btn-primary" disabled={loading} onClick={() => submit(false)}><FiCheck /> Submit for Verification</button>
          )}
        </div>
      </div>
    </div>
  );
}

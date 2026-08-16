import { getGeminiModel } from "../config/gemini.js";

const fallbackManualReview = (message = "AI verification unavailable. Manual review required.") => ({
  decision: "MANUAL_REVIEW",
  confidence: 45,
  summary: message,
  checks: [{ field: "aiVerification", status: "WARNING", reason: message }],
  riskFactors: ["AI_UNAVAILABLE"],
  missingEvidence: [],
  recommendations: ["Admin should manually inspect seller claims and material evidence."],
  rawResponse: { fallback: true },
  checkedAt: new Date()
});

const localHeuristicReview = (product, invoices = []) => {
  const missing = [];
  const checks = [];
  for (const material of product.materials || []) {
    const needsEvidence = material.sourceType === "PURCHASED";
    const hasEvidence = invoices.some(
      (invoice) =>
        invoice.material?.toLowerCase() === material.materialName?.toLowerCase() ||
        invoice.invoiceNumber === material.invoiceNumber
    );
    if (needsEvidence && !hasEvidence) missing.push(material.materialName);
    checks.push({
      field: material.materialName,
      status: needsEvidence && !hasEvidence ? "WARNING" : "PASS",
      reason: needsEvidence && !hasEvidence ? "Purchased material lacks linked purchase evidence." : "Claim has supporting details."
    });
  }

  if (!product.name || !product.origin?.state || !product.technique) {
    missing.push("basicProductDetails");
  }

  const confidence = missing.length ? 62 : 88;
  return {
    decision: missing.length ? "MANUAL_REVIEW" : "APPROVE",
    confidence,
    summary: missing.length
      ? "Some seller claims need manual review because evidence or traceability details are incomplete."
      : "Submitted seller claims and evidence are complete enough for evidence-backed approval.",
    checks,
    riskFactors: missing.length ? ["INCOMPLETE_EVIDENCE"] : [],
    missingEvidence: missing,
    recommendations: missing.length ? ["Request missing material purchase proof."] : ["Generate public Digital Product Passport."],
    rawResponse: { localHeuristic: true },
    checkedAt: new Date()
  };
};

export const analyzeProductEvidence = async (product, invoices = []) => {
  const model = getGeminiModel();
  if (!model) return localHeuristicReview(product, invoices);

  const prompt = `
You analyze traditional craft product evidence. Never claim physical material certainty.
Return JSON only with: decision APPROVE|REJECT|MANUAL_REVIEW, confidence 0-100, summary, checks, riskFactors, missingEvidence, recommendations.

Product:
${JSON.stringify(
  {
    name: product.name,
    category: product.category,
    origin: product.origin,
    technique: product.technique,
    materials: product.materials,
    careInstructions: product.careInstructions,
    pricing: product.pricing
  },
  null,
  2
)}

Evidence summaries:
${JSON.stringify(
  invoices.map((invoice) => ({
    invoiceNumber: invoice.invoiceNumber,
    supplierName: invoice.supplierName,
    material: invoice.material,
    quantity: invoice.quantity,
    unit: invoice.unit,
    purchaseDate: invoice.purchaseDate,
    verificationStatus: invoice.verificationStatus
  })),
  null,
  2
)}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(text);
    return {
      decision: parsed.decision || "MANUAL_REVIEW",
      confidence: Number(parsed.confidence || 50),
      summary: parsed.summary || "AI Verification completed.",
      checks: parsed.checks || [],
      riskFactors: parsed.riskFactors || [],
      missingEvidence: parsed.missingEvidence || [],
      recommendations: parsed.recommendations || [],
      rawResponse: parsed,
      checkedAt: new Date()
    };
  } catch (error) {
    return fallbackManualReview(error.message);
  }
};

export const mapGeminiDecisionToStatus = (analysis) => {
  if (analysis.decision === "APPROVE" && analysis.confidence >= 75 && !analysis.riskFactors?.length) return "APPROVED";
  if (analysis.decision === "REJECT") return "REJECTED";
  return "MANUAL_REVIEW";
};

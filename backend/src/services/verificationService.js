import { sha256 } from "../utils/hash.js";

export const registerScanAndDetectRisk = async (product, req) => {
  const now = new Date();
  const sessionId = req.headers["x-session-id"] || req.headers["user-agent"]?.slice(0, 80) || "anonymous";
  product.scanLogs.push({
    timestamp: now,
    approximateRegion: req.headers["x-vercel-ip-country"] || req.headers["cf-ipcountry"] || "Unknown",
    userId: req.user?._id,
    sessionId,
    ipHash: sha256(req.ip || "unknown")
  });

  const lastHour = product.scanLogs.filter((scan) => now - scan.timestamp < 60 * 60 * 1000);
  const sameSessionRapid = lastHour.filter((scan) => scan.sessionId === sessionId).length;
  if (lastHour.length > 50 || sameSessionRapid > 15) {
    product.scanRiskStatus = "SUSPICIOUS";
  }

  await product.save();
};

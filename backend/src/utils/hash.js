import crypto from "crypto";

export const sha256 = (value) =>
  crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");

export const randomToken = (bytes = 24) => crypto.randomBytes(bytes).toString("hex");

export const publicId = (prefix) =>
  `${prefix}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

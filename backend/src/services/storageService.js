import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { cloudinary, hasCloudinaryConfig } from "../config/cloudinary.js";
import { sha256 } from "../utils/hash.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadRoot = path.resolve(__dirname, "../../uploads");

export const uploadBuffer = async (file, folder = "craftpass") => {
  if (!file) return null;
  const documentHash = sha256({
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    buffer: file.buffer.toString("base64")
  });

  if (hasCloudinaryConfig) {
    const dataUri = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: "auto"
    });
    return {
      url: result.secure_url,
      documentHash,
      publicId: result.public_id,
      originalName: file.originalname,
      mimeType: file.mimetype
    };
  }

  await fs.mkdir(uploadRoot, { recursive: true });
  const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const filePath = path.join(uploadRoot, safeName);
  await fs.writeFile(filePath, file.buffer);
  return {
    url: `/uploads/${safeName}`,
    documentHash,
    publicId: safeName,
    originalName: file.originalname,
    mimeType: file.mimetype
  };
};

export const uploadDataUri = async (dataUri, filename, folder = "craftpass") => {
  if (hasCloudinaryConfig) {
    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: "auto"
    });
    return result.secure_url;
  }

  await fs.mkdir(uploadRoot, { recursive: true });
  const extension = dataUri.startsWith("data:application/pdf") ? "pdf" : "png";
  const safeName = `${Date.now()}-${filename}.${extension}`;
  const filePath = path.join(uploadRoot, safeName);
  const base64 = dataUri.split(",")[1];
  await fs.writeFile(filePath, Buffer.from(base64, "base64"));
  return `/uploads/${safeName}`;
};

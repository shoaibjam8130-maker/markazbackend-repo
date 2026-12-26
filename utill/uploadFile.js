import multer from "multer";
import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import config from "../config/config.js";

// Cloudinary config
cloudinary.config({
  cloud_name: config.cloudinary.cloud_name,
  api_key: config.cloudinary.api_key,
  api_secret: config.cloudinary.api_secret,
});

// Multer memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const uploadFile = (fieldName = "image") => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, async (err) => {
      if (err) return res.status(400).json({ error: err.message });
      if (!req.file) return next();

      try {
        const uploadDir = path.join("public", "uploads");
        fs.mkdirSync(uploadDir, { recursive: true });

        const filePath = path.join(uploadDir, req.file.originalname);
        fs.writeFileSync(filePath, req.file.buffer);

        const result = await cloudinary.uploader.upload(filePath, { folder: "products" });
        req.fileUrl = result.secure_url;
        fs.unlinkSync(filePath);

        next();
      } catch (err) {
        console.error("Cloudinary upload failed:", err);
        res.status(500).json({ error: "Failed to upload to Cloudinary" });
      }
    });
  };
};

export default uploadFile;

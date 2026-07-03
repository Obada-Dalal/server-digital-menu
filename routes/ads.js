const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const Ad = require("../models/Ad");

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// عرض جميع الإعلانات
router.get("/", async (req, res) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 });
    res.json(ads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// إضافة إعلان جديد (صورة فقط)
router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "الرجاء رفع صورة" });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "ads", resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const ad = new Ad({ imageUrl: result.secure_url });
    await ad.save();
    res.status(201).json(ad);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// حذف إعلان بالـ id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Ad.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "الإعلان غير موجود" });
    }
    res.json({ message: "تم حذف الإعلان بنجاح" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

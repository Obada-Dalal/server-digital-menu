const express = require("express");
const router = express.Router();
const Category = require("../models/Category");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

// إعداد multer لاستخدام الذاكرة
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// عرض جميع التصنيفات
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// إضافة تصنيف
router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "الرجاء رفع صورة" });
    }

    // رفع الصورة إلى Cloudinary من buffer الملف
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "categories", // مجلد اختياري داخل Cloudinary
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      // نكتب buffer الملف إلى مجرى الرفع
      uploadStream.end(req.file.buffer);
    });

    const newCat = new Category({
      name: req.body.name,
      imageUrl: result.secure_url // رابط الصورة الآمن من Cloudinary
    });
    await newCat.save();

    res.status(201).json(newCat);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// حذف تصنيف بالاسم (بدون أي تعقيدات)
router.delete("/:name", async (req, res) => {
  try {
    const name = req.params.name;
    const deleted = await Category.findOneAndDelete({ name: name });
    if (!deleted) {
      return res.status(404).json({ error: `التصنيف "${name}" غير موجود` });
    }
    res.json({ message: `تم حذف التصنيف "${name}" بنجاح` });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: err.message });
  }
});

// تعديل تصنيف
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name;

    if (req.file) {
      // رفع الصورة الجديدة إن وجدت
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "categories",
            resource_type: "image"
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file.buffer);
      });
      updates.imageUrl = result.secure_url;
    }

    const updated = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true
    });
    if (!updated) {
      return res.status(404).json({ error: "التصنيف غير موجود" });
    }
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

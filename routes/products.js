const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const Product = require("../models/Product");

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// عرض جميع المنتجات
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// إضافة منتج جديد مع صورة
router.post("/", upload.single("image"), async (req, res) => {
  try {
    // ⬇️ أضف هذه الأسطر للتشخيص
    console.log("📥 BODY:", req.body);
    console.log("📥 FILE:", req.file ? "موجود" : "لا يوجد");
    console.log("📥 SIZES:", req.body.sizes);
    console.log("📥 INGREDIENTS:", req.body.ingredients);

    if (!req.file) {
      return res.status(400).json({ error: "الرجاء رفع صورة" });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "products", resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const productData = {
      name: req.body.name,
      price: Number(req.body.price),
      categoryName: req.body.categoryName,
      imageUrl: result.secure_url,
      ingredients: [],
      sizes: []
    };

    // معالجة المكونات
    if (req.body.ingredients) {
      try {
        productData.ingredients = JSON.parse(req.body.ingredients);
      } catch (e) {}
    }

    // معالجة الأحجام
    if (req.body.sizes) {
      try {
        productData.sizes = JSON.parse(req.body.sizes);
      } catch (e) {}
    }

    // حالة المنتج
    if (req.body.isAvailable !== undefined) {
      productData.isAvailable =
        req.body.isAvailable === "true" || req.body.isAvailable === true;
    }

    const product = new Product(productData);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// تعديل منتج
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updates = {};

    if (req.body.name) updates.name = req.body.name;
    if (req.body.price) updates.price = Number(req.body.price);
    if (req.body.categoryName) updates.categoryName = req.body.categoryName;

    // معالجة المكونات
    if (req.body.ingredients !== undefined) {
      try {
        updates.ingredients = JSON.parse(req.body.ingredients);
      } catch (e) {
        updates.ingredients = [];
      }
    }

    // معالجة الأحجام
    if (req.body.sizes !== undefined) {
      try {
        updates.sizes = JSON.parse(req.body.sizes);
      } catch (e) {
        updates.sizes = [];
      }
    }

    if (req.body.isAvailable !== undefined) {
      updates.isAvailable =
        req.body.isAvailable === "true" || req.body.isAvailable === true;
    }

    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "products", resource_type: "image" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file.buffer);
      });
      updates.imageUrl = result.secure_url;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!updated) return res.status(404).json({ error: "المنتج غير موجود" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// حذف منتج بالاسم
router.delete("/:name", async (req, res) => {
  try {
    const name = req.params.name;
    const deleted = await Product.findOneAndDelete({ name: name });
    if (!deleted) {
      return res.status(404).json({ error: `المنتج "${name}" غير موجود` });
    }
    res.json({ message: `تم حذف المنتج "${name}" بنجاح` });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  loginUser,
  registerUser,
  verifyToken
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// POST /api/auth/login - تسجيل الدخول
router.post("/login", loginUser);

// POST /api/auth/register - إنشاء حساب (للاستخدام الأول فقط)
router.post("/register", registerUser);

// GET /api/auth/verify - التحقق من التوكن
router.get("/verify", protect, verifyToken);

module.exports = router;

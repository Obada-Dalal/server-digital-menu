const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // التحقق من وجود التوكن في الهيدر
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // استخراج التوكن
      token = req.headers.authorization.split(" ")[1];

      // فك التشفير
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // إضافة المستخدم إلى الطلب
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "المستخدم غير موجود، التوكن غير صالح"
        });
      }

      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      return res.status(401).json({
        success: false,
        message: "التوكن غير صالح، يرجى تسجيل الدخول مرة أخرى"
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "غير مصرح، يرجى تسجيل الدخول"
    });
  }
};

module.exports = { protect };

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const dotenv = require("dotenv");

dotenv.config();
connectDB();

const app = express();

// ✨ CORS - يسمح للكل (لأننا ما نعرف روابط الفرونت بعد)
app.use(cors());

app.use(express.json());

app.use("/api/ads", require("./routes/ads"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));

// ✨ مهم لـ Render - health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

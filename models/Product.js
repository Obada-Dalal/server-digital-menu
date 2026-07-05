const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  imageUrl: { type: String, required: true },
  price: { type: Number, required: true },
  categoryName: { type: String, required: true, ref: "Category" },
  ingredients: { type: [String], default: [] },
  sizes: {
    type: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true }
      }
    ],
    default: []
  },
  order: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Product", productSchema);

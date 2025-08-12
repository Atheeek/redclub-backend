const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema({
  productStyle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductStyle',
    required: true,
    index: true // ✅ INDEX ADDED: Speeds up finding all inventory for a specific style
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true // ✅ INDEX ADDED: Speeds up finding all inventory for a specific branch
  },
  rentalPrice: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  variants: [{
    size: { type: String, required: true, enum: ["S", "M", "L", "XL", "XXL"] },
    stockCount: { type: Number, required: true, default: 1, min: 0 },
  }],
}, { timestamps: true });

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);
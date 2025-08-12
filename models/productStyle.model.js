const mongoose = require("mongoose");

const productStyleSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true,
    index: true // ✅ INDEX ADDED: Speeds up searching by product name
  },
  description: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    index: true // ✅ INDEX ADDED: Speeds up filtering by category
  },
  imageUrls: { 
    type: [String], 
    required: true 
  },
});

module.exports = mongoose.model("ProductStyle", productStyleSchema);
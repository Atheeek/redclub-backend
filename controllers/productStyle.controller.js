// rental-backend/controllers/productStyle.controller.js (NEW FILE)
const mongoose = require('mongoose');
const ProductStyle = require('../models/productStyle.model');

// ...
exports.createProductStyle = async (req, res) => {
  try {
    const { name, description, category } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one product image is required." });
    }
    // Get image URLs from Cloudinary response
    const imageUrls = req.files.map(file => file.path);

    const newStyle = await ProductStyle.create({ name, description, category, imageUrls });
    res.status(201).json({ status: 'success', data: newStyle });
  } catch (error) {
    // ... error handling
  }
};


exports.updateProductStyle = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, category } = req.body;
        
        const updateData = { name, description, category };

        // If new images are uploaded, handle them
        if (req.files && req.files.length > 0) {
            updateData.imageUrls = req.files.map(file => 
                `${req.protocol}://${req.get("host")}/uploads/${file.filename}`
            );
            // You might want to delete old images from the server here
        }

        const updatedStyle = await ProductStyle.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
        if (!updatedStyle) return res.status(404).json({ message: 'Product style not found.' });

        res.status(200).json({ status: 'success', data: updatedStyle });
    } catch (error) {
        res.status(400).json({ message: 'Error updating product style', error: error.message });
    }
};
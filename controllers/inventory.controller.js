const InventoryItem = require('../models/inventoryItem.model');
const mongoose = require('mongoose');
// For a Staff member to get inventory for THEIR branch
exports.getMyBranchInventory = async (req, res) => {
  try {
    const inventory = await InventoryItem.find({ branch: req.user.branch })
      .populate({ path: 'productStyle', select: 'name category imageUrls' })
      .populate({ path: 'branch', select: 'name' });
    
    res.status(200).json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory', error: error.message });
  }
};

// Add functions here for creating, updating, and deleting inventory items.
// Always remember to check the user's branch for authorization.
// For example:
exports.createInventoryItem = async (req, res) => {
    try {
        const newItemData = { ...req.body, branch: req.user.branch }; // Auto-assign branch
        const newItem = await InventoryItem.create(newItemData);
        res.status(201).json(newItem);
    } catch (error) {
        res.status(500).json({ message: 'Error creating item', error: error.message });
    }
};

// Add this function to inventory.controller.js

exports.updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await InventoryItem.findById(id);
    if (!item) return res.status(404).json({ message: 'Inventory item not found.' });

    // Security Check: Use the .equals() method for reliable ID comparison
    if (!item.branch.equals(req.user.branch._id)) {
      return res.status(403).json({ message: 'You are not authorized to edit items from this branch.' });
    }

    const updatedItem = await InventoryItem.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    res.status(200).json({ status: 'success', data: updatedItem });
  } catch (error) {
    res.status(400).json({ message: 'Error updating inventory item', error: error.message });
  }
};

exports.deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await InventoryItem.findById(id);
    if (!item) return res.status(404).json({ message: 'Inventory item not found.' });

    // Security Check: Use the .equals() method for reliable ID comparison
    if (!item.branch.equals(req.user.branch._id)) {
      return res.status(403).json({ message: 'You are not authorized to delete items from this branch.' });
    }

    await InventoryItem.findByIdAndDelete(id);
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting inventory item', error: error.message });
  }
};
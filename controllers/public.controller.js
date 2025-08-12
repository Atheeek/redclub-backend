const ProductStyle = require('../models/productStyle.model');
const InventoryItem = require('../models/inventoryItem.model');

// ✅ UPDATED: Get all unique product styles with their pricing info
const mongoose = require('mongoose'); // Import mongoose to use ObjectId

exports.getAllProductStyles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    // --- Build the initial match stage for ProductStyle ---
    const styleMatch = {};
    if (req.query.categories) {
      styleMatch.category = { $in: req.query.categories.split(',') };
    }
    if (req.query.search) {
      styleMatch.name = { $regex: req.query.search, $options: 'i' };
    }

    // --- Build the match stage for the Inventory (after lookup) ---
    const inventoryMatch = {};
    if (req.query.branches) {
      // Convert comma-separated string of IDs to MongoDB ObjectIDs
      const branchIds = req.query.branches.split(',').map(id => new mongoose.Types.ObjectId(id));
      inventoryMatch['inventory.branch'] = { $in: branchIds };
    }

    // --- Sort Logic ---
    const sortStage = {};
    if (req.query.sort === 'price-asc') sortStage['minPrice'] = 1;
    else if (req.query.sort === 'price-desc') sortStage['minPrice'] = -1;
    else if (req.query.sort === 'name-desc') sortStage.name = -1;
    else sortStage.name = 1;

    // --- Aggregation Pipeline ---
    const aggregation = [
      { $match: styleMatch },
      {
        $lookup: {
          from: 'inventoryitems',
          localField: '_id',
          foreignField: 'productStyle',
          as: 'inventory'
        }
      },
      // Only keep styles that have at least one inventory item
      { $match: { 'inventory.0': { $exists: true } } }, 
      // Add a new field for the minimum price to sort by
      { $addFields: { minPrice: { $min: '$inventory.rentalPrice' } } },
      // Apply the branch filter if it exists
      { $match: inventoryMatch },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit }
    ];

    // We need a separate pipeline to get the total count for pagination
    const countPipeline = [
        { $match: styleMatch },
        { $lookup: { from: 'inventoryitems', localField: '_id', foreignField: 'productStyle', as: 'inventory' }},
        { $match: { 'inventory.0': { $exists: true } } },
        { $match: inventoryMatch },
        { $count: 'totalItems' }
    ];

    const totalStylesResult = await ProductStyle.aggregate(countPipeline);
    const totalItems = totalStylesResult[0]?.totalItems || 0;
    
    const stylesWithInventory = await ProductStyle.aggregate(aggregation);

    res.status(200).json({
      data: stylesWithInventory,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems: totalItems,
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Error fetching product styles', error: error.message });
  }
};


// This function remains the same as it already fetches both style and inventory
exports.getProductStyleDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const style = await ProductStyle.findById(id);
    if (!style) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const inventory = await InventoryItem.find({ productStyle: id })
      .populate({ path: 'branch', select: 'name address' });

    res.status(200).json({ style, inventory });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product details', error: error.message });
  }
};

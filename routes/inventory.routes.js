const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventory.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Protect all routes below, and only allow Staff or Admin
router.use(authMiddleware.protect, authMiddleware.restrictTo('Staff', 'Admin'));

// This route gets the inventory for the logged-in staff member's specific branch
router.get('/', inventoryController.getMyBranchInventory);
router.post('/', inventoryController.createInventoryItem);

// You will add routes for updating/deleting here, e.g., router.delete('/:id', ...)
router.route('/:id')
 .put(inventoryController.updateInventoryItem)
  .delete(inventoryController.deleteInventoryItem);

//   router.route('/:id')
//   .put(inventoryController.updateInventoryItem)
//   .delete(inventoryController.deleteInventoryItem);


module.exports = router;

// rental-backend/routes/public.routes.js

const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');

// This route gets all the product designs for the main grid view
// It must be connected to the 'getAllProductStyles' function
router.get('/styles', publicController.getAllProductStyles);

// This route gets a single design and all its branch availability
// It must be connected to the 'getProductStyleDetails' function
router.get('/styles/:id', publicController.getProductStyleDetails);

module.exports = router;
const express = require('express');
const router = express.Router();
const productStyleController = require('../controllers/productStyle.controller');
const authMiddleware = require('../middleware/auth.middleware');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer to use Cloudinary for storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'redclub_products', // A folder name in your Cloudinary account
    allowed_formats: ['jpeg', 'png', 'jpg', 'webp'],
  },
});

const upload = multer({ storage: storage });

router.use(authMiddleware.protect, authMiddleware.restrictTo('Staff', 'Admin'));

// This route now uses the Cloudinary upload middleware
router.post('/', upload.array('images', 5), productStyleController.createProductStyle);

module.exports = router;
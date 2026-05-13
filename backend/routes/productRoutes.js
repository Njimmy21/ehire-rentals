// routes/productRoutes.js
// E-HIRE - Product Routes

'use strict';

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = `product-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const isValid = allowed.test(path.extname(file.originalname).toLowerCase());
    isValid ? cb(null, true) : cb(new Error('Only image files allowed'));
  },
});

// GET /api/products (public)
router.get('/', getAllProducts);

// GET /api/products/:id (public)
router.get('/:id', getProduct);

// POST /api/products (renter only)
router.post('/', protect, authorize('RENTER'), upload.array('images', 5), createProduct);

// PUT /api/products/:id (renter only)
router.put('/:id', protect, authorize('RENTER'), updateProduct);

// DELETE /api/products/:id (renter only)
router.delete('/:id', protect, authorize('RENTER'), deleteProduct);

module.exports = router;
// controllers/productController.js
// E-HIRE - Product Controller
// Handles: Get all, Get one, Create, Update, Delete products

'use strict';

const { Product, User } = require('../models');
const { Op } = require('sequelize');

// ── GET ALL PRODUCTS (Public) ───────────────────────────────
/**
 * GET /api/products
 * Returns all available products with optional filters
 */
const getAllProducts = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      location,
      search,
    } = req.query;

    // Build filter conditions
    const where = { isAvailable: true };

    if (category) where.category = category;
    if (location) where.location = { [Op.iLike]: `%${location}%` };
    if (minPrice || maxPrice) {
      where.pricePerDay = {};
      if (minPrice) where.pricePerDay[Op.gte] = minPrice;
      if (maxPrice) where.pricePerDay[Op.lte] = maxPrice;
    }
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const products = await Product.findAll({
      where,
      include: [{
        model: User,
        as: 'renter',
        attributes: ['userId', 'fullName', 'trustScore'],
      }],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch products.',
      error: error.message,
    });
  }
};

// ── GET SINGLE PRODUCT ──────────────────────────────────────
/**
 * GET /api/products/:id
 */
const getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'renter',
        attributes: ['userId', 'fullName', 'trustScore', 'phone'],
      }],
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({ success: true, data: product });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch product.',
      error: error.message,
    });
  }
};

// ── CREATE PRODUCT (Renter only) ────────────────────────────
/**
 * POST /api/products
 */
const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      pricePerDay,
      penaltyRatePerDay,
      location,
    } = req.body;

    // Handle uploaded images
    const images = req.files
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];

    const product = await Product.create({
      renterId: req.user.userId,
      title,
      description,
      category,
      pricePerDay,
      penaltyRatePerDay: penaltyRatePerDay || 0,
      location,
      images,
    });

    return res.status(201).json({
      success: true,
      message: 'Product listed successfully!',
      data: product,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create product.',
      error: error.message,
    });
  }
};

// ── UPDATE PRODUCT ──────────────────────────────────────────
/**
 * PUT /api/products/:id
 */
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Only the renter who owns it can update
    if (product.renterId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own products.',
      });
    }

    await product.update(req.body);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully!',
      data: product,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update product.',
      error: error.message,
    });
  }
};

// ── DELETE PRODUCT ──────────────────────────────────────────
/**
 * DELETE /api/products/:id
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.renterId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own products.',
      });
    }

    await product.destroy();

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete product.',
      error: error.message,
    });
  }
};

module.exports = {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
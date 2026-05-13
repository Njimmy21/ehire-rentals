// server.js
// E-HIRE Rentals Management System — Main Server Entry Point
// Following Google JavaScript Style Guide

'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes    = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const rentalRoutes  = require('./routes/rentalRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/rentals',  rentalRoutes);

// ── Health Check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 E-HIRE Rentals API is running!',
    version: '1.0.0',
  });
});

// ── Start Server ─────────────────────────────────────────────
const startServer = async () => {
  try {
    // Connect to database and sync all models
    await sequelize.authenticate();
    console.log('✅ Database connected successfully!');

    await sequelize.sync({ alter: true });
    console.log('✅ All database tables created/updated!');

    app.listen(PORT, () => {
      console.log(`🚀 E-HIRE Server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
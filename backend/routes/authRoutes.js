// routes/authRoutes.js
// E-HIRE - Authentication Routes

'use strict';

const express = require('express');
const router = express.Router();
const { register, verifyOTP, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/verify-otp
router.post('/verify-otp', verifyOTP);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me (protected)
router.get('/me', protect, getMe);

module.exports = router;
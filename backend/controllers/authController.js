// controllers/authController.js
// E-HIRE - Authentication Controller
// Handles: Register, Verify OTP, Login

'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { sendOTPEmail } = require('../services/emailService');

/**
 * Generates a JWT token for a user
 * @param {number} userId
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

/**
 * Generates a 6-digit OTP
 * @returns {string} 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ── REGISTER ────────────────────────────────────────────────
/**
 * POST /api/auth/register
 * Registers a new user and sends OTP to email
 */
const register = async (req, res) => {
  try {
    const { fullName, email, phone, password, role, momoNumber } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = await User.create({
      fullName,
      email,
      phone,
      passwordHash: password, // Will be hashed by beforeCreate hook
      role: role || 'CUSTOMER',
      momoNumber: momoNumber || null,
      otpCode: otp,
      otpExpires,
    });

    
    // Send OTP email
    try {
      await sendOTPEmail(email, otp, fullName);
    } catch (emailError) {
      console.log('OTP Code (email failed):', otp);
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email for the OTP code.',
      data: {
        userId: user.userId,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Registration failed.',
      error: error.message,
    });
  }
};

// ── VERIFY OTP ──────────────────────────────────────────────
/**
 * POST /api/auth/verify-otp
 * Verifies the OTP and activates the account
 */
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Check if OTP is correct
    if (user.otpCode !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code. Please try again.',
      });
    }

    // Check if OTP has expired
    if (new Date() > user.otpExpires) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      });
    }

    // Activate account
    await user.update({
      isVerified: true,
      otpCode: null,
      otpExpires: null,
    });

    // Generate token
    const token = generateToken(user.userId);

    return res.status(200).json({
      success: true,
      message: 'Account verified successfully! Welcome to E-HIRE.',
      token,
      data: {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'OTP verification failed.',
      error: error.message,
    });
  }
};

// ── LOGIN ───────────────────────────────────────────────────
/**
 * POST /api/auth/login
 * Logs in a verified user
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Check if account is verified
    if (!user.isVerified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email first.',
      });
    }

    // Check password
    const isValid = await user.isPasswordValid(password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate token
    const token = generateToken(user.userId);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      data: {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        trustScore: user.trustScore,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Login failed.',
      error: error.message,
    });
  }
};

// ── GET CURRENT USER ────────────────────────────────────────
/**
 * GET /api/auth/me
 * Returns the currently logged in user
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      userId: req.user.userId,
      fullName: req.user.fullName,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      isVerified: req.user.isVerified,
      trustScore: req.user.trustScore,
      momoNumber: req.user.momoNumber,
    },
  });
};

module.exports = { register, verifyOTP, login, getMe };
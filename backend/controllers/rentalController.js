// controllers/rentalController.js
// E-HIRE - Rental Order Controller

'use strict';

const { RentalOrder, Product, Payment, User } = require('../models');
const { sendPaymentConfirmationEmail } = require('../services/emailService');

// ── CALCULATE PRICE ─────────────────────────────────────────
/**
 * POST /api/rentals/calculate
 * Calculates rental cost before booking
 */
const calculatePrice = async (req, res) => {
  try {
    const { productId, rentalDays } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (!product.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently not available for rent.',
      });
    }

    // Core pricing formula
    const totalCost = (product.pricePerDay * rentalDays).toFixed(2);

    return res.status(200).json({
      success: true,
      data: {
        productTitle: product.title,
        pricePerDay: product.pricePerDay,
        rentalDays,
        totalCost,
        momoNumber: product.renter
          ? product.renter.momoNumber
          : 'Contact renter for MoMo number',
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Price calculation failed.',
      error: error.message,
    });
  }
};

// ── CREATE ORDER ────────────────────────────────────────────
/**
 * POST /api/rentals
 * Customer creates a rental order
 */
const createOrder = async (req, res) => {
  try {
    const { productId, rentalDays } = req.body;

    const product = await Product.findByPk(productId, {
      include: [{ model: User, as: 'renter', attributes: ['momoNumber'] }],
    });

    if (!product || !product.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Product not available.',
      });
    }

    const totalCost = (product.pricePerDay * rentalDays).toFixed(2);

    const order = await RentalOrder.create({
      customerId: req.user.userId,
      productId,
      rentalDays,
      totalCost,
      status: 'PENDING',
    });

    return res.status(201).json({
      success: true,
      message: 'Order created! Please complete your MoMo payment.',
      data: {
        orderId: order.orderId,
        totalCost,
        rentalDays,
        momoNumber: product.renter?.momoNumber || 'N/A',
        productTitle: product.title,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create order.',
      error: error.message,
    });
  }
};

// ── SUBMIT PAYMENT PROOF ────────────────────────────────────
/**
 * POST /api/rentals/:id/payment-proof
 * Customer submits MoMo payment proof
 */
const submitPaymentProof = async (req, res) => {
  try {
    const { momoNumber, payerName } = req.body;
    const order = await RentalOrder.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Create payment record
    await Payment.create({
      orderId: order.orderId,
      momoNumber,
      payerName,
      amount: order.totalCost,
      status: 'PENDING',
    });

    return res.status(200).json({
      success: true,
      message: 'Payment proof submitted! Waiting for renter confirmation.',
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to submit payment proof.',
      error: error.message,
    });
  }
};

// ── RENTER CONFIRMS PAYMENT ─────────────────────────────────
/**
 * PUT /api/rentals/:id/confirm-payment
 * Renter confirms they received the MoMo payment
 */
const confirmPayment = async (req, res) => {
  try {
    const order = await RentalOrder.findByPk(req.params.id, {
      include: [
        { model: Payment, as: 'payment' },
        { model: Product, as: 'product' },
        { model: User, as: 'customer' },
      ],
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Update payment status
    await order.payment.update({
      status: 'CONFIRMED',
      confirmedAt: new Date(),
    });

    // Update order status
    await order.update({ status: 'PAID' });

    // Send confirmation email to customer
    await sendPaymentConfirmationEmail(
      order.customer.email,
      order.customer.fullName,
      {
        productTitle: order.product.title,
        rentalDays: order.rentalDays,
        totalCost: order.totalCost,
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Payment confirmed! Please hand over the product to the customer.',
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to confirm payment.',
      error: error.message,
    });
  }
};

// ── CUSTOMER CONFIRMS ITEM RECEIVED ────────────────────────
/**
 * PUT /api/rentals/:id/confirm-receipt
 * Customer confirms they received the item — starts countdown
 */
const confirmReceipt = async (req, res) => {
  try {
    const order = await RentalOrder.findByPk(req.params.id);

    if (!order || order.customerId !== req.user.userId) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + order.rentalDays * 24 * 60 * 60 * 1000
    );

    await order.update({
      status: 'ACTIVE',
      startDate,
      endDate,
      itemConfirmedAt: startDate,
    });

    // Mark product as unavailable
    await Product.update(
      { isAvailable: false },
      { where: { productId: order.productId } }
    );

    // Calculate seconds remaining
    const secondsRemaining = Math.floor(
      (endDate - startDate) / 1000
    );

    return res.status(200).json({
      success: true,
      message: 'Item receipt confirmed! Your rental countdown has started.',
      data: {
        startDate,
        endDate,
        secondsRemaining,
        rentalDays: order.rentalDays,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to confirm receipt.',
      error: error.message,
    });
  }
};

// ── GET MY ORDERS ───────────────────────────────────────────
/**
 * GET /api/rentals/my-orders
 * Returns all orders for logged in customer
 */
const getMyOrders = async (req, res) => {
  try {
    const orders = await RentalOrder.findAll({
      where: { customerId: req.user.userId },
      include: [
        { model: Product, as: 'product' },
        { model: Payment, as: 'payment' },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch orders.',
      error: error.message,
    });
  }
};

module.exports = {
  calculatePrice,
  createOrder,
  submitPaymentProof,
  confirmPayment,
  confirmReceipt,
  getMyOrders,
};
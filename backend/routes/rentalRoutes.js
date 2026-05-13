// routes/rentalRoutes.js
// E-HIRE - Rental Routes

'use strict';

const express = require('express');
const router = express.Router();
const {
  calculatePrice,
  createOrder,
  submitPaymentProof,
  confirmPayment,
  confirmReceipt,
  getMyOrders,
} = require('../controllers/rentalController');
const { protect, authorize } = require('../middleware/auth');

// POST /api/rentals/calculate (customer)
router.post('/calculate', protect, authorize('CUSTOMER'), calculatePrice);

// POST /api/rentals (customer creates order)
router.post('/', protect, authorize('CUSTOMER'), createOrder);

// POST /api/rentals/:id/payment-proof (customer submits proof)
router.post('/:id/payment-proof', protect, authorize('CUSTOMER'), submitPaymentProof);

// PUT /api/rentals/:id/confirm-payment (renter confirms)
router.put('/:id/confirm-payment', protect, authorize('RENTER'), confirmPayment);

// PUT /api/rentals/:id/confirm-receipt (customer confirms item received)
router.put('/:id/confirm-receipt', protect, authorize('CUSTOMER'), confirmReceipt);

// GET /api/rentals/my-orders (customer)
router.get('/my-orders', protect, authorize('CUSTOMER'), getMyOrders);

module.exports = router;
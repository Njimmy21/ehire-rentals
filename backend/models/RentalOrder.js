// models/RentalOrder.js
// E-HIRE - Rental Order Model

'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RentalOrder = sequelize.define('RentalOrder', {
  orderId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  customerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  rentalDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  totalCost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM(
      'PENDING',
      'PAID',
      'ACTIVE',
      'COMPLETED',
      'OVERDUE',
      'DISPUTED',
      'CANCELLED'
    ),
    defaultValue: 'PENDING',
  },
  itemConfirmedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  isExtended: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'rental_orders',
  timestamps: true,
});

module.exports = RentalOrder;
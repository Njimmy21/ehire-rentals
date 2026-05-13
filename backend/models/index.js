// models/index.js
// E-HIRE - Connect all models and define relationships

'use strict';

const sequelize = require('../config/database');
const User = require('./User');
const Product = require('./Product');
const RentalOrder = require('./RentalOrder');
const Payment = require('./Payment');

// ── Relationships ──────────────────────────────────────────
// A Renter (User) can have many Products
User.hasMany(Product, { foreignKey: 'renterId', as: 'products' });
Product.belongsTo(User, { foreignKey: 'renterId', as: 'renter' });

// A Customer (User) can have many RentalOrders
User.hasMany(RentalOrder, { foreignKey: 'customerId', as: 'orders' });
RentalOrder.belongsTo(User, { foreignKey: 'customerId', as: 'customer' });

// A Product can have many RentalOrders
Product.hasMany(RentalOrder, { foreignKey: 'productId', as: 'orders' });
RentalOrder.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// A RentalOrder has one Payment
RentalOrder.hasOne(Payment, { foreignKey: 'orderId', as: 'payment' });
Payment.belongsTo(RentalOrder, { foreignKey: 'orderId', as: 'order' });

module.exports = { sequelize, User, Product, RentalOrder, Payment };
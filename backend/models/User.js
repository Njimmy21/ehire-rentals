// models/User.js
// E-HIRE - User Model (Customers, Renters, Admins)

'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('CUSTOMER', 'RENTER', 'ADMIN'),
    defaultValue: 'CUSTOMER',
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  trustScore: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00,
  },
  momoNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  otpCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  otpExpires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'users',
  timestamps: true,
});

// Hash password before saving to database
User.beforeCreate(async (user) => {
  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
});

// Method to check if password is correct
User.prototype.isPasswordValid = async function(password) {
  return await bcrypt.compare(password, this.passwordHash);
};

module.exports = User;
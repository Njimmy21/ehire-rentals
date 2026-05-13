// config/database.js
// E-HIRE - Database connection configuration using Sequelize ORM
// Follows Google JavaScript Style Guide

'use strict';

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create Sequelize instance with PostgreSQL connection
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false, // Disable SQL query logging in console
    pool: {
      max: 10,     // Maximum number of connections
      min: 0,      // Minimum number of connections
      acquire: 30000, // Max time (ms) to get a connection
      idle: 10000,    // Time (ms) before releasing idle connection
    },
  }
);

module.exports = sequelize;
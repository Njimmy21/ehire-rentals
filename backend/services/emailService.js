// services/emailService.js
// E-HIRE - Email Service for OTP and Notifications

'use strict';

const nodemailer = require('nodemailer');
require('dotenv').config();

// Create email transporter using Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends OTP verification email to user
 * @param {string} email - Recipient email address
 * @param {string} otp - The 6-digit OTP code
 * @param {string} fullName - Recipient full name
 */
const sendOTPEmail = async (email, otp, fullName) => {
  const mailOptions = {
    from: `"E-HIRE Rentals" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'E-HIRE — Verify Your Account (OTP Code)',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1F4E79; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">E-HIRE RENTALS</h1>
          <p style="color: #00B0F0; margin: 5px 0;">Smart Rental Platform — Rwanda</p>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #1F4E79;">Hello, ${fullName}!</h2>
          <p>Thank you for registering on E-HIRE. Use the OTP below to verify your account:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="
              font-size: 42px;
              font-weight: bold;
              letter-spacing: 12px;
              color: #1F4E79;
              background: #D6E4F0;
              padding: 16px 32px;
              border-radius: 8px;
            ">${otp}</span>
          </div>
          <p style="color: #666;">This OTP expires in <strong>10 minutes</strong>.</p>
          <p style="color: #666;">If you did not create an account, please ignore this email.</p>
        </div>
        <div style="background: #1F4E79; padding: 16px; text-align: center;">
          <p style="color: #aaa; margin: 0; font-size: 12px;">
            E-HIRE Rentals Management System — Kigali, Rwanda
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Sends payment confirmation notification
 * @param {string} email - Recipient email
 * @param {string} fullName - Recipient name
 * @param {object} orderDetails - Order information
 */
const sendPaymentConfirmationEmail = async (email, fullName, orderDetails) => {
  const mailOptions = {
    from: `"E-HIRE Rentals" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'E-HIRE — Payment Confirmed! Rental Started',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1F4E79; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">E-HIRE RENTALS</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #1E7145;">✅ Payment Confirmed!</h2>
          <p>Hello <strong>${fullName}</strong>,</p>
          <p>Your payment has been confirmed by the renter. Here are your rental details:</p>
          <table style="width:100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #D6E4F0;">
              <td style="padding: 10px; font-weight: bold;">Product</td>
              <td style="padding: 10px;">${orderDetails.productTitle}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold;">Rental Days</td>
              <td style="padding: 10px;">${orderDetails.rentalDays} days</td>
            </tr>
            <tr style="background: #D6E4F0;">
              <td style="padding: 10px; font-weight: bold;">Total Cost</td>
              <td style="padding: 10px;">RWF ${orderDetails.totalCost}</td>
            </tr>
          </table>
          <p>Please confirm receipt of the item in the E-HIRE app to start your countdown timer.</p>
        </div>
        <div style="background: #1F4E79; padding: 16px; text-align: center;">
          <p style="color: #aaa; margin: 0; font-size: 12px;">E-HIRE Rentals — Kigali, Rwanda</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail, sendPaymentConfirmationEmail };
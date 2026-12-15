//src/config/email.js

const nodemailer = require("nodemailer");
const { default: config } = require("./config");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,

  auth: {
    user: config.EMAIL_USER,
    pass: config.EMAIL_PASS,
  },
});

module.exports = transporter;
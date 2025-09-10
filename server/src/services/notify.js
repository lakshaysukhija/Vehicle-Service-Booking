const twilio = require('twilio');
const nodemailer = require('nodemailer');
const config = require('../config/env');

function getTwilioClient() {
  if (!config.twilio.accountSid || !config.twilio.authToken) return null;
  return twilio(config.twilio.accountSid, config.twilio.authToken);
}

function getTransporter() {
  if (!config.smtp.host) return null;
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  });
}

async function sendSMS(to, body) {
  const client = getTwilioClient();
  if (!client || !config.twilio.fromNumber || !to) return;
  await client.messages.create({ from: config.twilio.fromNumber, to, body });
}

async function sendEmail(to, subject, html) {
  const transporter = getTransporter();
  if (!transporter || !to) return;
  await transporter.sendMail({ from: config.smtp.from, to, subject, html });
}

async function onBookingCreated(connection, bookingId) {
  const [rows] = await connection.query(
    `SELECT b.id, s.start_time, c.name, c.phone, c.email
     FROM bookings b JOIN customers c ON c.id = b.customer_id JOIN slots s ON s.id = b.slot_id
     WHERE b.id = ?`, [bookingId]
  );
  if (!rows.length) return;
  const i = rows[0];
  const text = `Hi ${i.name}, your booking #${i.id} is scheduled for ${new Date(i.start_time).toLocaleString()}.`;
  await Promise.all([ sendSMS(i.phone, text), sendEmail(i.email, 'Booking Confirmed', `<p>${text}</p>`) ]);
}

async function onBookingStatusUpdated(connection, bookingId, status) {
  const [rows] = await connection.query(
    `SELECT b.id, c.name, c.phone, c.email FROM bookings b JOIN customers c ON c.id = b.customer_id WHERE b.id = ?`, [bookingId]
  );
  if (!rows.length) return;
  const i = rows[0];
  const text = `Hi ${i.name}, your booking #${i.id} status is now: ${status}.`;
  await Promise.all([ sendSMS(i.phone, text), sendEmail(i.email, 'Booking Status', `<p>${text}</p>`) ]);
}

module.exports = { sendSMS, sendEmail, onBookingCreated, onBookingStatusUpdated };

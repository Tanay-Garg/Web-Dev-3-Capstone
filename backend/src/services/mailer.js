const nodemailer = require('nodemailer');

async function sendOrderUpdateEmail({ email, name, order }) {
  if (!process.env.SMTP_HOST || !email) return;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'OneStop Mart <hello@onestopmart.local>',
    to: email,
    subject: `OneStop Mart order update #${String(order._id).slice(-6).toUpperCase()}`,
    text: `Hi ${name}, your OneStop Mart order is now ${order.status}. Order total: ₹${order.total.toLocaleString('en-IN')}.`
  });
}

module.exports = { sendOrderUpdateEmail };

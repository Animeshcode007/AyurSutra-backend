const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

transporter.verify().then(() => {
    console.log('SMTP transporter ready');
}).catch(err => {
    console.warn('SMTP transporter not ready (check env). Error:', err.message);
});

module.exports = transporter;

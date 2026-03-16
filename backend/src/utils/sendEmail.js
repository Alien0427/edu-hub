const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Basic Nodemailer setup with generic SMTP configuration
    // For Production, use services like SendGrid, Mailgun, or Amazon SES
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
        port: process.env.EMAIL_PORT || 2525,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: 'EduHub Support <support@eduhub.com>',
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

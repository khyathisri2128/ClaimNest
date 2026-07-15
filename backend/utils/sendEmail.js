const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false // avoids certificate validation issues on some networks
    }
  });

  const mailOptions = {
    from: `"ClaimNest Support" <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  console.log(`[EMAIL SENT] To: ${options.email} | Subject: ${options.subject} | Message: ${options.message}`);

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

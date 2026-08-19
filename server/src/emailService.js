const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const enviarCodigoOTP = async (email, nombre, codigo) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: '🔐 Código de verificación — ImpulsaProd',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <div style="background-color: #1F3F5D; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">🚀 ImpulsaProd</h1>
          <p style="color: #a0c4e8; margin: 5px 0 0 0;">Sistema de Gestión para Emprendedores</p>
        </div>
        <div style="background-color: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1F3F5D;">Hola, ${nombre} 👋</h2>
          <p style="color: #666;">Tu código de verificación para acceder a ImpulsaProd es:</p>
          <div style="background-color: #1F3F5D; color: white; font-size: 36px; font-weight: bold; text-align: center; padding: 20px; border-radius: 10px; letter-spacing: 8px; margin: 20px 0;">
            ${codigo}
          </div>
          <p style="color: #666; font-size: 14px;">⏱ Este código expira en <strong>10 minutos</strong>.</p>
          <p style="color: #666; font-size: 14px;">Si no solicitaste este código, ignora este mensaje.</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="color: #999; font-size: 12px; text-align: center;">ImpulsaProd v2.0 — Sistema de Gestión para Emprendedores</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { enviarCodigoOTP };
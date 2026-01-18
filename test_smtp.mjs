import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_SECURE = process.env.SMTP_SECURE === 'true';
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER;
const SMTP_FROM_NAME = process.env.SMTP_FROM_NAME || 'TourFame.com';

console.log('=== SMTP 測試 ===');
console.log('Host:', SMTP_HOST);
console.log('Port:', SMTP_PORT);
console.log('Secure:', SMTP_SECURE);
console.log('User:', SMTP_USER);
console.log('From:', `"${SMTP_FROM_NAME}" <${SMTP_FROM}>`);
console.log('');

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

console.log('正在驗證 SMTP 連接...');
try {
  await transporter.verify();
  console.log('✅ SMTP 連接成功！');
  
  console.log('');
  console.log('正在發送測試郵件到', SMTP_USER, '...');
  const info = await transporter.sendMail({
    from: `"${SMTP_FROM_NAME}" <${SMTP_FROM}>`,
    to: SMTP_USER,
    subject: 'SMTP 測試郵件',
    text: '這是一封測試郵件，用於驗證 SMTP 設定是否正確。',
    html: '<p>這是一封測試郵件，用於驗證 SMTP 設定是否正確。</p>',
  });
  
  console.log('✅ 測試郵件發送成功！');
  console.log('Message ID:', info.messageId);
} catch (error) {
  console.error('❌ SMTP 測試失敗:', error.message);
  if (error.code) console.error('錯誤代碼:', error.code);
  if (error.response) console.error('伺服器回應:', error.response);
}

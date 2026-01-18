import dotenv from 'dotenv';
dotenv.config();

console.log('=== SMTP 環境變數檢查 ===');
console.log('SMTP_HOST:', process.env.SMTP_HOST || '未設定');
console.log('SMTP_PORT:', process.env.SMTP_PORT || '未設定');
console.log('SMTP_SECURE:', process.env.SMTP_SECURE || '未設定');
console.log('SMTP_USER:', process.env.SMTP_USER || '未設定');
console.log('SMTP_PASS:', process.env.SMTP_PASS ? '已設定 (隱藏)' : '未設定');
console.log('SMTP_FROM:', process.env.SMTP_FROM || '未設定');
console.log('SMTP_FROM_NAME:', process.env.SMTP_FROM_NAME || '未設定');

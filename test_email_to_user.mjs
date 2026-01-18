import { sendPasswordResetEmail } from './server/_core/email.ts';

const testEmail = 'tourfame.test@gmail.com';
const resetToken = 'test-token-' + Date.now();
const userName = '測試用戶';

console.log('=== 發送測試郵件 ===');
console.log('收件人:', testEmail);
console.log('重設 Token:', resetToken);
console.log('');

const result = await sendPasswordResetEmail(testEmail, resetToken, userName);

if (result) {
  console.log('✅ 測試郵件發送成功！');
  console.log('請檢查', testEmail, '的收件箱（包括垃圾郵件文件夾）');
} else {
  console.log('❌ 測試郵件發送失敗');
}

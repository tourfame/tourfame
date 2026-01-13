import bcrypt from 'bcryptjs';

const resetPassword = async () => {
  const newPassword = '37213721';
  
  console.log('正在為密碼生成新的 hash:', newPassword);
  
  const newHash = await bcrypt.hash(newPassword, 10);
  console.log('\n新的密碼 hash:');
  console.log(newHash);
  
  console.log('\n請執行以下 SQL 更新密碼:');
  console.log(`UPDATE users SET password = '${newHash}' WHERE email = 'adhomer88@gmail.com';`);
};

resetPassword();

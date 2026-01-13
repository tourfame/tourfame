import bcrypt from 'bcryptjs';

const testPassword = async () => {
  const password = '37213721';
  
  // 查詢數據庫中的 hash（需要手動替換）
  const storedHash = '$2a$10$...'; // 這裡需要從數據庫查詢
  
  console.log('測試密碼:', password);
  console.log('存儲的 hash:', storedHash);
  
  const isMatch = await bcrypt.compare(password, storedHash);
  console.log('密碼匹配:', isMatch);
  
  // 生成新的 hash
  const newHash = await bcrypt.hash(password, 10);
  console.log('新的 hash:', newHash);
};

testPassword();

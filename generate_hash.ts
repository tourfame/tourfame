import bcrypt from 'bcryptjs';

const generateHash = async () => {
  const password = '37213721';
  const hash = await bcrypt.hash(password, 10);
  console.log(hash);
};

generateHash();

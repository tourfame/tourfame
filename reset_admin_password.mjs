import bcrypt from 'bcryptjs';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { users } from './drizzle/schema.ts';
import { eq } from 'drizzle-orm';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

const email = 'homoapecom@gmail.com';
const password = '37213721';

// 生成新的密碼哈希
const hashedPassword = await bcrypt.hash(password, 10);

// 更新用戶密碼
await db.update(users)
  .set({ password: hashedPassword })
  .where(eq(users.email, email));

console.log('✅ 密碼已重新設置');
console.log('Email:', email);
console.log('Password:', password);

await connection.end();
process.exit(0);

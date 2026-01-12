import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const DATABASE_URL = process.env.DATABASE_URL!;

// 用戶指定的完整旅行社列表（按順序）
const allAgencies = [
  '捷旅', '東瀛遊', '縱橫遊', '勝景遊', '想旅遊', '永安旅遊', '新怡旅遊', '新華旅遊',
  '美味假期', '美食之旅',
  '關鍵旅遊', '專業旅運', '學聯旅遊', '食玩假期', '周遊假期', '星晨旅遊', '八達旅遊', '如意假期', '翠明假期', '廣東旅遊', '金怡假期',
  '油麻地旅遊', '美麗華旅遊', '貴豪旅行社', '領華旅行社', '四海旅行社', '印跡天下旅行社', '香港中國旅行社',
  '其他'
];

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { schema, mode: 'default' });
  
  // 查詢現有旅行社
  const existingAgencies = await db.select().from(schema.agencies);
  const existingNames = existingAgencies.map(a => a.name);
  
  console.log('現有旅行社:');
  existingNames.forEach(name => console.log(`- ${name}`));
  console.log(`\n總共: ${existingNames.length} 間\n`);
  
  // 找出缺少的旅行社
  const missingAgencies = allAgencies.filter(name => !existingNames.includes(name));
  
  if (missingAgencies.length === 0) {
    console.log('所有旅行社都已存在！');
  } else {
    console.log('缺少的旅行社:');
    missingAgencies.forEach(name => console.log(`- ${name}`));
    console.log(`\n需要添加: ${missingAgencies.length} 間\n`);
    
    // 添加缺少的旅行社
    for (const name of missingAgencies) {
      await db.insert(schema.agencies).values({
        name: name,
        rating: '0',
        reviewCount: 0,
      });
      console.log(`已添加: ${name}`);
    }
    
    console.log('\n添加完成！');
  }
  
  // 驗證最終結果
  const finalAgencies = await db.select().from(schema.agencies);
  console.log(`\n最終旅行社數量: ${finalAgencies.length} 間`);
  
  await connection.end();
}

main().catch(console.error);

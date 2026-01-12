import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema';
import { eq, notInArray } from 'drizzle-orm';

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
  
  console.log('現有旅行社:');
  existingAgencies.forEach(a => console.log(`- ${a.name} (ID: ${a.id})`));
  console.log(`\n總共: ${existingAgencies.length} 間\n`);
  
  // 找出不在列表中的旅行社
  const extraAgencies = existingAgencies.filter(a => !allAgencies.includes(a.name));
  
  if (extraAgencies.length > 0) {
    console.log('不在列表中的旅行社（需要刪除或重命名）:');
    extraAgencies.forEach(a => console.log(`- ${a.name} (ID: ${a.id})`));
    
    // 檢查這些旅行社是否有關聯的旅行團
    for (const agency of extraAgencies) {
      const tours = await db.select().from(schema.tours).where(eq(schema.tours.agencyId, agency.id));
      if (tours.length > 0) {
        console.log(`  - ${agency.name} 有 ${tours.length} 個旅行團，無法刪除`);
      } else {
        console.log(`  - ${agency.name} 沒有旅行團，可以刪除`);
        // 刪除沒有旅行團的旅行社
        await db.delete(schema.agencies).where(eq(schema.agencies.id, agency.id));
        console.log(`  - 已刪除: ${agency.name}`);
      }
    }
  }
  
  // 驗證最終結果
  const finalAgencies = await db.select().from(schema.agencies);
  console.log(`\n最終旅行社列表 (${finalAgencies.length} 間):`);
  finalAgencies.forEach(a => console.log(`- ${a.name}`));
  
  await connection.end();
}

main().catch(console.error);

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema.js';

const agencies = [
  { name: '永安旅遊', description: '香港知名旅行社，提供多元化旅遊產品' },
  { name: '新華旅遊', description: '專業旅遊服務，品質保證' },
  { name: '縱橫遊', description: '提供優質旅遊體驗' },
  { name: '東瀛遊', description: '專注日本及亞洲旅遊' },
  { name: '美麗華旅運', description: '高品質旅遊服務' },
  { name: '香港中國旅行社', description: '歷史悠久的旅行社' },
  { name: '捷旅假期', description: '快捷便利的旅遊服務' },
  { name: '勝景遊', description: '精選優質旅遊路線' },
  { name: '專業旅運', description: '專業可靠的旅遊夥伴' },
  { name: '大航假期', description: '提供多樣化旅遊選擇' },
  { name: '翠明假期', description: '優質旅遊體驗' },
  { name: '學聯旅遊', description: '學生及青年旅遊專家' },
  { name: '金怡假期', description: '舒適愉快的旅遊體驗' },
  { name: '關鍵旅遊', description: '專業旅遊規劃' },
  { name: '星晨旅遊', description: '創新旅遊服務' },
];

async function main() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const db = drizzle(connection, { schema, mode: 'default' });

  console.log('開始插入旅行社數據...');

  for (const agency of agencies) {
    try {
      await db.insert(schema.agencies).values(agency);
      console.log(`✓ 已插入: ${agency.name}`);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        console.log(`- 已存在: ${agency.name}`);
      } else {
        console.error(`✗ 插入失敗: ${agency.name}`, error.message);
      }
    }
  }

  console.log('\\n旅行社數據初始化完成！');
  await connection.end();
}

main().catch(console.error);

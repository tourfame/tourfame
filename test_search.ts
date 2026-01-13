import { searchTours } from './server/db';

async function testSearch() {
  console.log('Testing search with keyword: 巴爾幹');
  const result1 = await searchTours({ keyword: '巴爾幹', limit: 10, offset: 0 });
  console.log('Result 1:', JSON.stringify(result1, null, 2));

  console.log('\n\nTesting search with keyword: 斯洛文尼亞');
  const result2 = await searchTours({ keyword: '斯洛文尼亞', limit: 10, offset: 0 });
  console.log('Result 2:', JSON.stringify(result2, null, 2));

  console.log('\n\nTesting search with keyword: 捷旅');
  const result3 = await searchTours({ keyword: '捷旅', limit: 10, offset: 0 });
  console.log('Result 3:', JSON.stringify(result3, null, 2));
}

testSearch().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});

import { storagePut } from './server/storage.ts';
import fs from 'fs';

(async () => {
  try {
    const imageBuffer = fs.readFileSync('/home/ubuntu/hk_tour_comparison/default_tour_image.jpg');
    const result = await storagePut('default-tour-image.jpg', imageBuffer, 'image/jpeg');
    console.log('✅ 上傳成功:', result.url);
  } catch (error) {
    console.error('❌ 上傳失敗:', error);
  }
})();

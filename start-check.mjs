import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const serverFile = path.resolve(process.cwd(), 'server.js');
const distIndex = path.resolve(process.cwd(), 'dist', 'index.html');

if (!fs.existsSync(serverFile) || !fs.existsSync(distIndex)) {
  console.log('File build produksi belum ditemukan. Menjalankan npm run build otomatis...');
  try {
    execSync('npm run build', { stdio: 'inherit' });
  } catch (err) {
    console.error('Gagal melakukan build otomatis:', err);
    process.exit(1);
  }
}

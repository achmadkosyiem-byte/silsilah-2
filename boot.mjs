import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const pkgFile = path.join(root, 'package.json');
const nodeModulesDir = path.join(root, 'node_modules');
const esbuildBin = path.join(nodeModulesDir, '.bin', 'esbuild');
const viteBin = path.join(nodeModulesDir, '.bin', 'vite');
const serverFile = path.join(root, 'server.js');
const distIndex = path.join(root, 'dist', 'index.html');
const dataDir = path.resolve(root, process.env.DATA_DIR || './data');

// Lingkungan aman untuk user www di aaPanel (sering tanpa $HOME/.npm yang bisa ditulis)
const nodeBinDir = path.dirname(process.execPath);
const safeEnv = {
  ...process.env,
  HOME: '/tmp',
  npm_config_cache: '/tmp/.npm-silsilah-cache',
  PATH: `${nodeBinDir}:${process.env.PATH || '/usr/local/bin:/usr/bin:/bin'}`,
};

console.log(`[Silsilah] Booting on Node ${process.version} | cwd: ${root}`);

if (!fs.existsSync(pkgFile)) {
  console.error(
    `[Silsilah ERROR] File package.json tidak ditemukan di: ${root}\n` +
      `Pastikan isi repo GitHub berada langsung di dalam folder proyek, bukan di dalam subfolder.`
  );
  process.exit(1);
}

// Pastikan folder data bisa ditulis
try {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.accessSync(dataDir, fs.constants.W_OK);
} catch (err) {
  console.error(
    `[Silsilah ERROR] Folder data tidak dapat ditulis (${dataDir}). ` +
      `Di aaPanel → Files, ubah Permission folder "data" menjadi 755 dengan Owner "www".`,
    err
  );
  process.exit(1);
}

// 1. Jika dependensi belum lengkap (termasuk esbuild/vite untuk build), pasang otomatis
if (!fs.existsSync(nodeModulesDir) || !fs.existsSync(viteBin) || !fs.existsSync(esbuildBin)) {
  console.log('[Silsilah] Dependensi belum lengkap. Menjalankan npm install --include=dev...');
  try {
    execSync('npm install --include=dev --no-audit --no-fund', {
      stdio: 'inherit',
      cwd: root,
      env: safeEnv,
    });
  } catch (err) {
    console.error(
      '[Silsilah ERROR] Gagal menjalankan npm install. Pastikan izin folder proyek dimiliki oleh user "www" atau klik Module → One-key install di aaPanel.',
      err
    );
    process.exit(1);
  }
}

// 2. Jika folder dist/ atau file server.js belum ada (mis. baru pull dari GitHub), build otomatis
if (!fs.existsSync(serverFile) || !fs.existsSync(distIndex)) {
  console.log('[Silsilah] File dist/ atau server.js belum ada. Menjalankan build otomatis...');
  try {
    execSync('npm run build', {
      stdio: 'inherit',
      cwd: root,
      env: safeEnv,
    });
  } catch (err) {
    console.error('[Silsilah ERROR] Build otomatis gagal. Lihat detail error di atas.', err);
    process.exit(1);
  }
}

// 3. Jalankan server produksi
console.log('[Silsilah] Memuat server.js...');
try {
  await import(pathToFileURL(serverFile).href);
} catch (err) {
  console.error('[Silsilah ERROR] Gagal menjalankan server.js:', err);
  process.exit(1);
}

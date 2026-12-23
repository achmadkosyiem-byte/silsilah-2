import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const nodeModulesDir = path.join(root, 'node_modules');
const esbuildBin = path.join(nodeModulesDir, '.bin', 'esbuild');
const viteBin = path.join(nodeModulesDir, '.bin', 'vite');
const serverFile = path.join(root, 'server.js');
const distIndex = path.join(root, 'dist', 'index.html');

// 1. Jika dependensi belum lengkap (termasuk esbuild/vite untuk build), pasang otomatis
if (!fs.existsSync(nodeModulesDir) || !fs.existsSync(viteBin) || !fs.existsSync(esbuildBin)) {
  console.log('[Silsilah] Memasang dependensi (termasuk build tools)...');
  execSync('npm install --include=dev', { stdio: 'inherit', cwd: root });
}

// 2. Jika folder dist/ atau file server.js belum ada (mis. baru pull dari GitHub), build otomatis
if (!fs.existsSync(serverFile) || !fs.existsSync(distIndex)) {
  console.log('[Silsilah] Folder dist/ atau server.js belum ada. Menjalankan build otomatis...');
  execSync('npm run build', { stdio: 'inherit', cwd: root });
}

// 3. Jalankan server produksi
await import(pathToFileURL(serverFile).href);

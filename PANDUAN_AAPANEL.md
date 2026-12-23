# Panduan Instalasi Silsilah Keluarga di aaPanel

## Persiapan di App Store aaPanel
1. Install **Nginx** (1.24+)
2. Install **Node.js Version Manager** → pilih **Node.js v20 LTS** atau **v22 LTS**
3. Install **MySQL 8.0** (opsional jika ingin menggunakan cadangan / mode Laravel)
4. Arahkan DNS **A Record** domain Anda ke IP publik VPS.

## Langkah Deploy (Mode Node.js Project)
1. Buka **Files** di aaPanel → masuk ke `/www/wwwroot/` → unggah & ekstrak folder proyek ke `/www/wwwroot/silsilah-keluarga`.
2. Salin `.env.example` menjadi `.env`, ubah `NODE_ENV=production` dan isi `SESSION_SECRET` dengan output dari `openssl rand -hex 32`.
3. Buka **Terminal** di aaPanel dan jalankan:
   ```bash
   cd /www/wwwroot/silsilah-keluarga
   npm install
   npm run build
   ```
4. Buka **Website → Node Project → Add Node Project**:
   - **Project Directory**: `/www/wwwroot/silsilah-keluarga`
   - **Startup Opt**: `start` (`node server.js`)
   - **Port**: `2400`
   - **Bind Domain**: `silsilah.keluargaanda.id`
5. Buka tab **SSL → Let's Encrypt → Apply → Force HTTPS**.

## Ekspor Paket SQL & Laravel Starter
Setelah aplikasi berjalan, buka menu **Panduan aaPanel** di dalam aplikasi untuk mengunduh **`paket-deploy-silsilah-aapanel.zip`** berisi:
- `database_silsilah.sql` (schema + data terkini siap impor di phpMyAdmin aaPanel)
- `nginx-node-aapanel.conf` & `nginx-laravel-aapanel.conf`
- `ecosystem.config.cjs`
- `laravel-starter/` (migration & model Eloquent rekursif dua arah)

## Akun Awal (Segera Ganti Kata Sandi di Produksi)
- Admin Pusat: `admin@silsilah.id` / `Admin123!`
- Koordinator Jakarta: `arini@silsilah.id` / `Korwil123!`
- Koordinator Bandung: `raka@silsilah.id` / `Korwil123!`
- Anggota: `anggota@silsilah.id` / `Keluarga123!`

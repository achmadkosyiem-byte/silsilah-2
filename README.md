# Silsilah Keluarga

Platform web silsilah keluarga besar modern dengan penelusuran dua arah (leluhur & keturunan), garis mertua, hierarki koordinator wilayah, galeri arsip, kalender acara, hak akses RBAC, pemulihan kata sandi, dan ekspor SQL MySQL siap pakai.

## Pasang Langsung di aaPanel + Cloudflare Tunnel (Port `2400`)

1. Di **aaPanel → App Store**, pastikan **Node.js Version Manager** sudah terpasang (Node **v20 LTS** atau **v22 LTS**).
2. Di **aaPanel → Files → `/www/wwwroot/`**, salin / ekstrak repositori GitHub ini ke `/www/wwwroot/silsilah-keluarga`.
3. Ubah nama `.env.example` menjadi `.env`, lalu sesuaikan:
   - `NODE_ENV="production"`
   - `PORT="2400"`
   - `APP_URL="https://silsilah.domainanda.id"`
   - `SESSION_SECRET="ganti_dengan_string_acak_panjang_minimal_32_karakter"`
4. Di **aaPanel → Website → Node Project → Add Node Project**:
   - **Project Dir**: `/www/wwwroot/silsilah-keluarga`
   - **Startup Opt**: `start` (`node boot.mjs`) — otomatis memasang dependensi & membangun `dist/` + `server.js` saat pertama kali dijalankan
   - **Port**: `2400`
   - **Node Version**: `v20.x` atau `v22.x`
   - Klik **Start** (tunggu ±15–30 detik pada start pertama untuk proses build otomatis).
5. Di **Cloudflare Zero Trust Dashboard → Networks → Tunnels → Public Hostname**:
   - **Subdomain**: `silsilah` (sesuaikan)
   - **Service Type**: `HTTP`
   - **Service URL**: `127.0.0.1:2400`
6. Buka `https://silsilah.domainanda.id`.

## Akun Demo Awal (Segera Ganti Kata Sandi di Produksi!)
- **Admin Pusat**: `admin@silsilah.id` / `Admin123!`
- **Koordinator Jakarta**: `arini@silsilah.id` / `Korwil123!`
- **Koordinator Bandung**: `raka@silsilah.id` / `Korwil123!`
- **Anggota**: `anggota@silsilah.id` / `Keluarga123!`

Lihat panduan lengkap instalasi Node.js & Laravel/MySQL di [`PANDUAN_AAPANEL.md`](./PANDUAN_AAPANEL.md).

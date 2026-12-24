# Silsilah Keluarga

Platform web silsilah keluarga besar modern dengan penelusuran dua arah (leluhur & keturunan), garis mertua, hierarki koordinator wilayah, galeri arsip, kalender acara, hak akses RBAC, dan pemulihan kata sandi.

## Rekomendasi Utama: Versi PHP 8.x di aaPanel (`php-app/`)
**Paling stabil & 100% tanpa Terminal / tanpa Node.js / tanpa Composer / tanpa build.**

1. Di **aaPanel → App Store**, pastikan **Nginx** dan **PHP 8.1 / 8.2 / 8.3** terpasang.
2. Buka **Website → PHP Project → Add site** → isi domain, pilih **PHP 8.2**, **Database: No**.
3. Upload seluruh **isi folder `php-app/`** ke direktori website Anda (atau klik **Unduh Aplikasi PHP (.zip)** di menu *Panduan aaPanel*).
4. Pastikan folder `data/` dan `uploads/` memiliki **Permission `755`** dan **Owner `www`**.
5. Pasang aturan keamanan dari `php-app/nginx-aapanel-php.conf` ke **Settings → Config** website aaPanel.
6. Hubungkan **Cloudflare Tunnel**:
   - Port default Nginx `http://127.0.0.1:80` (dengan `HTTP Host Header` sesuai domain), **atau**
   - Ubah `listen 80;` menjadi `listen 2400;` di Config website lalu arahkan Cloudflare Tunnel ke `http://127.0.0.1:2400`.
7. *(Opsional MySQL)*: Ubah `'storage' => 'json'` menjadi `'mysql'` di `config.php` dan isi kredensial database aaPanel.

## Akun Demo Awal (Segera Ganti Kata Sandi!)
- **Admin Pusat**: `admin@silsilah.id` / `Admin123!`
- **Koordinator Jakarta**: `arini@silsilah.id` / `Korwil123!`
- **Koordinator Bandung**: `raka@silsilah.id` / `Korwil123!`
- **Anggota**: `anggota@silsilah.id` / `Keluarga123!`

Lihat panduan lengkap PHP di [`php-app/README_PHP_AAPANEL.md`](./php-app/README_PHP_AAPANEL.md).

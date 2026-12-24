# Panduan Pasang Silsilah Keluarga (Edisi PHP 8.x) di aaPanel

Versi PHP ini **tidak memerlukan Node.js, tidak memerlukan Terminal/CLI, tidak memerlukan Composer, dan tidak memerlukan build**! Cukup upload ke **aaPanel → Website → PHP Project** dan langsung berjalan.

## Langkah Cepat (100% Tanpa Terminal)

1. **Siapkan PHP di aaPanel App Store**:
   - Pastikan **Nginx** dan **PHP 8.1 / 8.2 / 8.3** sudah terpasang dari **App Store**.
2. **Buat Website PHP di aaPanel**:
   - Buka **Website → PHP Project → Add site**.
   - Isi **Domain** (mis. `silsilah.domainanda.id`), pilih **PHP Version: 8.2**, **Database: No** *(karena mode default langsung menyimpan data otomatis ke `data/db.json`!)*.
   - Klik **Submit**.
3. **Upload File dari Folder `php-app/`**:
   - Buka **Files** → masuk ke folder website Anda (mis. `/www/wwwroot/silsilah.domainanda.id/`).
   - Hapus file bawaan `index.html` jika ada.
   - Upload seluruh **isi folder `php-app/`** (termasuk `index.php`, `api.php`, `config.php`, `includes/`, `assets/`, `data/`, `uploads/`).
   - Pastikan folder **`data/`** dan **`uploads/`** memiliki **Permission: `755`** dan **Owner: `www`**.
4. **Pasang Proteksi Nginx (Disarankan)**:
   - Di **Website → PHP Project → Settings → Config**, tempelkan isi `nginx-aapanel-php.conf` agar folder `data/` dan `config.php` tidak dapat diakses langsung dari browser.
5. **Hubungkan Cloudflare Tunnel**:
   - Jika memakai Port `80` default website PHP: arahkan Public Hostname ke **`http://127.0.0.1:80`** (dengan tambahan `HTTP Host Header` = `silsilah.domainanda.id` di pengaturan Cloudflare Tunnel).
   - Atau jika ingin memakai **Port `2400`**: ubah `listen 80;` menjadi `listen 2400;` di **Settings → Config** website aaPanel Anda, lalu arahkan Cloudflare Tunnel ke **`http://127.0.0.1:2400`**.

## Opsional: Beralih ke MySQL
Jika ingin menyimpan data ke MySQL:
1. Buat database di **aaPanel → Databases → Add Database**.
2. Buka `config.php` di editor **Files** aaPanel.
3. Ubah `'storage' => 'json'` menjadi `'storage' => 'mysql'` lalu isi `dbname`, `user`, dan `pass`.
   Tabel akan dibuat dan diisi otomatis saat pertama kali website dibuka!

## Akun Demo Awal (Segera Ganti Setelah Login!)
- **Admin Pusat**: `admin@silsilah.id` / `Admin123!`
- **Koordinator Jakarta**: `arini@silsilah.id` / `Korwil123!`
- **Koordinator Bandung**: `raka@silsilah.id` / `Korwil123!`
- **Anggota**: `anggota@silsilah.id` / `Keluarga123!`

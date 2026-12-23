import JSZip from 'jszip';

export const NGINX_NODE_CONF = `# Konfigurasi Reverse Proxy Nginx di aaPanel (Mode Node.js Project)
# Pasang di: Website -> Settings -> Config (atau Reverse Proxy)
server {
    listen 80;
    listen 443 ssl http2;
    server_name silsilah.keluargaanda.id;
    index index.html;

    # Lokasi folder hasil build (otomatis diatur aaPanel)
    root /www/wwwroot/silsilah-keluarga/dist;

    # Kompresi Gzip agar pohon silsilah cepat dimuat di ponsel
    gzip on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:2400;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Proteksi file database lokal & environment
    location ~ ^/(\\.env|data/|server\\.ts) {
        deny all;
        return 404;
    }

    access_log /www/wwwlogs/silsilah.log;
    error_log  /www/wwwlogs/silsilah.error.log;
}`;

export const NGINX_LARAVEL_CONF = `# URL Rewrite aaPanel untuk Mode Laravel (PHP 8.2+)
# Pasang di: Website -> Settings -> URL Rewrite -> pilih template "laravel5"
location / {
    try_files $uri $uri/ /index.php?$query_string;
}

location ~ /\\.(?!well-known).* {
    deny all;
}`;

export const PM2_ECOSYSTEM_CONF = `module.exports = {
  apps: [
    {
      name: 'silsilah-keluarga',
      script: 'server.js',
      cwd: '/www/wwwroot/silsilah-keluarga',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 2400,
        DATA_DIR: './data',
        SESSION_SECRET: 'GANTI_DENGAN_KUNCI_ACAK_MIN_32_KARAKTER'
      }
    }
  ]
};`;

export const ENV_AAPANEL_EXAMPLE = `NODE_ENV=production
PORT=2400
APP_URL=https://silsilah.keluargaanda.id
DATA_DIR=./data
SESSION_SECRET=ganti_dengan_openssl_rand_hex_32

# Koneksi MySQL aaPanel (untuk mode Laravel / migrasi SQL)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=silsilah_keluarga
DB_USERNAME=silsilah_user
DB_PASSWORD=GantiPasswordKuatDiSini`;

export const LARAVEL_MIGRATION = `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('regions', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('name', 150);
            $table->string('province', 100);
            $table->string('coordinator_member_id', 50)->nullable();
            $table->string('coordinator_name', 150);
            $table->text('description')->nullable();
            $table->string('meeting_schedule', 200)->nullable();
            $table->string('phone', 50)->nullable();
            $table->timestamps();
        });

        Schema::create('members', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('full_name', 150);
            $table->string('nickname', 80);
            $table->enum('gender', ['L', 'P']);
            $table->integer('birth_year');
            $table->string('birth_place', 120)->nullable();
            $table->date('birth_date')->nullable();
            $table->boolean('is_alive')->default(true);
            $table->integer('death_year')->nullable();
            $table->integer('generation')->default(1);
            $table->enum('lineage_side', ['sendiri', 'mertua', 'menantu'])->default('sendiri');
            $table->string('father_id', 50)->nullable()->index();
            $table->string('mother_id', 50)->nullable()->index();
            $table->string('spouse_id', 50)->nullable()->index();
            $table->string('region_id', 50)->index();
            $table->string('occupation', 150)->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('email', 150)->nullable();
            $table->text('address')->nullable();
            $table->text('bio')->nullable();
            $table->enum('verification_status', ['terverifikasi', 'menunggu', 'perlu_revisi'])->default('menunggu');
            $table->string('verified_by', 120)->nullable();
            $table->timestamps();

            $table->foreign('region_id')->references('id')->on('regions')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('members');
        Schema::dropIfExists('regions');
    }
};`;

export const LARAVEL_MEMBER_MODEL = `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;

class Member extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];

    public function father(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'father_id');
    }

    public function mother(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'mother_id');
    }

    public function spouse(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'spouse_id');
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class, 'region_id');
    }

    public function childrenAsFather(): HasMany
    {
        return $this->hasMany(Member::class, 'father_id');
    }

    public function childrenAsMother(): HasMany
    {
        return $this->hasMany(Member::class, 'mother_id');
    }

    // Relasi rekursif penelusuran leluhur ke atas (ayah & ibu)
    public function getAncestors(int $maxDepth = 6): array
    {
        if ($maxDepth <= 0) return [];
        $list = [];
        foreach ([$this->father, $this->mother] as $parent) {
            if ($parent) {
                $list[] = [
                    'member' => $parent,
                    'parents' => $parent->getAncestors($maxDepth - 1),
                ];
            }
        }
        return $list;
    }

    // Relasi holistik dua arah (leluhur + keturunan + mertua)
    public function getHolisticTree(): array
    {
        $children = Member::where('father_id', $this->id)
            ->orWhere('mother_id', $this->id)
            ->get();

        $inLaws = $this->spouse
            ? array_filter([$this->spouse->father, $this->spouse->mother])
            : [];

        return [
            'focus' => $this->load(['father', 'mother', 'spouse', 'region']),
            'ancestors' => $this->getAncestors(5),
            'in_laws' => array_values($inLaws),
            'children' => $children,
        ];
    }
}`;

export const PANDUAN_AAPANEL_MD = `# Panduan Lengkap Instalasi Silsilah Keluarga di aaPanel

Aplikasi ini dapat dipasang di VPS berbasis **aaPanel** melalui **2 pilihan mode**:
1. **Mode A (Direkomendasikan — Instan & Modern)**: Deploy langsung aplikasi ini menggunakan **Node.js Project** di aaPanel (Express + React Vite Build).
2. **Mode B (Sesuai Blueprint PDF Versi 2)**: Menggunakan **Laravel 11 + MySQL/MariaDB** dengan file migrasi, model Eloquent, dan file SQL siap impor yang sudah disertakan.

---

## Persiapan Awal Server aaPanel
1. Login ke dashboard aaPanel Anda (contoh: \`https://IP_VPS:7800/...\`).
2. Buka menu **App Store** dan pasang:
   - **Nginx** (1.24+)
   - **MySQL** (8.0) atau **MariaDB** (10.11+)
   - **Node.js Version Manager** (install Node.js **v20 LTS** atau **v22 LTS**)
   - **PM2 Manager** (opsional, untuk manajemen proses)
   - *(Khusus Mode B Laravel)*: **PHP 8.2 / 8.3** + ekstensi \`fileinfo\`, \`mbstring\`, \`openssl\`, \`pdo_mysql\`.
3. Arahkan DNS **A Record** domain/subdomain Anda (mis. \`silsilah.keluargaanda.id\`) ke IP publik VPS.

---

## Mode A: Deploy Langsung Aplikasi Web Ini (Node.js di aaPanel)

### Langkah 1 — Upload Proyek
1. Buka **Files** di aaPanel → masuk ke \`/www/wwwroot/\`.
2. Buat folder \`silsilah-keluarga\` lalu upload arsip proyek (ZIP) dan klik **Extract**.
3. Pastikan folder tidak bersarang dua kali (\`/www/wwwroot/silsilah-keluarga/package.json\`).

### Langkah 2 — Buat File Environment (\`.env\`)
1. Salin \`.env.aapanel.example\` menjadi \`.env\`.
2. Isi \`SESSION_SECRET\` dengan string acak kuat:
   \`\`\`bash
   openssl rand -hex 32
   \`\`\`
3. Pastikan \`NODE_ENV=production\` dan \`PORT=2400\`.

### Langkah 3 — Install Dependency & Build Produksi
Buka **Terminal** di aaPanel, lalu jalankan:
\`\`\`bash
cd /www/wwwroot/silsilah-keluarga
npm install
npm run build
\`\`\`
Perintah ini akan membangun folder \`dist/\` (tampilan modern React) dan \`server.js\` (backend Express produksi).

### Langkah 4 — Jalankan Lewat Menu Website -> Node Project
1. Masuk ke menu **Website** → tab **Node Project** → klik **Add Node Project**.
2. Isi konfigurasi:
   - **Project Directory**: \`/www/wwwroot/silsilah-keluarga\`
   - **Name**: \`silsilah-keluarga\`
   - **Startup Opt**: \`start\` (\`node server.js\`)
   - **Port**: \`2400\`
   - **Node Version**: \`v20.x\` atau \`v22.x\`
   - **Bind Domain**: \`silsilah.keluargaanda.id\`
3. Klik **Submit** lalu pastikan status **Running**.

### Langkah 5 — Pasang SSL Let's Encrypt
1. Klik nama proyek → tab **SSL** → pilih **Let's Encrypt**.
2. Centang domain Anda → klik **Apply**, lalu aktifkan **Force HTTPS**.

### Langkah 6 — Impor MySQL Opsional (phpMyAdmin)
- Secara default Mode A menyimpan data otomatis ke \`./data/db.json\` (aman, tanpa setup rumit, langsung backup lewat Backup aaPanel).
- Untuk pencadangan relasional SQL, unduh \`database_silsilah.sql\` dari menu **Panduan aaPanel** lalu impor lewat **Databases → phpMyAdmin** di aaPanel.

---

## Mode B: Implementasi Laravel + MySQL di aaPanel
1. Buka **Databases → Add Database**, buat DB \`silsilah_keluarga\` beserta user dan password kuat.
2. Upload proyek Laravel 11 ke \`/www/wwwroot/silsilah-laravel\`.
3. Di menu **Website → Add Site**, atur **Running Directory** ke \`/public\`.
4. Di tab **URL Rewrite**, pilih template **laravel5**.
5. Salin file migrasi & model dari folder \`laravel-starter/\` di paket ZIP ini.
6. Impor \`database_silsilah.sql\` melalui **phpMyAdmin** atau jalankan:
   \`\`\`bash
   php artisan migrate --force
   php artisan storage:link
   php artisan config:cache
   \`\`\`

---

## Akun Demo Awal (Ganti Segera di Produksi!)
- **Admin Pusat**: \`admin@silsilah.id\` / \`Admin123!\`
- **Koordinator Jakarta**: \`arini@silsilah.id\` / \`Korwil123!\`
- **Koordinator Bandung**: \`raka@silsilah.id\` / \`Korwil123!\`
- **Anggota**: \`anggota@silsilah.id\` / \`Keluarga123!\`

## Backup Otomatis Harian di aaPanel
1. Buka menu **Cron** di aaPanel.
2. Pilih **Backup Database** (untuk MySQL) atau **Shell Script** untuk mengarsipkan folder \`/www/wwwroot/silsilah-keluarga/data\`.
3. Atur jadwal **Daily** pukul \`02:00\`.
`;

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadAaPanelBundleZip() {
  // Fetch live SQL dump from backend Express API
  let sqlContent = '-- Gagal mengambil dump live dari server';
  try {
    const res = await fetch('/api/export/sql');
    if (res.ok) {
      sqlContent = await res.text();
    }
  } catch {
    sqlContent = '-- Jalankan aplikasi terlebih dahulu untuk mengekspor data live.';
  }

  const zip = new JSZip();
  zip.file('PANDUAN_AAPANEL.md', PANDUAN_AAPANEL_MD);
  zip.file('database_silsilah.sql', sqlContent);
  zip.file('.env.aapanel.example', ENV_AAPANEL_EXAMPLE);
  zip.file('nginx-node-aapanel.conf', NGINX_NODE_CONF);
  zip.file('nginx-laravel-aapanel.conf', NGINX_LARAVEL_CONF);
  zip.file('ecosystem.config.cjs', PM2_ECOSYSTEM_CONF);

  const laravel = zip.folder('laravel-starter');
  laravel?.file(
    'database/migrations/2026_01_01_000001_create_silsilah_tables.php',
    LARAVEL_MIGRATION
  );
  laravel?.file('app/Models/Member.php', LARAVEL_MEMBER_MODEL);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'paket-deploy-silsilah-aapanel.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

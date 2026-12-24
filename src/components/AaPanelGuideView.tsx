import { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Download,
  Database,
  FileCode2,
  Server,
  ShieldCheck,
  FolderArchive,
} from 'lucide-react';
import {
  NGINX_NODE_CONF,
  NGINX_LARAVEL_CONF,
  PM2_ECOSYSTEM_CONF,
  ENV_AAPANEL_EXAMPLE,
  LARAVEL_MIGRATION,
  LARAVEL_MEMBER_MODEL,
  PANDUAN_AAPANEL_MD,
  downloadTextFile,
  downloadAaPanelBundleZip,
} from '../utils/aaPanelExport.ts';

interface CodeBlockProps {
  title: string;
  code: string;
  id: string;
}

function CopyableCode({ title, code, id }: CodeBlockProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function copy() {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="rounded-xl border border-[#23302B] bg-[#101815] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1F2C27] bg-[#141E1A]">
        <span className="font-mono text-[11px] text-[#9FB2A9]">{title}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A9D9C2] hover:text-white transition-colors"
        >
          {copiedId === id ? (
            <>
              <Check className="w-3 h-3" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-[#E3ECE7] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const NODE_STEPS = [
  {
    id: 'n1',
    title: '1. Siapkan Runtime di App Store aaPanel',
    desc: 'Pasang Nginx (1.24+), Node.js Version Manager (install Node v20 LTS atau v22 LTS), dan MySQL 8.0 / MariaDB jika Anda juga ingin menyimpan backup relasional SQL.',
    codeTitle: 'Cek versi di Terminal aaPanel',
    code: 'node -v && npm -v\nnginx -v',
  },
  {
    id: 'n2',
    title: '2. Upload & Ekstrak Proyek ke /www/wwwroot/',
    desc: 'Buka menu Files di aaPanel, masuk ke /www/wwwroot/, buat folder silsilah-keluarga, unggah arsip proyek Anda (ZIP), lalu klik Extract. Pastikan package.json berada tepat di dalam folder tersebut.',
    codeTitle: 'Pastikan struktur folder',
    code: 'cd /www/wwwroot/silsilah-keluarga\nls -la',
  },
  {
    id: 'n3',
    title: '3. Konfigurasi File .env Produksi',
    desc: 'Salin .env.aapanel.example menjadi .env, lalu ganti SESSION_SECRET menggunakan kunci acak aman dari OpenSSL.',
    codeTitle: 'Terminal — Buat .env produksi',
    code: 'cp .env.aapanel.example .env\nopenssl rand -hex 32\n# Masukkan hasil ke SESSION_SECRET di dalam .env',
  },
  {
    id: 'n4',
    title: '4. Install Dependensi & Jalankan Build Produksi',
    desc: 'Bangun antarmuka React modern (folder dist/) sekaligus kompilasi backend Express (server.js) agar siap dijalankan di aaPanel.',
    codeTitle: 'Terminal — Build aplikasi',
    code: 'npm install\nnpm run build',
  },
  {
    id: 'n5',
    title: '5. Daftarkan sebagai Node Project di aaPanel',
    desc: 'Buka Website → tab Node Project → Add Node Project. Pilih folder /www/wwwroot/silsilah-keluarga, Startup Opt: start (node server.js), Port: 2400, Node Version: v20/v22, dan isi Domain Anda.',
    codeTitle: 'Alternatif jalankan via PM2 (opsional)',
    code: 'pm2 start ecosystem.config.cjs\npm2 save\npm2 startup',
  },
  {
    id: 'n6',
    title: '6. Pasang Reverse Proxy Nginx & SSL Let’s Encrypt',
    desc: 'Aktifkan Reverse Proxy ke http://127.0.0.1:2400 melalui menu Mapping/Config, lalu masuk ke tab SSL → Let’s Encrypt → Apply → aktifkan Force HTTPS.',
    codeTitle: 'nginx-node-aapanel.conf',
    code: NGINX_NODE_CONF,
  },
];

const LARAVEL_STEPS = [
  {
    id: 'l1',
    title: '1. Pasang PHP 8.2+ & Buat Database MySQL',
    desc: 'Dari App Store aaPanel, install PHP 8.2 atau 8.3 dengan ekstensi fileinfo, mbstring, openssl, dan pdo_mysql. Kemudian buka Databases → Add Database dan buat database silsilah_keluarga.',
    codeTitle: 'Koneksi Database (.env Laravel)',
    code: ENV_AAPANEL_EXAMPLE,
  },
  {
    id: 'l2',
    title: '2. Impor Schema & Data Awal via phpMyAdmin',
    desc: 'Klik tombol "Unduh SQL Live" di atas lalu impor file database_silsilah.sql ke database silsilah_keluarga melalui phpMyAdmin di aaPanel, atau gunakan file migration Laravel starter.',
    codeTitle: '2026_01_01_000001_create_silsilah_tables.php',
    code: LARAVEL_MIGRATION,
  },
  {
    id: 'l3',
    title: '3. Pasang Model Relasi Rekursif Eloquent',
    desc: 'Model Member berikut menerapkan relasi belongsTo (ayah, ibu, pasangan), hasMany (anak), penelusuran leluhur rekursif ke atas, dan fungsi holistik dua arah termasuk orang tua pasangan (mertua).',
    codeTitle: 'app/Models/Member.php',
    code: LARAVEL_MEMBER_MODEL,
  },
  {
    id: 'l4',
    title: '4. Atur Running Directory & URL Rewrite Laravel',
    desc: 'Buka Website → Settings → Site directory → ubah Running directory ke /public. Kemudian pada tab URL Rewrite, pilih template laravel5 lalu simpan.',
    codeTitle: 'nginx-laravel-aapanel.conf',
    code: NGINX_LARAVEL_CONF,
  },
  {
    id: 'l5',
    title: '5. Optimasi Produksi & SSL',
    desc: 'Jalankan cache konfigurasi Laravel, buat symlink penyimpanan galeri foto, lalu aktifkan SSL Let’s Encrypt di tab SSL aaPanel.',
    codeTitle: 'Terminal — Optimasi Laravel',
    code: 'php artisan storage:link\nphp artisan config:cache\nphp artisan route:cache\nphp artisan view:cache',
  },
];

export function AaPanelGuideView() {
  const [mode, setMode] = useState<'node' | 'laravel'>('node');
  const [downloading, setDownloading] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('silsilah_aapanel_checks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('silsilah_aapanel_checks', JSON.stringify(checkedSteps));
    } catch {
      // ignore storage errors
    }
  }, [checkedSteps]);

  const activeSteps = mode === 'node' ? NODE_STEPS : LARAVEL_STEPS;
  const doneCount = activeSteps.filter((s) => checkedSteps.includes(s.id)).length;

  function toggleCheck(id: string) {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleDownloadZip() {
    setDownloading(true);
    try {
      await downloadAaPanelBundleZip();
    } finally {
      setDownloading(false);
    }
  }

  async function handleDownloadSql() {
    const res = await fetch('/api/export/sql');
    if (res.ok) {
      const sql = await res.text();
      downloadTextFile('database_silsilah_aapanel.sql', sql, 'application/sql;charset=utf-8');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#14533C] dark:text-[#86C3A9] mb-1">
            Pusat Deployment & Ekspor Server Mandiri
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tracking-tight">
            Panduan Instalasi di aaPanel
          </h2>
          <p className="text-sm text-[#4A5952] dark:text-[#A8B7B0] mt-2 leading-relaxed">
            Seluruh berkas konfigurasi Nginx, PM2, file SQL relasional MySQL dengan data silsilah terkini, serta starter migrasi Laravel 11 tersedia siap unduh untuk diunggah ke VPS aaPanel Anda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <a
            href="/api/export/php-zip"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#14533C] hover:bg-[#114431] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Unduh Aplikasi PHP (.zip)</span>
          </a>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadZip}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#C9D6CE] dark:border-[#2E4239] text-[#14533C] dark:text-[#96CEB4] hover:bg-[#F1F7F4] dark:hover:bg-[#1A2D25] disabled:opacity-60 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>{downloading ? 'Menyiapkan...' : 'Paket Konfig & Laravel (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSql}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#C9D6CE] dark:border-[#2E4239] text-[#14533C] dark:text-[#96CEB4] hover:bg-[#F1F7F4] dark:hover:bg-[#1A2D25] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Unduh SQL MySQL Live</span>
          </button>
        </div>
      </section>

      {/* Quick individual downloads */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'PANDUAN_AAPANEL.md',
            desc: 'Dokumentasi instalasi lengkap',
            icon: Server,
            action: () => downloadTextFile('PANDUAN_AAPANEL.md', PANDUAN_AAPANEL_MD),
          },
          {
            label: 'nginx-node-aapanel.conf',
            desc: 'Reverse proxy HTTPS & Gzip',
            icon: ShieldCheck,
            action: () => downloadTextFile('nginx-node-aapanel.conf', NGINX_NODE_CONF),
          },
          {
            label: 'ecosystem.config.cjs',
            desc: 'Konfigurasi proses PM2',
            icon: FileCode2,
            action: () => downloadTextFile('ecosystem.config.cjs', PM2_ECOSYSTEM_CONF),
          },
          {
            label: 'Member.php (Laravel)',
            desc: 'Model Eloquent rekursif',
            icon: Download,
            action: () => downloadTextFile('Member.php', LARAVEL_MEMBER_MODEL),
          },
        ].map((file) => {
          const Icon = file.icon;
          return (
            <button
              key={file.label}
              type="button"
              onClick={file.action}
              className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] hover:border-[#14533C] text-left transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-[#EFF4F1] dark:bg-[#1D2B25] flex items-center justify-center text-[#14533C] dark:text-[#86C3A9] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#141D19] dark:text-[#EDF2EF] truncate">
                  {file.label}
                </p>
                <p className="text-[11px] text-[#64736C] dark:text-[#92A39B] truncate">{file.desc}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Mode Switch + Checklist Progress */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#EAEFED] dark:bg-[#19231F] self-start">
          <button
            type="button"
            onClick={() => setMode('node')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'node'
                ? 'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm'
                : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
            }`}
          >
            Mode A: Node.js + Express (Instan)
          </button>
          <button
            type="button"
            onClick={() => setMode('laravel')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'laravel'
                ? 'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm'
                : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
            }`}
          >
            Mode B: Laravel + MySQL (Blueprint PDF)
          </button>
        </div>

        <p className="text-xs font-medium text-[#55645D] dark:text-[#96A69F] tabular-nums">
          Progres checklist: <span className="text-[#14533C] dark:text-[#86C3A9] font-semibold">{doneCount}</span> / {activeSteps.length} langkah selesai
        </p>
      </section>

      {/* Step-by-step cards */}
      <div className="space-y-4">
        {activeSteps.map((step) => {
          const isChecked = checkedSteps.includes(step.id);
          return (
            <article
              key={step.id}
              className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleCheck(step.id)}
                  aria-label={`Tandai selesai: ${step.title}`}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'bg-[#14533C] border-[#14533C] text-white'
                      : 'border-[#BFCBC5] dark:border-[#394A43] hover:border-[#14533C]'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <h3
                    className={`font-display text-lg font-semibold leading-snug ${
                      isChecked
                        ? 'text-[#64736C] dark:text-[#809088] line-through'
                        : 'text-[#141D19] dark:text-[#EDF2EF]'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4A5952] dark:text-[#A8B7B0] mt-1 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>

              <CopyableCode id={step.id} title={step.codeTitle} code={step.code} />
            </article>
          );
        })}
      </div>

      {/* Security & Backup Reminder */}
      <section className="bg-[#FAF7F0] dark:bg-[#1E1A12] border border-[#E5DAC0] dark:border-[#3F3623] rounded-2xl p-5 text-sm text-[#574217] dark:text-[#DFC89B] space-y-1.5">
        <p className="font-semibold">Pengingat Keamanan & Backup Otomatis aaPanel</p>
        <p className="text-xs leading-relaxed">
          Setelah aktif di server produksi, segera ubah kata sandi default Admin Pusat (<span className="font-mono">admin@silsilah.id</span>), ganti nilai <span className="font-mono">SESSION_SECRET</span> di file <span className="font-mono">.env</span>, dan jadwalkan backup harian di menu <strong>Cron → Backup Database / Directory</strong> aaPanel agar data silsilah lintas generasi tetap aman.
        </p>
      </section>
    </div>
  );
}

<?php
/**
 * Silsilah Keluarga — Aplikasi Web PHP 8.x Modern (Siap aaPanel PHP Project)
 * Zero Composer, Zero Node.js, Zero Build. Langsung jalan!
 */
require_once __DIR__ . '/includes/auth.php';
silsilah_start_session();
$cfg = silsilah_config();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Silsilah Keluarga — Arsip &amp; Pohon Keluarga Modern</title>
  <meta name="description" content="Platform web silsilah keluarga besar modern versi PHP 8.x dengan penelusuran dua arah, garis mertua, koordinator wilayah, galeri arsip, kalender acara, dan RBAC." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            display: ['Fraunces', 'Georgia', 'serif'],
            sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
          },
          colors: {
            brand: {
              900: '#0C3626',
              800: '#114431',
              700: '#14533C',
              600: '#1B6B4E',
              100: '#E3EFE9',
              50: '#F1F7F4',
            }
          }
        }
      }
    };
  </script>
  <style>
    html { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    .font-display { font-family: 'Fraunces', Georgia, serif; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .tree-canvas-grid {
      background-image: radial-gradient(circle, rgba(20, 83, 60, 0.11) 1px, transparent 1px);
      background-size: 24px 24px;
    }
    .dark .tree-canvas-grid {
      background-image: radial-gradient(circle, rgba(146, 185, 168, 0.12) 1px, transparent 1px);
    }
  </style>
</head>
<body class="bg-[#F4F6F5] text-[#141D19] dark:bg-[#0D1311] dark:text-[#EDF2EF] antialiased">
  <div id="app" class="min-h-screen flex">
    <!-- Mobile backdrop -->
    <div id="sidebar-backdrop" onclick="toggleSidebar(false)" class="fixed inset-0 z-40 bg-black/40 hidden lg:hidden"></div>

    <!-- Sidebar -->
    <aside id="sidebar" class="fixed lg:sticky top-0 left-0 z-50 h-screen w-[248px] shrink-0 flex flex-col bg-white dark:bg-[#121A17] border-r border-[#DFE5E2] dark:border-[#222E29] -translate-x-full lg:translate-x-0 transition-transform duration-200">
      <div class="h-16 px-6 flex items-center justify-between border-b border-[#EAEEEC] dark:border-[#1E2924]">
        <button onclick="navigate('overview')" class="font-display text-2xl font-semibold tracking-tight text-[#14533C] dark:text-[#98CEB5] whitespace-nowrap">Silsilah.</button>
        <button onclick="toggleSidebar(false)" class="lg:hidden p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3]" aria-label="Tutup menu">✕</button>
      </div>
      <nav id="nav-list" class="flex-1 overflow-y-auto px-3 py-4 space-y-1"></nav>
      <div class="p-3 border-t border-[#EAEEEC] dark:border-[#1E2924] space-y-2">
        <button onclick="toggleTheme()" class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#4D5D56] dark:text-[#9AA8A1] hover:bg-[#F4F7F5] dark:hover:bg-[#18231E]">
          <span id="theme-label">Mode Gelap</span>
          <span id="theme-icon">☾</span>
        </button>
        <div id="sidebar-account"></div>
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="flex-1 min-w-0 flex flex-col">
      <header class="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-[#F4F6F5]/90 dark:bg-[#0D1311]/90 backdrop-blur-md border-b border-[#DFE5E2] dark:border-[#222E29]">
        <div class="flex items-center gap-3 min-w-0">
          <button onclick="toggleSidebar(true)" class="lg:hidden p-2 rounded-lg text-[#4A5952] dark:text-[#A8B7B0] hover:bg-white dark:hover:bg-[#18231E]" aria-label="Buka menu">☰</button>
          <h1 id="page-title" class="text-base sm:text-lg font-semibold truncate">Ringkasan Keluarga</h1>
        </div>
        <button onclick="openMemberModal()" class="px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-semibold whitespace-nowrap shrink-0">+ Tambah Anggota</button>
      </header>

      <main id="main-content" class="flex-1 px-4 sm:px-8 py-6 max-w-[1380px] w-full mx-auto">
        <div class="h-52 rounded-2xl bg-[#E8ECEA] dark:bg-[#18221E] animate-pulse"></div>
      </main>

      <footer class="px-4 sm:px-8 py-5 border-t border-[#E4EAE7] dark:border-[#1E2924] text-xs text-[#64736C] dark:text-[#889890] flex flex-col sm:flex-row items-center justify-between gap-2 max-w-[1380px] w-full mx-auto">
        <span id="footer-name">Keluarga Besar Tranggana · Arsip Silsilah (PHP <?= PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION ?>)</span>
        <button onclick="navigate('aapanel')" class="text-[#14533C] dark:text-[#86C3A9] hover:underline font-medium">Panduan Deploy aaPanel PHP</button>
      </footer>
    </div>
  </div>

  <!-- Modal Container -->
  <div id="modal-root"></div>
  <!-- Toast -->
  <div id="toast" class="hidden fixed bottom-5 right-5 z-[70] px-4 py-3 rounded-xl shadow-lg text-xs font-medium"></div>

<script>
// ================= STATE =================
const state = {
  section: 'overview',
  familyName: 'Keluarga Besar Tranggana',
  familyMotto: '',
  storageMode: '<?= htmlspecialchars($cfg['storage'] ?? 'json', ENT_QUOTES) ?>',
  regions: [],
  members: [],
  committee: [],
  gallery: [],
  events: [],
  users: [],
  activityLogs: [],
  currentUser: null,
  focusMemberId: 'm-11',
  lineageFilter: 'semua',
  treeViewMode: 'canvas',
  showSiblings: true,
  childPage: 0,
  zoom: 1,
  expandedOutline: new Set(['m-01', 'm-03', 'm-11', 'm-101', 'm-103']),
  rsvped: new Set(),
  dirFilters: { q: '', region: 'all', gen: 'all', side: 'all', verif: 'all' },
  galleryFilter: 'Semua',
  eventFilter: 'Semua',
  actionNodeId: null,
  relationCtx: null,
};
let nodeClickTimer = null;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.actionNodeId) {
    state.actionNodeId = null;
    renderAll();
  }
});

const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan' },
  { id: 'tree', label: 'Pohon Silsilah' },
  { id: 'directory', label: 'Direktori Anggota' },
  { id: 'regions', label: 'Wilayah & Pengurus' },
  { id: 'gallery', label: 'Galeri Keluarga' },
  { id: 'events', label: 'Kalender Acara' },
  { id: 'accounts', label: 'Akun & Hak Akses' },
  { id: 'aapanel', label: 'Panduan aaPanel' },
];

const TITLES = {
  overview: 'Ringkasan Keluarga',
  tree: 'Pohon Silsilah Dua Arah',
  directory: 'Direktori Anggota',
  regions: 'Wilayah & Kepengurusan',
  gallery: 'Galeri & Arsip Keluarga',
  events: 'Kalender Acara',
  accounts: 'Akun & Hak Akses',
  aapanel: 'Panduan Deploy aaPanel (PHP)',
};

const ROLE_LABEL = {
  admin_pusat: 'Admin Pusat',
  koordinator_wilayah: 'Koordinator Wilayah',
  anggota: 'Anggota',
};

const LINEAGE_LABEL = {
  sendiri: 'Pihak Sendiri',
  mertua: 'Pihak Mertua',
  menantu: 'Menantu',
};

const VERIF_LABEL = {
  terverifikasi: 'Terverifikasi',
  menunggu: 'Menunggu',
  perlu_revisi: 'Perlu Revisi',
};

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

function initials(name) {
  const clean = String(name || '').replace(/\b(H\.|Hj\.|dr\.|Dr\.|Drs\.|Dra\.|Ir\.)\s*/gi, '').trim();
  const p = clean.split(/\s+/).filter(Boolean);
  if (!p.length) return '?';
  return p.length === 1 ? p[0].slice(0,2).toUpperCase() : (p[0][0] + p[p.length-1][0]).toUpperCase();
}

function avatarHtml(m, size = 'md') {
  const sz = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', xl: 'w-16 h-16 text-xl' }[size] || 'w-10 h-10 text-sm';
  if (m.avatarUrl) {
    return `<img src="${esc(m.avatarUrl)}" alt="${esc(m.fullName)}" class="${sz} rounded-lg object-cover shrink-0 border border-black/5" onerror="this.style.display='none'" />`;
  }
  const cls = m.gender === 'L'
    ? 'bg-[#E3EFE9] text-[#14533C] dark:bg-[#193328] dark:text-[#A3CEBA]'
    : 'bg-[#F2ECE0] text-[#78571B] dark:bg-[#332A19] dark:text-[#DFC592]';
  return `<div class="${sz} ${cls} rounded-lg flex items-center justify-center font-semibold shrink-0 select-none">${esc(initials(m.fullName))}</div>`;
}

function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'fixed bottom-5 right-5 z-[70] px-4 py-3 rounded-xl shadow-lg text-xs font-medium border ' +
    (type === 'err'
      ? 'bg-[#FDF2F2] text-[#9B2C2C] border-[#F5D0D0]'
      : 'bg-[#14533C] text-white border-[#14533C]');
  setTimeout(() => el.classList.add('hidden'), 3200);
}

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch { return s || ''; }
}

async function api(action, payload = null, isForm = false) {
  const opts = payload === null
    ? { method: 'GET' }
    : isForm
      ? { method: 'POST', body: payload }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) };
  const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error (${res.status})`);
  return data;
}

async function loadBootstrap() {
  try {
    const d = await api('bootstrap');
    state.familyName = d.familyName;
    state.familyMotto = d.familyMotto;
    state.storageMode = d.storageMode || 'json';
    state.regions = d.regions || [];
    state.members = d.members || [];
    state.committee = d.committee || [];
    state.gallery = d.gallery || [];
    state.events = d.events || [];
    state.users = d.users || [];
    state.activityLogs = d.activityLogs || [];
    state.currentUser = d.currentUser || null;
    renderAll();
  } catch (err) {
    document.getElementById('main-content').innerHTML =
      `<div class="bg-white dark:bg-[#141C19] border border-[#F5D0D0] rounded-2xl p-8 text-center text-sm text-[#9B2C2C]">${esc(err.message)}</div>`;
  }
}

// ================= THEME & NAV =================
function applyTheme() {
  const isDark = localStorage.getItem('silsilah_theme') === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.getElementById('theme-label').textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
  document.getElementById('theme-icon').textContent = isDark ? '☀' : '☾';
}
function toggleTheme() {
  const next = localStorage.getItem('silsilah_theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('silsilah_theme', next);
  applyTheme();
}
function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('-translate-x-full', !open);
  document.getElementById('sidebar-backdrop').classList.toggle('hidden', !open);
}
function navigate(sec) {
  state.section = sec;
  toggleSidebar(false);
  renderAll();
}
function focusMember(id) {
  state.focusMemberId = id;
  state.childPage = 0;
  state.actionNodeId = null;
  state.section = 'tree';
  renderAll();
}
function onNodeClick(ev, id) {
  ev.stopPropagation();
  if (nodeClickTimer) {
    clearTimeout(nodeClickTimer);
    nodeClickTimer = null;
  }
  nodeClickTimer = setTimeout(() => {
    nodeClickTimer = null;
    const wasSameOpen = state.actionNodeId === id && state.focusMemberId === id;
    state.focusMemberId = id;
    state.actionNodeId = wasSameOpen ? null : id;
    renderAll();
  }, 200);
}
function onNodeDblClick(ev, id) {
  ev.stopPropagation();
  if (nodeClickTimer) {
    clearTimeout(nodeClickTimer);
    nodeClickTimer = null;
  }
  state.actionNodeId = null;
  renderAll();
  openMemberModal(id);
}
function clearActionMenu() {
  if (state.actionNodeId) {
    state.actionNodeId = null;
    renderAll();
  }
}
function ensureLogin() {
  if (!state.currentUser) {
    openAuthModal();
    toast('Silakan masuk akun terlebih dahulu untuk menyimpan perubahan.', 'err');
    return false;
  }
  return true;
}

function renderChrome() {
  document.getElementById('page-title').textContent = TITLES[state.section] || 'Silsilah Keluarga';
  document.getElementById('footer-name').textContent = `${state.familyName} · Arsip Silsilah (PHP <?= PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION ?> · ${state.storageMode.toUpperCase()})`;
  document.getElementById('nav-list').innerHTML = NAV_ITEMS.map(item => {
    const active = state.section === item.id;
    return `<button onclick="navigate('${item.id}')" class="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
      active
        ? 'bg-[#EAF2EE] dark:bg-[#1B2D25] text-[#14533C] dark:text-[#9AD0B6]'
        : 'text-[#4D5D56] dark:text-[#98A8A1] hover:bg-[#F4F7F5] dark:hover:bg-[#18231E]'
    }">${esc(item.label)}</button>`;
  }).join('');

  document.getElementById('sidebar-account').innerHTML = state.currentUser
    ? `<div class="px-3 py-2.5 rounded-xl bg-[#F4F7F5] dark:bg-[#18221E] flex items-center justify-between gap-2">
         <div class="min-w-0">
           <p class="text-xs font-semibold truncate">${esc(state.currentUser.name)}</p>
           <p class="text-[11px] text-[#64736C] dark:text-[#8E9F97] truncate">${esc(ROLE_LABEL[state.currentUser.role] || state.currentUser.role)}</p>
         </div>
         <button onclick="doLogout()" class="text-[11px] font-medium text-[#9B2C2C] hover:underline shrink-0">Keluar</button>
       </div>`
    : `<button onclick="openAuthModal()" class="w-full py-2.5 px-3 rounded-xl bg-[#14533C] hover:bg-[#114431] text-white text-xs font-semibold">Masuk Akun Keluarga</button>`;
}

function renderAll() {
  renderChrome();
  const root = document.getElementById('main-content');
  if (state.section === 'overview') root.innerHTML = viewOverview();
  else if (state.section === 'tree') root.innerHTML = viewTree();
  else if (state.section === 'directory') root.innerHTML = viewDirectory();
  else if (state.section === 'regions') root.innerHTML = viewRegions();
  else if (state.section === 'gallery') root.innerHTML = viewGallery();
  else if (state.section === 'events') root.innerHTML = viewEvents();
  else if (state.section === 'accounts') root.innerHTML = viewAccounts();
  else if (state.section === 'aapanel') root.innerHTML = viewAaPanel();
}

// ================= VIEWS =================
function viewOverview() {
  const maxGen = state.members.reduce((a, m) => Math.max(a, m.generation || 1), 1);
  const living = state.members.filter(m => m.isAlive).length;
  const mertua = state.members.filter(m => m.lineageSide === 'mertua').length;
  const verified = state.members.filter(m => m.verificationStatus === 'terverifikasi').length;
  const pending = state.members.length - verified;
  const heroImg = (state.gallery[0] && state.gallery[0].imageUrl) || 'assets/images/gallery_reunion_hall_1797989932862.jpg';

  const regStats = state.regions.map(r => {
    const count = state.members.filter(m => m.regionId === r.id).length;
    const pct = state.members.length ? Math.round((count / state.members.length) * 100) : 0;
    return { ...r, count, pct };
  }).sort((a, b) => b.count - a.count);

  const upcoming = [...state.events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  return `
  <div class="space-y-8">
    <section class="relative overflow-hidden rounded-2xl border border-[#DFE5E2] dark:border-[#24302B] bg-[#10261D]">
      <img src="${esc(heroImg)}" alt="Pertemuan keluarga" class="absolute inset-0 w-full h-full object-cover opacity-55" />
      <div class="absolute inset-0 bg-gradient-to-r from-[#0B2118]/95 via-[#0B2118]/80 to-[#0B2118]/35"></div>
      <div class="relative z-10 px-6 py-10 sm:px-10 sm:py-12 max-w-2xl">
        <p class="text-xs font-medium text-[#B8D8C8] mb-2">Arsip Silsilah Digital · Versi PHP 8.x</p>
        <h2 class="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">${esc(state.familyName)}</h2>
        <p class="mt-3 text-sm sm:text-base text-[#D7E6DF] leading-relaxed">${esc(state.familyMotto)} Seluruh leluhur, keturunan, dan pihak mertua terhubung dalam satu platform PHP ringan yang siap pakai di aaPanel.</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <button onclick="navigate('tree')" class="px-5 py-2.5 rounded-lg bg-white text-[#103828] hover:bg-[#EFF5F2] text-sm font-semibold">Buka Pohon Silsilah</button>
          <button onclick="navigate('aapanel')" class="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium">Panduan aaPanel PHP</button>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 py-5 px-6 rounded-2xl bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B]">
      <div><p class="text-xs text-[#64736C] dark:text-[#92A39B]">Anggota Tercatat</p><p class="mt-1 font-display text-3xl font-semibold tabular-nums">${state.members.length}</p><p class="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">${living} hidup · ${mertua} pihak mertua</p></div>
      <div class="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8"><p class="text-xs text-[#64736C] dark:text-[#92A39B]">Rentang Generasi</p><p class="mt-1 font-display text-3xl font-semibold tabular-nums">${maxGen}</p><p class="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97]">Penelusuran dua arah</p></div>
      <div class="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8"><p class="text-xs text-[#64736C] dark:text-[#92A39B]">Wilayah & Verifikasi</p><p class="mt-1 font-display text-3xl font-semibold tabular-nums">${state.regions.length}</p><p class="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">${verified} sah · ${pending} menunggu</p></div>
      <div class="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8"><p class="text-xs text-[#64736C] dark:text-[#92A39B]">Agenda Mendatang</p><p class="mt-1 font-display text-3xl font-semibold tabular-nums">${state.events.length}</p><p class="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">${state.gallery.length} arsip galeri</p></div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section class="lg:col-span-7 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-display text-xl font-semibold">Sebaran Anggota per Wilayah</h3>
          <button onclick="navigate('regions')" class="text-xs font-semibold text-[#14533C] dark:text-[#86C3A9] hover:underline">Kelola Wilayah →</button>
        </div>
        ${regStats.map(r => `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm gap-4">
              <div><div class="font-medium">${esc(r.name)}</div><div class="text-xs text-[#64736C] dark:text-[#92A39B]">Koordinator: ${esc(r.coordinatorName)}</div></div>
              <span class="font-mono text-xs tabular-nums shrink-0">${r.count} (${r.pct}%)</span>
            </div>
            <div class="h-2 rounded-full bg-[#ECF1EE] dark:bg-[#1F2B26] overflow-hidden"><div class="h-full rounded-full bg-[#14533C] dark:bg-[#3A9470]" style="width:${Math.max(4, r.pct)}%"></div></div>
          </div>`).join('')}
      </section>

      <section class="lg:col-span-5 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-display text-xl font-semibold">Agenda Terdekat</h3>
          <button onclick="navigate('events')" class="text-xs font-semibold text-[#14533C] dark:text-[#86C3A9] hover:underline">Semua →</button>
        </div>
        <div class="divide-y divide-[#EAEEEC] dark:divide-[#212E28]">
          ${upcoming.map(e => `
            <div class="py-3 first:pt-0 last:pb-0">
              <p class="text-xs text-[#64736C] dark:text-[#92A39B]">${esc(e.category)} · ${esc(fmtDate(e.date))}</p>
              <p class="text-sm font-semibold mt-0.5">${esc(e.title)}</p>
              <p class="text-xs text-[#5E6D66] dark:text-[#8E9F97] mt-0.5">${esc(e.location)}</p>
            </div>`).join('')}
        </div>
      </section>
    </div>

    <section class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6">
      <h3 class="font-display text-lg font-semibold mb-4">Pembaruan Data Terbaru</h3>
      <div class="divide-y divide-[#EAEEEC] dark:divide-[#212E28]">
        ${state.activityLogs.slice(0, 5).map(l => `
          <div class="py-2.5 flex items-start justify-between gap-4 text-sm">
            <span><strong>${esc(l.actor)}</strong> ${esc(l.action)} <span class="text-[#14533C] dark:text-[#86C3A9] font-medium">${esc(l.target)}</span></span>
            <span class="font-mono text-[11px] text-[#788780] whitespace-nowrap">${esc(fmtDate(l.timestamp))}</span>
          </div>`).join('')}
      </div>
    </section>
  </div>`;
}

function getMember(id) { return state.members.find(m => m.id === id); }
function getChildren(id) { return state.members.filter(m => m.fatherId === id || m.motherId === id); }
function getCoupleChildren(m, sp) {
  const seen = new Set();
  const list = [];
  for (const c of state.members) {
    if (c.fatherId === m.id || c.motherId === m.id || (sp && (c.fatherId === sp.id || c.motherId === sp.id))) {
      if (!seen.has(c.id) && c.id !== m.id && (!sp || c.id !== sp.id)) {
        seen.add(c.id);
        list.push(c);
      }
    }
  }
  return list.sort((a, b) => (a.birthYear || 0) - (b.birthYear || 0));
}
function getSiblings(m) {
  if (!m.fatherId && !m.motherId) return [];
  return state.members.filter(o => o.id !== m.id && ((m.fatherId && o.fatherId === m.fatherId) || (m.motherId && o.motherId === m.motherId)));
}
function getRegion(id) { return state.regions.find(r => r.id === id); }
function spouseLabel(m) { return m.gender === 'P' ? 'Tambah Suami' : 'Tambah Istri'; }
function spouseGender(m) { return m.gender === 'P' ? 'L' : 'P'; }

function buildAncestorTiers(start) {
  if (!start) return [];
  const tiers = [];
  const visited = new Set([start.id]);
  let layer = [];
  if (start.fatherId && getMember(start.fatherId)) { layer.push(getMember(start.fatherId)); visited.add(start.fatherId); }
  if (start.motherId && getMember(start.motherId)) { layer.push(getMember(start.motherId)); visited.add(start.motherId); }
  while (layer.length > 0 && tiers.length < 12) {
    tiers.push(layer);
    const next = [];
    for (const p of layer) {
      if (p.fatherId && !visited.has(p.fatherId) && getMember(p.fatherId)) { visited.add(p.fatherId); next.push(getMember(p.fatherId)); }
      if (p.motherId && !visited.has(p.motherId) && getMember(p.motherId)) { visited.add(p.motherId); next.push(getMember(p.motherId)); }
    }
    layer = next;
  }
  return tiers;
}

function tierLabel(tier) {
  if (tier === 1) return 'Orang Tua & Mertua';
  if (tier === 2) return 'Kakek & Nenek';
  if (tier === 3) return 'Buyut (Generasi ke-3 di Atas)';
  return `Leluhur (${tier} Tingkat di Atas)`;
}

function nodeCard(m, variant = 'parent') {
  const isFocus = variant === 'focus' || m.id === state.focusMemberId;
  const isMenuOpen = state.actionNodeId === m.id;
  const cls = isFocus
    ? 'bg-[#14533C] text-white border-[#14533C] ring-2 ring-[#14533C]/25'
    : variant === 'mertua'
      ? 'bg-[#FAF7F0] dark:bg-[#211D15] border-[#DFD4BC] dark:border-[#463B25] hover:border-[#9A742B]'
      : variant === 'spouse'
        ? 'bg-white dark:bg-[#18231E] border-[#CFC4AC] dark:border-[#4D422A] hover:border-[#9A742B]'
        : 'bg-white dark:bg-[#161F1B] border-[#D8E0DC] dark:border-[#293832] hover:border-[#14533C]';
  const reg = getRegion(m.regionId);
  const addr = (m.address && m.address.trim()) || (reg ? reg.name : '') || m.birthPlace || '—';
  const targetSpGender = spouseGender(m);
  const focusRing = isMenuOpen && !isFocus ? 'ring-2 ring-[#14533C]/30' : '';

  return `<div class="relative ${isMenuOpen ? 'z-30' : 'z-10'}">
    <button type="button" onclick="onNodeClick(event, '${esc(m.id)}')" ondblclick="onNodeDblClick(event, '${esc(m.id)}')" title="Klik 1x: Lihat seluruh silsilah & tambah relasi · Klik 2x: Edit profil" class="w-[208px] text-left rounded-xl border p-2.5 transition-colors select-none ${cls} ${focusRing}">
      <div class="flex items-center gap-2.5">
        ${avatarHtml(m, 'md')}
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold truncate ${isFocus ? 'text-white' : ''}">${esc(m.fullName)}</p>
          <p class="text-[11px] mt-0.5 truncate ${isFocus ? 'text-[#D6ECE1]' : 'text-[#64736C] dark:text-[#8E9F97]'}">${esc(addr)}</p>
        </div>
      </div>
    </button>
    ${isMenuOpen ? `
      <div onclick="event.stopPropagation()" class="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[204px] bg-white dark:bg-[#17211D] border border-[#D4DDD8] dark:border-[#2C3C35] rounded-xl shadow-lg p-1.5 z-40">
        <button type="button" onclick="openChildModal('${esc(m.id)}')" class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium hover:bg-[#EFF5F2] dark:hover:bg-[#22322B] whitespace-nowrap">+ Tambah Anak</button>
        <button type="button" onclick="openSpouseModal('${esc(m.id)}','${targetSpGender}')" class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-[#85611E] dark:text-[#DCBF86] hover:bg-[#FAF6EC] dark:hover:bg-[#2B2518] whitespace-nowrap">+ ${esc(spouseLabel(m))}</button>
        <button type="button" onclick="openParentModal('${esc(m.id)}')" class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium hover:bg-[#EFF5F2] dark:hover:bg-[#22322B] whitespace-nowrap">+ Tambah Orang Tua</button>
      </div>` : ''}
  </div>`;
}

function descendantBranch(m, visited, isRootOfFull = false) {
  if (visited.has(m.id)) return '';
  visited.add(m.id);
  const sp = m.spouseId ? getMember(m.spouseId) : null;
  const showSp = sp && !visited.has(sp.id);
  if (showSp) visited.add(sp.id);
  const kids = getCoupleChildren(m, sp).filter(k => !visited.has(k.id));
  const variant = m.id === state.focusMemberId ? 'focus' : (m.lineageSide === 'mertua' ? 'mertua' : (isRootOfFull ? 'parent' : 'child'));
  return `<div class="flex flex-col items-center">
    <div class="flex items-center justify-center gap-2">
      ${nodeCard(m, variant)}
      ${showSp ? `<div class="w-4 h-0.5 bg-[#9A742B] shrink-0"></div>${nodeCard(sp, sp.lineageSide==='mertua'?'mertua':'spouse')}` : ''}
    </div>
    ${kids.length ? `<div class="flex flex-col items-center">
      <div class="w-px h-6 bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>
      <div class="flex items-start justify-center gap-5 relative">
        ${kids.map((c, idx) => `<div class="flex flex-col items-center relative pt-5">
          ${kids.length > 1 && idx > 0 ? '<div class="absolute top-0 left-0 right-1/2 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>' : ''}
          ${kids.length > 1 && idx < kids.length - 1 ? '<div class="absolute top-0 left-1/2 right-0 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>' : ''}
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-px h-5 bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>
          ${descendantBranch(c, visited)}
        </div>`).join('')}
      </div>
    </div>` : ''}
  </div>`;
}

function countDesc(m, sp, seen) {
  const kids = getCoupleChildren(m, sp).filter(k => !seen.has(k.id));
  let total = kids.length;
  for (const k of kids) {
    seen.add(k.id);
    total += countDesc(k, k.spouseId ? getMember(k.spouseId) : null, seen);
  }
  return total;
}

function outlineBranch(m, depth) {
  const kids = getChildren(m.id);
  const sp = m.spouseId ? getMember(m.spouseId) : null;
  const reg = getRegion(m.regionId);
  const addr = (m.address && m.address.trim()) || (reg ? reg.name : '') || m.birthPlace || '—';
  const exp = state.expandedOutline.has(m.id);
  const isMenuOpen = state.actionNodeId === m.id;
  const targetSpGender = spouseGender(m);
  return `<div class="${depth > 0 ? 'ml-6 pl-4 border-l border-[#DDE4E0] dark:border-[#26342E]' : ''}">
    <div class="flex items-center justify-between gap-2 py-2 px-3 rounded-lg hover:bg-[#F3F6F4] dark:hover:bg-[#1C2723]">
      <div class="flex items-center gap-2 min-w-0">
        ${kids.length ? `<button onclick="toggleOutline('${esc(m.id)}')" class="w-5 text-xs text-[#5C6B64]">${exp ? '▾' : '▸'}</button>` : '<span class="w-5"></span>'}
        ${avatarHtml(m, 'sm')}
        <div class="min-w-0">
          <button type="button" onclick="onNodeClick(event, '${esc(m.id)}')" ondblclick="onNodeDblClick(event, '${esc(m.id)}')" title="Klik 1x: Lihat seluruh silsilah & tambah relasi · Klik 2x: Edit profil" class="text-sm font-semibold hover:underline truncate block text-left">${esc(m.fullName)}${sp ? ` &amp; ${esc(sp.nickname)}` : ''}</button>
          <p class="text-xs text-[#64736C] dark:text-[#8E9F97] truncate">${esc(addr)}</p>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0 text-xs">
        <button type="button" onclick="openMemberModal('${esc(m.id)}')" class="text-[#5C6B64] dark:text-[#9AA8A1] hover:underline">Edit</button>
        <button type="button" onclick="focusMember('${esc(m.id)}')" class="text-[#14533C] dark:text-[#86C3A9] hover:underline">Fokuskan</button>
      </div>
    </div>
    ${isMenuOpen ? `<div class="ml-8 mb-2 flex flex-wrap gap-1.5 text-xs">
      <button type="button" onclick="openChildModal('${esc(m.id)}')" class="px-2.5 py-1 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-[#14533C] dark:text-[#86C3A9]">+ Anak</button>
      <button type="button" onclick="openSpouseModal('${esc(m.id)}','${targetSpGender}')" class="px-2.5 py-1 rounded-lg border border-[#DFD4BC] bg-[#FAF7F0] dark:bg-[#211D15] text-[#85611E] dark:text-[#DCBF86]">+ ${m.gender==='P'?'Suami':'Istri'}</button>
      <button type="button" onclick="openParentModal('${esc(m.id)}')" class="px-2.5 py-1 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35]">+ Orang Tua</button>
    </div>` : ''}
    ${exp && kids.length ? kids.map(k => outlineBranch(k, depth + 1)).join('') : ''}
  </div>`;
}
function toggleOutline(id) {
  if (state.expandedOutline.has(id)) state.expandedOutline.delete(id);
  else state.expandedOutline.add(id);
  renderAll();
}

function viewTree() {
  const focus = getMember(state.focusMemberId) || getMember('m-11') || state.members[0];
  if (!focus) return `<div class="bg-white rounded-2xl p-12 text-center text-sm text-[#64736C]">Belum ada data anggota.</div>`;

  const sp = focus.spouseId ? getMember(focus.spouseId) : null;
  const ownTiers = buildAncestorTiers(focus);
  const inLawTiers = buildAncestorTiers(sp);
  const lf = state.lineageFilter;
  const maxDepth = Math.max(lf==='mertua'?0:ownTiers.length, lf==='sendiri'?0:inLawTiers.length);
  const ancRows = [];
  for (let tier = maxDepth; tier >= 1; tier--) {
    const own = lf==='mertua' ? [] : (ownTiers[tier - 1] || []);
    const inLaw = lf==='sendiri' ? [] : (inLawTiers[tier - 1] || []);
    if (own.length || inLaw.length) ancRows.push({ tier, own, inLaw });
  }
  const totalAnc = ancRows.reduce((s, r) => s + r.own.length + r.inLaw.length, 0);
  const directKids = getCoupleChildren(focus, sp);
  const totalDesc = countDesc(focus, sp, new Set([focus.id, ...(sp ? [sp.id] : [])]));
  const siblings = getSiblings(focus);
  const reg = getRegion(focus.regionId);
  const roots = state.members.filter(m => !m.fatherId && !m.motherId && m.generation === 1 && m.gender === 'L');

  // Full tree roots (all parentless roots)
  const fullRoots = (() => {
    const seen = new Set();
    const out = [];
    for (const c of state.members.filter(m => !m.fatherId && !m.motherId)) {
      if (seen.has(c.id)) continue;
      const csp = c.spouseId ? getMember(c.spouseId) : null;
      if (csp && (csp.fatherId || csp.motherId)) continue;
      if (csp && !csp.fatherId && !csp.motherId && c.gender === 'P' && csp.gender === 'L') continue;
      seen.add(c.id);
      if (csp) seen.add(csp.id);
      out.push(c);
    }
    return out.sort((a, b) => (a.generation - b.generation) || ((a.birthYear||0) - (b.birthYear||0)));
  })();

  const canVerify = state.currentUser && (state.currentUser.role === 'admin_pusat' || (state.currentUser.role === 'koordinator_wilayah' && state.currentUser.regionId === focus.regionId)) && focus.verificationStatus !== 'terverifikasi';

  return `
  <div class="space-y-5">
    <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex p-1 rounded-lg bg-[#EFF3F1] dark:bg-[#1C2622]">
          <button onclick="state.treeViewMode='canvas';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${state.treeViewMode==='canvas'?'bg-white dark:bg-[#293832] shadow-sm':''}">Pohon Dua Arah</button>
          <button onclick="state.treeViewMode='full';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${state.treeViewMode==='full'?'bg-white dark:bg-[#293832] shadow-sm':''}">Seluruh Silsilah</button>
          <button onclick="state.treeViewMode='outline';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${state.treeViewMode==='outline'?'bg-white dark:bg-[#293832] shadow-sm':''}">Daftar Hierarki</button>
        </div>
        ${state.treeViewMode==='canvas' ? `
        <div class="inline-flex p-1 rounded-lg bg-[#EFF3F1] dark:bg-[#1C2622]">
          <button onclick="state.lineageFilter='semua';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${lf==='semua'?'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm':''}">Semua Pihak</button>
          <button onclick="state.lineageFilter='sendiri';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${lf==='sendiri'?'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm':''}">Pihak Sendiri</button>
          <button onclick="state.lineageFilter='mertua';renderAll()" class="px-3 py-1.5 rounded-md text-xs font-medium ${lf==='mertua'?'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm':''}">Pihak Mertua</button>
        </div>` : ''}
        ${siblings.length && state.treeViewMode==='canvas' ? `<button onclick="state.showSiblings=!state.showSiblings;renderAll()" class="px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs font-medium">${state.showSiblings ? 'Sembunyikan Saudara' : `Tampilkan Saudara (+${siblings.length})`}</button>` : ''}
      </div>
      <div class="flex items-center gap-2">
        <select onchange="if(this.value)focusMember(this.value)" class="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-[#F8FAF9] dark:bg-[#101614] text-xs">
          <option value="">Loncat ke anggota...</option>
          ${state.members.map(m => `<option value="${esc(m.id)}" ${m.id===focus.id?'selected':''}>${esc(m.fullName)} (Gen ${m.generation})</option>`).join('')}
        </select>
        ${(state.treeViewMode==='canvas'||state.treeViewMode==='full') ? `
          <button onclick="state.zoom=Math.max(0.5,Number((state.zoom-0.1).toFixed(2)));renderAll()" class="px-2 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs">−</button>
          <span class="text-[11px] font-mono tabular-nums">${Math.round(state.zoom*100)}%</span>
          <button onclick="state.zoom=Math.min(1.2,Number((state.zoom+0.1).toFixed(2)));renderAll()" class="px-2 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs">+</button>
        ` : ''}
        <button onclick="state.zoom=1;focusMember('m-11')" class="px-2.5 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs">Reset</button>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div class="xl:col-span-8">
        ${state.treeViewMode === 'canvas' ? `
        <div onclick="clearActionMenu()" class="tree-canvas-grid bg-[#F8FAF9] dark:bg-[#101714] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-x-auto p-6 sm:p-8 pb-44 min-h-[560px]">
          <p class="text-[11px] text-center text-[#64736C] dark:text-[#8E9F97] mb-5">Klik 1x kartu untuk menampilkan silsilah ke atas &amp; bawah + opsi tambah relasi · Klik 2x untuk edit profil</p>
          <div class="flex flex-col items-center gap-5 min-w-max mx-auto origin-top" style="transform:scale(${state.zoom})">
            ${ancRows.map(row => `
            <div class="flex flex-col items-center">
              <p class="text-[11px] text-[#64736C] mb-2">${esc(tierLabel(row.tier))}</p>
              <div class="flex items-start justify-center gap-8">
                ${row.own.length ? `<div class="flex flex-col items-center gap-1.5">${row.tier===1?'<span class="text-[10px] font-medium text-[#14533C] dark:text-[#86C3A9]">Pihak Sendiri</span>':''}<div class="flex gap-3">${row.own.map(p => nodeCard(p, 'parent')).join('')}</div></div>` : ''}
                ${row.own.length && row.inLaw.length ? '<div class="w-px h-14 bg-[#D8E0DC] dark:bg-[#293832] self-center"></div>' : ''}
                ${row.inLaw.length ? `<div class="flex flex-col items-center gap-1.5">${row.tier===1?'<span class="text-[10px] font-medium text-[#85611E] dark:text-[#DCBF86]">Pihak Mertua</span>':''}<div class="flex gap-3">${row.inLaw.map(p => nodeCard(p, 'mertua')).join('')}</div></div>` : ''}
              </div>
              <div class="w-px h-6 bg-[#9EB2A8] dark:bg-[#3A4F45] mt-2"></div>
            </div>`).join('')}

            <div class="flex flex-col items-center">
              <span class="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9] mb-2">Titik Fokus · ${totalAnc} leluhur ke atas · ${totalDesc} keturunan ke bawah</span>
              <div class="flex items-center justify-center gap-2.5">
                ${nodeCard(focus, 'focus')}
                ${sp ? `<div class="w-6 h-0.5 bg-[#9A742B]"></div>${nodeCard(sp, 'spouse')}` : ''}
              </div>
              ${siblings.length ? (state.showSiblings
                ? `<p class="text-[11px] text-[#64736C] mt-4 mb-2">Saudara Kandung (${siblings.length})</p><div class="flex justify-center gap-2.5 flex-wrap">${siblings.map(s => nodeCard(s, 'sibling')).join('')}</div>`
                : `<button onclick="state.showSiblings=true;renderAll()" class="mt-4 px-3 py-1.5 rounded-lg border border-dashed border-[#B2C2BA] text-xs font-medium">+${siblings.length} Saudara Kandung</button>`
              ) : ''}
            </div>

            <div class="flex flex-col items-center w-full">
              <div class="w-px h-6 bg-[#14533C]/45"></div>
              ${directKids.length ? `
                <span class="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9] mt-1 mb-3">Seluruh Keturunan ke Bawah (${totalDesc} orang)</span>
                <div class="flex items-start justify-center gap-6">
                  ${directKids.map((c, idx) => {
                    const bv = new Set([focus.id, ...(sp ? [sp.id] : [])]);
                    return `<div class="flex flex-col items-center relative pt-5">
                      ${directKids.length > 1 && idx > 0 ? '<div class="absolute top-0 left-0 right-1/2 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>' : ''}
                      ${directKids.length > 1 && idx < directKids.length - 1 ? '<div class="absolute top-0 left-1/2 right-0 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>' : ''}
                      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-px h-5 bg-[#9EB2A8] dark:bg-[#3A4F45]"></div>
                      ${descendantBranch(c, bv)}
                    </div>`;
                  }).join('')}
                </div>`
              : `<p class="text-xs text-[#6E7D76] mt-2">Belum ada keturunan tercatat.</p>`}
            </div>
          </div>
        </div>`
        : state.treeViewMode === 'full' ? `
        <div onclick="clearActionMenu()" class="tree-canvas-grid bg-[#F8FAF9] dark:bg-[#101714] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-x-auto p-6 sm:p-8 pb-44 min-h-[560px]">
          <p class="text-[11px] text-center text-[#64736C] dark:text-[#8E9F97] mb-5">Menampilkan seluruh silsilah (${state.members.length} anggota) · Klik 1x: Tambah relasi · Klik 2x: Edit profil</p>
          <div class="flex flex-col items-center gap-12 min-w-max mx-auto origin-top" style="transform:scale(${state.zoom})">
            ${(() => {
              const fv = new Set();
              return fullRoots.map(rt => fv.has(rt.id) ? '' : `<div class="flex flex-col items-center gap-3"><span class="text-[11px] font-medium text-[#64736C]">Garis Utama: ${esc(rt.fullName)}</span>${descendantBranch(rt, fv, true)}</div>`).join('');
            })()}
          </div>
        </div>`
        : `<div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">${roots.map(r => outlineBranch(r, 0)).join('')}</div>`}
      </div>

      <aside class="xl:col-span-4 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-4">
        <div class="flex items-start gap-3.5">
          ${avatarHtml(focus, 'xl')}
          <div class="min-w-0">
            <p class="text-xs text-[#64736C] dark:text-[#92A39B]">Gen ${focus.generation} · ${esc(LINEAGE_LABEL[focus.lineageSide] || '')}</p>
            <h2 class="font-display text-xl font-semibold leading-tight mt-0.5">${esc(focus.fullName)}</h2>
            <p class="text-xs text-[#55645D] dark:text-[#96A69F] mt-1 tabular-nums">${esc(focus.birthPlace || 'Indonesia')}, ${focus.birthYear}${!focus.isAlive ? ' (Alm.)' : ''}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
          <button onclick="openMemberModal('${esc(focus.id)}')" class="px-3.5 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">Edit Profil</button>
          <button onclick="openChildModal('${esc(focus.id)}')" class="px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] text-xs font-medium">Tambah Anak</button>
          <button onclick="openSpouseModal('${esc(focus.id)}','${spouseGender(focus)}')" class="px-3.5 py-2 rounded-lg border border-[#DFD4BC] dark:border-[#463B25] text-xs font-medium text-[#85611E] dark:text-[#DCBF86]">${esc(spouseLabel(focus))}</button>
          <button onclick="openParentModal('${esc(focus.id)}')" class="px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] text-xs font-medium">Tambah Orang Tua</button>
          ${canVerify ? `<button onclick="verifyMember('${esc(focus.id)}')" class="px-3 py-2 rounded-lg border border-[#C6DED1] text-[#14533C] dark:text-[#86C3A9] text-xs font-medium">Verifikasi</button>` : ''}
        </div>
        <dl class="space-y-2.5 text-xs pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
          <div><dt class="text-[#64736C]">Wilayah &amp; Status</dt><dd class="font-medium mt-0.5">${esc(reg ? reg.name : '—')} · ${esc(VERIF_LABEL[focus.verificationStatus] || '')}</dd></div>
          ${focus.address ? `<div><dt class="text-[#64736C]">Alamat Domisili</dt><dd class="mt-0.5">${esc(focus.address)}</dd></div>` : ''}
          ${focus.occupation ? `<div><dt class="text-[#64736C]">Profesi</dt><dd class="mt-0.5">${esc(focus.occupation)}</dd></div>` : ''}
          ${focus.phone ? `<div><dt class="text-[#64736C]">Kontak</dt><dd class="font-mono mt-0.5">${esc(focus.phone)}</dd></div>` : ''}
          ${focus.bio ? `<div><dt class="text-[#64736C]">Catatan</dt><dd class="mt-0.5 leading-relaxed text-[#4A5952] dark:text-[#B3C2BA]">${esc(focus.bio)}</dd></div>` : ''}
        </dl>
      </aside>
    </div>
  </div>`;
}

function viewDirectory() {
  const f = state.dirFilters;
  const q = f.q.toLowerCase();
  const rows = state.members.filter(m => {
    if (f.region !== 'all' && m.regionId !== f.region) return false;
    if (f.gen !== 'all' && String(m.generation) !== f.gen) return false;
    if (f.side !== 'all' && m.lineageSide !== f.side) return false;
    if (f.verif !== 'all' && m.verificationStatus !== f.verif) return false;
    if (q && !(m.fullName + ' ' + m.nickname + ' ' + (m.occupation || '') + ' ' + (m.birthPlace || '')).toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => a.generation - b.generation || a.birthYear - b.birthYear);

  const gens = [...new Set(state.members.map(m => m.generation))].sort((a, b) => a - b);

  return `
  <div class="space-y-5">
    <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-4 space-y-3">
      <div class="flex flex-col sm:flex-row gap-3 justify-between">
        <input value="${esc(f.q)}" oninput="state.dirFilters.q=this.value;renderAll()" placeholder="Cari nama, kota, atau profesi..." class="flex-1 max-w-md px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-[#F8FAF9] dark:bg-[#101614] text-sm" />
        <div class="flex gap-2">
          <button onclick="exportCsv()" class="px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs font-medium">Ekspor CSV</button>
          <button onclick="openMemberModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">+ Tambah</button>
        </div>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <select onchange="state.dirFilters.region=this.value;renderAll()" class="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs"><option value="all">Semua Wilayah</option>${state.regions.map(r => `<option value="${esc(r.id)}" ${f.region===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select>
        <select onchange="state.dirFilters.gen=this.value;renderAll()" class="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs"><option value="all">Semua Generasi</option>${gens.map(g => `<option value="${g}" ${f.gen===String(g)?'selected':''}>Generasi ke-${g}</option>`).join('')}</select>
        <select onchange="state.dirFilters.side=this.value;renderAll()" class="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs"><option value="all">Semua Pihak</option><option value="sendiri" ${f.side==='sendiri'?'selected':''}>Pihak Sendiri</option><option value="mertua" ${f.side==='mertua'?'selected':''}>Pihak Mertua</option><option value="menantu" ${f.side==='menantu'?'selected':''}>Menantu</option></select>
        <select onchange="state.dirFilters.verif=this.value;renderAll()" class="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs"><option value="all">Semua Verifikasi</option><option value="terverifikasi" ${f.verif==='terverifikasi'?'selected':''}>Terverifikasi</option><option value="menunggu" ${f.verif==='menunggu'?'selected':''}>Menunggu</option></select>
      </div>
    </div>

    <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead><tr class="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64]">
            <th class="py-3 px-4">Anggota</th><th class="py-3 px-4">Gen / Tahun</th><th class="py-3 px-4">Pihak</th><th class="py-3 px-4">Wilayah</th><th class="py-3 px-4">Verifikasi</th><th class="py-3 px-4 text-right">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
            ${rows.map(m => {
              const r = getRegion(m.regionId);
              const isAdmin = state.currentUser && state.currentUser.role === 'admin_pusat';
              return `<tr class="hover:bg-[#F7FAF8] dark:hover:bg-[#19231F]">
                <td class="py-3 px-4"><div class="flex items-center gap-2.5">${avatarHtml(m,'sm')}<div><p class="font-semibold">${esc(m.fullName)}</p><p class="text-xs text-[#64736C]">${esc(m.occupation || m.birthPlace || '—')}</p></div></div></td>
                <td class="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">Gen ${m.generation} · ${m.birthYear}${!m.isAlive?' (Alm.)':''}</td>
                <td class="py-3 px-4 text-xs whitespace-nowrap">${esc(LINEAGE_LABEL[m.lineageSide]||'')}</td>
                <td class="py-3 px-4 text-xs whitespace-nowrap">${esc(r ? r.name : '—')}</td>
                <td class="py-3 px-4 text-xs font-medium whitespace-nowrap ${m.verificationStatus==='terverifikasi'?'text-[#14533C] dark:text-[#86C3A9]':'text-[#85611E] dark:text-[#DCBF86]'}">${esc(VERIF_LABEL[m.verificationStatus]||'')}</td>
                <td class="py-3 px-4 text-right whitespace-nowrap space-x-2 text-xs">
                  <button onclick="focusMember('${esc(m.id)}')" class="text-[#14533C] dark:text-[#86C3A9] hover:underline">Pohon</button>
                  <button onclick="openMemberModal('${esc(m.id)}')" class="text-[#4A5952] dark:text-[#B3C2BA] hover:underline">Edit</button>
                  ${isAdmin ? `<button onclick="deleteMember('${esc(m.id)}')" class="text-[#9B2C2C] hover:underline">Hapus</button>` : ''}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-[#E6ECE9] dark:border-[#23302B] text-xs text-[#64736C]">Menampilkan ${rows.length} dari ${state.members.length} anggota.</div>
    </div>
  </div>`;
}

function viewRegions() {
  const isAdmin = state.currentUser && state.currentUser.role === 'admin_pusat';
  return `
  <div class="space-y-8">
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <div><h2 class="font-display text-2xl font-semibold">Hierarki Wilayah &amp; Koordinator</h2><p class="text-sm text-[#5C6B64]">Pengelompokan anggota berdasarkan domisili.</p></div>
        ${isAdmin ? `<button onclick="openRegionModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">+ Tambah Wilayah</button>` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        ${state.regions.map(r => {
          const cnt = state.members.filter(m => m.regionId === r.id).length;
          return `<div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div><p class="text-xs text-[#64736C]">${esc(r.province)}</p><h3 class="font-display text-lg font-semibold mt-0.5">${esc(r.name)}</h3><p class="text-xs text-[#55645D] dark:text-[#96A69F] mt-2">${esc(r.description)}</p></div>
            <div class="pt-3 border-t border-[#EAEEEC] dark:border-[#212E28] space-y-1.5 text-xs">
              <div class="flex justify-between"><span class="text-[#64736C]">Koordinator</span><span class="font-semibold">${esc(r.coordinatorName)}</span></div>
              <div class="flex justify-between"><span class="text-[#64736C]">Anggota</span><span class="font-mono tabular-nums">${cnt} orang</span></div>
              <div class="flex justify-between"><span class="text-[#64736C]">Agenda</span><span class="truncate max-w-[180px]">${esc(r.meetingSchedule)}</span></div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>
    <section class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]"><h2 class="font-display text-xl font-semibold">Struktur Kepengurusan Keluarga</h2></div>
      <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead><tr class="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64]">
          <th class="py-3 px-4">Jabatan</th><th class="py-3 px-4">Nama</th><th class="py-3 px-4">Divisi · Periode</th><th class="py-3 px-4">Tugas</th>
        </tr></thead>
        <tbody class="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
          ${state.committee.map(c => `<tr><td class="py-3 px-4 font-semibold">${esc(c.position)}</td><td class="py-3 px-4 text-[#14533C] dark:text-[#86C3A9]"><button onclick="focusMember('${esc(c.memberId)}')" class="hover:underline">${esc(c.memberName)}</button></td><td class="py-3 px-4 text-xs">${esc(c.division)} · ${esc(c.period)}</td><td class="py-3 px-4 text-xs text-[#55645D]">${esc(c.responsibilities)}</td></tr>`).join('')}
        </tbody>
      </table></div>
    </section>
  </div>`;
}

function viewGallery() {
  const cats = ['Semua', 'Foto Keluarga', 'Dokumen Arsip', 'Acara', 'Tempat Bersejarah'];
  const items = state.galleryFilter === 'Semua' ? state.gallery : state.gallery.filter(g => g.category === state.galleryFilter);
  const canDel = state.currentUser && (state.currentUser.role === 'admin_pusat' || state.currentUser.role === 'koordinator_wilayah');
  return `
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex p-1 rounded-xl bg-[#EAEFED] dark:bg-[#19231F] overflow-x-auto">
        ${cats.map(c => `<button onclick="state.galleryFilter='${c}';renderAll()" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${state.galleryFilter===c?'bg-white dark:bg-[#293832] shadow-sm':''}">${c}</button>`).join('')}
      </div>
      <button onclick="openGalleryModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">+ Unggah Foto / Arsip</button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      ${items.map(g => `
        <article class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden flex flex-col">
          <div class="aspect-[16/10] bg-[#E9EFEA] dark:bg-[#1C2723] overflow-hidden">
            ${g.imageUrl ? `<img src="${esc(g.imageUrl)}" alt="${esc(g.title)}" class="w-full h-full object-cover" />` : `<div class="w-full h-full flex items-center justify-center text-xs text-[#64736C]">Dokumen Arsip</div>`}
          </div>
          <div class="p-5 flex-1 flex flex-col justify-between gap-3">
            <div><p class="text-xs text-[#64736C]">${esc(g.category)} · ${g.year}</p><h3 class="font-display text-lg font-semibold mt-1">${esc(g.title)}</h3><p class="text-xs text-[#55645D] dark:text-[#96A69F] mt-1">${esc(g.description)}</p></div>
            <div class="flex justify-between text-xs text-[#64736C] pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
              <span>Oleh ${esc(g.uploadedBy)}</span>
              ${canDel ? `<button onclick="deleteGallery('${esc(g.id)}')" class="text-[#9B2C2C] hover:underline">Hapus</button>` : ''}
            </div>
          </div>
        </article>`).join('')}
    </div>
  </div>`;
}

function viewEvents() {
  const cats = ['Semua', 'Halal Bihalal', 'Reuni Akbar', 'Arisan Keluarga', 'Doa Bersama', 'Rapat Pengurus'];
  const list = (state.eventFilter === 'Semua' ? state.events : state.events.filter(e => e.category === state.eventFilter)).slice().sort((a,b) => a.date.localeCompare(b.date));
  return `
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex p-1 rounded-xl bg-[#EAEFED] dark:bg-[#19231F] overflow-x-auto">
        ${cats.map(c => `<button onclick="state.eventFilter='${c}';renderAll()" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${state.eventFilter===c?'bg-white dark:bg-[#293832] shadow-sm':''}">${c}</button>`).join('')}
      </div>
      <button onclick="openEventModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">+ Tambah Agenda</button>
    </div>
    <div class="space-y-4">
      ${list.map(e => {
        const d = new Date(e.date);
        const att = state.rsvped.has(e.id);
        return `<article class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-5">
          <div class="w-20 shrink-0 rounded-xl bg-[#F2F6F4] dark:bg-[#1B2822] py-3 text-center">
            <div class="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9]">${isNaN(d)?'':d.toLocaleDateString('id-ID',{month:'short'})} ${isNaN(d)?'':d.getFullYear()}</div>
            <div class="font-display text-3xl font-semibold tabular-nums">${isNaN(d)?'—':String(d.getDate()).padStart(2,'0')}</div>
          </div>
          <div class="flex-1 space-y-1">
            <p class="text-xs text-[#64736C]">${esc(e.category)} · Penanggung jawab: ${esc(e.organizer)}</p>
            <h3 class="font-display text-xl font-semibold">${esc(e.title)}</h3>
            <p class="text-sm text-[#4A5952] dark:text-[#A8B7B0]">${esc(e.description)}</p>
            <p class="text-xs text-[#5C6B64] pt-1">${esc(e.time)} · ${esc(e.location)} · <span class="font-mono">${e.rsvpCount}${e.maxCapacity ? '/' + e.maxCapacity : ''} hadir</span></p>
          </div>
          <button onclick="toggleRsvp('${esc(e.id)}')" class="px-4 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${att?'bg-[#E3EFE9] text-[#14533C] border border-[#BBD6C8]':'bg-[#14533C] text-white'}">${att?'✓ Terkonfirmasi':'Konfirmasi Hadir'}</button>
        </article>`;
      }).join('')}
    </div>
  </div>`;
}

function viewAccounts() {
  const isAdmin = state.currentUser && state.currentUser.role === 'admin_pusat';
  return `
  <div class="space-y-6">
    ${!state.currentUser ? `<div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] rounded-2xl p-5 flex items-center justify-between gap-4"><div><h3 class="font-display text-lg font-semibold">Mode Pratinjau Tamu</h3><p class="text-xs text-[#64736C]">Masuk sebagai Admin Pusat untuk mengelola akun &amp; mereset kata sandi.</p></div><button onclick="openAuthModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">Masuk Akun</button></div>` : ''}
    <section class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[#E6ECE9] dark:border-[#23302B] flex items-center justify-between">
        <div><h2 class="font-display text-xl font-semibold">Daftar Akun &amp; Hak Akses (RBAC)</h2><p class="text-xs text-[#64736C]">Reset kata sandi dan kelola peran anggota.</p></div>
        ${isAdmin ? `<button onclick="openUserModal()" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">+ Tambah Akun</button>` : ''}
      </div>
      <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead><tr class="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64]">
          <th class="py-3 px-4">Nama &amp; Email</th><th class="py-3 px-4">Peran</th><th class="py-3 px-4 text-right">Pemulihan</th>
        </tr></thead>
        <tbody class="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
          ${state.users.map(u => `<tr>
            <td class="py-3 px-4"><p class="font-semibold">${esc(u.name)}</p><p class="font-mono text-xs text-[#64736C]">${esc(u.email)}</p></td>
            <td class="py-3 px-4 text-xs">${isAdmin
              ? `<select onchange="changeRole('${esc(u.id)}', this.value)" class="px-2 py-1 rounded border text-xs"><option value="admin_pusat" ${u.role==='admin_pusat'?'selected':''}>Admin Pusat</option><option value="koordinator_wilayah" ${u.role==='koordinator_wilayah'?'selected':''}>Koordinator Wilayah</option><option value="anggota" ${u.role==='anggota'?'selected':''}>Anggota</option></select>`
              : esc(ROLE_LABEL[u.role] || u.role)}</td>
            <td class="py-3 px-4 text-right">${isAdmin ? `<button onclick="resetUserPass('${esc(u.id)}')" class="px-3 py-1.5 rounded-lg border text-xs">Reset Sandi</button>` : '<span class="text-xs text-[#788780]">Khusus Admin</span>'}</td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </section>

    <form onsubmit="saveFamilySettings(event)" class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 space-y-4 max-w-xl">
      <h3 class="font-display text-lg font-semibold">Identitas Keluarga Besar</h3>
      <div><label class="block text-xs font-medium mb-1">Nama Keluarga</label><input id="set-name" value="${esc(state.familyName)}" ${!isAdmin?'disabled':''} class="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-sm" /></div>
      <div><label class="block text-xs font-medium mb-1">Semboyan</label><textarea id="set-motto" rows="2" ${!isAdmin?'disabled':''} class="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-sm">${esc(state.familyMotto)}</textarea></div>
      ${isAdmin ? `<button type="submit" class="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium">Simpan Identitas</button>` : ''}
    </form>
  </div>`;
}

function viewAaPanel() {
  return `
  <div class="space-y-6">
    <section class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <p class="text-xs font-medium text-[#14533C] dark:text-[#86C3A9]">Mode Penyimpanan Aktif: ${esc(state.storageMode.toUpperCase())}</p>
        <h2 class="font-display text-2xl font-semibold mt-1">Panduan aaPanel (Edisi PHP 8.x — Tanpa Terminal)</h2>
        <p class="text-sm text-[#4A5952] dark:text-[#A8B7B0] mt-1">Berjalan langsung di <strong>Website → PHP Project</strong> aaPanel tanpa perlu Node.js, Composer, ataupun build.</p>
      </div>
      <a href="api.php?action=export_sql" class="px-5 py-2.5 rounded-xl bg-[#14533C] hover:bg-[#114431] text-white text-xs font-semibold whitespace-nowrap shrink-0 text-center">Unduh Cadangan SQL MySQL</a>
    </section>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">
        <h3 class="font-display text-lg font-semibold">1. Buat Website PHP di aaPanel</h3>
        <p class="text-xs text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">Buka <strong>Website → PHP Project → Add site</strong> → isi domain, pilih <strong>PHP 8.1/8.2/8.3</strong>, lalu upload isi folder <code>php-app/</code> ke direktori website.</p>
      </div>
      <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">
        <h3 class="font-display text-lg font-semibold">2. Atur Izin Folder Data &amp; Uploads</h3>
        <p class="text-xs text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">Di menu <strong>Files</strong>, pastikan folder <code>data/</code> dan <code>uploads/</code> memiliki <strong>Permission 755</strong> dan <strong>Owner: www</strong>.</p>
      </div>
      <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">
        <h3 class="font-display text-lg font-semibold">3. Hubungkan Cloudflare Tunnel</h3>
        <p class="text-xs text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">Arahkan Public Hostname Cloudflare Tunnel ke <code>http://127.0.0.1:80</code> (atau ubah <code>listen 2400;</code> di Config Nginx website aaPanel dan arahkan ke <code>http://127.0.0.1:2400</code>).</p>
      </div>
      <div class="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">
        <h3 class="font-display text-lg font-semibold">4. Opsional: Beralih ke MySQL</h3>
        <p class="text-xs text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">Buat database di <strong>aaPanel → Databases</strong>, buka <code>config.php</code>, ubah <code>'storage' =&gt; 'json'</code> menjadi <code>'mysql'</code>, lalu isi kredensial database.</p>
      </div>
    </div>
  </div>`;
}

// ================= MODALS & ACTIONS =================
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }
function modalWrap(title, bodyHtml) {
  document.getElementById('modal-root').innerHTML = `
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onclick="closeModal()">
    <div class="w-full max-w-lg max-h-[90vh] flex flex-col bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden" onclick="event.stopPropagation()">
      <div class="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]"><h2 class="font-display text-lg font-semibold">${esc(title)}</h2><button onclick="closeModal()" class="p-1.5 rounded-lg text-[#5C6B64]">✕</button></div>
      <div class="overflow-y-auto p-6">${bodyHtml}</div>
    </div>
  </div>`;
}

function openAuthModal() {
  modalWrap('Masuk Akun Keluarga', `
    <form onsubmit="doLogin(event)" class="space-y-4">
      <div><label class="block text-xs font-medium mb-1">Email</label><input id="login-email" type="email" required value="admin@silsilah.id" class="w-full px-3.5 py-2 rounded-lg border text-sm bg-white dark:bg-[#101614]" /></div>
      <div><label class="block text-xs font-medium mb-1">Kata Sandi</label><input id="login-pass" type="password" required value="Admin123!" class="w-full px-3.5 py-2 rounded-lg border text-sm bg-white dark:bg-[#101614]" /></div>
      <button type="submit" class="w-full py-2.5 rounded-lg bg-[#14533C] text-white text-sm font-medium">Masuk Sekarang</button>
    </form>
    <div class="mt-4 pt-4 border-t border-[#E6ECE9] dark:border-[#23302B] space-y-1.5 text-xs">
      <p class="font-medium text-[#5C6B64]">Akun demo cepat:</p>
      <button onclick="fillLogin('admin@silsilah.id','Admin123!')" class="w-full text-left px-3 py-1.5 rounded hover:bg-[#F3F6F4] dark:hover:bg-[#1F2B26]"><strong>Admin Pusat</strong> · admin@silsilah.id</button>
      <button onclick="fillLogin('arini@silsilah.id','Korwil123!')" class="w-full text-left px-3 py-1.5 rounded hover:bg-[#F3F6F4] dark:hover:bg-[#1F2B26]"><strong>Koordinator Jakarta</strong> · arini@silsilah.id</button>
      <button onclick="fillLogin('anggota@silsilah.id','Keluarga123!')" class="w-full text-left px-3 py-1.5 rounded hover:bg-[#F3F6F4] dark:hover:bg-[#1F2B26]"><strong>Anggota</strong> · anggota@silsilah.id</button>
    </div>`);
}
function fillLogin(e, p) { document.getElementById('login-email').value = e; document.getElementById('login-pass').value = p; }
async function doLogin(ev) {
  ev.preventDefault();
  try {
    const res = await api('login', { email: document.getElementById('login-email').value, password: document.getElementById('login-pass').value });
    state.currentUser = res.user;
    closeModal();
    toast(`Selamat datang, ${res.user.name}.`);
    await loadBootstrap();
  } catch (err) { toast(err.message, 'err'); }
}
async function doLogout() {
  await api('logout', {});
  state.currentUser = null;
  toast('Anda telah keluar dari akun.');
  renderAll();
}

function openMemberModal(editId = '', opts = {}) {
  if (!ensureLogin()) return;
  const m = editId ? getMember(editId) : null;
  const mode = !m ? (opts.mode || 'new') : 'edit';
  const isSpouse = mode === 'spouse';
  const isParent = mode === 'parent';
  const isChild = mode === 'child';
  const lockedGender = !m ? (opts.lockedGender || '') : '';
  const presetFather = opts.fatherId || '';
  const presetMother = opts.motherId || '';
  const presetSpouse = opts.spouseId || '';
  const presetGen = opts.generation || 3;
  const presetReg = opts.regionId || '';
  const presetSide = opts.lineageSide || (isSpouse ? 'menantu' : 'sendiri');
  state.relationCtx = !m && opts.targetMemberId ? { mode, targetMemberId: opts.targetMemberId, lockedGender } : null;
  state.actionNodeId = null;

  const males = state.members.filter(x => x.gender === 'L' && x.id !== editId);
  const females = state.members.filter(x => x.gender === 'P' && x.id !== editId);
  const allOther = state.members.filter(x => x.id !== editId);

  const title = m ? 'Perbarui Profil Anggota'
    : isSpouse ? (lockedGender==='L'?'Tambah Suami':'Tambah Istri')
    : isParent ? 'Tambah Orang Tua'
    : isChild ? 'Tambah Anak'
    : 'Tambah Anggota Keluarga';

  const note = !m && opts.targetMemberName ? (
    isSpouse ? `Otomatis tertaut sebagai ${lockedGender==='L'?'suami':'istri'} dari ${opts.targetMemberName}`
    : isParent ? `Otomatis ditautkan sebagai orang tua dari ${opts.targetMemberName}`
    : isChild ? `Otomatis ditautkan sebagai anak dari ${opts.targetMemberName}` : ''
  ) : '';

  modalWrap(title, `
    <form onsubmit="submitMember(event,'${esc(editId)}')" class="space-y-3.5 text-sm">
      ${note ? `<p class="text-xs px-3 py-2 rounded-lg bg-[#F1F7F4] dark:bg-[#193026] text-[#14533C] dark:text-[#9AD0B6] border border-[#C6DED1] dark:border-[#2D4F40]">${esc(note)}</p>` : ''}
      <div><label class="block text-xs font-medium mb-1">Nama Lengkap *</label><input id="mf-name" required value="${esc(m?m.fullName:'')}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
      <div><label class="block text-xs font-medium mb-1">Alamat Domisili</label><input id="mf-address" value="${esc(m&&m.address?m.address:'')}" placeholder="Ditampilkan pada kartu pohon silsilah" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-medium mb-1">Panggilan</label><input id="mf-nick" value="${esc(m?m.nickname:'')}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
        <div><label class="block text-xs font-medium mb-1">Kelamin</label>
          ${lockedGender
            ? `<input type="hidden" id="mf-gender" value="${esc(lockedGender)}" /><div class="w-full px-3 py-2 rounded-lg border border-[#C6DED1] bg-[#F1F7F4] dark:bg-[#193026] text-sm font-medium text-[#14533C] dark:text-[#9AD0B6]">${lockedGender==='L'?'Laki-laki (otomatis)':'Perempuan (otomatis)'}</div>`
            : `<select id="mf-gender" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="L" ${m&&m.gender==='L'?'selected':''}>Laki-laki</option><option value="P" ${m&&m.gender==='P'?'selected':''}>Perempuan</option></select>`}
        </div>
        <div><label class="block text-xs font-medium mb-1">Tahun Lahir</label><input id="mf-year" type="number" value="${m?m.birthYear:(isParent?1965:1995)}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
        <div><label class="block text-xs font-medium mb-1">Generasi</label><input id="mf-gen" type="number" min="1" value="${m?m.generation:presetGen}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
        <div><label class="block text-xs font-medium mb-1">Pihak Keluarga</label><select id="mf-side" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="sendiri" ${(m?m.lineageSide:presetSide)==='sendiri'?'selected':''}>Pihak Sendiri</option><option value="mertua" ${(m?m.lineageSide:presetSide)==='mertua'?'selected':''}>Pihak Mertua</option><option value="menantu" ${(m?m.lineageSide:presetSide)==='menantu'?'selected':''}>Menantu</option></select></div>
        <div><label class="block text-xs font-medium mb-1">Wilayah *</label><select id="mf-reg" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]">${state.regions.map(r => `<option value="${esc(r.id)}" ${(m?m.regionId:presetReg)===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></div>
        ${!isSpouse ? `
          <div><label class="block text-xs font-medium mb-1">Ayah</label><select id="mf-father" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="">—</option>${males.map(x => `<option value="${esc(x.id)}" ${(m?m.fatherId:presetFather)===x.id?'selected':''}>${esc(x.fullName)}</option>`).join('')}</select></div>
          <div><label class="block text-xs font-medium mb-1">Ibu</label><select id="mf-mother" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="">—</option>${females.map(x => `<option value="${esc(x.id)}" ${(m?m.motherId:presetMother)===x.id?'selected':''}>${esc(x.fullName)}</option>`).join('')}</select></div>
        ` : `<input type="hidden" id="mf-father" value="" /><input type="hidden" id="mf-mother" value="" />`}
      </div>
      <div><label class="block text-xs font-medium mb-1">Pasangan</label>
        ${isSpouse
          ? `<input type="hidden" id="mf-spouse" value="${esc(presetSpouse)}" /><div class="w-full px-3 py-2 rounded-lg border border-[#C6DED1] bg-[#F1F7F4] dark:bg-[#193026] text-sm font-medium text-[#14533C] dark:text-[#9AD0B6]">${esc(opts.targetMemberName || '')} (otomatis tertaut)</div>`
          : `<select id="mf-spouse" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="">—</option>${allOther.map(x => `<option value="${esc(x.id)}" ${m&&m.spouseId===x.id?'selected':''}>${esc(x.fullName)}</option>`).join('')}</select>`}
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-medium mb-1">Profesi</label><input id="mf-occ" value="${esc(m&&m.occupation?m.occupation:'')}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
        <div><label class="block text-xs font-medium mb-1">Kontak</label><input id="mf-phone" value="${esc(m&&m.phone?m.phone:'')}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
      </div>
      <div><label class="block text-xs font-medium mb-1">Catatan / Biografi</label><textarea id="mf-bio" rows="2" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]">${esc(m&&m.bio?m.bio:'')}</textarea></div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="px-4 py-2 text-xs rounded-lg">Batal</button><button type="submit" class="px-5 py-2 text-xs font-medium rounded-lg bg-[#14533C] text-white">Simpan</button></div>
    </form>`);
}
function openChildModal(parentId) {
  const p = getMember(parentId);
  if (!p) return;
  openMemberModal('', {
    mode: 'child',
    targetMemberId: p.id,
    targetMemberName: p.fullName,
    fatherId: p.gender==='L'?p.id:(p.spouseId||''),
    motherId: p.gender==='P'?p.id:(p.spouseId||''),
    generation: p.generation + 1,
    regionId: p.regionId,
    lineageSide: p.lineageSide === 'menantu' ? 'sendiri' : p.lineageSide,
  });
}
function openSpouseModal(targetId, gender) {
  const t = getMember(targetId);
  if (!t) return;
  openMemberModal('', {
    mode: 'spouse',
    targetMemberId: t.id,
    targetMemberName: t.fullName,
    spouseId: t.id,
    lockedGender: gender,
    generation: t.generation,
    regionId: t.regionId,
    lineageSide: t.lineageSide === 'mertua' ? 'mertua' : 'menantu',
  });
}
function openParentModal(childId) {
  const c = getMember(childId);
  if (!c) return;
  openMemberModal('', {
    mode: 'parent',
    targetMemberId: c.id,
    targetMemberName: c.fullName,
    generation: Math.max(1, c.generation - 1),
    regionId: c.regionId,
    lineageSide: c.lineageSide === 'menantu' ? 'mertua' : c.lineageSide,
  });
}
async function submitMember(ev, id) {
  ev.preventDefault();
  try {
    const payload = {
      id,
      fullName: document.getElementById('mf-name').value,
      address: document.getElementById('mf-address').value,
      nickname: document.getElementById('mf-nick').value,
      gender: document.getElementById('mf-gender').value,
      birthYear: Number(document.getElementById('mf-year').value),
      generation: Number(document.getElementById('mf-gen').value),
      lineageSide: document.getElementById('mf-side').value,
      regionId: document.getElementById('mf-reg').value,
      fatherId: document.getElementById('mf-father').value || null,
      motherId: document.getElementById('mf-mother').value || null,
      spouseId: document.getElementById('mf-spouse').value || null,
      occupation: document.getElementById('mf-occ').value,
      phone: document.getElementById('mf-phone').value,
      bio: document.getElementById('mf-bio').value,
    };
    if (!id && state.relationCtx && state.relationCtx.mode === 'parent') {
      payload.linkAsParentOfId = state.relationCtx.targetMemberId;
    }
    const saved = await api('save_member', payload);
    if (!id && !state.relationCtx) state.focusMemberId = saved.id;
    state.relationCtx = null;
    closeModal();
    toast(id ? 'Profil diperbarui.' : 'Anggota baru ditambahkan.');
    await loadBootstrap();
  } catch (err) { toast(err.message, 'err'); }
}
async function verifyMember(id) {
  if (!ensureLogin()) return;
  try { await api('verify_member', { id }); toast('Profil telah diverifikasi.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
async function deleteMember(id) {
  if (!ensureLogin()) return;
  try { await api('delete_member', { id }); toast('Profil dihapus.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
function openRegionModal() {
  modalWrap('Tambah Wilayah Baru', `<form onsubmit="submitRegion(event)" class="space-y-3 text-sm">
    <div><label class="block text-xs font-medium mb-1">Nama Wilayah *</label><input id="rf-name" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Provinsi *</label><input id="rf-prov" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Nama Koordinator</label><input id="rf-coord" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Jadwal Pertemuan</label><input id="rf-sched" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="px-4 py-2 text-xs">Batal</button><button class="px-4 py-2 text-xs rounded-lg bg-[#14533C] text-white">Simpan</button></div>
  </form>`);
}
async function submitRegion(ev) {
  ev.preventDefault();
  try { await api('add_region', { name: document.getElementById('rf-name').value, province: document.getElementById('rf-prov').value, coordinatorName: document.getElementById('rf-coord').value, meetingSchedule: document.getElementById('rf-sched').value }); closeModal(); toast('Wilayah ditambahkan.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
function openGalleryModal() {
  if (!ensureLogin()) return;
  modalWrap('Unggah Foto / Arsip', `<form onsubmit="submitGallery(event)" class="space-y-3 text-sm">
    <div><label class="block text-xs font-medium mb-1">Judul *</label><input id="gf-title" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div class="grid grid-cols-2 gap-3">
      <div><label class="block text-xs font-medium mb-1">Kategori</label><select id="gf-cat" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option>Foto Keluarga</option><option>Dokumen Arsip</option><option>Acara</option><option>Tempat Bersejarah</option></select></div>
      <div><label class="block text-xs font-medium mb-1">Tahun</label><input id="gf-year" type="number" value="${new Date().getFullYear()}" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    </div>
    <div><label class="block text-xs font-medium mb-1">Wilayah</label><select id="gf-reg" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]">${state.regions.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select></div>
    <div><label class="block text-xs font-medium mb-1">Pilih Foto (JPG/PNG/WebP, maks 5 MB)</label><input id="gf-file" type="file" accept="image/*" class="w-full text-xs" /></div>
    <div><label class="block text-xs font-medium mb-1">Keterangan</label><textarea id="gf-desc" rows="2" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"></textarea></div>
    <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="px-4 py-2 text-xs">Batal</button><button class="px-4 py-2 text-xs rounded-lg bg-[#14533C] text-white">Unggah</button></div>
  </form>`);
}
async function submitGallery(ev) {
  ev.preventDefault();
  const fd = new FormData();
  fd.append('title', document.getElementById('gf-title').value);
  fd.append('category', document.getElementById('gf-cat').value);
  fd.append('year', document.getElementById('gf-year').value);
  fd.append('regionId', document.getElementById('gf-reg').value);
  fd.append('description', document.getElementById('gf-desc').value);
  const f = document.getElementById('gf-file').files[0];
  if (f) fd.append('photo', f);
  try { await api('upload_gallery', fd, true); closeModal(); toast('Arsip galeri disimpan.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
async function deleteGallery(id) {
  if (!ensureLogin()) return;
  try { await api('delete_gallery', { id }); toast('Arsip dihapus.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
function openEventModal() {
  if (!ensureLogin()) return;
  modalWrap('Tambah Agenda Keluarga', `<form onsubmit="submitEvent(event)" class="space-y-3 text-sm">
    <div><label class="block text-xs font-medium mb-1">Judul Acara *</label><input id="ef-title" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div class="grid grid-cols-2 gap-3">
      <div><label class="block text-xs font-medium mb-1">Kategori</label><select id="ef-cat" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option>Halal Bihalal</option><option>Reuni Akbar</option><option>Arisan Keluarga</option><option>Doa Bersama</option><option>Rapat Pengurus</option></select></div>
      <div><label class="block text-xs font-medium mb-1">Tanggal *</label><input id="ef-date" type="date" required value="2027-04-18" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div><label class="block text-xs font-medium mb-1">Waktu</label><input id="ef-time" value="09:00 – 13:00 WIB" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
      <div><label class="block text-xs font-medium mb-1">Kapasitas</label><input id="ef-cap" type="number" value="50" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    </div>
    <div><label class="block text-xs font-medium mb-1">Lokasi *</label><input id="ef-loc" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Deskripsi</label><textarea id="ef-desc" rows="2" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"></textarea></div>
    <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="px-4 py-2 text-xs">Batal</button><button class="px-4 py-2 text-xs rounded-lg bg-[#14533C] text-white">Simpan</button></div>
  </form>`);
}
async function submitEvent(ev) {
  ev.preventDefault();
  try { await api('add_event', { title: document.getElementById('ef-title').value, category: document.getElementById('ef-cat').value, date: document.getElementById('ef-date').value, time: document.getElementById('ef-time').value, maxCapacity: document.getElementById('ef-cap').value, location: document.getElementById('ef-loc').value, description: document.getElementById('ef-desc').value, regionId: state.regions[0]?.id || 'reg-jkt' }); closeModal(); toast('Agenda ditambahkan.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
async function toggleRsvp(id) {
  const attending = !state.rsvped.has(id);
  try {
    const upd = await api('toggle_rsvp', { id, attending });
    if (attending) state.rsvped.add(id); else state.rsvped.delete(id);
    state.events = state.events.map(e => e.id === upd.id ? upd : e);
    toast(attending ? 'Kehadiran dikonfirmasi.' : 'Konfirmasi dibatalkan.');
    renderAll();
  } catch (err) { toast(err.message, 'err'); }
}
function openUserModal() {
  modalWrap('Tambah Akun Baru', `<form onsubmit="submitUser(event)" class="space-y-3 text-sm">
    <div><label class="block text-xs font-medium mb-1">Nama *</label><input id="uf-name" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Email *</label><input id="uf-email" type="email" required class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div><label class="block text-xs font-medium mb-1">Peran</label><select id="uf-role" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]"><option value="koordinator_wilayah">Koordinator Wilayah</option><option value="anggota">Anggota</option><option value="admin_pusat">Admin Pusat</option></select></div>
    <div><label class="block text-xs font-medium mb-1">Kata Sandi *</label><input id="uf-pass" required minlength="6" value="Keluarga2027!" class="w-full px-3 py-2 rounded-lg border bg-white dark:bg-[#101614]" /></div>
    <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="px-4 py-2 text-xs">Batal</button><button class="px-4 py-2 text-xs rounded-lg bg-[#14533C] text-white">Buat Akun</button></div>
  </form>`);
}
async function submitUser(ev) {
  ev.preventDefault();
  try { await api('add_user', { name: document.getElementById('uf-name').value, email: document.getElementById('uf-email').value, role: document.getElementById('uf-role').value, password: document.getElementById('uf-pass').value }); closeModal(); toast('Akun baru dibuat.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
async function resetUserPass(id) {
  try { const r = await api('reset_user_password', { id }); toast(`Kata sandi direset ke: ${r.temporaryPassword}`); } catch (err) { toast(err.message, 'err'); }
}
async function changeRole(id, role) {
  try { await api('update_user_role', { id, role }); toast('Peran akun diperbarui.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
async function saveFamilySettings(ev) {
  ev.preventDefault();
  try { await api('save_settings', { familyName: document.getElementById('set-name').value, familyMotto: document.getElementById('set-motto').value }); toast('Identitas keluarga disimpan.'); await loadBootstrap(); } catch (err) { toast(err.message, 'err'); }
}
function exportCsv() {
  const hdr = ['Nama Lengkap','L/P','Tahun Lahir','Generasi','Pihak','Wilayah','Verifikasi'];
  const lines = state.members.map(m => [`"${m.fullName}"`, m.gender, m.birthYear, m.generation, LINEAGE_LABEL[m.lineageSide]||'', `"${(getRegion(m.regionId)||{}).name||''}"`, VERIF_LABEL[m.verificationStatus]||''].join(','));
  const blob = new Blob([[hdr.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'direktori-silsilah.csv'; a.click();
}

applyTheme();
loadBootstrap();
</script>
</body>
</html>

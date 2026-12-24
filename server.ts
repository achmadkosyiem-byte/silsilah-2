import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import {
  SEED_REGIONS,
  SEED_MEMBERS,
  SEED_COMMITTEE,
  SEED_GALLERY,
  SEED_EVENTS,
} from './src/data/seedData.ts';
import type { DatabaseState, AccountUser, Member, UserRole } from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT || (process.env.NODE_ENV === 'production' ? 2400 : 3000));
const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || './data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET || 'silsilah-local-dev-secret-change-in-aapanel-production';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: { userId: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): { userId: string; exp: number } | null {
  try {
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function createInitialDb(): DatabaseState {
  const now = new Date().toISOString();
  return {
    familyName: 'Keluarga Besar Tranggana',
    familyMotto: 'Menjaga jejak leluhur, mempererat generasi lintas wilayah.',
    regions: SEED_REGIONS,
    members: SEED_MEMBERS,
    committee: SEED_COMMITTEE,
    gallery: SEED_GALLERY,
    events: SEED_EVENTS,
    users: [
      {
        id: 'usr-admin',
        name: 'Dimas Tranggana',
        email: 'admin@silsilah.id',
        role: 'admin_pusat',
        memberId: 'm-11',
        regionId: 'reg-jkt',
        isActive: true,
        passwordHash: hashPassword('Admin123!'),
        createdAt: now,
        lastLogin: now,
      },
      {
        id: 'usr-korwil-jkt',
        name: 'dr. Arini Tranggana',
        email: 'arini@silsilah.id',
        role: 'koordinator_wilayah',
        memberId: 'm-13',
        regionId: 'reg-jkt',
        isActive: true,
        passwordHash: hashPassword('Korwil123!'),
        createdAt: now,
      },
      {
        id: 'usr-korwil-bdg',
        name: 'Raka Tranggana',
        email: 'raka@silsilah.id',
        role: 'koordinator_wilayah',
        memberId: 'm-18',
        regionId: 'reg-bdg',
        isActive: true,
        passwordHash: hashPassword('Korwil123!'),
        createdAt: now,
      },
      {
        id: 'usr-anggota',
        name: 'Bima Tranggana',
        email: 'anggota@silsilah.id',
        role: 'anggota',
        memberId: 'm-15',
        regionId: 'reg-sby',
        isActive: true,
        passwordHash: hashPassword('Keluarga123!'),
        createdAt: now,
      },
    ],
    passwordResets: [],
    activityLogs: [
      {
        id: 'log-1',
        actor: 'Dimas Tranggana',
        action: 'Mempublikasikan arsip',
        target: 'Buku Besar Silsilah Edisi Pertama (1962)',
        timestamp: '2026-04-08T10:20:00.000Z',
      },
      {
        id: 'log-2',
        actor: 'Raka Tranggana',
        action: 'Memverifikasi profil',
        target: 'H. Darmawan Prawira (Wilayah Bandung Raya)',
        timestamp: '2026-04-06T14:15:00.000Z',
      },
      {
        id: 'log-3',
        actor: 'dr. Arini Tranggana',
        action: 'Menjadwalkan acara',
        target: 'Arisan & Silaturahmi Cabang Jakarta',
        timestamp: '2026-04-02T09:00:00.000Z',
      },
    ],
  };
}

let db: DatabaseState;

function loadDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as DatabaseState;
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

function stripPassword(user: AccountUser & { passwordHash: string }): AccountUser {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

function logActivity(actor: string, action: string, target: string) {
  db.activityLogs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actor,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (db.activityLogs.length > 50) {
    db.activityLogs = db.activityLogs.slice(0, 50);
  }
}

function getAuthUser(req: express.Request): AccountUser | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = db.users.find((u) => u.id === payload.userId && u.isActive);
  return user ? stripPassword(user) : null;
}

function sqlEscape(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function buildSqlDump(): string {
  const lines: string[] = [
    `-- =================================================================`,
    `-- Basis Data Silsilah Keluarga (MySQL 8 / MariaDB - Siap aaPanel)`,
    `-- Keluarga: ${db.familyName}`,
    `-- Diekspor: ${new Date().toISOString()}`,
    `-- =================================================================`,
    ``,
    `SET NAMES utf8mb4;`,
    `SET FOREIGN_KEY_CHECKS = 0;`,
    ``,
    `CREATE TABLE IF NOT EXISTS regions (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  name VARCHAR(150) NOT NULL,`,
    `  province VARCHAR(100) NOT NULL,`,
    `  coordinator_member_id VARCHAR(50) NULL,`,
    `  coordinator_name VARCHAR(150) NOT NULL,`,
    `  description TEXT NULL,`,
    `  meeting_schedule VARCHAR(200) NULL,`,
    `  phone VARCHAR(50) NULL,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS members (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  full_name VARCHAR(150) NOT NULL,`,
    `  nickname VARCHAR(80) NOT NULL,`,
    `  gender ENUM('L','P') NOT NULL,`,
    `  birth_year INT NOT NULL,`,
    `  birth_place VARCHAR(120) NULL,`,
    `  birth_date DATE NULL,`,
    `  is_alive TINYINT(1) DEFAULT 1,`,
    `  death_year INT NULL,`,
    `  generation INT NOT NULL DEFAULT 1,`,
    `  lineage_side ENUM('sendiri','mertua','menantu') DEFAULT 'sendiri',`,
    `  father_id VARCHAR(50) NULL,`,
    `  mother_id VARCHAR(50) NULL,`,
    `  spouse_id VARCHAR(50) NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  occupation VARCHAR(150) NULL,`,
    `  phone VARCHAR(50) NULL,`,
    `  email VARCHAR(150) NULL,`,
    `  address TEXT NULL,`,
    `  bio TEXT NULL,`,
    `  verification_status ENUM('terverifikasi','menunggu','perlu_revisi') DEFAULT 'menunggu',`,
    `  verified_by VARCHAR(120) NULL,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`,
    `  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,`,
    `  CONSTRAINT fk_members_father FOREIGN KEY (father_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_mother FOREIGN KEY (mother_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_spouse FOREIGN KEY (spouse_id) REFERENCES members(id) ON DELETE SET NULL,`,
    `  CONSTRAINT fk_members_region FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE RESTRICT`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS users (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  name VARCHAR(150) NOT NULL,`,
    `  email VARCHAR(150) NOT NULL UNIQUE,`,
    `  password VARCHAR(255) NOT NULL,`,
    `  role ENUM('admin_pusat','koordinator_wilayah','anggota') DEFAULT 'anggota',`,
    `  region_id VARCHAR(50) NULL,`,
    `  member_id VARCHAR(50) NULL,`,
    `  is_active TINYINT(1) DEFAULT 1,`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS committee_members (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  position VARCHAR(150) NOT NULL,`,
    `  division VARCHAR(80) NOT NULL,`,
    `  member_id VARCHAR(50) NOT NULL,`,
    `  member_name VARCHAR(150) NOT NULL,`,
    `  region_id VARCHAR(50) NULL,`,
    `  period VARCHAR(40) NOT NULL,`,
    `  responsibilities TEXT NULL,`,
    `  phone VARCHAR(50) NULL`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS gallery_items (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  title VARCHAR(200) NOT NULL,`,
    `  category VARCHAR(80) NOT NULL,`,
    `  year INT NOT NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  uploaded_by VARCHAR(120) NOT NULL,`,
    `  description TEXT NULL,`,
    `  image_url VARCHAR(500) NULL,`,
    `  file_type ENUM('image','document') DEFAULT 'image',`,
    `  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `CREATE TABLE IF NOT EXISTS family_events (`,
    `  id VARCHAR(50) PRIMARY KEY,`,
    `  title VARCHAR(200) NOT NULL,`,
    `  category VARCHAR(80) NOT NULL,`,
    `  event_date DATE NOT NULL,`,
    `  event_time VARCHAR(80) NOT NULL,`,
    `  location VARCHAR(255) NOT NULL,`,
    `  region_id VARCHAR(50) NOT NULL,`,
    `  organizer VARCHAR(150) NOT NULL,`,
    `  description TEXT NULL,`,
    `  rsvp_count INT DEFAULT 0,`,
    `  max_capacity INT NULL`,
    `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    ``,
    `-- Data Wilayah`,
  ];

  for (const r of db.regions) {
    lines.push(
      `REPLACE INTO regions (id, name, province, coordinator_member_id, coordinator_name, description, meeting_schedule, phone) VALUES (${sqlEscape(r.id)}, ${sqlEscape(r.name)}, ${sqlEscape(r.province)}, ${sqlEscape(r.coordinatorMemberId)}, ${sqlEscape(r.coordinatorName)}, ${sqlEscape(r.description)}, ${sqlEscape(r.meetingSchedule)}, ${sqlEscape(r.phone)});`
    );
  }

  lines.push('', '-- Data Anggota Silsilah');
  for (const m of db.members) {
    lines.push(
      `REPLACE INTO members (id, full_name, nickname, gender, birth_year, birth_place, birth_date, is_alive, death_year, generation, lineage_side, father_id, mother_id, spouse_id, region_id, occupation, phone, email, address, bio, verification_status, verified_by) VALUES (${sqlEscape(m.id)}, ${sqlEscape(m.fullName)}, ${sqlEscape(m.nickname)}, ${sqlEscape(m.gender)}, ${sqlEscape(m.birthYear)}, ${sqlEscape(m.birthPlace)}, ${sqlEscape(m.birthDate || null)}, ${sqlEscape(m.isAlive)}, ${sqlEscape(m.deathYear || null)}, ${sqlEscape(m.generation)}, ${sqlEscape(m.lineageSide)}, ${sqlEscape(m.fatherId)}, ${sqlEscape(m.motherId)}, ${sqlEscape(m.spouseId)}, ${sqlEscape(m.regionId)}, ${sqlEscape(m.occupation || null)}, ${sqlEscape(m.phone || null)}, ${sqlEscape(m.email || null)}, ${sqlEscape(m.address || null)}, ${sqlEscape(m.bio || null)}, ${sqlEscape(m.verificationStatus)}, ${sqlEscape(m.verifiedBy || null)});`
    );
  }

  lines.push('', '-- Data Pengurus & Koordinator Wilayah');
  for (const c of db.committee) {
    lines.push(
      `REPLACE INTO committee_members (id, position, division, member_id, member_name, region_id, period, responsibilities, phone) VALUES (${sqlEscape(c.id)}, ${sqlEscape(c.position)}, ${sqlEscape(c.division)}, ${sqlEscape(c.memberId)}, ${sqlEscape(c.memberName)}, ${sqlEscape(c.regionId || null)}, ${sqlEscape(c.period)}, ${sqlEscape(c.responsibilities)}, ${sqlEscape(c.phone || null)});`
    );
  }

  lines.push('', '-- Data Galeri Keluarga');
  for (const g of db.gallery) {
    lines.push(
      `REPLACE INTO gallery_items (id, title, category, year, region_id, uploaded_by, description, image_url, file_type) VALUES (${sqlEscape(g.id)}, ${sqlEscape(g.title)}, ${sqlEscape(g.category)}, ${sqlEscape(g.year)}, ${sqlEscape(g.regionId)}, ${sqlEscape(g.uploadedBy)}, ${sqlEscape(g.description)}, ${sqlEscape(g.imageUrl || null)}, ${sqlEscape(g.fileType)});`
    );
  }

  lines.push('', '-- Data Kalender Acara Keluarga');
  for (const e of db.events) {
    lines.push(
      `REPLACE INTO family_events (id, title, category, event_date, event_time, location, region_id, organizer, description, rsvp_count, max_capacity) VALUES (${sqlEscape(e.id)}, ${sqlEscape(e.title)}, ${sqlEscape(e.category)}, ${sqlEscape(e.date)}, ${sqlEscape(e.time)}, ${sqlEscape(e.location)}, ${sqlEscape(e.regionId)}, ${sqlEscape(e.organizer)}, ${sqlEscape(e.description)}, ${sqlEscape(e.rsvpCount)}, ${sqlEscape(e.maxCapacity || null)});`
    );
  }

  lines.push('', 'SET FOREIGN_KEY_CHECKS = 1;', '');
  return lines.join('\n');
}

async function startServer() {
  db = loadDb();
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Bootstrap endpoint — returns complete non-sensitive state
  app.get('/api/bootstrap', (req, res) => {
    const authUser = getAuthUser(req);
    res.json({
      familyName: db.familyName,
      familyMotto: db.familyMotto,
      regions: db.regions,
      members: db.members,
      committee: db.committee,
      gallery: db.gallery,
      events: db.events,
      activityLogs: db.activityLogs,
      users: db.users.map(stripPassword),
      currentUser: authUser,
    });
  });

  // Family settings update (Admin Pusat)
  app.put('/api/settings', (req, res) => {
    const authUser = getAuthUser(req);
    if (authUser && authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Hanya Admin Pusat yang dapat mengubah profil keluarga.' });
    }
    const { familyName, familyMotto } = req.body || {};
    if (typeof familyName === 'string' && familyName.trim()) {
      db.familyName = familyName.trim().slice(0, 120);
    }
    if (typeof familyMotto === 'string') {
      db.familyMotto = familyMotto.trim().slice(0, 240);
    }
    saveDb();
    res.json({ familyName: db.familyName, familyMotto: db.familyMotto });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Email atau kata sandi tidak sesuai.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'Akun sedang dinonaktifkan oleh Admin Pusat.' });
    }
    user.lastLogin = new Date().toISOString();
    saveDb();
    const token = signToken({ userId: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
    res.json({ user: stripPassword(user), token });
  });

  // Auth: Request password reset code
  app.post('/api/auth/request-reset', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return res.status(404).json({ error: 'Email akun keluarga tidak ditemukan.' });
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.passwordResets.push({
      id: `rst-${Date.now()}`,
      userId: user.id,
      email: user.email,
      code,
      expiresAt: Date.now() + 30 * 60 * 1000,
      used: false,
    });
    logActivity('Sistem Pemulihan', 'Membuat kode reset kata sandi untuk', user.name);
    saveDb();
    res.json({
      message: 'Kode pemulihan berhasil dibuat. Gunakan kode ini untuk mengatur ulang kata sandi.',
      recoveryCode: code,
      expiresInMinutes: 30,
    });
  });

  // Auth: Confirm password reset
  app.post('/api/auth/confirm-reset', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
    }
    const resetEntry = db.passwordResets
      .slice()
      .reverse()
      .find((r) => r.email.toLowerCase() === email && r.code === code && !r.used);
    if (!resetEntry || resetEntry.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'Kode pemulihan tidak valid atau sudah kedaluwarsa.' });
    }
    const user = db.users.find((u) => u.id === resetEntry.userId);
    if (!user) {
      return res.status(404).json({ error: 'Akun tidak ditemukan.' });
    }
    user.passwordHash = hashPassword(newPassword);
    resetEntry.used = true;
    logActivity(user.name, 'Mengatur ulang kata sandi akun', user.email);
    saveDb();
    res.json({ message: 'Kata sandi berhasil diperbarui. Silakan masuk dengan sandi baru.' });
  });

  // Users CRUD (Admin Pusat)
  app.post('/api/users', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Akses ditolak. Hanya Admin Pusat yang dapat menambah akun.' });
    }
    const { name, email, role, regionId, memberId, password } = req.body || {};
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({ error: 'Nama, email, dan kata sandi (min. 6 karakter) wajib diisi.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({ error: 'Email sudah terdaftar.' });
    }
    const allowedRoles: UserRole[] = ['admin_pusat', 'koordinator_wilayah', 'anggota'];
    const safeRole: UserRole = allowedRoles.includes(role) ? role : 'anggota';
    const newUser = {
      id: `usr-${Date.now()}`,
      name: String(name).trim(),
      email: cleanEmail,
      role: safeRole,
      regionId: regionId || undefined,
      memberId: memberId || undefined,
      isActive: true,
      passwordHash: hashPassword(String(password)),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    logActivity(authUser.name, 'Membuat akun baru', `${newUser.name} (${safeRole})`);
    saveDb();
    res.status(201).json(stripPassword(newUser));
  });

  app.put('/api/users/:id/reset-password', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Hanya Admin Pusat yang dapat mereset kata sandi anggota.' });
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'Akun tidak ditemukan.' });
    const tempPassword = String(req.body?.newPassword || 'Keluarga2027!');
    user.passwordHash = hashPassword(tempPassword);
    logActivity(authUser.name, 'Mereset kata sandi akun', user.name);
    saveDb();
    res.json({ message: 'Kata sandi akun berhasil direset.', temporaryPassword: tempPassword });
  });

  app.patch('/api/users/:id', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Hanya Admin Pusat yang dapat mengubah peran akun.' });
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'Akun tidak ditemukan.' });
    const { role, regionId, isActive } = req.body || {};
    if (role && ['admin_pusat', 'koordinator_wilayah', 'anggota'].includes(role)) {
      user.role = role;
    }
    if (typeof regionId === 'string') user.regionId = regionId || undefined;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    logActivity(authUser.name, 'Memperbarui hak akses akun', user.name);
    saveDb();
    res.json(stripPassword(user));
  });

  // Members CRUD
  app.post('/api/members', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Silakan masuk terlebih dahulu untuk menambah anggota.' });
    }
    const body = req.body || {};
    if (!body.fullName || !body.regionId) {
      return res.status(400).json({ error: 'Nama lengkap dan wilayah wajib diisi.' });
    }
    if (authUser.role === 'koordinator_wilayah' && authUser.regionId !== body.regionId) {
      return res.status(403).json({
        error: 'Koordinator Wilayah hanya dapat menambah data pada wilayah binaannya sendiri.',
      });
    }
    const now = new Date().toISOString();
    const newMember: Member = {
      id: `m-${Date.now()}`,
      fullName: String(body.fullName).trim(),
      nickname: String(body.nickname || body.fullName).trim(),
      gender: body.gender === 'P' ? 'P' : 'L',
      birthYear: Number(body.birthYear) || new Date().getFullYear(),
      birthPlace: String(body.birthPlace || '').trim(),
      birthDate: body.birthDate || undefined,
      isAlive: body.isAlive !== false,
      deathYear: body.isAlive === false && body.deathYear ? Number(body.deathYear) : undefined,
      generation: Math.max(1, Number(body.generation) || 3),
      lineageSide: ['sendiri', 'mertua', 'menantu'].includes(body.lineageSide)
        ? body.lineageSide
        : 'sendiri',
      fatherId: body.fatherId || null,
      motherId: body.motherId || null,
      spouseId: body.spouseId || null,
      regionId: String(body.regionId),
      occupation: body.occupation ? String(body.occupation).trim() : undefined,
      phone: body.phone ? String(body.phone).trim() : undefined,
      email: body.email ? String(body.email).trim() : undefined,
      address: body.address ? String(body.address).trim() : undefined,
      bio: body.bio ? String(body.bio).trim() : undefined,
      verificationStatus:
        authUser.role === 'admin_pusat' || authUser.role === 'koordinator_wilayah'
          ? 'terverifikasi'
          : 'menunggu',
      verifiedBy:
        authUser.role === 'admin_pusat' || authUser.role === 'koordinator_wilayah'
          ? authUser.name
          : undefined,
      createdAt: now,
      updatedAt: now,
    };

    // Keep reciprocal spouse relationship clean
    if (newMember.spouseId) {
      const spouse = db.members.find((m) => m.id === newMember.spouseId);
      if (spouse) spouse.spouseId = newMember.id;
    }

    // Automatically link as father/mother when added from a child node
    if (typeof body.linkAsParentOfId === 'string' && body.linkAsParentOfId.trim()) {
      const child = db.members.find((m) => m.id === body.linkAsParentOfId.trim());
      if (child) {
        if (newMember.gender === 'L') {
          child.fatherId = newMember.id;
        } else {
          child.motherId = newMember.id;
        }
        child.updatedAt = now;
      }
    }

    db.members.push(newMember);
    logActivity(authUser.name, 'Menambahkan anggota baru', newMember.fullName);
    saveDb();
    res.status(201).json(newMember);
  });

  app.put('/api/members/:id', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Silakan masuk terlebih dahulu untuk memperbarui profil.' });
    }
    const idx = db.members.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Anggota tidak ditemukan.' });
    const existing = db.members[idx];
    if (authUser.role === 'koordinator_wilayah' && authUser.regionId !== existing.regionId) {
      return res.status(403).json({
        error: 'Koordinator Wilayah hanya dapat mengubah anggota dalam wilayah binaannya.',
      });
    }
    if (authUser.role === 'anggota' && authUser.memberId !== existing.id) {
      return res.status(403).json({
        error: 'Peran Anggota hanya dapat mengubah profil pribadinya sendiri.',
      });
    }
    const body = req.body || {};
    const updated: Member = {
      ...existing,
      fullName: body.fullName !== undefined ? String(body.fullName).trim() : existing.fullName,
      nickname: body.nickname !== undefined ? String(body.nickname).trim() : existing.nickname,
      gender: body.gender === 'P' || body.gender === 'L' ? body.gender : existing.gender,
      birthYear: body.birthYear !== undefined ? Number(body.birthYear) : existing.birthYear,
      birthPlace: body.birthPlace !== undefined ? String(body.birthPlace).trim() : existing.birthPlace,
      birthDate: body.birthDate !== undefined ? body.birthDate : existing.birthDate,
      isAlive: body.isAlive !== undefined ? Boolean(body.isAlive) : existing.isAlive,
      deathYear: body.isAlive === false ? Number(body.deathYear || existing.deathYear || new Date().getFullYear()) : undefined,
      generation: body.generation !== undefined ? Math.max(1, Number(body.generation)) : existing.generation,
      lineageSide: ['sendiri', 'mertua', 'menantu'].includes(body.lineageSide)
        ? body.lineageSide
        : existing.lineageSide,
      fatherId: body.fatherId !== undefined ? body.fatherId || null : existing.fatherId,
      motherId: body.motherId !== undefined ? body.motherId || null : existing.motherId,
      spouseId: body.spouseId !== undefined ? body.spouseId || null : existing.spouseId,
      regionId: body.regionId !== undefined ? String(body.regionId) : existing.regionId,
      occupation: body.occupation !== undefined ? String(body.occupation).trim() : existing.occupation,
      phone: body.phone !== undefined ? String(body.phone).trim() : existing.phone,
      email: body.email !== undefined ? String(body.email).trim() : existing.email,
      address: body.address !== undefined ? String(body.address).trim() : existing.address,
      bio: body.bio !== undefined ? String(body.bio).trim() : existing.bio,
      verificationStatus:
        body.verificationStatus &&
        ['terverifikasi', 'menunggu', 'perlu_revisi'].includes(body.verificationStatus) &&
        (authUser.role === 'admin_pusat' || authUser.role === 'koordinator_wilayah')
          ? body.verificationStatus
          : existing.verificationStatus,
      verifiedBy:
        body.verificationStatus === 'terverifikasi' &&
        (authUser.role === 'admin_pusat' || authUser.role === 'koordinator_wilayah')
          ? authUser.name
          : existing.verifiedBy,
      updatedAt: new Date().toISOString(),
    };

    if (updated.spouseId !== existing.spouseId) {
      if (existing.spouseId) {
        const oldSpouse = db.members.find((m) => m.id === existing.spouseId);
        if (oldSpouse && oldSpouse.spouseId === existing.id) oldSpouse.spouseId = null;
      }
      if (updated.spouseId) {
        const newSpouse = db.members.find((m) => m.id === updated.spouseId);
        if (newSpouse) newSpouse.spouseId = updated.id;
      }
    }

    db.members[idx] = updated;
    logActivity(authUser.name, 'Memperbarui data anggota', updated.fullName);
    saveDb();
    res.json(updated);
  });

  app.delete('/api/members/:id', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Hanya Admin Pusat yang dapat menghapus data anggota.' });
    }
    const target = db.members.find((m) => m.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'Anggota tidak ditemukan.' });
    db.members = db.members
      .filter((m) => m.id !== target.id)
      .map((m) => ({
        ...m,
        fatherId: m.fatherId === target.id ? null : m.fatherId,
        motherId: m.motherId === target.id ? null : m.motherId,
        spouseId: m.spouseId === target.id ? null : m.spouseId,
      }));
    logActivity(authUser.name, 'Menghapus profil anggota', target.fullName);
    saveDb();
    res.json({ deleted: target.id });
  });

  // Regions CRUD
  app.post('/api/regions', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin_pusat') {
      return res.status(403).json({ error: 'Hanya Admin Pusat yang dapat menambah wilayah baru.' });
    }
    const { name, province, coordinatorMemberId, coordinatorName, description, meetingSchedule, phone } =
      req.body || {};
    if (!name || !province) {
      return res.status(400).json({ error: 'Nama wilayah dan provinsi wajib diisi.' });
    }
    const newRegion = {
      id: `reg-${Date.now()}`,
      name: String(name).trim(),
      province: String(province).trim(),
      coordinatorMemberId: coordinatorMemberId || null,
      coordinatorName: String(coordinatorName || 'Belum Ditentukan').trim(),
      description: String(description || '').trim(),
      meetingSchedule: String(meetingSchedule || 'Menunggu jadwal').trim(),
      phone: String(phone || '').trim(),
    };
    db.regions.push(newRegion);
    logActivity(authUser.name, 'Menambahkan wilayah baru', newRegion.name);
    saveDb();
    res.status(201).json(newRegion);
  });

  // Gallery CRUD
  app.post('/api/gallery', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Silakan masuk untuk mengunggah foto atau dokumen.' });
    }
    const { title, category, year, regionId, description, imageUrl, fileType } = req.body || {};
    if (!title || !category) {
      return res.status(400).json({ error: 'Judul dan kategori arsip wajib diisi.' });
    }
    const newItem = {
      id: `gal-${Date.now()}`,
      title: String(title).trim(),
      category,
      year: Number(year) || new Date().getFullYear(),
      regionId: String(regionId || db.regions[0]?.id || 'reg-jkt'),
      uploadedBy: authUser.name,
      description: String(description || '').trim(),
      imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : undefined,
      fileType: (fileType === 'document' ? 'document' : 'image') as 'image' | 'document',
      createdAt: new Date().toISOString(),
    };
    db.gallery.unshift(newItem);
    logActivity(authUser.name, 'Menambahkan arsip galeri', newItem.title);
    saveDb();
    res.status(201).json(newItem);
  });

  app.delete('/api/gallery/:id', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser || (authUser.role !== 'admin_pusat' && authUser.role !== 'koordinator_wilayah')) {
      return res.status(403).json({ error: 'Hanya Admin atau Koordinator Wilayah yang dapat menghapus arsip.' });
    }
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    saveDb();
    res.json({ deleted: req.params.id });
  });

  // Events CRUD + RSVP
  app.post('/api/events', (req, res) => {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Silakan masuk untuk menambah agenda keluarga.' });
    }
    const { title, category, date, time, location, regionId, description, maxCapacity } = req.body || {};
    if (!title || !date || !location) {
      return res.status(400).json({ error: 'Judul acara, tanggal, dan lokasi wajib diisi.' });
    }
    const newEvent = {
      id: `evt-${Date.now()}`,
      title: String(title).trim(),
      category: category || 'Reuni Akbar',
      date: String(date),
      time: String(time || '09:00 – Selesai'),
      location: String(location).trim(),
      regionId: String(regionId || db.regions[0]?.id || 'reg-jkt'),
      organizer: authUser.name,
      description: String(description || '').trim(),
      rsvpCount: 1,
      maxCapacity: maxCapacity ? Number(maxCapacity) : undefined,
    };
    db.events.unshift(newEvent);
    logActivity(authUser.name, 'Membuat agenda baru', newEvent.title);
    saveDb();
    res.status(201).json(newEvent);
  });

  app.post('/api/events/:id/rsvp', (req, res) => {
    const event = db.events.find((e) => e.id === req.params.id);
    if (!event) return res.status(404).json({ error: 'Acara tidak ditemukan.' });
    const delta = req.body?.attending === false ? -1 : 1;
    event.rsvpCount = Math.max(0, event.rsvpCount + delta);
    saveDb();
    res.json(event);
  });

  // Export MySQL SQL dump directly
  app.get('/api/export/sql', (_req, res) => {
    const sql = buildSqlDump();
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="database_silsilah_aapanel.sql"');
    res.send(sql);
  });

  // Export complete standalone PHP 8.x app ZIP for aaPanel PHP Project
  app.get('/api/export/php-zip', async (_req, res) => {
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const phpRoot = path.resolve(process.cwd(), 'php-app');
      if (!fs.existsSync(phpRoot)) {
        return res.status(404).json({ error: 'Folder php-app tidak ditemukan.' });
      }
      const addDir = (dirPath: string, zipFolder: string) => {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(dirPath, entry.name);
          const rel = zipFolder ? `${zipFolder}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            addDir(full, rel);
          } else {
            zip.file(rel, fs.readFileSync(full));
          }
        }
      };
      addDir(phpRoot, '');
      // Include live SQL snapshot as database.sql inside the ZIP
      zip.file('database.sql', buildSqlDump());
      zip.file('uploads/.gitkeep', '');
      const buf = await zip.generateAsync({ type: 'nodebuffer' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="silsilah-keluarga-php-aapanel.zip"');
      res.send(buf);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal membuat ZIP PHP.' });
    }
  });

  // Vite middleware in dev vs static dist in production (aaPanel!)
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  if (process.env.NODE_ENV !== 'production' || !fs.existsSync(distIndex)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Silsilah Keluarga server running on http://0.0.0.0:${PORT}`);
  });

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Silsilah ERROR] Port ${PORT} sudah dipakai aplikasi lain. Ubah PORT di .env atau di pengaturan Node Project aaPanel.`
      );
    } else if (err.code === 'EACCES') {
      console.error(
        `[Silsilah ERROR] Tidak ada izin untuk menggunakan port ${PORT}. Gunakan port di atas 1024 (contoh: 2400).`
      );
    } else {
      console.error('[Silsilah ERROR] Server gagal dijalankan:', err);
    }
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('[Silsilah ERROR] Failed to start server:', err);
  process.exit(1);
});

import React, { useState } from 'react';
import { KeyRound, Plus, Shield, X, Check } from 'lucide-react';
import type { AccountUser, Region, UserRole } from '../types.ts';

interface AccountsViewProps {
  familyName: string;
  familyMotto: string;
  users: AccountUser[];
  regions: Region[];
  currentUser: AccountUser | null;
  onOpenAuth: () => void;
  onAddUser: (payload: {
    name: string;
    email: string;
    role: UserRole;
    regionId?: string;
    password: string;
  }) => Promise<void>;
  onResetPassword: (userId: string) => Promise<string>;
  onUpdateRole: (userId: string, role: UserRole) => Promise<void>;
  onSaveSettings: (familyName: string, familyMotto: string) => Promise<void>;
}

const ROLE_LABEL: Record<UserRole, string> = {
  admin_pusat: 'Admin Pusat',
  koordinator_wilayah: 'Koordinator Wilayah',
  anggota: 'Anggota',
};

export function AccountsView({
  familyName,
  familyMotto,
  users,
  regions,
  currentUser,
  onOpenAuth,
  onAddUser,
  onResetPassword,
  onUpdateRole,
  onSaveSettings,
}: AccountsViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('koordinator_wilayah');
  const [regionId, setRegionId] = useState(regions[0]?.id || '');
  const [password, setPassword] = useState('Keluarga2027!');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const [editName, setEditName] = useState(familyName);
  const [editMotto, setEditMotto] = useState(familyMotto);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const isAdmin = currentUser?.role === 'admin_pusat';

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddUser({
        name,
        email,
        role,
        regionId: role === 'koordinator_wilayah' ? regionId : undefined,
        password,
      });
      setShowAdd(false);
      setName('');
      setEmail('');
      setNotice('Akun baru berhasil ditambahkan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah akun.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset(u: AccountUser) {
    try {
      const tempPass = await onResetPassword(u.id);
      setNotice(`Kata sandi ${u.name} berhasil direset menjadi: ${tempPass}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mereset kata sandi.');
    }
  }

  async function handleSaveFamily(e: React.FormEvent) {
    e.preventDefault();
    await onSaveSettings(editName, editMotto);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  }

  return (
    <div className="space-y-8">
      {!currentUser && (
        <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              Mode Pratinjau Tamu
            </h2>
            <p className="text-sm text-[#5C6B64] dark:text-[#96A69F] mt-0.5">
              Masuk sebagai Admin Pusat atau Koordinator Wilayah untuk mengelola akun dan mereset kata sandi anggota.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Masuk Akun
          </button>
        </div>
      )}

      {notice && (
        <div className="px-4 py-3 rounded-xl bg-[#F1F7F4] dark:bg-[#162C22] border border-[#CBE0D5] dark:border-[#264739] text-sm text-[#14533C] dark:text-[#98CBB4] flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-xs underline shrink-0">
            Tutup
          </button>
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-xl bg-[#FDF2F2] dark:bg-[#3A1E1E] border border-[#F5D0D0] dark:border-[#5C2A2A] text-sm text-[#9B2C2C] dark:text-[#F8B4B4]">
          {error}
        </div>
      )}

      {/* User Management Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              Daftar Akun & Hak Akses
            </h2>
            <p className="text-sm text-[#5C6B64] dark:text-[#96A69F] mt-0.5">
              Manajemen akses berbasis peran (RBAC) dan pemulihan kata sandi anggota yang lupa login.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Akun</span>
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64] dark:text-[#96A69F]">
                  <th className="py-3 px-4">Nama & Email</th>
                  <th className="py-3 px-4">Peran (Role)</th>
                  <th className="py-3 px-4">Cakupan Wilayah</th>
                  <th className="py-3 px-4 text-right">Pemulihan Akun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
                {users.map((u) => {
                  const regName = u.regionId
                    ? regions.find((r) => r.id === u.regionId)?.name || '—'
                    : 'Seluruh Wilayah';

                  return (
                    <tr key={u.id} className="hover:bg-[#F7FAF8] dark:hover:bg-[#19231F] transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#141D19] dark:text-[#EDF2EF]">{u.name}</p>
                        <p className="font-mono text-xs text-[#64736C] dark:text-[#8E9F97]">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isAdmin ? (
                          <select
                            value={u.role}
                            onChange={(e) => onUpdateRole(u.id, e.target.value as UserRole)}
                            className="px-2.5 py-1 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs font-medium"
                          >
                            <option value="admin_pusat">Admin Pusat</option>
                            <option value="koordinator_wilayah">Koordinator Wilayah</option>
                            <option value="anggota">Anggota</option>
                          </select>
                        ) : (
                          <span className="text-xs font-medium text-[#35443D] dark:text-[#C5D3CC]">
                            {ROLE_LABEL[u.role]}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A5952] dark:text-[#A8B7B0] whitespace-nowrap">
                        {u.role === 'admin_pusat' ? 'Seluruh Wilayah' : regName}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleReset(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs font-medium text-[#2F3F38] dark:text-[#C5D3CC] hover:bg-[#F3F6F4] dark:hover:bg-[#1E2925] transition-colors"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset Sandi</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#7A8982]">Khusus Admin</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Permission Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#14533C] dark:text-[#86C3A9]" />
            <h3 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              Matriks Hak Akses (RBAC)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6ECE9] dark:border-[#23302B] text-[#64736C] dark:text-[#92A39B]">
                  <th className="py-2 pr-4">Kemampuan</th>
                  <th className="py-2 px-2 text-center">Admin Pusat</th>
                  <th className="py-2 px-2 text-center">Korwil</th>
                  <th className="py-2 px-2 text-center">Anggota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-[#35443D] dark:text-[#C5D3CC]">
                {[
                  ['Lihat pohon silsilah dua arah & mertua', 'Ya', 'Ya', 'Ya'],
                  ['Tambah & ubah data seluruh wilayah', 'Ya', 'Wilayahnya', 'Profil sendiri'],
                  ['Verifikasi anggota baru wilayah', 'Ya', 'Wilayahnya', 'Tidak'],
                  ['Kelola wilayah & pengurus pusat', 'Ya', 'Lihat saja', 'Lihat saja'],
                  ['Unggah galeri & RSVP acara', 'Ya', 'Ya', 'Ya'],
                  ['Reset kata sandi & kelola akun', 'Ya', 'Tidak', 'Mandiri'],
                ].map(([cap, a, k, m]) => (
                  <tr key={cap}>
                    <td className="py-2.5 pr-4 font-medium">{cap}</td>
                    <td className="py-2.5 px-2 text-center text-[#14533C] dark:text-[#86C3A9] font-semibold">{a}</td>
                    <td className="py-2.5 px-2 text-center">{k}</td>
                    <td className="py-2.5 px-2 text-center text-[#64736C] dark:text-[#8E9F97]">{m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form
          onSubmit={handleSaveFamily}
          className="lg:col-span-5 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
            Identitas Keluarga Besar
          </h3>
          <div>
            <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
              Nama Keluarga Besar
            </label>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              disabled={!isAdmin}
              className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-sm disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
              Semboyan / Keterangan Singkat
            </label>
            <textarea
              rows={2}
              value={editMotto}
              onChange={(e) => setEditMotto(e.target.value)}
              disabled={!isAdmin}
              className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-sm disabled:opacity-60"
            />
          </div>
          {isAdmin && (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors"
            >
              {settingsSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Tersimpan</span>
                </>
              ) : (
                <span>Simpan Identitas</span>
              )}
            </button>
          )}
        </form>
      </section>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]">
              <h3 className="font-display text-lg font-semibold">Tambah Akun Keluarga</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Nama Lengkap *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Peran</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  >
                    <option value="admin_pusat">Admin Pusat</option>
                    <option value="koordinator_wilayah">Koordinator Wilayah</option>
                    <option value="anggota">Anggota</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Kata Sandi Awal *</label>
                  <input
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  />
                </div>
              </div>
              {role === 'koordinator_wilayah' && (
                <div>
                  <label className="block text-xs font-medium mb-1">Wilayah Binaan</label>
                  <select
                    value={regionId}
                    onChange={(e) => setRegionId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg hover:bg-[#F1F5F3]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[#14533C] text-white"
                >
                  {saving ? 'Menyimpan...' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

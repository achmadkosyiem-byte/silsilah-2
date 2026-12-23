import { useMemo, useState } from 'react';
import { Search, Plus, GitFork, Pencil, CheckCircle2, Trash2, Download } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar.tsx';
import { downloadTextFile } from '../utils/aaPanelExport.ts';
import type { Member, Region, AccountUser } from '../types.ts';

interface DirectoryViewProps {
  members: Member[];
  regions: Region[];
  currentUser: AccountUser | null;
  onAddMember: () => void;
  onEditMember: (member: Member) => void;
  onDeleteMember: (member: Member) => void;
  onVerifyMember: (member: Member) => void;
  onFocusInTree: (memberId: string) => void;
}

const LINEAGE_TEXT: Record<string, string> = {
  sendiri: 'Pihak Sendiri',
  mertua: 'Pihak Mertua',
  menantu: 'Menantu',
};

const VERIF_TEXT: Record<string, { label: string; cls: string }> = {
  terverifikasi: {
    label: 'Terverifikasi',
    cls: 'text-[#14533C] dark:text-[#86C3A9]',
  },
  menunggu: {
    label: 'Menunggu',
    cls: 'text-[#85611E] dark:text-[#DCBF86]',
  },
  perlu_revisi: {
    label: 'Perlu Revisi',
    cls: 'text-[#9B2C2C] dark:text-[#F8B4B4]',
  },
};

export function DirectoryView({
  members,
  regions,
  currentUser,
  onAddMember,
  onEditMember,
  onDeleteMember,
  onVerifyMember,
  onFocusInTree,
}: DirectoryViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [genFilter, setGenFilter] = useState('all');
  const [sideFilter, setSideFilter] = useState('all');
  const [verifFilter, setVerifFilter] = useState('all');

  const regionMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of regions) map.set(r.id, r.name);
    return map;
  }, [regions]);

  const generations = useMemo(
    () => Array.from(new Set(members.map((m) => m.generation))).sort((a, b) => a - b),
    [members]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (regionFilter !== 'all' && m.regionId !== regionFilter) return false;
        if (genFilter !== 'all' && String(m.generation) !== genFilter) return false;
        if (sideFilter !== 'all' && m.lineageSide !== sideFilter) return false;
        if (verifFilter !== 'all' && m.verificationStatus !== verifFilter) return false;
        if (!q) return true;
        return (
          m.fullName.toLowerCase().includes(q) ||
          m.nickname.toLowerCase().includes(q) ||
          m.birthPlace.toLowerCase().includes(q) ||
          (m.occupation || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.generation - b.generation || a.birthYear - b.birthYear);
  }, [members, search, regionFilter, genFilter, sideFilter, verifFilter]);

  function exportCsv() {
    const header = ['Nama Lengkap', 'Panggilan', 'L/P', 'Tahun Lahir', 'Generasi', 'Pihak', 'Wilayah', 'Status Hidup', 'Verifikasi'];
    const rows = filtered.map((m) => [
      `"${m.fullName.replace(/"/g, '""')}"`,
      `"${m.nickname.replace(/"/g, '""')}"`,
      m.gender,
      m.birthYear,
      m.generation,
      LINEAGE_TEXT[m.lineageSide],
      `"${(regionMap.get(m.regionId) || '').replace(/"/g, '""')}"`,
      m.isAlive ? 'Hidup' : `Wafat ${m.deathYear || ''}`,
      VERIF_TEXT[m.verificationStatus].label,
    ]);
    downloadTextFile(
      'direktori-silsilah-keluarga.csv',
      [header.join(','), ...rows.map((r) => r.join(','))].join('\n'),
      'text/csv;charset=utf-8'
    );
  }

  return (
    <div className="space-y-5">
      {/* Filters Header */}
      <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#788780] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kota lahir, atau profesi..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-[#F8FAF9] dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs font-medium text-[#2F3F38] dark:text-[#C5D3CC] hover:bg-[#F3F6F4] dark:hover:bg-[#1D2824] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={onAddMember}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Anggota</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs focus:outline-none focus:border-[#14533C]"
          >
            <option value="all">Semua Wilayah</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            value={genFilter}
            onChange={(e) => setGenFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs focus:outline-none focus:border-[#14533C]"
          >
            <option value="all">Semua Generasi</option>
            {generations.map((g) => (
              <option key={g} value={String(g)}>
                Generasi ke-{g}
              </option>
            ))}
          </select>

          <select
            value={sideFilter}
            onChange={(e) => setSideFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs focus:outline-none focus:border-[#14533C]"
          >
            <option value="all">Semua Pihak</option>
            <option value="sendiri">Pihak Sendiri</option>
            <option value="mertua">Pihak Mertua</option>
            <option value="menantu">Menantu</option>
          </select>

          <select
            value={verifFilter}
            onChange={(e) => setVerifFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#101614] text-xs focus:outline-none focus:border-[#14533C]"
          >
            <option value="all">Semua Status Verifikasi</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="menunggu">Menunggu</option>
            <option value="perlu_revisi">Perlu Revisi</option>
          </select>
        </div>
      </div>

      {/* Data Grid */}
      <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64] dark:text-[#96A69F]">
                <th className="py-3 px-4">Anggota</th>
                <th className="py-3 px-4">Gen / Tahun</th>
                <th className="py-3 px-4">Pihak Keluarga</th>
                <th className="py-3 px-4">Wilayah</th>
                <th className="py-3 px-4">Verifikasi</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-[#64736C] dark:text-[#92A39B]">
                    Tidak ada anggota yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const canVerify =
                    (currentUser?.role === 'admin_pusat' ||
                      (currentUser?.role === 'koordinator_wilayah' &&
                        currentUser.regionId === m.regionId)) &&
                    m.verificationStatus !== 'terverifikasi';
                  const canDelete = currentUser?.role === 'admin_pusat';

                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-[#F7FAF8] dark:hover:bg-[#19231F] transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <MemberAvatar
                            name={m.fullName}
                            gender={m.gender}
                            avatarUrl={m.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#141D19] dark:text-[#EDF2EF] truncate">
                              {m.fullName}
                            </p>
                            <p className="text-xs text-[#64736C] dark:text-[#8E9F97] truncate">
                              {m.occupation || m.birthPlace || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs tabular-nums text-[#35443D] dark:text-[#C5D3CC]">
                        Gen {m.generation} · {m.birthYear}
                        {!m.isAlive ? ' (Alm.)' : ''}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-[#4A5952] dark:text-[#A8B7B0]">
                        {LINEAGE_TEXT[m.lineageSide]}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-[#35443D] dark:text-[#C5D3CC]">
                        {regionMap.get(m.regionId) || '—'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-medium ${VERIF_TEXT[m.verificationStatus].cls}`}>
                          {VERIF_TEXT[m.verificationStatus].label}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onFocusInTree(m.id)}
                            title="Lihat di Pohon Silsilah"
                            className="p-1.5 rounded-lg text-[#5C6B64] hover:text-[#14533C] hover:bg-[#EBF2EE] dark:hover:bg-[#1F3129] transition-colors"
                          >
                            <GitFork className="w-3.5 h-3.5" />
                          </button>
                          {canVerify && (
                            <button
                              type="button"
                              onClick={() => onVerifyMember(m)}
                              title="Verifikasi data anggota"
                              className="p-1.5 rounded-lg text-[#14533C] dark:text-[#86C3A9] hover:bg-[#EBF2EE] dark:hover:bg-[#1F3129] transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditMember(m)}
                            title="Edit profil"
                            className="p-1.5 rounded-lg text-[#5C6B64] hover:text-[#141D19] hover:bg-[#ECF0EE] dark:hover:bg-[#23302B] transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => onDeleteMember(m)}
                              title="Hapus anggota"
                              className="p-1.5 rounded-lg text-[#8C6D6D] hover:text-[#9B2C2C] hover:bg-[#FDF2F2] dark:hover:bg-[#3A1E1E] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#E6ECE9] dark:border-[#23302B] text-xs text-[#64736C] dark:text-[#92A39B] tabular-nums">
          Menampilkan {filtered.length} dari {members.length} anggota keluarga.
        </div>
      </div>
    </div>
  );
}

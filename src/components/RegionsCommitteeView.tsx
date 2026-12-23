import React, { useState } from 'react';
import { MapPin, Phone, Plus, X, Users } from 'lucide-react';
import type { Region, Member, CommitteeMember, AccountUser } from '../types.ts';

interface RegionsCommitteeViewProps {
  regions: Region[];
  members: Member[];
  committee: CommitteeMember[];
  currentUser: AccountUser | null;
  onAddRegion: (payload: Omit<Region, 'id'>) => Promise<void>;
  onFocusMember: (memberId: string) => void;
}

export function RegionsCommitteeView({
  regions,
  members,
  committee,
  currentUser,
  onAddRegion,
  onFocusMember,
}: RegionsCommitteeViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [province, setProvince] = useState('');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [meetingSchedule, setMeetingSchedule] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isAdmin = currentUser?.role === 'admin_pusat';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddRegion({
        name,
        province,
        coordinatorMemberId: null,
        coordinatorName,
        meetingSchedule,
        phone,
        description,
      });
      setShowAddModal(false);
      setName('');
      setProvince('');
      setCoordinatorName('');
      setMeetingSchedule('');
      setPhone('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan wilayah.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Regions Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              Hierarki Wilayah & Koordinator
            </h2>
            <p className="text-sm text-[#5C6B64] dark:text-[#96A69F] mt-0.5">
              Pengelompokan anggota berdasarkan domisili agar verifikasi data keluarga besar tetap tertib.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Wilayah</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {regions.map((r) => {
            const regMembers = members.filter((m) => m.regionId === r.id);
            const verified = regMembers.filter((m) => m.verificationStatus === 'terverifikasi').length;
            const pending = regMembers.length - verified;

            return (
              <div
                key={r.id}
                className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#64736C] dark:text-[#92A39B]">{r.province}</p>
                  <h3 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF] mt-0.5">
                    {r.name}
                  </h3>
                  <p className="text-xs text-[#55645D] dark:text-[#96A69F] mt-2 leading-relaxed">
                    {r.description || 'Cakupan domisili keluarga besar.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EAEEEC] dark:border-[#212E28] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64736C] dark:text-[#92A39B]">Koordinator</span>
                    {r.coordinatorMemberId ? (
                      <button
                        type="button"
                        onClick={() => onFocusMember(r.coordinatorMemberId!)}
                        className="font-semibold text-[#14533C] dark:text-[#86C3A9] hover:underline text-right"
                      >
                        {r.coordinatorName}
                      </button>
                    ) : (
                      <span className="font-semibold text-[#141D19] dark:text-[#EDF2EF]">
                        {r.coordinatorName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64736C] dark:text-[#92A39B] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>Total Anggota</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#141D19] dark:text-[#EDF2EF]">
                      {regMembers.length} · {verified} sah{pending > 0 ? `, ${pending} menunggu` : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64736C] dark:text-[#92A39B] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Agenda</span>
                    </span>
                    <span className="text-[#35443D] dark:text-[#C5D3CC] text-right truncate max-w-[180px]">
                      {r.meetingSchedule}
                    </span>
                  </div>
                  {r.phone && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64736C] dark:text-[#92A39B] flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Kontak</span>
                      </span>
                      <span className="font-mono tabular-nums text-[#35443D] dark:text-[#C5D3CC]">
                        {r.phone}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Organization Committee Structure */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#141D19] dark:text-[#EDF2EF]">
            Struktur Kepengurusan Keluarga
          </h2>
          <p className="text-sm text-[#5C6B64] dark:text-[#96A69F] mt-0.5">
            Daftar pengurus inti, dewan sepuh, dan koordinator wilayah yang terhubung dengan hak akses sistem.
          </p>
        </div>

        <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6ECE9] dark:border-[#23302B] bg-[#F8FAF9] dark:bg-[#111815] text-[11px] font-semibold text-[#5C6B64] dark:text-[#96A69F]">
                  <th className="py-3 px-4">Jabatan</th>
                  <th className="py-3 px-4">Nama Pengurus</th>
                  <th className="py-3 px-4">Divisi & Periode</th>
                  <th className="py-3 px-4">Tanggung Jawab</th>
                  <th className="py-3 px-4 text-right">Kontak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F0] dark:divide-[#1E2925] text-sm">
                {committee.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7FAF8] dark:hover:bg-[#19231F] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#141D19] dark:text-[#EDF2EF] whitespace-nowrap">
                      {c.position}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onFocusMember(c.memberId)}
                        className="font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline"
                      >
                        {c.memberName}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4A5952] dark:text-[#A8B7B0] whitespace-nowrap">
                      {c.division} · <span className="font-mono tabular-nums">{c.period}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#55645D] dark:text-[#96A69F] max-w-sm">
                      {c.responsibilities}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#35443D] dark:text-[#C5D3CC] whitespace-nowrap">
                      {c.phone || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Add Region Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]">
              <h3 className="font-display text-lg font-semibold">Tambah Wilayah Baru</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <p className="text-xs text-[#9B2C2C]">{error}</p>}
              <div>
                <label className="block text-xs font-medium mb-1">Nama Wilayah *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Semarang & Pantura"
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Provinsi *</label>
                <input
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Contoh: Jawa Tengah"
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Nama Koordinator</label>
                <input
                  value={coordinatorName}
                  onChange={(e) => setCoordinatorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Jadwal Pertemuan</label>
                  <input
                    value={meetingSchedule}
                    onChange={(e) => setMeetingSchedule(e.target.value)}
                    placeholder="Tiap 3 bulan"
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Kontak</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 ..."
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg hover:bg-[#F1F5F3]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[#14533C] text-white"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Wilayah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

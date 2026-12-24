import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Member, Region, AccountUser, LineageSide, Gender, VerificationStatus } from '../types.ts';

export interface MemberRelationPreset {
  mode: 'child' | 'spouse' | 'parent';
  targetMemberId: string;
  targetMemberName: string;
  fatherId?: string | null;
  motherId?: string | null;
  spouseId?: string | null;
  lockedGender?: Gender;
  generation?: number;
  regionId?: string;
  lineageSide?: LineageSide;
}

export type MemberSavePayload = Partial<Member> & { linkAsParentOfId?: string };

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMember: Member | null;
  presetRelation?: MemberRelationPreset;
  members: Member[];
  regions: Region[];
  currentUser: AccountUser | null;
  onSave: (payload: MemberSavePayload, editingId?: string) => Promise<void>;
}

export function MemberFormModal({
  isOpen,
  onClose,
  editingMember,
  presetRelation,
  members,
  regions,
  currentUser,
  onSave,
}: MemberFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [gender, setGender] = useState<Gender>('L');
  const [birthYear, setBirthYear] = useState('1990');
  const [birthPlace, setBirthPlace] = useState('');
  const [isAlive, setIsAlive] = useState(true);
  const [deathYear, setDeathYear] = useState('');
  const [generation, setGeneration] = useState('3');
  const [lineageSide, setLineageSide] = useState<LineageSide>('sendiri');
  const [fatherId, setFatherId] = useState('');
  const [motherId, setMotherId] = useState('');
  const [spouseId, setSpouseId] = useState('');
  const [regionId, setRegionId] = useState('');
  const [occupation, setOccupation] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('terverifikasi');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isSpousePreset = !editingMember && presetRelation?.mode === 'spouse';
  const isParentPreset = !editingMember && presetRelation?.mode === 'parent';
  const isChildPreset = !editingMember && presetRelation?.mode === 'child';
  const lockedGender = !editingMember ? presetRelation?.lockedGender : undefined;

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingMember) {
      setFullName(editingMember.fullName);
      setNickname(editingMember.nickname);
      setGender(editingMember.gender);
      setBirthYear(String(editingMember.birthYear));
      setBirthPlace(editingMember.birthPlace);
      setIsAlive(editingMember.isAlive);
      setDeathYear(editingMember.deathYear ? String(editingMember.deathYear) : '');
      setGeneration(String(editingMember.generation));
      setLineageSide(editingMember.lineageSide);
      setFatherId(editingMember.fatherId || '');
      setMotherId(editingMember.motherId || '');
      setSpouseId(editingMember.spouseId || '');
      setRegionId(editingMember.regionId);
      setOccupation(editingMember.occupation || '');
      setPhone(editingMember.phone || '');
      setAddress(editingMember.address || '');
      setBio(editingMember.bio || '');
      setVerificationStatus(editingMember.verificationStatus);
    } else {
      const defaultRegion =
        currentUser?.role === 'koordinator_wilayah' && currentUser.regionId
          ? currentUser.regionId
          : presetRelation?.regionId || regions[0]?.id || '';
      setFullName('');
      setNickname('');
      setGender(presetRelation?.lockedGender || 'L');
      setBirthYear(
        presetRelation?.mode === 'parent'
          ? String(Math.max(1900, new Date().getFullYear() - 55))
          : String(new Date().getFullYear() - 25)
      );
      setBirthPlace('');
      setIsAlive(true);
      setDeathYear('');
      setGeneration(String(presetRelation?.generation || 3));
      setLineageSide(
        presetRelation?.lineageSide ||
          (presetRelation?.mode === 'spouse' ? 'menantu' : 'sendiri')
      );
      setFatherId(presetRelation?.fatherId || '');
      setMotherId(presetRelation?.motherId || '');
      setSpouseId(presetRelation?.spouseId || '');
      setRegionId(defaultRegion);
      setOccupation('');
      setPhone('');
      setAddress('');
      setBio('');
      setVerificationStatus(
        currentUser?.role === 'anggota' ? 'menunggu' : 'terverifikasi'
      );
    }
  }, [isOpen, editingMember, presetRelation, regions, currentUser]);

  if (!isOpen) return null;

  const maleCandidates = members.filter(
    (m) => m.gender === 'L' && m.id !== editingMember?.id
  );
  const femaleCandidates = members.filter(
    (m) => m.gender === 'P' && m.id !== editingMember?.id
  );
  const spouseCandidates = members.filter((m) => m.id !== editingMember?.id);
  const canVerify =
    currentUser?.role === 'admin_pusat' || currentUser?.role === 'koordinator_wilayah';

  const modalTitle = editingMember
    ? 'Perbarui Profil Anggota'
    : isSpousePreset
    ? lockedGender === 'L'
      ? 'Tambah Suami'
      : 'Tambah Istri'
    : isParentPreset
    ? 'Tambah Orang Tua'
    : isChildPreset
    ? 'Tambah Anak'
    : 'Tambah Anggota Keluarga';

  const submitLabel = saving
    ? 'Menyimpan...'
    : editingMember
    ? 'Simpan Perubahan'
    : isSpousePreset
    ? lockedGender === 'L'
      ? 'Simpan Suami'
      : 'Simpan Istri'
    : isParentPreset
    ? 'Simpan Orang Tua'
    : isChildPreset
    ? 'Simpan Anak'
    : 'Tambah Anggota';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload: MemberSavePayload = {
        fullName: fullName.trim(),
        nickname: nickname.trim() || fullName.trim().split(' ')[0],
        gender: lockedGender || gender,
        birthYear: Number(birthYear) || new Date().getFullYear(),
        birthPlace: birthPlace.trim(),
        isAlive,
        deathYear: !isAlive && deathYear ? Number(deathYear) : undefined,
        generation: Math.max(1, Number(generation) || 1),
        lineageSide,
        fatherId: fatherId || null,
        motherId: motherId || null,
        spouseId: isSpousePreset ? presetRelation.targetMemberId : spouseId || null,
        regionId,
        occupation: occupation.trim(),
        phone: phone.trim(),
        address: address.trim(),
        bio: bio.trim(),
        verificationStatus,
      };
      if (isParentPreset && presetRelation?.targetMemberId) {
        payload.linkAsParentOfId = presetRelation.targetMemberId;
      }
      await onSave(payload, editingMember?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data anggota.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B] shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              {modalTitle}
            </h2>
            {!editingMember && presetRelation && (
              <p className="text-xs text-[#14533C] dark:text-[#86C3A9] mt-0.5 truncate">
                {isSpousePreset &&
                  `Otomatis tertaut sebagai ${lockedGender === 'L' ? 'suami' : 'istri'} dari ${presetRelation.targetMemberName}`}
                {isParentPreset &&
                  `Otomatis ditautkan sebagai ${gender === 'L' ? 'ayah' : 'ibu'} dari ${presetRelation.targetMemberName}`}
                {isChildPreset &&
                  `Otomatis ditautkan sebagai anak dari ${presetRelation.targetMemberName}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3] dark:hover:bg-[#1F2B26] transition-colors shrink-0"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FDF2F2] dark:bg-[#3A1E1E] border border-[#F5D0D0] dark:border-[#5C2A2A] text-sm text-[#9B2C2C] dark:text-[#F8B4B4]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Ardianto Tranggana"
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Alamat Domisili
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ditampilkan pada kartu pohon silsilah (mis. Jl. Malioboro No. 12, Yogyakarta)"
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Nama Panggilan
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Contoh: Ardi"
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Jenis Kelamin
              </label>
              {lockedGender ? (
                <div className="w-full px-3 py-2 rounded-lg border border-[#C6DED1] dark:border-[#2D4F40] bg-[#F1F7F4] dark:bg-[#193026] text-sm font-medium text-[#14533C] dark:text-[#9AD0B6]">
                  {lockedGender === 'L' ? 'Laki-laki (otomatis)' : 'Perempuan (otomatis)'}
                </div>
              ) : (
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Tahun Lahir
              </label>
              <input
                type="number"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Tempat Lahir
              </label>
              <input
                type="text"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="Contoh: Yogyakarta"
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Status Kehidupan
              </label>
              <select
                value={isAlive ? 'hidup' : 'wafat'}
                onChange={(e) => setIsAlive(e.target.value === 'hidup')}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              >
                <option value="hidup">Masih Hidup</option>
                <option value="wafat">Almarhum / Almarhumah</option>
              </select>
            </div>

            {!isAlive && (
              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Tahun Wafat
                </label>
                <input
                  type="number"
                  value={deathYear}
                  onChange={(e) => setDeathYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                />
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E6ECE9] dark:border-[#23302B]">
            <h3 className="text-xs font-semibold text-[#141D19] dark:text-[#EDF2EF] mb-3">
              Relasi Silsilah &amp; Wilayah Domisili
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Generasi ke-
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={generation}
                  onChange={(e) => setGeneration(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Pihak Garis Keluarga
                </label>
                <select
                  value={lineageSide}
                  onChange={(e) => setLineageSide(e.target.value as LineageSide)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                >
                  <option value="sendiri">Pihak Sendiri (Utama)</option>
                  <option value="mertua">Pihak Mertua (Besan)</option>
                  <option value="menantu">Menantu</option>
                </select>
              </div>

              {!isSpousePreset && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                      Ayah Kandung
                    </label>
                    <select
                      value={fatherId}
                      onChange={(e) => setFatherId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                    >
                      <option value="">— Tidak ditautkan —</option>
                      {maleCandidates.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} (Gen {m.generation})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                      Ibu Kandung
                    </label>
                    <select
                      value={motherId}
                      onChange={(e) => setMotherId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                    >
                      <option value="">— Tidak ditautkan —</option>
                      {femaleCandidates.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} (Gen {m.generation})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Pasangan (Suami / Istri)
                </label>
                {isSpousePreset ? (
                  <div className="w-full px-3 py-2 rounded-lg border border-[#C6DED1] dark:border-[#2D4F40] bg-[#F1F7F4] dark:bg-[#193026] text-sm font-medium text-[#14533C] dark:text-[#9AD0B6] truncate">
                    {presetRelation.targetMemberName} (otomatis tertaut)
                  </div>
                ) : (
                  <select
                    value={spouseId}
                    onChange={(e) => setSpouseId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                  >
                    <option value="">— Belum / Tidak ada —</option>
                    {spouseCandidates.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.lineageSide})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Wilayah / Domisili *
                </label>
                <select
                  required
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  disabled={currentUser?.role === 'koordinator_wilayah' && !editingMember}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6ECE9] dark:border-[#23302B] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Pekerjaan / Profesi
              </label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 812-..."
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>

            {canVerify && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                  Status Verifikasi Koordinator
                </label>
                <select
                  value={verificationStatus}
                  onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                >
                  <option value="terverifikasi">Terverifikasi</option>
                  <option value="menunggu">Menunggu Verifikasi</option>
                  <option value="perlu_revisi">Perlu Revisi</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1">
                Catatan Singkat / Biografi
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6ECE9] dark:border-[#23302B]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#4A5952] dark:text-[#B3C2BA] hover:bg-[#F1F5F3] dark:hover:bg-[#1F2B26] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] disabled:opacity-60 text-white text-sm font-medium transition-colors"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

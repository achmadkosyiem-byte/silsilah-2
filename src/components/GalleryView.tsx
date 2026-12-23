import React, { useState } from 'react';
import { Plus, X, FileText, Trash2, Upload } from 'lucide-react';
import type { GalleryItem, GalleryCategory, Region, AccountUser } from '../types.ts';

interface GalleryViewProps {
  items: GalleryItem[];
  regions: Region[];
  currentUser: AccountUser | null;
  onAddItem: (payload: Omit<GalleryItem, 'id' | 'createdAt' | 'uploadedBy'>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

const CATEGORIES: ('Semua' | GalleryCategory)[] = [
  'Semua',
  'Foto Keluarga',
  'Dokumen Arsip',
  'Acara',
  'Tempat Bersejarah',
];

export function GalleryView({
  items,
  regions,
  currentUser,
  onAddItem,
  onDeleteItem,
}: GalleryViewProps) {
  const [filter, setFilter] = useState<'Semua' | GalleryCategory>('Semua');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Foto Keluarga');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [regionId, setRegionId] = useState(regions[0]?.id || 'reg-jkt');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [fileType, setFileType] = useState<'image' | 'document'>('image');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filtered = filter === 'Semua' ? items : items.filter((i) => i.category === filter);
  const canDelete = currentUser?.role === 'admin_pusat' || currentUser?.role === 'koordinator_wilayah';

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Ukuran foto maksimal 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setFileType('image');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddItem({
        title,
        category,
        year: Number(year) || new Date().getFullYear(),
        regionId,
        description,
        imageUrl: imageUrl || undefined,
        fileType,
      });
      setShowAdd(false);
      setTitle('');
      setDescription('');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan arsip.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAEFED] dark:bg-[#19231F] overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-white dark:bg-[#293832] text-[#141D19] dark:text-white shadow-sm'
                  : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Unggah Foto / Arsip</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-12 text-center">
          <p className="text-sm text-[#64736C] dark:text-[#92A39B]">
            Belum ada foto atau dokumen pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const regName = regions.find((r) => r.id === item.regionId)?.province || '';
            return (
              <article
                key={item.id}
                className="group bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="relative aspect-[16/10] w-full bg-[#E9EFEA] dark:bg-[#1C2723] overflow-hidden text-left"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#5C6B64] dark:text-[#8E9F97]">
                      <FileText className="w-10 h-10 opacity-60" />
                      <span className="text-xs">Dokumen Arsip Keluarga</span>
                    </div>
                  )}
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#64736C] dark:text-[#92A39B] tabular-nums">
                      {item.category} · {item.year}
                      {regName ? ` · ${regName}` : ''}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF] mt-1 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#55645D] dark:text-[#96A69F] mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#EAEEEC] dark:border-[#212E28] text-xs text-[#64736C] dark:text-[#92A39B]">
                    <span>Diunggah oleh {item.uploadedBy}</span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="inline-flex items-center gap-1 text-[#8C6D6D] hover:text-[#9B2C2C] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full bg-white dark:bg-[#141C19] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.imageUrl && (
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[65vh] object-contain bg-[#0E1412]"
              />
            )}
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#64736C] dark:text-[#92A39B]">
                  {lightbox.category} · {lightbox.year} · Oleh {lightbox.uploadedBy}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#141D19] dark:text-[#EDF2EF] mt-1">
                  {lightbox.title}
                </h3>
                <p className="text-sm text-[#4A5952] dark:text-[#A8B7B0] mt-1.5 leading-relaxed">
                  {lightbox.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-2 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3] dark:hover:bg-[#1F2B26]"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]">
              <h3 className="font-display text-lg font-semibold">Unggah Foto / Dokumen</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <p className="text-xs text-[#9B2C2C]">{error}</p>}
              <div>
                <label className="block text-xs font-medium mb-1">Judul Dokumentasi *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Arisan Lebaran Bandung 2026"
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value as GalleryCategory;
                      setCategory(val);
                      setFileType(val === 'Dokumen Arsip' ? 'document' : 'image');
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  >
                    <option value="Foto Keluarga">Foto Keluarga</option>
                    <option value="Dokumen Arsip">Dokumen Arsip</option>
                    <option value="Acara">Acara</option>
                    <option value="Tempat Bersejarah">Tempat Bersejarah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Tahun</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Wilayah Terkait</label>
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
              <div>
                <label className="block text-xs font-medium mb-1">Pilih Berkas Foto (maks. 4 MB)</label>
                <label className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border border-dashed border-[#BFCBC5] dark:border-[#34463E] text-xs font-medium text-[#4A5952] dark:text-[#A8B7B0] hover:bg-[#F5F8F6] dark:hover:bg-[#1C2723] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{imageUrl ? 'Foto siap disimpan' : 'Pilih dari perangkat'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFilePick} />
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Keterangan / Cerita Singkat</label>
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
                  {saving ? 'Mengunggah...' : 'Simpan ke Galeri'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

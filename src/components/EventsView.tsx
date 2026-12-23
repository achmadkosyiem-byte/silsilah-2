import React, { useState } from 'react';
import { CalendarDays, Clock, MapPin, Plus, Users, X, Check } from 'lucide-react';
import type { FamilyEvent, EventCategory, Region } from '../types.ts';

interface EventsViewProps {
  events: FamilyEvent[];
  regions: Region[];
  onAddEvent: (payload: Omit<FamilyEvent, 'id' | 'rsvpCount' | 'organizer'>) => Promise<void>;
  onToggleRsvp: (eventId: string, attending: boolean) => Promise<void>;
}

const CATEGORIES: ('Semua' | EventCategory)[] = [
  'Semua',
  'Halal Bihalal',
  'Reuni Akbar',
  'Arisan Keluarga',
  'Doa Bersama',
  'Rapat Pengurus',
];

export function EventsView({ events, regions, onAddEvent, onToggleRsvp }: EventsViewProps) {
  const [filter, setFilter] = useState<'Semua' | EventCategory>('Semua');
  const [rsvpedIds, setRsvpedIds] = useState<Set<string>>(() => new Set());
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Reuni Akbar');
  const [date, setDate] = useState('2027-04-18');
  const [time, setTime] = useState('09:00 – 13:00 WIB');
  const [location, setLocation] = useState('');
  const [regionId, setRegionId] = useState(regions[0]?.id || 'reg-jkt');
  const [maxCapacity, setMaxCapacity] = useState('50');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filtered = (filter === 'Semua' ? events : events.filter((e) => e.category === filter))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  async function handleRsvp(id: string) {
    const isCurrently = rsvpedIds.has(id);
    await onToggleRsvp(id, !isCurrently);
    setRsvpedIds((prev) => {
      const next = new Set(prev);
      if (isCurrently) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddEvent({
        title,
        category,
        date,
        time,
        location,
        regionId,
        maxCapacity: maxCapacity ? Number(maxCapacity) : undefined,
        description,
      });
      setShowAdd(false);
      setTitle('');
      setLocation('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat acara.');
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
          <span>Tambah Agenda</span>
        </button>
      </div>

      <div className="space-y-4">
        {filtered.map((evt) => {
          const d = new Date(evt.date);
          const dayNum = Number.isNaN(d.getTime()) ? '—' : String(d.getDate()).padStart(2, '0');
          const monthShort = Number.isNaN(d.getTime())
            ? ''
            : d.toLocaleDateString('id-ID', { month: 'short' });
          const yearNum = Number.isNaN(d.getTime()) ? '' : d.getFullYear();
          const regionName = regions.find((r) => r.id === evt.regionId)?.name || 'Semua Wilayah';
          const attending = rsvpedIds.has(evt.id);

          return (
            <article
              key={evt.id}
              className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-5"
            >
              <div className="w-20 shrink-0 rounded-xl bg-[#F2F6F4] dark:bg-[#1B2822] py-3 text-center">
                <div className="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9]">
                  {monthShort} {yearNum}
                </div>
                <div className="font-display text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tabular-nums leading-tight">
                  {dayNum}
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <p className="text-xs text-[#64736C] dark:text-[#92A39B]">
                  {evt.category} · {regionName} · Penanggung jawab: {evt.organizer}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#141D19] dark:text-[#EDF2EF] leading-snug">
                  {evt.title}
                </h3>
                <p className="text-sm text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">
                  {evt.description}
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-[#5C6B64] dark:text-[#96A69F]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {evt.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {evt.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Users className="w-3.5 h-3.5" />
                    {evt.rsvpCount}
                    {evt.maxCapacity ? ` / ${evt.maxCapacity}` : ''} hadir
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => handleRsvp(evt.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    attending
                      ? 'bg-[#E3EFE9] dark:bg-[#1C362B] text-[#14533C] dark:text-[#98CBB4] border border-[#BBD6C8] dark:border-[#2E5545]'
                      : 'bg-[#14533C] hover:bg-[#114431] text-white'
                  }`}
                >
                  {attending ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Terkonfirmasi Hadir</span>
                    </>
                  ) : (
                    <>
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>Konfirmasi Hadir</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]">
              <h3 className="font-display text-lg font-semibold">Tambah Agenda Keluarga</h3>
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
                <label className="block text-xs font-medium mb-1">Judul Acara *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Silaturahmi Cabang Surabaya"
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  >
                    <option value="Halal Bihalal">Halal Bihalal</option>
                    <option value="Reuni Akbar">Reuni Akbar</option>
                    <option value="Arisan Keluarga">Arisan Keluarga</option>
                    <option value="Doa Bersama">Doa Bersama</option>
                    <option value="Pernikahan">Pernikahan</option>
                    <option value="Rapat Pengurus">Rapat Pengurus</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Tanggal *</label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Waktu</label>
                  <input
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Kapasitas</label>
                  <input
                    type="number"
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Lokasi *</label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Wilayah</label>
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
                  {saving ? 'Menyimpan...' : 'Simpan Agenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

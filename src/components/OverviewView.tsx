import { ArrowRight, GitFork, Server, Users, CalendarDays, MapPin, ShieldCheck } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData.ts';
import type { Member, Region, FamilyEvent, GalleryItem, AppSection } from '../types.ts';

interface OverviewViewProps {
  familyName: string;
  familyMotto: string;
  members: Member[];
  regions: Region[];
  events: FamilyEvent[];
  gallery: GalleryItem[];
  activityLogs: { id: string; actor: string; action: string; target: string; timestamp: string }[];
  onNavigate: (section: AppSection) => void;
  onFocusMember: (memberId: string) => void;
}

function formatDateID(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function OverviewView({
  familyName,
  familyMotto,
  members,
  regions,
  events,
  gallery,
  activityLogs,
  onNavigate,
  onFocusMember,
}: OverviewViewProps) {
  const maxGen = members.reduce((max, m) => Math.max(max, m.generation), 1);
  const livingCount = members.filter((m) => m.isAlive).length;
  const verifiedCount = members.filter((m) => m.verificationStatus === 'terverifikasi').length;
  const pendingCount = members.filter((m) => m.verificationStatus !== 'terverifikasi').length;
  const mertuaCount = members.filter((m) => m.lineageSide === 'mertua').length;

  const regionStats = regions
    .map((r) => ({
      ...r,
      count: members.filter((m) => m.regionId === r.id).length,
      pending: members.filter((m) => m.regionId === r.id && m.verificationStatus !== 'terverifikasi').length,
    }))
    .sort((a, b) => b.count - a.count);

  const upcomingEvents = [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const heroImage = gallery[0]?.imageUrl || ASSET_IMAGES.reunionHall;

  return (
    <div className="space-y-8">
      {/* Hero Banner with calm architectural scrim */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DFE5E2] dark:border-[#24302B] bg-[#10261D]">
        <img
          src={heroImage}
          alt={`Pertemuan besar ${familyName}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2118]/95 via-[#0B2118]/78 to-[#0B2118]/35" />

        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 max-w-2xl">
          <p className="text-xs font-medium text-[#B8D8C8] tracking-wide mb-2">
            Arsip Silsilah Digital · Dua Pihak Keluarga
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {familyName}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#D7E6DF] leading-relaxed max-w-xl">
            {familyMotto} Seluruh leluhur, keturunan, dan keluarga pihak mertua terhubung dalam satu pohon interaktif yang siap diunggah ke server aaPanel Anda.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tree')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#103828] hover:bg-[#EFF5F2] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <GitFork className="w-4 h-4" />
              <span>Buka Pohon Silsilah</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('aapanel')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Server className="w-4 h-4" />
              <span>Panduan Deploy aaPanel</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-column unboxed metric strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 py-5 px-6 rounded-2xl bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B]">
        <div>
          <p className="text-xs text-[#64736C] dark:text-[#92A39B]">Anggota Tercatat</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tabular-nums">
            {members.length}
          </p>
          <p className="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">
            {livingCount} masih hidup · {mertuaCount} pihak mertua
          </p>
        </div>

        <div className="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8">
          <p className="text-xs text-[#64736C] dark:text-[#92A39B]">Rentang Generasi</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tabular-nums">
            {maxGen}
          </p>
          <p className="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97]">
            Penelusuran dua arah aktif
          </p>
        </div>

        <div className="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8">
          <p className="text-xs text-[#64736C] dark:text-[#92A39B]">Wilayah & Verifikasi</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tabular-nums">
            {regions.length}
          </p>
          <p className="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">
            {verifiedCount} terverifikasi · {pendingCount} menunggu
          </p>
        </div>

        <div className="lg:border-l lg:border-[#E8EDE9] dark:lg:border-[#222F29] lg:pl-8">
          <p className="text-xs text-[#64736C] dark:text-[#92A39B]">Agenda Mendatang</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#141D19] dark:text-[#EDF2EF] tabular-nums">
            {events.length}
          </p>
          <p className="mt-1 text-xs text-[#5E6D66] dark:text-[#8E9F97] tabular-nums">
            {gallery.length} arsip galeri tersimpan
          </p>
        </div>
      </section>

      {/* Main 2-column content rhythm */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Sebaran Wilayah */}
        <section className="lg:col-span-7 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#141D19] dark:text-[#EDF2EF]">
                Sebaran Anggota per Wilayah
              </h2>
              <p className="text-xs text-[#64736C] dark:text-[#92A39B] mt-0.5">
                Dikelola oleh koordinator wilayah masing-masing
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('regions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533C] dark:text-[#86C3A9] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Kelola Wilayah</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {regionStats.map((reg) => {
              const pct = members.length > 0 ? Math.round((reg.count / members.length) * 100) : 0;
              return (
                <div key={reg.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm gap-4">
                    <div className="min-w-0">
                      <span className="font-medium text-[#141D19] dark:text-[#EDF2EF] truncate block">
                        {reg.name}
                      </span>
                      <span className="text-xs text-[#64736C] dark:text-[#92A39B]">
                        Koordinator: {reg.coordinatorName}
                        {reg.pending > 0 ? ` · ${reg.pending} perlu verifikasi` : ''}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#2B3B34] dark:text-[#C4D3CB] tabular-nums shrink-0">
                      {reg.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#ECF1EE] dark:bg-[#1F2B26] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#14533C] dark:bg-[#3A9470] transition-all duration-300"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Agenda Terdekat */}
        <section className="lg:col-span-5 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#141D19] dark:text-[#EDF2EF]">
                Agenda Keluarga
              </h2>
              <p className="text-xs text-[#64736C] dark:text-[#92A39B] mt-0.5">
                Jadwal silaturahmi & koordinasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14533C] dark:text-[#86C3A9] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Semua Acara</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EAEEEC] dark:divide-[#212E28] flex-1">
            {upcomingEvents.map((evt) => (
              <div key={evt.id} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-xs text-[#64736C] dark:text-[#92A39B] tabular-nums">
                  {evt.category} · {formatDateID(evt.date)}
                </p>
                <h3 className="text-sm font-semibold text-[#141D19] dark:text-[#EDF2EF] mt-0.5 leading-snug">
                  {evt.title}
                </h3>
                <p className="text-xs text-[#5E6D66] dark:text-[#8E9F97] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{evt.location}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom 2-column: Quick lineage shortcuts + Recent updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF] mb-4">
            Akses Cepat Silsilah
          </h2>
          <div className="space-y-2">
            {[
              {
                label: 'Fokus Jalur Utama & Mertua',
                desc: 'Dimas Tranggana & Nadia Prawira (Gen 3)',
                action: () => onFocusMember('m-11'),
                icon: GitFork,
              },
              {
                label: 'Lihat Pohon dari Leluhur',
                desc: 'H. Soedarmo Tranggana (Gen 1 Yogyakarta)',
                action: () => onFocusMember('m-01'),
                icon: Users,
              },
              {
                label: 'Tinjau Anggota Menunggu Verifikasi',
                desc: `${pendingCount} profil perlu pengecekan koordinator`,
                action: () => onNavigate('directory'),
                icon: ShieldCheck,
              },
              {
                label: 'Kalender & RSVP Reuni',
                desc: 'Konfirmasi kehadiran Halal Bihalal 2027',
                action: () => onNavigate('events'),
                icon: CalendarDays,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-left hover:bg-[#F3F6F4] dark:hover:bg-[#1D2824] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#EFF4F1] dark:bg-[#1D2B25] flex items-center justify-center text-[#14533C] dark:text-[#86C3A9] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#141D19] dark:text-[#EDF2EF] truncate">
                        {item.label}
                      </div>
                      <div className="text-xs text-[#64736C] dark:text-[#92A39B] truncate">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8B9A93] group-hover:text-[#14533C] dark:group-hover:text-[#86C3A9] transition-colors shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF] mb-4">
            Pembaruan Data Terbaru
          </h2>
          <div className="divide-y divide-[#EAEEEC] dark:divide-[#212E28]">
            {activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="text-sm text-[#35443D] dark:text-[#C5D3CC] leading-snug">
                  <span className="font-semibold text-[#141D19] dark:text-[#EDF2EF]">{log.actor}</span>{' '}
                  {log.action}{' '}
                  <span className="font-medium text-[#14533C] dark:text-[#86C3A9]">{log.target}</span>
                </div>
                <span className="font-mono text-[11px] text-[#788780] dark:text-[#889890] whitespace-nowrap shrink-0 tabular-nums">
                  {formatDateID(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Pencil,
  UserPlus,
  CheckCircle2,
  GitFork,
  List,
  Users,
} from 'lucide-react';
import { MemberAvatar } from './MemberAvatar.tsx';
import type { Member, Region, AccountUser } from '../types.ts';

interface FamilyTreeViewProps {
  members: Member[];
  regions: Region[];
  currentUser: AccountUser | null;
  focusMemberId: string;
  onFocusChange: (id: string) => void;
  onEditMember: (member: Member) => void;
  onAddChild: (fatherId: string | null, motherId: string | null, generation: number, regionId: string) => void;
  onVerifyMember: (member: Member) => void;
}

const LINEAGE_LABEL: Record<string, string> = {
  sendiri: 'Pihak Sendiri',
  mertua: 'Pihak Mertua',
  menantu: 'Menantu',
};

const VERIF_LABEL: Record<string, string> = {
  terverifikasi: 'Terverifikasi',
  menunggu: 'Menunggu',
  perlu_revisi: 'Perlu Revisi',
};

export function FamilyTreeView({
  members,
  regions,
  currentUser,
  focusMemberId,
  onFocusChange,
  onEditMember,
  onAddChild,
  onVerifyMember,
}: FamilyTreeViewProps) {
  const [viewMode, setViewMode] = useState<'canvas' | 'outline'>('canvas');
  const [lineageFilter, setLineageFilter] = useState<'semua' | 'sendiri' | 'mertua'>('semua');
  const [showSiblings, setShowSiblings] = useState(true);
  const [childPage, setChildPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOutlineIds, setExpandedOutlineIds] = useState<Set<string>>(
    () => new Set(['m-01', 'm-03', 'm-11', 'm-101', 'm-103'])
  );

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of members) map.set(m.id, m);
    return map;
  }, [members]);

  const regionMap = useMemo(() => {
    const map = new Map<string, Region>();
    for (const r of regions) map.set(r.id, r);
    return map;
  }, [regions]);

  const focusMember = memberMap.get(focusMemberId) || memberMap.get('m-11') || members[0];

  const getChildrenOf = (id: string) =>
    members.filter((m) => m.fatherId === id || m.motherId === id);

  const getSiblingsOf = (m: Member) => {
    if (!m.fatherId && !m.motherId) return [];
    return members.filter(
      (other) =>
        other.id !== m.id &&
        ((m.fatherId && other.fatherId === m.fatherId) ||
          (m.motherId && other.motherId === m.motherId))
    );
  };

  // Search suggestions
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return members
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.nickname.toLowerCase().includes(q) ||
          m.birthPlace.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [members, searchQuery]);

  if (!focusMember) {
    return (
      <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-12 text-center">
        <p className="text-sm text-[#64736C] dark:text-[#92A39B]">
          Belum ada data anggota silsilah. Tambahkan anggota pertama untuk memulai bagan keluarga.
        </p>
      </div>
    );
  }

  // Own parents & grandparents
  const ownFather = focusMember.fatherId ? memberMap.get(focusMember.fatherId) : undefined;
  const ownMother = focusMember.motherId ? memberMap.get(focusMember.motherId) : undefined;
  const ownParents = [ownFather, ownMother].filter(Boolean) as Member[];

  const ownGrandparents: Member[] = [];
  for (const p of ownParents) {
    if (p.fatherId && memberMap.get(p.fatherId)) ownGrandparents.push(memberMap.get(p.fatherId)!);
    if (p.motherId && memberMap.get(p.motherId)) ownGrandparents.push(memberMap.get(p.motherId)!);
  }

  // Spouse & spouse's parents/grandparents (Mertua)
  const spouse = focusMember.spouseId ? memberMap.get(focusMember.spouseId) : undefined;
  const inLawFather = spouse?.fatherId ? memberMap.get(spouse.fatherId) : undefined;
  const inLawMother = spouse?.motherId ? memberMap.get(spouse.motherId) : undefined;
  const inLawParents = [inLawFather, inLawMother].filter(Boolean) as Member[];

  const inLawGrandparents: Member[] = [];
  for (const p of inLawParents) {
    if (p.fatherId && memberMap.get(p.fatherId)) inLawGrandparents.push(memberMap.get(p.fatherId)!);
    if (p.motherId && memberMap.get(p.motherId)) inLawGrandparents.push(memberMap.get(p.motherId)!);
  }

  // Siblings & Children
  const siblings = getSiblingsOf(focusMember);
  const spouseSiblings = spouse ? getSiblingsOf(spouse) : [];
  const allChildren = getChildrenOf(focusMember.id);
  const PAGE_SIZE = 4;
  const maxChildPage = Math.max(0, Math.ceil(allChildren.length / PAGE_SIZE) - 1);
  const safeChildPage = Math.min(childPage, maxChildPage);
  const visibleChildren = allChildren.slice(safeChildPage * PAGE_SIZE, safeChildPage * PAGE_SIZE + PAGE_SIZE);

  // Can current user edit or verify focusMember?
  const canEdit =
    currentUser?.role === 'admin_pusat' ||
    (currentUser?.role === 'koordinator_wilayah' && currentUser.regionId === focusMember.regionId) ||
    (currentUser?.role === 'anggota' && currentUser.memberId === focusMember.id);

  const canVerify =
    (currentUser?.role === 'admin_pusat' ||
      (currentUser?.role === 'koordinator_wilayah' && currentUser.regionId === focusMember.regionId)) &&
    focusMember.verificationStatus !== 'terverifikasi';

  const handleSelectFocus = (id: string) => {
    onFocusChange(id);
    setChildPage(0);
    setSearchQuery('');
  };

  const renderNodeCard = (
    m: Member,
    options: { variant?: 'focus' | 'spouse' | 'parent' | 'child' | 'sibling' | 'mertua'; subtitle?: string } = {}
  ) => {
    const variant = options.variant || 'parent';
    const isFocus = variant === 'focus';
    const childCount = getChildrenOf(m.id).length;
    const regName = regionMap.get(m.regionId)?.province || '';

    const surfaceClass = isFocus
      ? 'bg-[#14533C] text-white border-[#14533C] shadow-sm'
      : variant === 'mertua'
      ? 'bg-[#FAF7F0] dark:bg-[#211D15] text-[#141D19] dark:text-[#EDF2EF] border-[#DFD4BC] dark:border-[#463B25] hover:border-[#9A742B]'
      : variant === 'spouse'
      ? 'bg-white dark:bg-[#18231E] text-[#141D19] dark:text-[#EDF2EF] border-[#CFC4AC] dark:border-[#4D422A] hover:border-[#9A742B]'
      : 'bg-white dark:bg-[#161F1B] text-[#141D19] dark:text-[#EDF2EF] border-[#D8E0DC] dark:border-[#293832] hover:border-[#14533C]';

    return (
      <button
        key={m.id}
        type="button"
        onClick={() => handleSelectFocus(m.id)}
        className={`w-[216px] text-left rounded-xl border p-3 transition-all duration-150 ${surfaceClass} ${
          isFocus ? 'ring-2 ring-[#14533C]/25 ring-offset-2 ring-offset-[#F4F6F5] dark:ring-offset-[#0D1311]' : ''
        }`}
      >
        <div className="flex items-start gap-2.5">
          <MemberAvatar
            name={m.fullName}
            gender={m.gender}
            avatarUrl={m.avatarUrl}
            size="md"
            className={isFocus ? 'ring-1 ring-white/25' : ''}
          />
          <div className="min-w-0 flex-1">
            {options.subtitle && (
              <p
                className={`text-[10px] font-medium mb-0.5 truncate ${
                  isFocus ? 'text-[#BFE0D0]' : 'text-[#6A7972] dark:text-[#96A69F]'
                }`}
              >
                {options.subtitle}
              </p>
            )}
            <p
              className={`text-xs font-semibold leading-snug truncate ${
                isFocus ? 'text-white' : 'text-[#141D19] dark:text-[#EDF2EF]'
              }`}
            >
              {m.fullName}
            </p>
            <p
              className={`text-[11px] mt-0.5 tabular-nums truncate ${
                isFocus ? 'text-[#D6ECE1]' : 'text-[#64736C] dark:text-[#8E9F97]'
              }`}
            >
              {m.birthYear}
              {!m.isAlive && m.deathYear ? `–${m.deathYear}` : ''}
              {!m.isAlive ? ' (Alm.)' : ''} · Gen {m.generation}
            </p>
            <p
              className={`text-[10px] mt-1 truncate ${
                isFocus ? 'text-[#BFE0D0]' : 'text-[#73827B] dark:text-[#83948C]'
              }`}
            >
              {regName}
              {childCount > 0 ? ` · ${childCount} anak` : ''}
            </p>
          </div>
        </div>
      </button>
    );
  };

  // Recursive outline renderer
  const rootAncestors = members.filter((m) => !m.fatherId && !m.motherId && m.generation === 1 && m.gender === 'L');
  const toggleOutline = (id: string) => {
    setExpandedOutlineIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderOutlineNode = (m: Member, depth: number): React.ReactNode => {
    const kids = getChildrenOf(m.id);
    const sp = m.spouseId ? memberMap.get(m.spouseId) : undefined;
    const isExp = expandedOutlineIds.has(m.id);

    return (
      <div key={m.id} className={depth > 0 ? 'ml-5 sm:ml-7 pl-4 border-l border-[#DDE4E0] dark:border-[#26342E]' : ''}>
        <div className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg hover:bg-[#F3F6F4] dark:hover:bg-[#1C2723] transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            {kids.length > 0 ? (
              <button
                type="button"
                onClick={() => toggleOutline(m.id)}
                className="p-1 rounded text-[#5C6B64] hover:bg-[#E4EAE6] dark:hover:bg-[#26342E] shrink-0"
                aria-label={isExp ? 'Ciutkan keturunan' : 'Tampilkan keturunan'}
              >
                {isExp ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="w-5 shrink-0" />
            )}
            <MemberAvatar name={m.fullName} gender={m.gender} avatarUrl={m.avatarUrl} size="sm" />
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => handleSelectFocus(m.id)}
                className={`text-sm font-semibold text-left hover:underline truncate block ${
                  m.id === focusMember.id
                    ? 'text-[#14533C] dark:text-[#86C3A9]'
                    : 'text-[#141D19] dark:text-[#EDF2EF]'
                }`}
              >
                {m.fullName}
                {sp ? ` & ${sp.nickname}` : ''}
              </button>
              <p className="text-xs text-[#64736C] dark:text-[#8E9F97] tabular-nums truncate">
                Gen {m.generation} · {m.birthYear}
                {!m.isAlive ? ' (Alm.)' : ''} · {LINEAGE_LABEL[m.lineageSide]}
                {kids.length > 0 ? ` · ${kids.length} keturunan` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              handleSelectFocus(m.id);
              setViewMode('canvas');
            }}
            className="text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline whitespace-nowrap shrink-0"
          >
            Fokuskan
          </button>
        </div>
        {isExp && kids.length > 0 && (
          <div className="mt-1 space-y-0.5">{kids.map((k) => renderOutlineNode(k, depth + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Tree Toolbar */}
      <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* View mode toggle */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFF3F1] dark:bg-[#1C2622]">
            <button
              type="button"
              onClick={() => setViewMode('canvas')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'canvas'
                  ? 'bg-white dark:bg-[#293832] text-[#141D19] dark:text-white shadow-sm'
                  : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Pohon Dua Arah</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'outline'
                  ? 'bg-white dark:bg-[#293832] text-[#141D19] dark:text-white shadow-sm'
                  : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Daftar Hierarki</span>
            </button>
          </div>

          {/* Lineage side filter */}
          {viewMode === 'canvas' && (
            <div className="inline-flex items-center p-1 rounded-lg bg-[#EFF3F1] dark:bg-[#1C2622]">
              {(
                [
                  { id: 'semua', label: 'Semua Pihak' },
                  { id: 'sendiri', label: 'Pihak Sendiri' },
                  { id: 'mertua', label: 'Pihak Mertua' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLineageFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    lineageFilter === tab.id
                      ? 'bg-white dark:bg-[#293832] text-[#14533C] dark:text-[#9ED3BA] shadow-sm'
                      : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Collapsible sibling toggle */}
          {viewMode === 'canvas' && (siblings.length > 0 || spouseSiblings.length > 0) && (
            <button
              type="button"
              onClick={() => setShowSiblings((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] text-xs font-medium text-[#2F3F38] dark:text-[#C5D3CC] hover:bg-[#F3F6F4] dark:hover:bg-[#1D2824] transition-colors whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5" />
              <span>
                {showSiblings
                  ? 'Sembunyikan Saudara'
                  : `Tampilkan Saudara (+${siblings.length})`}
              </span>
            </button>
          )}
        </div>

        {/* Search & Zoom */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#788780] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari & fokuskan nama..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-[#F8FAF9] dark:bg-[#101614] text-xs focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
            />
            {searchResults.length > 0 && (
              <div className="absolute right-0 left-0 top-full mt-1 z-30 bg-white dark:bg-[#17211D] border border-[#D8E0DC] dark:border-[#293832] rounded-xl shadow-lg py-1 overflow-hidden">
                {searchResults.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectFocus(m.id)}
                    className="w-full px-3 py-2 text-left hover:bg-[#F1F6F3] dark:hover:bg-[#22302A] flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-[#141D19] dark:text-[#EDF2EF] truncate">
                      {m.fullName}
                    </span>
                    <span className="text-[10px] text-[#64736C] dark:text-[#8E9F97] shrink-0">
                      Gen {m.generation}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {viewMode === 'canvas' && (
            <div className="hidden sm:flex items-center border border-[#D4DDD8] dark:border-[#2C3B35] rounded-lg overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 hover:bg-[#F1F5F3] dark:hover:bg-[#1E2A25] text-[#4A5952] dark:text-[#A8B7B0]"
                aria-label="Perkecil bagan"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-mono tabular-nums text-[#4A5952] dark:text-[#A8B7B0]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 hover:bg-[#F1F5F3] dark:hover:bg-[#1E2A25] text-[#4A5952] dark:text-[#A8B7B0]"
                aria-label="Perbesar bagan"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  handleSelectFocus('m-11');
                }}
                className="p-1.5 border-l border-[#D4DDD8] dark:border-[#2C3B35] hover:bg-[#F1F5F3] dark:hover:bg-[#1E2A25] text-[#4A5952] dark:text-[#A8B7B0]"
                title="Reset fokus ke Dimas & Nadia"
                aria-label="Reset fokus"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Tree Viewport + Slide-over Detail Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8">
          {viewMode === 'canvas' ? (
            <div className="tree-canvas-grid bg-[#F8FAF9] dark:bg-[#101714] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-x-auto p-6 sm:p-8 min-h-[540px]">
              <div
                className="flex flex-col items-center gap-6 origin-top transition-transform duration-150 min-w-[660px]"
                style={{ transform: `scale(${zoom})` }}
              >
                {/* LEVEL 1: LELUHUR ATAS (KAKEK/NENEK) */}
                {(lineageFilter === 'semua'
                  ? ownGrandparents.length > 0 || inLawGrandparents.length > 0
                  : lineageFilter === 'sendiri'
                  ? ownGrandparents.length > 0
                  : inLawGrandparents.length > 0) && (
                  <div className="flex flex-col items-center w-full">
                    <p className="text-[11px] font-medium text-[#64736C] dark:text-[#8E9F97] mb-3">
                      Leluhur ke Atas · Kakek & Nenek
                    </p>
                    <div className="flex items-start justify-center gap-8 flex-wrap">
                      {(lineageFilter === 'semua' || lineageFilter === 'sendiri') &&
                        ownGrandparents.length > 0 && (
                          <div className="flex items-center gap-3">
                            {ownGrandparents.map((gp) =>
                              renderNodeCard(gp, {
                                variant: 'parent',
                                subtitle: gp.gender === 'L' ? 'Kakek (Sendiri)' : 'Nenek (Sendiri)',
                              })
                            )}
                          </div>
                        )}
                      {lineageFilter === 'semua' &&
                        ownGrandparents.length > 0 &&
                        inLawGrandparents.length > 0 && (
                          <div className="w-px h-14 bg-[#D8E0DC] dark:bg-[#293832] self-center" />
                        )}
                      {(lineageFilter === 'semua' || lineageFilter === 'mertua') &&
                        inLawGrandparents.length > 0 && (
                          <div className="flex items-center gap-3">
                            {inLawGrandparents.map((gp) =>
                              renderNodeCard(gp, {
                                variant: 'mertua',
                                subtitle: gp.gender === 'L' ? 'Kakek (Mertua)' : 'Nenek (Mertua)',
                              })
                            )}
                          </div>
                        )}
                    </div>
                    <div className="w-px h-6 bg-[#B9C8C0] dark:bg-[#364B42] mt-2" />
                  </div>
                )}

                {/* LEVEL 2: ORANG TUA & ORANG TUA PASANGAN (MERTUA) */}
                {(lineageFilter === 'semua'
                  ? ownParents.length > 0 || inLawParents.length > 0
                  : lineageFilter === 'sendiri'
                  ? ownParents.length > 0
                  : inLawParents.length > 0) && (
                  <div className="flex flex-col items-center w-full">
                    <div className="flex items-center justify-center gap-10 flex-wrap">
                      {(lineageFilter === 'semua' || lineageFilter === 'sendiri') &&
                        ownParents.length > 0 && (
                          <div className="flex flex-col items-center gap-2">
                            <span className="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9]">
                              Orang Tua (Pihak Sendiri)
                            </span>
                            <div className="flex items-center gap-3">
                              {ownParents.map((p) =>
                                renderNodeCard(p, {
                                  variant: 'parent',
                                  subtitle: p.gender === 'L' ? 'Ayah Kandung' : 'Ibu Kandung',
                                })
                              )}
                            </div>
                          </div>
                        )}

                      {(lineageFilter === 'semua' || lineageFilter === 'mertua') &&
                        inLawParents.length > 0 && (
                          <div className="flex flex-col items-center gap-2">
                            <span className="text-[11px] font-medium text-[#85611E] dark:text-[#DCBF86]">
                              Orang Tua Pasangan (Mertua)
                            </span>
                            <div className="flex items-center gap-3">
                              {inLawParents.map((p) =>
                                renderNodeCard(p, {
                                  variant: 'mertua',
                                  subtitle: p.gender === 'L' ? 'Ayah Mertua' : 'Ibu Mertua',
                                })
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                    <div className="w-px h-7 bg-[#14533C]/45 dark:bg-[#497B66] mt-2" />
                  </div>
                )}

                {/* LEVEL 3: FOKUS UTAMA, PASANGAN & SAUDARA */}
                <div className="flex flex-col items-center w-full">
                  <span className="text-[11px] font-medium text-[#64736C] dark:text-[#8E9F97] mb-2.5">
                    Titik Fokus Silsilah · Generasi {focusMember.generation}
                  </span>
                  <div className="flex items-center justify-center gap-3 flex-wrap">
                    {renderNodeCard(focusMember, {
                      variant: 'focus',
                      subtitle: 'Profil Aktif',
                    })}
                    {spouse && (
                      <>
                        <div className="flex flex-col items-center px-1">
                          <div className="w-6 h-0.5 bg-[#9A742B]" />
                          <span className="text-[9px] text-[#85611E] dark:text-[#DCBF86] mt-1">
                            Pasangan
                          </span>
                        </div>
                        {renderNodeCard(spouse, {
                          variant: 'spouse',
                          subtitle: spouse.gender === 'P' ? 'Istri' : 'Suami',
                        })}
                      </>
                    )}
                  </div>

                  {/* Collapsible Siblings Row */}
                  {siblings.length > 0 && (
                    <div className="mt-4 flex flex-col items-center">
                      {showSiblings ? (
                        <>
                          <p className="text-[11px] text-[#64736C] dark:text-[#8E9F97] mb-2">
                            Saudara Kandung ({siblings.length})
                          </p>
                          <div className="flex items-center justify-center gap-2.5 flex-wrap">
                            {siblings.map((sib) =>
                              renderNodeCard(sib, {
                                variant: 'sibling',
                                subtitle: sib.birthYear < focusMember.birthYear ? 'Kakak' : 'Adik',
                              })
                            )}
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowSiblings(true)}
                          className="px-3.5 py-1.5 rounded-lg border border-dashed border-[#B2C2BA] dark:border-[#394D44] text-xs font-medium text-[#3D4E46] dark:text-[#B4C4BC] hover:bg-white dark:hover:bg-[#17211D] transition-colors"
                        >
                          +{siblings.length} Saudara Kandung (disembunyikan)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* LEVEL 4: KETURUNAN KE BAWAH (ANAK) */}
                <div className="flex flex-col items-center w-full">
                  <div className="w-px h-7 bg-[#14533C]/45 dark:bg-[#497B66]" />
                  {allChildren.length > 0 ? (
                    <div className="flex flex-col items-center mt-2 w-full">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9]">
                          Keturunan ke Bawah · {allChildren.length} Anak
                        </span>
                        {allChildren.length > PAGE_SIZE && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={safeChildPage === 0}
                              onClick={() => setChildPage((p) => Math.max(0, p - 1))}
                              className="p-1 rounded border border-[#D4DDD8] dark:border-[#2C3B35] disabled:opacity-40"
                              aria-label="Halaman anak sebelumnya"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <span className="text-[11px] font-mono tabular-nums text-[#5C6B64] dark:text-[#96A69F] px-1">
                              {safeChildPage + 1}/{maxChildPage + 1}
                            </span>
                            <button
                              type="button"
                              disabled={safeChildPage >= maxChildPage}
                              onClick={() => setChildPage((p) => Math.min(maxChildPage, p + 1))}
                              className="p-1 rounded border border-[#D4DDD8] dark:border-[#2C3B35] disabled:opacity-40"
                              aria-label="Halaman anak berikutnya"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-start justify-center gap-3 flex-wrap">
                        {visibleChildren.map((child) => {
                          const grandChildrenCount = getChildrenOf(child.id).length;
                          return renderNodeCard(child, {
                            variant: 'child',
                            subtitle:
                              grandChildrenCount > 0
                                ? `Anak · ${grandChildrenCount} cucu`
                                : 'Anak Kandung',
                          });
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-center">
                      <p className="text-xs text-[#6E7D76] dark:text-[#8C9C94] mb-2">
                        Belum ada keturunan tercatat untuk {focusMember.nickname}.
                      </p>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            onAddChild(
                              focusMember.gender === 'L' ? focusMember.id : spouse?.id || null,
                              focusMember.gender === 'P' ? focusMember.id : spouse?.id || null,
                              focusMember.generation + 1,
                              focusMember.regionId
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C6D2CC] dark:border-[#31423B] text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:bg-white dark:hover:bg-[#17211D] transition-colors"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Tambah Anak</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-2">
              <div className="mb-3 pb-3 border-b border-[#EAEEEC] dark:border-[#212E28]">
                <h3 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
                  Struktur Hierarki Garis Keturunan
                </h3>
                <p className="text-xs text-[#64736C] dark:text-[#92A39B] mt-0.5">
                  Klik tanda panah untuk membuka atau melipat cabang keturunan.
                </p>
              </div>
              {rootAncestors.map((root) => renderOutlineNode(root, 0))}
            </div>
          )}
        </div>

        {/* Right Detail Inspector */}
        <aside className="xl:col-span-4 bg-white dark:bg-[#141C19] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl p-5 space-y-5 xl:sticky xl:top-20">
          <div className="flex items-start gap-3.5">
            <MemberAvatar
              name={focusMember.fullName}
              gender={focusMember.gender}
              avatarUrl={focusMember.avatarUrl}
              size="xl"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#64736C] dark:text-[#92A39B]">
                Generasi {focusMember.generation} · {LINEAGE_LABEL[focusMember.lineageSide]}
              </p>
              <h2 className="font-display text-xl font-semibold text-[#141D19] dark:text-[#EDF2EF] leading-tight mt-0.5">
                {focusMember.fullName}
              </h2>
              <p className="text-xs text-[#55645D] dark:text-[#96A69F] mt-1 tabular-nums">
                {focusMember.birthPlace || 'Indonesia'}, {focusMember.birthYear}
                {!focusMember.isAlive && focusMember.deathYear ? ` – ${focusMember.deathYear}` : ''}
                {!focusMember.isAlive ? ' (Almarhum)' : ''}
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
            <button
              type="button"
              onClick={() => onEditMember(focusMember)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-medium transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profil</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onAddChild(
                  focusMember.gender === 'L' ? focusMember.id : spouse?.id || null,
                  focusMember.gender === 'P' ? focusMember.id : spouse?.id || null,
                  focusMember.generation + 1,
                  focusMember.regionId
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] text-xs font-medium text-[#1F2D27] dark:text-[#DCE6E1] hover:bg-[#F2F6F4] dark:hover:bg-[#1D2824] transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Anak</span>
            </button>
            {canVerify && (
              <button
                type="button"
                onClick={() => onVerifyMember(focusMember)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C6DED1] dark:border-[#2D4F40] text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:bg-[#F1F7F4] dark:hover:bg-[#193026] transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verifikasi</span>
              </button>
            )}
          </div>

          {/* Info rows */}
          <dl className="space-y-3 text-sm pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
            <div>
              <dt className="text-xs text-[#64736C] dark:text-[#92A39B]">Wilayah & Status Verifikasi</dt>
              <dd className="mt-0.5 text-[#141D19] dark:text-[#EDF2EF] font-medium">
                {regionMap.get(focusMember.regionId)?.name || '—'} ·{' '}
                <span className="font-normal text-[#4A5952] dark:text-[#A8B7B0]">
                  {VERIF_LABEL[focusMember.verificationStatus]}
                </span>
              </dd>
            </div>
            {focusMember.occupation && (
              <div>
                <dt className="text-xs text-[#64736C] dark:text-[#92A39B]">Profesi / Aktivitas</dt>
                <dd className="mt-0.5 text-[#141D19] dark:text-[#EDF2EF]">{focusMember.occupation}</dd>
              </div>
            )}
            {focusMember.phone && (
              <div>
                <dt className="text-xs text-[#64736C] dark:text-[#92A39B]">Kontak</dt>
                <dd className="mt-0.5 text-[#141D19] dark:text-[#EDF2EF] font-mono text-xs tabular-nums">
                  {focusMember.phone}
                </dd>
              </div>
            )}
            {focusMember.bio && (
              <div>
                <dt className="text-xs text-[#64736C] dark:text-[#92A39B]">Catatan Keluarga</dt>
                <dd className="mt-0.5 text-xs text-[#3C4B44] dark:text-[#B8C7C0] leading-relaxed">
                  {focusMember.bio}
                </dd>
              </div>
            )}
          </dl>

          {/* Clickable relational links */}
          <div className="space-y-3 pt-3 border-t border-[#EAEEEC] dark:border-[#212E28]">
            <h3 className="text-xs font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              Relasi Keluarga Terhubung
            </h3>

            <div className="space-y-2 text-xs">
              {ownParents.length > 0 && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Orang Tua: </span>
                  {ownParents.map((p, idx) => (
                    <span key={p.id}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => handleSelectFocus(p.id)}
                        className="font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline"
                      >
                        {p.fullName}
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {spouse && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Pasangan: </span>
                  <button
                    type="button"
                    onClick={() => handleSelectFocus(spouse.id)}
                    className="font-medium text-[#85611E] dark:text-[#DCBF86] hover:underline"
                  >
                    {spouse.fullName}
                  </button>
                </div>
              )}

              {inLawParents.length > 0 && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Orang Tua Pasangan (Mertua): </span>
                  {inLawParents.map((p, idx) => (
                    <span key={p.id}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => handleSelectFocus(p.id)}
                        className="font-medium text-[#85611E] dark:text-[#DCBF86] hover:underline"
                      >
                        {p.fullName}
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {allChildren.length > 0 && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Anak ({allChildren.length}): </span>
                  {allChildren.map((c, idx) => (
                    <span key={c.id}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => handleSelectFocus(c.id)}
                        className="font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline"
                      >
                        {c.fullName}
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {siblings.length > 0 && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Saudara ({siblings.length}): </span>
                  {siblings.map((s, idx) => (
                    <span key={s.id}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => handleSelectFocus(s.id)}
                        className="font-medium text-[#2F3F38] dark:text-[#C5D3CC] hover:underline"
                      >
                        {s.fullName}
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

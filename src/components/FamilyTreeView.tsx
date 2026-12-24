import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Pencil,
  UserPlus,
  Heart,
  CheckCircle2,
  GitFork,
  List,
  Users,
  Network,
} from 'lucide-react';
import { MemberAvatar } from './MemberAvatar.tsx';
import type { Member, Region, AccountUser, Gender } from '../types.ts';

interface FamilyTreeViewProps {
  members: Member[];
  regions: Region[];
  currentUser: AccountUser | null;
  focusMemberId: string;
  onFocusChange: (id: string) => void;
  onEditMember: (member: Member) => void;
  onAddChild: (parent: Member) => void;
  onAddSpouse: (target: Member, gender: Gender) => void;
  onAddParent: (child: Member) => void;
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

function spouseActionLabel(member: Member): string {
  return member.gender === 'P' ? 'Tambah Suami' : 'Tambah Istri';
}

function spouseGenderFor(member: Member): Gender {
  return member.gender === 'P' ? 'L' : 'P';
}

export function FamilyTreeView({
  members,
  regions,
  currentUser,
  focusMemberId,
  onFocusChange,
  onEditMember,
  onAddChild,
  onAddSpouse,
  onAddParent,
  onVerifyMember,
}: FamilyTreeViewProps) {
  const [viewMode, setViewMode] = useState<'canvas' | 'full' | 'outline'>('canvas');
  const [lineageFilter, setLineageFilter] = useState<'semua' | 'sendiri' | 'mertua'>('semua');
  const [showSiblings, setShowSiblings] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionNodeId, setActionNodeId] = useState<string | null>(null);
  const clickTimerRef = useRef<number | null>(null);
  const [expandedOutlineIds, setExpandedOutlineIds] = useState<Set<string>>(
    () => new Set(['m-01', 'm-03', 'm-11', 'm-101', 'm-103'])
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionNodeId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current);
    };
  }, []);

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

  const getCoupleChildren = (m: Member, sp?: Member) => {
    const seen = new Set<string>();
    const list: Member[] = [];
    for (const candidate of members) {
      if (
        candidate.fatherId === m.id ||
        candidate.motherId === m.id ||
        (sp && (candidate.fatherId === sp.id || candidate.motherId === sp.id))
      ) {
        if (!seen.has(candidate.id) && candidate.id !== m.id && candidate.id !== sp?.id) {
          seen.add(candidate.id);
          list.push(candidate);
        }
      }
    }
    return list.sort((a, b) => a.birthYear - b.birthYear);
  };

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
          m.birthPlace.toLowerCase().includes(q) ||
          (m.address || '').toLowerCase().includes(q)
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

  // Recursive upward ancestor tiers (index 0 = parents, index 1 = grandparents, ...)
  const buildAncestorTiers = (start: Member | undefined): Member[][] => {
    if (!start) return [];
    const tiers: Member[][] = [];
    const visited = new Set<string>([start.id]);
    let layer: Member[] = [];
    if (start.fatherId && memberMap.get(start.fatherId)) {
      layer.push(memberMap.get(start.fatherId)!);
      visited.add(start.fatherId);
    }
    if (start.motherId && memberMap.get(start.motherId)) {
      layer.push(memberMap.get(start.motherId)!);
      visited.add(start.motherId);
    }
    while (layer.length > 0 && tiers.length < 12) {
      tiers.push(layer);
      const next: Member[] = [];
      for (const p of layer) {
        if (p.fatherId && !visited.has(p.fatherId)) {
          const f = memberMap.get(p.fatherId);
          if (f) {
            visited.add(f.id);
            next.push(f);
          }
        }
        if (p.motherId && !visited.has(p.motherId)) {
          const mo = memberMap.get(p.motherId);
          if (mo) {
            visited.add(mo.id);
            next.push(mo);
          }
        }
      }
      layer = next;
    }
    return tiers;
  };

  const spouse = focusMember.spouseId ? memberMap.get(focusMember.spouseId) : undefined;
  const ownTiers = buildAncestorTiers(focusMember);
  const inLawTiers = buildAncestorTiers(spouse);
  const ownParents = ownTiers[0] || [];
  const inLawParents = inLawTiers[0] || [];

  const maxAncestorDepth = Math.max(
    lineageFilter === 'mertua' ? 0 : ownTiers.length,
    lineageFilter === 'sendiri' ? 0 : inLawTiers.length
  );

  // Build ordered rows from oldest ancestor (top) down to parents (bottom)
  const ancestorRows: { tier: number; own: Member[]; inLaw: Member[] }[] = [];
  for (let tier = maxAncestorDepth; tier >= 1; tier--) {
    const own = lineageFilter === 'mertua' ? [] : ownTiers[tier - 1] || [];
    const inLaw = lineageFilter === 'sendiri' ? [] : inLawTiers[tier - 1] || [];
    if (own.length > 0 || inLaw.length > 0) {
      ancestorRows.push({ tier, own, inLaw });
    }
  }

  const tierLabel = (tier: number) => {
    if (tier === 1) return 'Orang Tua & Mertua';
    if (tier === 2) return 'Kakek & Nenek';
    if (tier === 3) return 'Buyut (Generasi ke-3 di Atas)';
    return `Leluhur (${tier} Tingkat di Atas)`;
  };

  // Siblings & Children
  const siblings = getSiblingsOf(focusMember);
  const spouseSiblings = spouse ? getSiblingsOf(spouse) : [];
  const directChildren = getCoupleChildren(focusMember, spouse);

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
    setSearchQuery('');
    setActionNodeId(null);
  };

  const handleNodeClick = (e: React.MouseEvent, m: Member) => {
    e.stopPropagation();
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickTimerRef.current = null;
      // Single click: reveal full upward & downward lineage centered on m, AND toggle action menu
      const wasSameOpen = actionNodeId === m.id && focusMember.id === m.id;
      onFocusChange(m.id);
      setActionNodeId(wasSameOpen ? null : m.id);
    }, 200);
  };

  const handleNodeDoubleClick = (e: React.MouseEvent, m: Member) => {
    e.stopPropagation();
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    setActionNodeId(null);
    onEditMember(m);
  };

  const renderNodeCard = (
    m: Member,
    options: { variant?: 'focus' | 'spouse' | 'parent' | 'child' | 'sibling' | 'mertua' } = {}
  ) => {
    const variant = options.variant || 'parent';
    const isFocus = variant === 'focus' || m.id === focusMember.id;
    const isMenuOpen = actionNodeId === m.id;
    const regName = regionMap.get(m.regionId)?.name || regionMap.get(m.regionId)?.province || '';
    const displayAddress = m.address?.trim() || regName || m.birthPlace || '—';

    const surfaceClass = isFocus
      ? 'bg-[#14533C] text-white border-[#14533C] shadow-sm'
      : variant === 'mertua'
      ? 'bg-[#FAF7F0] dark:bg-[#211D15] text-[#141D19] dark:text-[#EDF2EF] border-[#DFD4BC] dark:border-[#463B25] hover:border-[#9A742B]'
      : variant === 'spouse'
      ? 'bg-white dark:bg-[#18231E] text-[#141D19] dark:text-[#EDF2EF] border-[#CFC4AC] dark:border-[#4D422A] hover:border-[#9A742B]'
      : 'bg-white dark:bg-[#161F1B] text-[#141D19] dark:text-[#EDF2EF] border-[#D8E0DC] dark:border-[#293832] hover:border-[#14533C]';

    const targetSpouseGender = spouseGenderFor(m);

    return (
      <div key={m.id} className={`relative ${isMenuOpen ? 'z-30' : 'z-10'}`}>
        <button
          type="button"
          onClick={(e) => handleNodeClick(e, m)}
          onDoubleClick={(e) => handleNodeDoubleClick(e, m)}
          title="Klik 1x: Lihat seluruh silsilah & tambah relasi · Klik 2x: Edit profil"
          className={`w-[208px] text-left rounded-xl border p-2.5 transition-all duration-150 select-none ${surfaceClass} ${
            isFocus || isMenuOpen
              ? 'ring-2 ring-[#14533C]/30 ring-offset-2 ring-offset-[#F8FAF9] dark:ring-offset-[#101714]'
              : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <MemberAvatar
              name={m.fullName}
              gender={m.gender}
              avatarUrl={m.avatarUrl}
              size="md"
              className={isFocus ? 'ring-1 ring-white/25' : ''}
            />
            <div className="min-w-0 flex-1">
              <p
                className={`text-xs font-semibold leading-snug truncate ${
                  isFocus ? 'text-white' : 'text-[#141D19] dark:text-[#EDF2EF]'
                }`}
              >
                {m.fullName}
              </p>
              <p
                className={`text-[11px] mt-0.5 truncate ${
                  isFocus ? 'text-[#D6ECE1]' : 'text-[#64736C] dark:text-[#8E9F97]'
                }`}
              >
                {displayAddress}
              </p>
            </div>
          </div>
        </button>

        {isMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[204px] bg-white dark:bg-[#17211D] border border-[#D4DDD8] dark:border-[#2C3C35] rounded-xl shadow-lg p-1.5 z-40"
          >
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddChild(m);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#141D19] dark:text-[#EDF2EF] hover:bg-[#EFF5F2] dark:hover:bg-[#22322B] transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#14533C] dark:text-[#86C3A9] shrink-0" />
              <span>Tambah Anak</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddSpouse(m, targetSpouseGender);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#141D19] dark:text-[#EDF2EF] hover:bg-[#FAF6EC] dark:hover:bg-[#2B2518] transition-colors whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 text-[#85611E] dark:text-[#DCBF86] shrink-0" />
              <span>{spouseActionLabel(m)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddParent(m);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#141D19] dark:text-[#EDF2EF] hover:bg-[#EFF5F2] dark:hover:bg-[#22322B] transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#14533C] dark:text-[#86C3A9] shrink-0" />
              <span>Tambah Orang Tua</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  // Recursive full descendant subtree (shows children, grandchildren, great-grandchildren + spouses!)
  const renderDescendantBranch = (
    m: Member,
    visited: Set<string>,
    isRootOfFull = false
  ): React.ReactNode => {
    if (visited.has(m.id)) return null;
    visited.add(m.id);

    const sp = m.spouseId ? memberMap.get(m.spouseId) : undefined;
    const renderSpouse = sp && !visited.has(sp.id);
    if (renderSpouse && sp) visited.add(sp.id);

    const kids = getCoupleChildren(m, sp).filter((k) => !visited.has(k.id));

    return (
      <div key={m.id} className="flex flex-col items-center">
        <div className="flex items-center justify-center gap-2">
          {renderNodeCard(m, {
            variant:
              m.id === focusMember.id
                ? 'focus'
                : m.lineageSide === 'mertua'
                ? 'mertua'
                : isRootOfFull
                ? 'parent'
                : 'child',
          })}
          {renderSpouse && sp && (
            <>
              <div className="w-4 h-0.5 bg-[#9A742B] shrink-0" />
              {renderNodeCard(sp, {
                variant: sp.lineageSide === 'mertua' ? 'mertua' : 'spouse',
              })}
            </>
          )}
        </div>

        {kids.length > 0 && (
          <div className="flex flex-col items-center">
            <div className="w-px h-6 bg-[#9EB2A8] dark:bg-[#3A4F45]" />
            <div className="flex items-start justify-center gap-5 relative">
              {kids.map((child, idx) => (
                <div key={child.id} className="flex flex-col items-center relative pt-5">
                  {kids.length > 1 && (
                    <>
                      {idx > 0 && (
                        <div className="absolute top-0 left-0 right-1/2 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                      )}
                      {idx < kids.length - 1 && (
                        <div className="absolute top-0 left-1/2 right-0 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                      )}
                    </>
                  )}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-5 bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                  {renderDescendantBranch(child, visited)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Root families for "Seluruh Silsilah" view (all top-most ancestors whose parents aren't recorded)
  const fullTreeRoots = (() => {
    const candidates = members.filter((m) => !m.fatherId && !m.motherId);
    const seen = new Set<string>();
    const roots: Member[] = [];
    for (const c of candidates) {
      if (seen.has(c.id)) continue;
      // Avoid picking a spouse who has parents recorded — wait until their spouse (or parentless root) is chosen
      const sp = c.spouseId ? memberMap.get(c.spouseId) : undefined;
      if (sp && (sp.fatherId || sp.motherId)) continue;
      // Prefer male anchor when both are parentless spouses so couple appears once
      if (sp && !sp.fatherId && !sp.motherId && c.gender === 'P' && sp.gender === 'L') continue;
      seen.add(c.id);
      if (sp) seen.add(sp.id);
      roots.push(c);
    }
    return roots.sort((a, b) => a.generation - b.generation || a.birthYear - b.birthYear);
  })();

  // Count total ancestors & descendants shown in two-way view
  const totalAncestorsCount = ancestorRows.reduce((sum, r) => sum + r.own.length + r.inLaw.length, 0);
  const countDescendants = (m: Member, sp: Member | undefined, seen: Set<string>): number => {
    const kids = getCoupleChildren(m, sp).filter((k) => !seen.has(k.id));
    let total = kids.length;
    for (const k of kids) {
      seen.add(k.id);
      const kSp = k.spouseId ? memberMap.get(k.spouseId) : undefined;
      total += countDescendants(k, kSp, seen);
    }
    return total;
  };
  const totalDescendantsCount = countDescendants(
    focusMember,
    spouse,
    new Set<string>([focusMember.id, ...(spouse ? [spouse.id] : [])])
  );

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
                onClick={(e) => handleNodeClick(e, m)}
                onDoubleClick={(e) => handleNodeDoubleClick(e, m)}
                title="Klik 1x: Lihat seluruh silsilah & tambah relasi · Klik 2x: Edit profil"
                className={`text-sm font-semibold text-left hover:underline truncate block ${
                  m.id === focusMember.id
                    ? 'text-[#14533C] dark:text-[#86C3A9]'
                    : 'text-[#141D19] dark:text-[#EDF2EF]'
                }`}
              >
                {m.fullName}
                {sp ? ` & ${sp.nickname}` : ''}
              </button>
              <p className="text-xs text-[#64736C] dark:text-[#8E9F97] truncate">
                {m.address?.trim() || regionMap.get(m.regionId)?.name || m.birthPlace || '—'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEditMember(m)}
              className="text-xs font-medium text-[#5C6B64] dark:text-[#9AA8A1] hover:underline whitespace-nowrap"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                handleSelectFocus(m.id);
                setViewMode('canvas');
              }}
              className="text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline whitespace-nowrap"
            >
              Fokuskan
            </button>
          </div>
        </div>
        {actionNodeId === m.id && (
          <div className="ml-8 mb-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddChild(m);
              }}
              className="px-2.5 py-1 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#17211D] text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:bg-[#EFF5F2] whitespace-nowrap"
            >
              + Anak
            </button>
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddSpouse(m, spouseGenderFor(m));
              }}
              className="px-2.5 py-1 rounded-lg border border-[#DFD4BC] dark:border-[#463B25] bg-[#FAF7F0] dark:bg-[#211D15] text-xs font-medium text-[#85611E] dark:text-[#DCBF86] hover:opacity-90 whitespace-nowrap"
            >
              + {m.gender === 'P' ? 'Suami' : 'Istri'}
            </button>
            <button
              type="button"
              onClick={() => {
                setActionNodeId(null);
                onAddParent(m);
              }}
              className="px-2.5 py-1 rounded-lg border border-[#D4DDD8] dark:border-[#2C3B35] bg-white dark:bg-[#17211D] text-xs font-medium text-[#141D19] dark:text-[#EDF2EF] hover:bg-[#EFF5F2] whitespace-nowrap"
            >
              + Orang Tua
            </button>
          </div>
        )}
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
              onClick={() => setViewMode('full')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'full'
                  ? 'bg-white dark:bg-[#293832] text-[#141D19] dark:text-white shadow-sm'
                  : 'text-[#5C6B64] dark:text-[#96A69F] hover:text-[#141D19]'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Seluruh Silsilah</span>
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

          {(viewMode === 'canvas' || viewMode === 'full') && (
            <div className="hidden sm:flex items-center border border-[#D4DDD8] dark:border-[#2C3B35] rounded-lg overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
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
            <div
              onClick={() => setActionNodeId(null)}
              className="tree-canvas-grid bg-[#F8FAF9] dark:bg-[#101714] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-x-auto p-6 sm:p-8 pb-44 min-h-[560px]"
            >
              <p className="text-[11px] text-center text-[#64736C] dark:text-[#8E9F97] mb-5">
                Klik 1x kartu untuk menampilkan silsilah ke atas &amp; bawah + opsi tambah relasi · Klik 2x untuk edit profil
              </p>
              <div
                className="flex flex-col items-center gap-5 origin-top transition-transform duration-150 min-w-max mx-auto"
                style={{ transform: `scale(${zoom})` }}
              >
                {/* ALL ANCESTOR TIERS UPWARD */}
                {ancestorRows.map((row) => (
                  <div key={row.tier} className="flex flex-col items-center w-full">
                    <p className="text-[11px] font-medium text-[#64736C] dark:text-[#8E9F97] mb-2.5">
                      {tierLabel(row.tier)}
                    </p>
                    <div className="flex items-start justify-center gap-8">
                      {row.own.length > 0 && (
                        <div className="flex flex-col items-center gap-1.5">
                          {row.tier === 1 && (
                            <span className="text-[10px] font-medium text-[#14533C] dark:text-[#86C3A9]">
                              Pihak Sendiri
                            </span>
                          )}
                          <div className="flex items-center gap-3 flex-wrap justify-center">
                            {row.own.map((anc) =>
                              renderNodeCard(anc, { variant: 'parent' })
                            )}
                          </div>
                        </div>
                      )}
                      {row.own.length > 0 && row.inLaw.length > 0 && (
                        <div className="w-px h-14 bg-[#D8E0DC] dark:bg-[#293832] self-center" />
                      )}
                      {row.inLaw.length > 0 && (
                        <div className="flex flex-col items-center gap-1.5">
                          {row.tier === 1 && (
                            <span className="text-[10px] font-medium text-[#85611E] dark:text-[#DCBF86]">
                              Pihak Mertua
                            </span>
                          )}
                          <div className="flex items-center gap-3 flex-wrap justify-center">
                            {row.inLaw.map((anc) =>
                              renderNodeCard(anc, { variant: 'mertua' })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="w-px h-6 bg-[#9EB2A8] dark:bg-[#3A4F45] mt-2" />
                  </div>
                ))}

                {/* FOCUS MEMBER, SPOUSE & SIBLINGS */}
                <div className="flex flex-col items-center w-full">
                  <span className="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9] mb-2">
                    Titik Fokus · {totalAncestorsCount} leluhur ke atas · {totalDescendantsCount} keturunan ke bawah
                  </span>
                  <div className="flex items-center justify-center gap-2.5">
                    {renderNodeCard(focusMember, { variant: 'focus' })}
                    {spouse && (
                      <>
                        <div className="w-6 h-0.5 bg-[#9A742B] shrink-0" />
                        {renderNodeCard(spouse, { variant: 'spouse' })}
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
                              renderNodeCard(sib, { variant: 'sibling' })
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

                {/* ALL DESCENDANTS DOWNWARD (RECURSIVE: ANAK -> CUCU -> CICIT -> DST.) */}
                <div className="flex flex-col items-center w-full">
                  <div className="w-px h-7 bg-[#14533C]/45 dark:bg-[#497B66]" />
                  {directChildren.length > 0 ? (
                    <div className="flex flex-col items-center mt-1">
                      <span className="text-[11px] font-medium text-[#14533C] dark:text-[#86C3A9] mb-3">
                        Seluruh Keturunan ke Bawah ({totalDescendantsCount} orang)
                      </span>
                      <div className="flex items-start justify-center gap-6">
                        {directChildren.map((child, idx) => {
                          const branchVisited = new Set<string>([
                            focusMember.id,
                            ...(spouse ? [spouse.id] : []),
                          ]);
                          return (
                            <div key={child.id} className="flex flex-col items-center relative pt-5">
                              {directChildren.length > 1 && (
                                <>
                                  {idx > 0 && (
                                    <div className="absolute top-0 left-0 right-1/2 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                                  )}
                                  {idx < directChildren.length - 1 && (
                                    <div className="absolute top-0 left-1/2 right-0 h-px bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                                  )}
                                </>
                              )}
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-5 bg-[#9EB2A8] dark:bg-[#3A4F45]" />
                              {renderDescendantBranch(child, branchVisited)}
                            </div>
                          );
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
                          onClick={() => onAddChild(focusMember)}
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
          ) : viewMode === 'full' ? (
            <div
              onClick={() => setActionNodeId(null)}
              className="tree-canvas-grid bg-[#F8FAF9] dark:bg-[#101714] border border-[#DFE5E2] dark:border-[#24302B] rounded-2xl overflow-x-auto p-6 sm:p-8 pb-44 min-h-[560px]"
            >
              <p className="text-[11px] text-center text-[#64736C] dark:text-[#8E9F97] mb-5">
                Menampilkan seluruh silsilah ({members.length} anggota) dari leluhur hingga keturunan terakhir · Klik 1x: Tambah relasi · Klik 2x: Edit
              </p>
              <div
                className="flex flex-col items-center gap-12 origin-top transition-transform duration-150 min-w-max mx-auto"
                style={{ transform: `scale(${zoom})` }}
              >
                {(() => {
                  const fullVisited = new Set<string>();
                  return fullTreeRoots.map((root) => {
                    if (fullVisited.has(root.id)) return null;
                    return (
                      <div key={root.id} className="flex flex-col items-center gap-3">
                        <span className="text-[11px] font-medium text-[#64736C] dark:text-[#8E9F97]">
                          Garis Utama: {root.fullName}
                        </span>
                        {renderDescendantBranch(root, fullVisited, true)}
                      </div>
                    );
                  });
                })()}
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
              onClick={() => onAddChild(focusMember)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] text-xs font-medium text-[#1F2D27] dark:text-[#DCE6E1] hover:bg-[#F2F6F4] dark:hover:bg-[#1D2824] transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Anak</span>
            </button>
            <button
              type="button"
              onClick={() => onAddSpouse(focusMember, spouseGenderFor(focusMember))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DFD4BC] dark:border-[#463B25] text-xs font-medium text-[#85611E] dark:text-[#DCBF86] hover:bg-[#FAF7F0] dark:hover:bg-[#251F14] transition-colors"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>{spouseActionLabel(focusMember)}</span>
            </button>
            <button
              type="button"
              onClick={() => onAddParent(focusMember)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] text-xs font-medium text-[#1F2D27] dark:text-[#DCE6E1] hover:bg-[#F2F6F4] dark:hover:bg-[#1D2824] transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Tambah Orang Tua</span>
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
            {focusMember.address && (
              <div>
                <dt className="text-xs text-[#64736C] dark:text-[#92A39B]">Alamat Domisili</dt>
                <dd className="mt-0.5 text-[#141D19] dark:text-[#EDF2EF]">{focusMember.address}</dd>
              </div>
            )}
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

              {directChildren.length > 0 && (
                <div>
                  <span className="text-[#64736C] dark:text-[#92A39B]">Anak ({directChildren.length}): </span>
                  {directChildren.map((c, idx) => (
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

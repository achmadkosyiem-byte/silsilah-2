/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  GitFork,
  Users,
  MapPin,
  Image as ImageIcon,
  CalendarDays,
  ShieldCheck,
  Server,
  Menu,
  X,
  LogIn,
  LogOut,
  Plus,
  Moon,
  Sun,
} from 'lucide-react';
import { apiRequest, loadSavedToken, setAuthToken, type BootstrapResponse } from './utils/api.ts';
import type {
  AppSection,
  Member,
  Region,
  CommitteeMember,
  GalleryItem,
  FamilyEvent,
  AccountUser,
  UserRole,
  Gender,
} from './types.ts';
import { OverviewView } from './components/OverviewView.tsx';
import { FamilyTreeView } from './components/FamilyTreeView.tsx';
import { DirectoryView } from './components/DirectoryView.tsx';
import { RegionsCommitteeView } from './components/RegionsCommitteeView.tsx';
import { GalleryView } from './components/GalleryView.tsx';
import { EventsView } from './components/EventsView.tsx';
import { AccountsView } from './components/AccountsView.tsx';
import { AaPanelGuideView } from './components/AaPanelGuideView.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import {
  MemberFormModal,
  type MemberRelationPreset,
  type MemberSavePayload,
} from './components/MemberFormModal.tsx';

const NAV_ITEMS: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'tree', label: 'Pohon Silsilah', icon: GitFork },
  { id: 'directory', label: 'Direktori Anggota', icon: Users },
  { id: 'regions', label: 'Wilayah & Pengurus', icon: MapPin },
  { id: 'gallery', label: 'Galeri Keluarga', icon: ImageIcon },
  { id: 'events', label: 'Kalender Acara', icon: CalendarDays },
  { id: 'accounts', label: 'Akun & Hak Akses', icon: ShieldCheck },
  { id: 'aapanel', label: 'Panduan aaPanel', icon: Server },
];

const SECTION_TITLES: Record<AppSection, string> = {
  overview: 'Ringkasan Keluarga',
  tree: 'Pohon Silsilah Dua Arah',
  directory: 'Direktori Anggota',
  regions: 'Wilayah & Kepengurusan',
  gallery: 'Galeri & Arsip Keluarga',
  events: 'Kalender Acara',
  accounts: 'Akun & Hak Akses',
  aapanel: 'Panduan Deploy aaPanel',
};

const ROLE_TEXT: Record<UserRole, string> = {
  admin_pusat: 'Admin Pusat',
  koordinator_wilayah: 'Korwil',
  anggota: 'Anggota',
};

export default function App() {
  const [section, setSection] = useState<AppSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('silsilah_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  const [familyName, setFamilyName] = useState('Keluarga Besar Tranggana');
  const [familyMotto, setFamilyMotto] = useState('');
  const [regions, setRegions] = useState<Region[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [committee, setCommittee] = useState<CommitteeMember[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [users, setUsers] = useState<AccountUser[]>([]);
  const [activityLogs, setActivityLogs] = useState<
    { id: string; actor: string; action: string; target: string; timestamp: string }[]
  >([]);
  const [currentUser, setCurrentUser] = useState<AccountUser | null>(null);

  const [focusMemberId, setFocusMemberId] = useState('m-11');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [presetRelation, setPresetRelation] = useState<MemberRelationPreset>();

  const showToast = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('silsilah_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  const fetchBootstrap = useCallback(async () => {
    try {
      setLoadError('');
      const data = await apiRequest<BootstrapResponse>('/bootstrap');
      setFamilyName(data.familyName);
      setFamilyMotto(data.familyMotto);
      setRegions(data.regions);
      setMembers(data.members);
      setCommittee(data.committee);
      setGallery(data.gallery);
      setEvents(data.events);
      setUsers(data.users);
      setActivityLogs(data.activityLogs);
      setCurrentUser(data.currentUser);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat data dari server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedToken();
    fetchBootstrap();
  }, [fetchBootstrap]);

  function ensureSignedIn(): boolean {
    if (!currentUser) {
      setShowAuthModal(true);
      showToast('Silakan masuk akun terlebih dahulu untuk menyimpan perubahan.', 'err');
      return false;
    }
    return true;
  }

  async function handleSaveMember(payload: MemberSavePayload, editingId?: string) {
    if (!ensureSignedIn()) return;
    if (editingId) {
      await apiRequest<Member>(`/members/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast('Profil anggota berhasil diperbarui.');
    } else {
      const created = await apiRequest<Member>('/members', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!presetRelation) {
        setFocusMemberId(created.id);
      }
      showToast('Anggota keluarga baru berhasil ditambahkan.');
    }
    await fetchBootstrap();
  }

  async function handleDeleteMember(m: Member) {
    if (!ensureSignedIn()) return;
    try {
      await apiRequest(`/members/${m.id}`, { method: 'DELETE' });
      showToast(`Profil ${m.fullName} berhasil dihapus.`);
      await fetchBootstrap();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus anggota.', 'err');
    }
  }

  async function handleVerifyMember(m: Member) {
    if (!ensureSignedIn()) return;
    try {
      await apiRequest(`/members/${m.id}`, {
        method: 'PUT',
        body: JSON.stringify({ verificationStatus: 'terverifikasi' }),
      });
      showToast(`Data ${m.fullName} telah diverifikasi.`);
      await fetchBootstrap();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memverifikasi anggota.', 'err');
    }
  }

  async function handleAddRegion(payload: Omit<Region, 'id'>) {
    if (!ensureSignedIn()) return;
    await apiRequest('/regions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast('Wilayah baru berhasil ditambahkan.');
    await fetchBootstrap();
  }

  async function handleAddGallery(payload: Omit<GalleryItem, 'id' | 'createdAt' | 'uploadedBy'>) {
    if (!ensureSignedIn()) return;
    await apiRequest('/gallery', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast('Foto / dokumen berhasil ditambahkan ke galeri.');
    await fetchBootstrap();
  }

  async function handleDeleteGallery(id: string) {
    if (!ensureSignedIn()) return;
    try {
      await apiRequest(`/gallery/${id}`, { method: 'DELETE' });
      showToast('Arsip galeri dihapus.');
      await fetchBootstrap();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus arsip.', 'err');
    }
  }

  async function handleAddEvent(payload: Omit<FamilyEvent, 'id' | 'rsvpCount' | 'organizer'>) {
    if (!ensureSignedIn()) return;
    await apiRequest('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast('Agenda keluarga berhasil dijadwalkan.');
    await fetchBootstrap();
  }

  async function handleToggleRsvp(eventId: string, attending: boolean) {
    try {
      const updated = await apiRequest<FamilyEvent>(`/events/${eventId}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({ attending }),
      });
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      showToast(attending ? 'Kehadiran Anda dikonfirmasi.' : 'Konfirmasi kehadiran dibatalkan.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui RSVP.', 'err');
    }
  }

  async function handleAddUser(payload: {
    name: string;
    email: string;
    role: UserRole;
    regionId?: string;
    password: string;
  }) {
    await apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await fetchBootstrap();
  }

  async function handleResetPassword(userId: string): Promise<string> {
    const res = await apiRequest<{ temporaryPassword: string }>(`/users/${userId}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({}),
    });
    await fetchBootstrap();
    return res.temporaryPassword;
  }

  async function handleUpdateRole(userId: string, role: UserRole) {
    try {
      await apiRequest(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      showToast('Peran akun berhasil diperbarui.');
      await fetchBootstrap();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengubah peran.', 'err');
    }
  }

  async function handleSaveSettings(name: string, motto: string) {
    await apiRequest('/settings', {
      method: 'PUT',
      body: JSON.stringify({ familyName: name, familyMotto: motto }),
    });
    setFamilyName(name);
    setFamilyMotto(motto);
    showToast('Identitas keluarga berhasil diperbarui.');
  }

  function handleLogout() {
    setAuthToken(null);
    setCurrentUser(null);
    showToast('Anda telah keluar dari akun.');
  }

  function openAddMember() {
    if (!ensureSignedIn()) return;
    setEditingMember(null);
    setPresetRelation(undefined);
    setMemberModalOpen(true);
  }

  function openEditMember(m: Member) {
    if (!ensureSignedIn()) return;
    setEditingMember(m);
    setPresetRelation(undefined);
    setMemberModalOpen(true);
  }

  function openAddChild(target: Member) {
    if (!ensureSignedIn()) return;
    const spouseId = target.spouseId || null;
    setEditingMember(null);
    setPresetRelation({
      mode: 'child',
      targetMemberId: target.id,
      targetMemberName: target.fullName,
      fatherId: target.gender === 'L' ? target.id : spouseId,
      motherId: target.gender === 'P' ? target.id : spouseId,
      generation: target.generation + 1,
      regionId: target.regionId,
      lineageSide: target.lineageSide === 'menantu' ? 'sendiri' : target.lineageSide,
    });
    setMemberModalOpen(true);
  }

  function openAddSpouse(target: Member, gender: Gender) {
    if (!ensureSignedIn()) return;
    setEditingMember(null);
    setPresetRelation({
      mode: 'spouse',
      targetMemberId: target.id,
      targetMemberName: target.fullName,
      spouseId: target.id,
      lockedGender: gender,
      generation: target.generation,
      regionId: target.regionId,
      lineageSide: target.lineageSide === 'mertua' ? 'mertua' : 'menantu',
    });
    setMemberModalOpen(true);
  }

  function openAddParent(child: Member) {
    if (!ensureSignedIn()) return;
    setEditingMember(null);
    setPresetRelation({
      mode: 'parent',
      targetMemberId: child.id,
      targetMemberName: child.fullName,
      generation: Math.max(1, child.generation - 1),
      regionId: child.regionId,
      lineageSide: child.lineageSide === 'menantu' ? 'mertua' : child.lineageSide,
    });
    setMemberModalOpen(true);
  }

  function focusInTree(memberId: string) {
    setFocusMemberId(memberId);
    setSection('tree');
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen flex bg-[#F4F6F5] dark:bg-[#0D1311] text-[#141D19] dark:text-[#EDF2EF]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[248px] shrink-0 flex flex-col bg-white dark:bg-[#121A17] border-r border-[#DFE5E2] dark:border-[#222E29] transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#EAEEEC] dark:border-[#1E2924]">
          <button
            type="button"
            onClick={() => {
              setSection('overview');
              setSidebarOpen(false);
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#14533C] dark:text-[#98CEB5] whitespace-nowrap shrink-0"
          >
            Silsilah.
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3]"
            aria-label="Tutup navigasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EAF2EE] dark:bg-[#1B2D25] text-[#14533C] dark:text-[#9AD0B6]'
                    : 'text-[#4D5D56] dark:text-[#98A8A1] hover:bg-[#F4F7F5] dark:hover:bg-[#18231E] hover:text-[#141D19] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Account & Theme Area */}
        <div className="p-3 border-t border-[#EAEEEC] dark:border-[#1E2924] space-y-2">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#4D5D56] dark:text-[#9AA8A1] hover:bg-[#F4F7F5] dark:hover:bg-[#18231E] transition-colors"
          >
            <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {currentUser ? (
            <div className="px-3 py-2.5 rounded-xl bg-[#F4F7F5] dark:bg-[#18221E] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#141D19] dark:text-[#EDF2EF] truncate">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-[#64736C] dark:text-[#8E9F97] truncate">
                  {ROLE_TEXT[currentUser.role]}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar akun"
                className="p-1.5 rounded-lg text-[#5C6B64] hover:text-[#9B2C2C] hover:bg-white dark:hover:bg-[#24302B] transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#14533C] hover:bg-[#114431] text-white text-xs font-semibold transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Masuk Akun Keluarga</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-zone Top Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-[#F4F6F5]/90 dark:bg-[#0D1311]/90 backdrop-blur-md border-b border-[#DFE5E2] dark:border-[#222E29]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#4A5952] dark:text-[#A8B7B0] hover:bg-white dark:hover:bg-[#18231E]"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF] truncate">
                {SECTION_TITLES[section]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openAddMember}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14533C] hover:bg-[#114431] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Anggota</span>
              <span className="sm:hidden">Tambah</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1380px] w-full mx-auto">
          {loading ? (
            <div className="space-y-4">
              <div className="h-52 rounded-2xl bg-[#E8ECEA] dark:bg-[#18221E] animate-pulse" />
              <div className="h-24 rounded-2xl bg-[#E8ECEA] dark:bg-[#18221E] animate-pulse" />
            </div>
          ) : loadError ? (
            <div className="bg-white dark:bg-[#141C19] border border-[#F5D0D0] dark:border-[#5C2A2A] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#9B2C2C] dark:text-[#F8B4B4]">{loadError}</p>
              <button
                type="button"
                onClick={fetchBootstrap}
                className="px-4 py-2 rounded-lg bg-[#14533C] text-white text-xs font-medium"
              >
                Coba Muat Ulang
              </button>
            </div>
          ) : (
            <>
              {section === 'overview' && (
                <OverviewView
                  familyName={familyName}
                  familyMotto={familyMotto}
                  members={members}
                  regions={regions}
                  events={events}
                  gallery={gallery}
                  activityLogs={activityLogs}
                  onNavigate={setSection}
                  onFocusMember={focusInTree}
                />
              )}
              {section === 'tree' && (
                <FamilyTreeView
                  members={members}
                  regions={regions}
                  currentUser={currentUser}
                  focusMemberId={focusMemberId}
                  onFocusChange={setFocusMemberId}
                  onEditMember={openEditMember}
                  onAddChild={openAddChild}
                  onAddSpouse={openAddSpouse}
                  onAddParent={openAddParent}
                  onVerifyMember={handleVerifyMember}
                />
              )}
              {section === 'directory' && (
                <DirectoryView
                  members={members}
                  regions={regions}
                  currentUser={currentUser}
                  onAddMember={openAddMember}
                  onEditMember={openEditMember}
                  onDeleteMember={handleDeleteMember}
                  onVerifyMember={handleVerifyMember}
                  onFocusInTree={focusInTree}
                />
              )}
              {section === 'regions' && (
                <RegionsCommitteeView
                  regions={regions}
                  members={members}
                  committee={committee}
                  currentUser={currentUser}
                  onAddRegion={handleAddRegion}
                  onFocusMember={focusInTree}
                />
              )}
              {section === 'gallery' && (
                <GalleryView
                  items={gallery}
                  regions={regions}
                  currentUser={currentUser}
                  onAddItem={handleAddGallery}
                  onDeleteItem={handleDeleteGallery}
                />
              )}
              {section === 'events' && (
                <EventsView
                  events={events}
                  regions={regions}
                  onAddEvent={handleAddEvent}
                  onToggleRsvp={handleToggleRsvp}
                />
              )}
              {section === 'accounts' && (
                <AccountsView
                  familyName={familyName}
                  familyMotto={familyMotto}
                  users={users}
                  regions={regions}
                  currentUser={currentUser}
                  onOpenAuth={() => setShowAuthModal(true)}
                  onAddUser={handleAddUser}
                  onResetPassword={handleResetPassword}
                  onUpdateRole={handleUpdateRole}
                  onSaveSettings={handleSaveSettings}
                />
              )}
              {section === 'aapanel' && <AaPanelGuideView />}
            </>
          )}
        </main>

        <footer className="px-4 sm:px-8 py-5 border-t border-[#E4EAE7] dark:border-[#1E2924] text-xs text-[#64736C] dark:text-[#889890] flex flex-col sm:flex-row items-center justify-between gap-2 max-w-[1380px] w-full mx-auto">
          <span>{familyName} · Arsip Silsilah Keluarga</span>
          <button
            type="button"
            onClick={() => setSection('aapanel')}
            className="text-[#14533C] dark:text-[#86C3A9] hover:underline font-medium"
          >
            Panduan & Paket Deploy aaPanel
          </button>
        </footer>
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          showToast(`Selamat datang, ${user.name}.`);
          fetchBootstrap();
        }}
      />

      <MemberFormModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        editingMember={editingMember}
        presetRelation={presetRelation}
        members={members}
        regions={regions}
        currentUser={currentUser}
        onSave={handleSaveMember}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] px-4 py-3 rounded-xl shadow-lg text-xs font-medium border transition-all ${
            toast.type === 'err'
              ? 'bg-[#FDF2F2] text-[#9B2C2C] border-[#F5D0D0] dark:bg-[#3A1E1E] dark:text-[#F8B4B4] dark:border-[#5C2A2A]'
              : 'bg-[#14533C] text-white border-[#14533C]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}

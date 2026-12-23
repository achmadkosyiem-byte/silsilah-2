export type Gender = 'L' | 'P';

export type LineageSide = 'sendiri' | 'mertua' | 'menantu';

export type VerificationStatus = 'terverifikasi' | 'menunggu' | 'perlu_revisi';

export type UserRole = 'admin_pusat' | 'koordinator_wilayah' | 'anggota';

export interface Region {
  id: string;
  name: string;
  province: string;
  coordinatorMemberId: string | null;
  coordinatorName: string;
  description: string;
  meetingSchedule: string;
  phone: string;
}

export interface Member {
  id: string;
  fullName: string;
  nickname: string;
  gender: Gender;
  birthYear: number;
  birthPlace: string;
  birthDate?: string;
  isAlive: boolean;
  deathYear?: number;
  generation: number;
  lineageSide: LineageSide;
  fatherId: string | null;
  motherId: string | null;
  spouseId: string | null;
  regionId: string;
  occupation?: string;
  phone?: string;
  email?: string;
  address?: string;
  bio?: string;
  avatarUrl?: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommitteeMember {
  id: string;
  position: string;
  division: 'Pengurus Pusat' | 'Dewan Sepuh' | 'Koordinator Wilayah';
  memberId: string;
  memberName: string;
  regionId?: string;
  period: string;
  responsibilities: string;
  phone?: string;
}

export type GalleryCategory = 'Foto Keluarga' | 'Dokumen Arsip' | 'Acara' | 'Tempat Bersejarah';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  year: number;
  regionId: string;
  uploadedBy: string;
  description: string;
  imageUrl?: string;
  fileType: 'image' | 'document';
  createdAt: string;
}

export type EventCategory = 'Halal Bihalal' | 'Reuni Akbar' | 'Arisan Keluarga' | 'Doa Bersama' | 'Pernikahan' | 'Rapat Pengurus';

export interface FamilyEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string;
  time: string;
  location: string;
  regionId: string;
  organizer: string;
  description: string;
  rsvpCount: number;
  maxCapacity?: number;
  userRsvped?: boolean;
}

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  regionId?: string;
  memberId?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface SafeUser extends AccountUser {
  token?: string;
}

export interface DatabaseState {
  familyName: string;
  familyMotto: string;
  regions: Region[];
  members: Member[];
  committee: CommitteeMember[];
  gallery: GalleryItem[];
  events: FamilyEvent[];
  users: (AccountUser & { passwordHash: string })[];
  passwordResets: {
    id: string;
    userId: string;
    email: string;
    code: string;
    expiresAt: number;
    used: boolean;
  }[];
  activityLogs: {
    id: string;
    actor: string;
    action: string;
    target: string;
    timestamp: string;
  }[];
}

export type AppSection =
  | 'overview'
  | 'tree'
  | 'directory'
  | 'regions'
  | 'gallery'
  | 'events'
  | 'accounts'
  | 'aapanel';

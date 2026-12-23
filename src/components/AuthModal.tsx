import React, { useState } from 'react';
import { X, KeyRound, LogIn, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest, setAuthToken } from '../utils/api.ts';
import type { AccountUser } from '../types.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AccountUser) => void;
}

const DEMO_ACCOUNTS = [
  {
    label: 'Admin Pusat',
    name: 'Dimas Tranggana',
    email: 'admin@silsilah.id',
    pass: 'Admin123!',
    note: 'Akses penuh seluruh wilayah & akun',
  },
  {
    label: 'Koordinator Jakarta',
    name: 'dr. Arini Tranggana',
    email: 'arini@silsilah.id',
    pass: 'Korwil123!',
    note: 'Kelola & verifikasi wilayah Jakarta',
  },
  {
    label: 'Koordinator Bandung',
    name: 'Raka Tranggana',
    email: 'raka@silsilah.id',
    pass: 'Korwil123!',
    note: 'Kelola & verifikasi wilayah Bandung',
  },
  {
    label: 'Anggota',
    name: 'Bima Tranggana',
    email: 'anggota@silsilah.id',
    pass: 'Keluarga123!',
    note: 'Lihat silsilah, galeri & RSVP acara',
  },
];

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'reset-request' | 'reset-confirm'>('login');
  const [email, setEmail] = useState('admin@silsilah.id');
  const [password, setPassword] = useState('Admin123!');
  const [resetCode, setResetCode] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!isOpen) return null;

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ user: AccountUser; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthToken(res.token);
      onSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke akun.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{
        message: string;
        recoveryCode: string;
        expiresInMinutes: number;
      }>('/auth/request-reset', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setIssuedCode(res.recoveryCode);
      setResetCode(res.recoveryCode);
      setNotice(`Kode pemulihan dibuat (berlaku ${res.expiresInMinutes} menit).`);
      setMode('reset-confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal meminta kode pemulihan.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/confirm-reset', {
        method: 'POST',
        body: JSON.stringify({ email, code: resetCode, newPassword }),
      });
      setNotice(res.message);
      setPassword(newPassword);
      setNewPassword('');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Masuk ke Akun Keluarga"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#151D1A] border border-[#DFE5E2] dark:border-[#26332E] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE9] dark:border-[#23302B]">
          <div className="flex items-center gap-2.5">
            {mode !== 'login' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3] dark:hover:bg-[#1F2B26] transition-colors"
                aria-label="Kembali ke masuk"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-[#141D19] dark:text-[#EDF2EF]">
              {mode === 'login' ? 'Masuk Akun Keluarga' : 'Pemulihan Kata Sandi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5C6B64] hover:bg-[#F1F5F3] dark:hover:bg-[#1F2B26] transition-colors"
            aria-label="Tutup jendela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FDF2F2] dark:bg-[#3A1E1E] border border-[#F5D0D0] dark:border-[#5C2A2A] text-sm text-[#9B2C2C] dark:text-[#F8B4B4]">
              {error}
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg bg-[#F1F7F4] dark:bg-[#162C22] border border-[#CBE0D5] dark:border-[#264739] text-sm text-[#14533C] dark:text-[#98CBB4]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {mode === 'login' && (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1.5">
                    Email Akun
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@silsilah.id"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm text-[#141D19] dark:text-[#EDF2EF] focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC]">
                      Kata Sandi
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset-request');
                        setError('');
                        setNotice('');
                      }}
                      className="text-xs font-medium text-[#14533C] dark:text-[#86C3A9] hover:underline"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm text-[#141D19] dark:text-[#EDF2EF] focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#14533C] hover:bg-[#114431] disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Memproses...' : 'Masuk Sekarang'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-[#E6ECE9] dark:border-[#23302B]">
                <p className="text-xs font-medium text-[#5C6B64] dark:text-[#96A69F] mb-2.5">
                  Pilih cepat akun simulasi peran (RBAC):
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.pass);
                        setError('');
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F3F6F4] dark:hover:bg-[#1E2925] transition-colors border border-transparent hover:border-[#E0E7E3] dark:hover:border-[#2B3B35]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#141D19] dark:text-[#EDF2EF]">
                          {acc.label}
                          <span className="font-normal text-[#6B7A73] dark:text-[#8E9F97]">
                            {' '}· {acc.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#6B7A73] dark:text-[#8E9F97] truncate">
                          {acc.note}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[#14533C] dark:text-[#86C3A9] shrink-0 ml-2">
                        Gunakan
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mode === 'reset-request' && (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <p className="text-sm text-[#4A5952] dark:text-[#A8B7B0] leading-relaxed">
                Masukkan email akun keluarga Anda untuk membuat kode pemulihan 6 digit dan mengatur ulang kata sandi.
              </p>
              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1.5">
                  Email Terdaftar
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#14533C] hover:bg-[#114431] disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>{loading ? 'Membuat Kode...' : 'Buat Kode Pemulihan'}</span>
              </button>
            </form>
          )}

          {mode === 'reset-confirm' && (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              {issuedCode && (
                <div className="px-3.5 py-3 rounded-lg bg-[#F4EFE3] dark:bg-[#2B2518] border border-[#E5D7B8] dark:border-[#4D4024] text-xs text-[#6E5118] dark:text-[#E5CCA0]">
                  Kode pemulihan demo server (di produksi aaPanel dikirim via SMTP email):{' '}
                  <span className="font-mono font-semibold text-sm tracking-wider ml-1">
                    {issuedCode}
                  </span>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1.5">
                  Kode Pemulihan (6 Digit)
                </label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5952] dark:text-[#A4B3AC] mb-1.5">
                  Kata Sandi Baru (min. 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Buat kata sandi baru"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD8] dark:border-[#2D3C36] bg-white dark:bg-[#101614] text-sm focus:outline-none focus:ring-2 focus:ring-[#14533C]/25 focus:border-[#14533C]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#14533C] hover:bg-[#114431] disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

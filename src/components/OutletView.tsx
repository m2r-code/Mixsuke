import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Clock,
  Cloud,
  Copy,
  ExternalLink,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Wallet,
} from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { PWAInstallButton } from './PWAInstallButton';

interface OutletViewProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const OutletView: React.FC<OutletViewProps> = ({
  user,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const [copiedDana, setCopiedDana] = useState(false);

  const handleCopyDana = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.danaNumber);
      setCopiedDana(true);
      setTimeout(() => setCopiedDana(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const mapsQueryUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'Setu Cilodong Depok'
  )}`;
  const directWaUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Halo Mixsuke Seberang Setu Cilodong, saya ingin bertanya tentang menu hari ini.'
  )}`;

  return (
    <section className="space-y-6">
      <div className="border-b border-[#E7E5DF] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#18221A]">
          Outlet & Info Pembayaran
        </h1>
        <p className="mt-1 text-sm text-[#5A665C]">
          {STORE_INFO.name} · {STORE_INFO.tagline}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Store Location, Payment & App Install */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#18221A]">
              Lokasi Usaha Mixsuke
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#18221A]">
                    {STORE_INFO.address}
                  </div>
                  <div className="text-xs text-[#5A665C] mt-0.5">
                    {STORE_INFO.city}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#18221A]">
                    Jam Operasional
                  </div>
                  <div className="text-xs text-[#5A665C] mt-0.5">
                    {STORE_INFO.openHours}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Chat WhatsApp Outlet</span>
              </a>

              <a
                href={mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#DEDCD4] bg-white text-sm font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4 text-[#14532D] shrink-0" />
                <span>Buka Peta Setu Cilodong</span>
              </a>
            </div>
          </div>

          {/* Official DANA Account */}
          <div className="rounded-2xl bg-[#F0F7FD] border border-[#C3E2FA] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Wallet className="w-6 h-6 text-[#118EEA] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#0B6BB8]">
                    Rekening Pembayaran DANA Resmi
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono text-[#18221A] tracking-wide">
                    {STORE_INFO.danaNumber}
                  </div>
                  <div className="text-xs text-[#4A554C] mt-0.5">
                    Atas Nama: {STORE_INFO.danaAccountName}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyDana}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#B5DBFA] text-sm font-semibold text-[#0B6BB8] hover:bg-[#E5F2FC] flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedDana ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Nomor Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Nomor DANA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Android App Install & Account Sync */}
          <div className="rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#18221A]">
                Pasang Aplikasi Mixsuke di HP Android
              </h2>
              <p className="mt-1 text-xs text-[#5A665C] leading-relaxed">
                Tambahkan Mixsuke ke layar utama ponsel agar pemesanan, riwayat transaksi, dan cetak struk lebih cepat diakses kapan saja.
              </p>
              <div className="mt-3">
                <PWAInstallButton />
              </div>
            </div>

            <div className="border-t border-[#ECEAE3] pt-4">
              <h3 className="text-base font-bold text-[#18221A]">
                Sinkronisasi Riwayat Cloud (Firebase)
              </h3>
              <p className="mt-1 text-xs text-[#5A665C] leading-relaxed">
                Masuk dengan akun Google agar seluruh riwayat pesanan Mixsuke tersimpan aman di cloud dan bisa dibuka dari perangkat lain.
              </p>
              <div className="mt-3">
                {user ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAFAF7] border border-[#E7E5DF] p-3.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Cloud className="w-4 h-4 text-[#14532D] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#18221A] truncate">
                          {user.displayName || 'Akun Google'}
                        </div>
                        <div className="text-[11px] text-[#5A665C] truncate">
                          {user.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="min-h-[38px] px-3 rounded-lg border border-[#DEDCD4] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F3F2EC] flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignIn}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-[#DEDCD4] bg-white text-sm font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-[#14532D]" />
                    <span>Masuk dengan Google</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Official Menu Poster */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E5DF] p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="text-base font-bold text-[#18221A]">
              Daftar Menu Resmi Mixsuke
            </h2>
            <p className="text-xs text-[#5A665C]">
              Harga outlet Seberang Setu Cilodong, Depok
            </p>
          </div>
          <div className="rounded-xl overflow-hidden bg-[#F4F3EC] border border-[#ECEAE3]">
            <img
              src={STORE_INFO.menuPosterImage}
              alt="Daftar Menu Resmi Mixsuke Jasuke Tansuke dan Paket Hemat"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

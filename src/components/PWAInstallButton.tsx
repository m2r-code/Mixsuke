import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  hero?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  hero = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const sizeClass = compact
    ? 'px-3.5 py-2 text-xs min-h-[40px]'
    : hero
      ? 'px-5 py-3 text-sm min-h-[48px]'
      : 'w-full px-4 py-3 text-sm min-h-[48px]';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] text-white font-semibold transition-colors hover:bg-[#0F3F22] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${sizeClass}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instal di Android</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#14532D]/30 bg-[#14532D]/[0.06] text-[#14532D] font-semibold transition-colors hover:bg-[#14532D]/[0.12] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${sizeClass}`}
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Instal di iPhone' : 'Instal di Android'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-2xl border border-[#E7E5DF]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#D8D6CE] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-install-title"
                  className="text-lg font-bold text-[#18221A]"
                >
                  {isIOS
                    ? 'Instal Mixsuke di iPhone'
                    : 'Instal Mixsuke di HP Android'}
                </h3>
                <p className="mt-1 text-sm text-[#5A665C]">
                  Pasang ke layar utama agar bisa dibuka cepat seperti aplikasi Android bawaan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan instalasi"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A665C] hover:bg-[#F3F2EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-[#2D382F]">
              {isIOS ? (
                <>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      01
                    </span>
                    <span>
                      Ketuk tombol <strong>Bagikan (Share)</strong> pada bilah Safari.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      02
                    </span>
                    <span>
                      Gulir ke bawah lalu pilih{' '}
                      <strong>Tambahkan ke Layar Utama</strong>.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      03
                    </span>
                    <span>
                      Ketuk <strong>Tambah</strong> untuk memasang ikon Mixsuke.
                    </span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      01
                    </span>
                    <span>
                      Buka link aplikasi ini menggunakan <strong>Google Chrome</strong> di HP Android Anda.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      02
                    </span>
                    <span>
                      Ketuk ikon menu <strong>titik tiga (⋮)</strong> di pojok kanan atas Chrome.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#14532D] pt-0.5">
                      03
                    </span>
                    <span>
                      Pilih <strong>Instal aplikasi</strong> atau{' '}
                      <strong>Tambahkan ke layar utama</strong>, lalu ketuk{' '}
                      <strong>Instal</strong>.
                    </span>
                  </li>
                </>
              )}
            </ol>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm font-semibold text-[#18221A] hover:bg-[#F0EFE9] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-[#14532D]" />
                    <span>Link Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#5A665C]" />
                    <span>Salin Link Aplikasi</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const AndroidInstallBanner: React.FC = () => {
  const { isInstalled } = usePWAInstall();

  if (isInstalled) {
    return null;
  }

  return (
    <section className="rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <img
          src="/pwa-192x192.png"
          alt="Ikon Aplikasi Mixsuke"
          className="w-12 h-12 rounded-xl shrink-0 border border-[#E7E5DF]"
        />
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#18221A]">
            Instal Aplikasi Mixsuke di Android
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5A665C]">
            Buka langsung dari layar utama HP untuk pesan cepat, cek riwayat transaksi, dan cetak struk.
          </p>
        </div>
      </div>

      <div className="shrink-0 sm:w-auto w-full">
        <PWAInstallButton hero />
      </div>
    </section>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#18221A] px-3.5 py-2 text-xs font-medium text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#FACC15]" />
      <span>Mode Offline — Data lokal tetap tersedia</span>
    </div>
  );
};

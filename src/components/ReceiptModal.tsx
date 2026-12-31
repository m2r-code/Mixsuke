import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  ImageDown,
  MessageCircle,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { OrderRecord } from '../types';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  formatDateTime,
  formatRupiah,
  getStatusLabel,
} from '../utils/format';
import { downloadReceiptJPEG, downloadReceiptPDF } from '../utils/receipt';

interface ReceiptModalProps {
  order: OrderRecord | null;
  justCreated?: boolean;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  justCreated = false,
  onClose,
}) => {
  const [copiedDana, setCopiedDana] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  if (!order) return null;

  const waUrl = buildWhatsAppUrl(order);

  const handleCopyDana = async () => {
    try {
      await navigator.clipboard.writeText(order.danaNumber);
      setCopiedDana(true);
      setTimeout(() => setCopiedDana(false), 2000);
    } catch {
      setExportFeedback(`Nomor DANA: ${order.danaNumber}`);
    }
  };

  const handleCopyWaText = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppMessage(order));
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      setExportFeedback('Gagal menyalin teks otomatis.');
    }
  };

  const handleDownloadPDF = () => {
    downloadReceiptPDF(order);
    setExportFeedback(`Struk PDF (${order.orderCode}) berhasil diunduh.`);
    setTimeout(() => setExportFeedback(null), 3000);
  };

  const handleDownloadJPEG = () => {
    downloadReceiptJPEG(order);
    setExportFeedback(`Struk JPEG (${order.orderCode}) berhasil diunduh.`);
    setTimeout(() => setExportFeedback(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#FAFAF7] shadow-2xl border border-[#E7E5DF] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E7E5DF] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="receipt-modal-title"
              className="text-base font-bold text-[#18221A]"
            >
              {justCreated ? 'Pesanan Tersimpan — Struk Siap' : 'Struk Pesanan Mixsuke'}
            </h2>
            <p className="text-xs text-[#5A665C] font-mono">{order.orderCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A665C] hover:bg-[#F3F2EC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thermal Receipt Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {justCreated && (
            <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D] leading-relaxed">
              Notifikasi transaksi telah diarahkan ke WhatsApp{' '}
              <strong className="font-mono">{STORE_INFO.danaNumber}</strong>. Jika WhatsApp belum terbuka otomatis, ketuk tombol hijau di bawah.
            </div>
          )}

          {exportFeedback && (
            <div className="rounded-xl bg-[#14532D] text-white px-4 py-2.5 text-xs font-medium flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-[#FACC15]" />
              <span>{exportFeedback}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#E2E0D8] overflow-hidden">
            <div className="h-2 bg-[#14532D]" />
            <div className="p-5 sm:p-6">
              <div className="text-center pb-4 border-b border-dashed border-[#D4D2CA]">
                <div className="font-display text-2xl font-bold tracking-tight text-[#14532D]">
                  MIXSUKE
                </div>
                <div className="text-[11px] font-semibold tracking-wider text-[#5A665C] mt-0.5">
                  MANIS · GURIH · BIKIN NAGIH
                </div>
                <div className="text-xs text-[#2D382F] mt-1.5">
                  {STORE_INFO.address}
                </div>
                <div className="text-xs font-mono text-[#5A665C] mt-0.5">
                  WA / DANA: {STORE_INFO.danaNumber}
                </div>
              </div>

              <div className="py-4 space-y-1.5 text-xs border-b border-dashed border-[#D4D2CA]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A665C]">No. Pesanan</span>
                  <span className="font-mono font-semibold text-[#18221A]">
                    {order.orderCode}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A665C]">Waktu</span>
                  <span className="font-medium text-[#18221A] tabular-nums">
                    {formatDateTime(order.createdAtMs)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A665C]">Pemesan</span>
                  <span className="font-semibold text-[#18221A]">
                    {order.customerName}
                  </span>
                </div>
                {order.customerPhone && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5A665C]">No. WhatsApp</span>
                    <span className="font-mono text-[#18221A]">
                      {order.customerPhone}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A665C]">Layanan</span>
                  <span className="font-medium text-[#18221A]">
                    {order.deliveryType === 'pickup'
                      ? 'Ambil di Outlet'
                      : 'Antar Sekitar Cilodong'}
                  </span>
                </div>
                {order.deliveryType === 'delivery' && order.deliveryAddress && (
                  <div className="pt-1 text-[#4A554C]">
                    Alamat: {order.deliveryAddress}
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A665C]">Status</span>
                  <span className="font-semibold text-[#14532D]">
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="py-4 space-y-3 border-b border-dashed border-[#D4D2CA]">
                <div className="text-xs font-bold text-[#18221A]">
                  Rincian Pesanan
                </div>
                {order.items.map((item, i) => (
                  <div key={`${item.productId}-${i}`} className="text-xs space-y-0.5">
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold text-[#18221A]">
                        {item.productName}
                      </span>
                      <span className="font-mono font-semibold text-[#18221A] tabular-nums shrink-0">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                    <div className="text-[#5A665C] tabular-nums">
                      {item.quantity}x {formatRupiah(item.unitPrice)} · {item.variantName}
                    </div>
                    <div className="text-[#5A665C]">
                      Sajian: {item.sweetness}
                    </div>
                    {item.note && (
                      <div className="text-[#6B7280] italic">
                        Catatan: {item.note}
                      </div>
                    )}
                  </div>
                ))}
                {order.note && (
                  <div className="pt-1 text-xs text-[#4A554C]">
                    Catatan Pesanan: {order.note}
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="pt-4 pb-4 flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-[#18221A]">
                  Total ({order.itemCount} porsi)
                </span>
                <span className="text-xl font-bold font-mono text-[#14532D] tabular-nums">
                  {formatRupiah(order.totalAmount)}
                </span>
              </div>

              {/* Payment info */}
              {order.paymentMethod === 'dana' ? (
                <div className="rounded-xl bg-[#F0F7FD] border border-[#C3E2FA] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#0B6BB8]">
                      Transfer ke Rekening DANA
                    </div>
                    <div className="mt-0.5 text-base font-bold font-mono text-[#18221A] tracking-wide">
                      {order.danaNumber}
                    </div>
                    <div className="text-xs text-[#4A554C]">
                      a.n. {STORE_INFO.danaAccountName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDana}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-white border border-[#B5DBFA] text-xs font-semibold text-[#0B6BB8] hover:bg-[#E5F2FC] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedDana ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin No.</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F4F3EC] border border-[#E2E0D8] p-3.5">
                  <div className="text-xs font-bold text-[#18221A]">
                    Pembayaran Tunai
                  </div>
                  <div className="text-xs text-[#5A665C] mt-0.5">
                    Bayar langsung saat pengambilan di outlet atau saat diantar.
                  </div>
                </div>
              )}

              <p className="mt-4 text-center text-xs text-[#5A665C]">
                Terima kasih telah memesan di Mixsuke Setu Cilodong!
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Actions */}
        <div className="p-4 pb-safe bg-white border-t border-[#E7E5DF] space-y-2.5 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] active:scale-[0.99] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Kirim Notifikasi WA ({STORE_INFO.danaNumber})</span>
          </a>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D6CE] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-[#14532D] shrink-0" />
              <span>Cetak PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJPEG}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D6CE] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ImageDown className="w-4 h-4 text-[#14532D] shrink-0" />
              <span>Unduh JPEG</span>
            </button>

            <button
              type="button"
              onClick={handleCopyWaText}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D6CE] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {copiedWa ? (
                <>
                  <Check className="w-4 h-4 text-[#14532D] shrink-0" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#5A665C] shrink-0" />
                  <span>Salin WA</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

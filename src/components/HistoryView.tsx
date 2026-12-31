import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Cloud,
  FileDown,
  ImageDown,
  LogIn,
  LogOut,
  MessageCircle,
  Receipt,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { OrderRecord, OrderStatus } from '../types';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatRupiah,
  getStatusLabel,
} from '../utils/format';
import { downloadReceiptJPEG, downloadReceiptPDF } from '../utils/receipt';

interface HistoryViewProps {
  orders: OrderRecord[];
  user: User | null;
  authLoading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenReceipt: (order: OrderRecord) => void;
  onUpdateStatus: (order: OrderRecord, status: OrderStatus) => Promise<void>;
  onGoToMenu: () => void;
}

const STATUS_FILTERS: { id: 'all' | OrderStatus; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'pending', label: 'Menunggu' },
  { id: 'processing', label: 'Dibuat' },
  { id: 'completed', label: 'Selesai' },
];

export const HistoryView: React.FC<HistoryViewProps> = ({
  orders,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  onOpenReceipt,
  onUpdateStatus,
  onGoToMenu,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const handleStatusChange = async (order: OrderRecord, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      await onUpdateStatus(order, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  const renderStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />;
      case 'processing':
        return <Sparkles className="w-3.5 h-3.5 text-[#0B6BB8] shrink-0" />;
      case 'completed':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D] shrink-0" />;
      case 'cancelled':
        return <XCircle className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />;
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & Cloud Sync */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E7E5DF] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18221A]">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-sm text-[#5A665C] tabular-nums">
            {orders.length} transaksi tercatat · Total nilai {formatRupiah(totalRevenue)}
          </p>
        </div>

        {/* Cloud Sync Control */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 rounded-xl bg-white border border-[#E7E5DF] px-3.5 py-2">
              <Cloud className="w-4 h-4 text-[#14532D] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#18221A] truncate max-w-[160px]">
                  {user.displayName || user.email}
                </div>
                <div className="text-[11px] text-[#5A665C]">
                  Tersinkronisasi ke Cloud
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#5A665C] hover:text-[#18221A] hover:bg-[#F3F2EC] flex items-center gap-1 whitespace-nowrap cursor-pointer"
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
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D6CE] bg-white text-xs sm:text-sm font-semibold text-[#18221A] hover:bg-[#F3F2EC] flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#14532D] shrink-0" />
              <span>Sinkronisasi Google Cloud</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] overflow-x-auto">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#5A665C] hover:text-[#18221A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7A847C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode struk atau nama..."
            className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DEDCD4] bg-white text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D]"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E7E5DF] p-10 text-center">
          <Receipt className="w-8 h-8 text-[#8A928B] mx-auto" />
          <h3 className="mt-3 text-lg font-bold text-[#18221A]">
            {orders.length === 0
              ? 'Belum Ada Riwayat Transaksi'
              : 'Transaksi Tidak Ditemukan'}
          </h3>
          <p className="mt-1 text-sm text-[#5A665C] max-w-sm mx-auto">
            {orders.length === 0
              ? 'Setiap pesanan yang Anda buat akan otomatis tersimpan di sini lengkap dengan fitur cetak struk PDF dan JPEG.'
              : 'Coba ubah filter status atau kata kunci pencarian Anda.'}
          </p>
          {orders.length === 0 && (
            <button
              type="button"
              onClick={onGoToMenu}
              className="mt-5 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] cursor-pointer"
            >
              Mulai Pesan Mixsuke
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOrders.map((order) => {
            const isTerminal =
              order.status === 'completed' || order.status === 'cancelled';

            return (
              <article
                key={order.id}
                className="rounded-2xl bg-white border border-[#E7E5DF] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top metadata row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#5A665C]">
                        <span className="font-mono font-semibold text-[#18221A]">
                          {order.orderCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDateTime(order.createdAtMs)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-[#18221A] truncate">
                        {order.customerName}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A665C]">
                        <span>
                          {order.paymentMethod === 'dana'
                            ? `DANA ${order.danaNumber}`
                            : 'Tunai'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {order.deliveryType === 'pickup'
                            ? 'Ambil di Outlet'
                            : 'Antar Cilodong'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {order.source === 'cloud' ? 'Cloud Sync' : 'Perangkat Lokal'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18221A] whitespace-nowrap shrink-0">
                      {renderStatusIcon(order.status)}
                      <span>{getStatusLabel(order.status)}</span>
                    </div>
                  </div>

                  {/* Items preview */}
                  <div className="border-t border-b border-[#F0EFE9] py-3 space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex items-baseline justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 text-[#2D382F]">
                          <span className="font-semibold tabular-nums">
                            {item.quantity}x
                          </span>{' '}
                          <span className="font-medium">{item.productName}</span>{' '}
                          <span className="text-[#5A665C]">
                            ({item.variantName})
                          </span>
                        </div>
                        <span className="font-mono text-[#18221A] tabular-nums shrink-0">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#5A665C]">
                      Total ({order.itemCount} porsi)
                    </span>
                    <span className="text-lg font-bold font-mono text-[#14532D] tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(order)}
                      className="min-h-[40px] px-3 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5 shrink-0" />
                      <span>Struk</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadReceiptPDF(order)}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DEDCD4] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                      <span>PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadReceiptJPEG(order)}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DEDCD4] bg-white text-xs font-semibold text-[#18221A] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ImageDown className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                      <span>JPEG</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DEDCD4] bg-white text-xs font-semibold text-[#14532D] hover:bg-[#F4F3EC] flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  {!isTerminal && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0EFE9]">
                      <span className="text-[11px] text-[#5A665C]">
                        Perbarui status:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            disabled={updatingId === order.id}
                            onClick={() => handleStatusChange(order, 'processing')}
                            className="min-h-[34px] px-2.5 rounded-lg border border-[#C3E2FA] bg-[#F0F7FD] text-[11px] font-semibold text-[#0B6BB8] hover:bg-[#E2F1FC] cursor-pointer whitespace-nowrap"
                          >
                            Diproses
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() => handleStatusChange(order, 'completed')}
                          className="min-h-[34px] px-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[11px] font-semibold text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer whitespace-nowrap"
                        >
                          Tandai Selesai
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() => handleStatusChange(order, 'cancelled')}
                          className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
                        >
                          Batalkan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

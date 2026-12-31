import { STORE_INFO } from '../data/menu';
import { OrderRecord, OrderStatus } from '../types';

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatDateTime(ms: number): string {
  const date = new Date(ms);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MXS-${y}${m}${d}-${suffix}`;
}

export function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'pending':
    case 'processing':
      return 'Tercatat · WA';
    case 'completed':
      return 'Selesai';
    case 'cancelled':
      return 'Dibatalkan';
  }
}

export function buildWhatsAppMessage(order: OrderRecord): string {
  const lines: string[] = [
    `*NOTIFIKASI TRANSAKSI MIXSUKE*`,
    `No. Struk: *${order.orderCode}*`,
    `Tanggal: ${formatDateTime(order.createdAtMs)}`,
    `--------------------------------`,
    `Nama Pemesan: ${order.customerName}`,
  ];

  if (order.customerPhone) {
    lines.push(`No. WA Pemesan: ${order.customerPhone}`);
  }

  lines.push(
    order.deliveryType === 'pickup'
      ? `Pengambilan: Ambil di Outlet (${STORE_INFO.address})`
      : `Pengantaran: Antar Sekitar Cilodong`
  );

  if (order.deliveryType === 'delivery' && order.deliveryAddress) {
    lines.push(`Alamat: ${order.deliveryAddress}`);
  }

  lines.push(`--------------------------------`, `*RINCIAN PESANAN:*`);

  order.items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. *${item.productName}* x${item.quantity} — ${formatRupiah(item.subtotal)}`,
      `   Varian: ${item.variantName} (${item.sweetness})`
    );
    if (item.note) {
      lines.push(`   Catatan: ${item.note}`);
    }
  });

  lines.push(
    `--------------------------------`,
    `*TOTAL BAYAR: ${formatRupiah(order.totalAmount)}*`,
    order.paymentMethod === 'dana'
      ? `Pembayaran: *DANA ${order.danaNumber}* (${STORE_INFO.danaAccountName})`
      : `Pembayaran: Tunai di Outlet / COD`
  );

  if (order.note) {
    lines.push(`Catatan Tambahan: ${order.note}`);
  }

  lines.push(
    `--------------------------------`,
    `Lokasi Outlet: ${STORE_INFO.address}`,
    `Notifikasi otomatis transaksi dari Aplikasi Mixsuke.`
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(order: OrderRecord): string {
  const text = encodeURIComponent(buildWhatsAppMessage(order));
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${text}`;
}

export function openWhatsAppNotification(order: OrderRecord): void {
  const url = buildWhatsAppUrl(order);
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

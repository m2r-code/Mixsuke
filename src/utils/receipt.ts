import { jsPDF } from 'jspdf';
import { STORE_INFO } from '../data/menu';
import { OrderRecord } from '../types';
import { formatDateTime, formatRupiah, getStatusLabel } from './format';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export function renderReceiptToCanvas(order: OrderRecord): HTMLCanvasElement {
  const scale = 2;
  const width = 420;
  const padX = 28;
  const contentWidth = width - padX * 2;

  // Measure height first using an offscreen temporary canvas
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;

  let estHeight = 220; // header + store info + order meta
  if (order.deliveryType === 'delivery' && order.deliveryAddress) {
    mCtx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    estHeight += wrapCanvasText(mCtx, order.deliveryAddress, contentWidth - 80).length * 18 + 8;
  }

  for (const item of order.items) {
    estHeight += 52;
    if (item.note) estHeight += 18;
  }
  if (order.note) {
    mCtx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    estHeight += wrapCanvasText(mCtx, `Catatan: ${order.note}`, contentWidth).length * 17 + 16;
  }
  estHeight += 225; // total, DANA payment box, footer

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = estHeight * scale;

  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Crisp paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, estHeight);

  // Top brand accent bar
  ctx.fillStyle = '#14532D';
  ctx.fillRect(0, 0, width, 10);

  let y = 44;

  // Store Title
  ctx.fillStyle = '#14532D';
  ctx.font = '700 28px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIXSUKE', width / 2, y);

  y += 20;
  ctx.fillStyle = '#5A665C';
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MANIS · GURIH · BIKIN NAGIH', width / 2, y);

  y += 18;
  ctx.fillStyle = '#334136';
  ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(STORE_INFO.address, width / 2, y);

  y += 16;
  ctx.fillStyle = '#5A665C';
  ctx.font = '400 11px "JetBrains Mono", monospace';
  ctx.fillText(`WA / DANA: ${STORE_INFO.danaNumber}`, width / 2, y);

  // Dashed divider helper
  const drawDivider = (posY: number) => {
    ctx.save();
    ctx.strokeStyle = '#D4D2CA';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padX, posY);
    ctx.lineTo(width - padX, posY);
    ctx.stroke();
    ctx.restore();
  };

  y += 18;
  drawDivider(y);
  y += 22;

  // Metadata rows
  const drawMeta = (label: string, value: string, mono = false) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5A665C';
    ctx.font = '400 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, padX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#18221A';
    ctx.font = mono
      ? '600 12px "JetBrains Mono", monospace'
      : '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(value, width - padX, y);
    y += 20;
  };

  drawMeta('No. Pesanan', order.orderCode, true);
  drawMeta('Tanggal', formatDateTime(order.createdAtMs));
  drawMeta('Pemesan', order.customerName);
  if (order.customerPhone) {
    drawMeta('WhatsApp', order.customerPhone, true);
  }
  drawMeta(
    'Layanan',
    order.deliveryType === 'pickup' ? 'Ambil di Outlet' : 'Antar Sekitar Cilodong'
  );
  drawMeta('Status', getStatusLabel(order.status));

  if (order.deliveryType === 'delivery' && order.deliveryAddress) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5A665C';
    ctx.font = '400 12px "Plus Jakarta Sans", system-ui, sans-serif';
    const addrLines = wrapCanvasText(ctx, `Alamat: ${order.deliveryAddress}`, contentWidth);
    for (const line of addrLines) {
      ctx.fillText(line, padX, y);
      y += 17;
    }
    y += 4;
  }

  drawDivider(y);
  y += 22;

  // Section header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#18221A';
  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RINCIAN PESANAN', padX, y);
  y += 20;

  for (const item of order.items) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18221A';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${item.productName}`, padX, y);

    ctx.textAlign = 'right';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(formatRupiah(item.subtotal), width - padX, y);

    y += 16;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5A665C';
    ctx.font = '400 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `${item.quantity}x ${formatRupiah(item.unitPrice)} · ${item.variantName}`,
      padX,
      y
    );

    y += 15;
    ctx.fillText(`Rasa/Sajian: ${item.sweetness}`, padX, y);

    if (item.note) {
      y += 15;
      ctx.fillStyle = '#6B7280';
      ctx.fillText(`Catatan: ${item.note}`, padX, y);
    }

    y += 18;
  }

  if (order.note) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4B5563';
    ctx.font = '400 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
    const noteLines = wrapCanvasText(ctx, `Catatan Pesanan: ${order.note}`, contentWidth);
    for (const line of noteLines) {
      ctx.fillText(line, padX, y);
      y += 16;
    }
    y += 6;
  }

  drawDivider(y);
  y += 26;

  // Total row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#18221A';
  ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`TOTAL (${order.itemCount} porsi)`, padX, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#14532D';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(formatRupiah(order.totalAmount), width - padX, y);

  y += 22;

  // Payment box
  const boxHeight = order.paymentMethod === 'dana' ? 76 : 56;
  ctx.fillStyle = order.paymentMethod === 'dana' ? '#F0F7FD' : '#F4F4EF';
  ctx.strokeStyle = order.paymentMethod === 'dana' ? '#BAE0FA' : '#E2E0D8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(padX, y, contentWidth, boxHeight, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = order.paymentMethod === 'dana' ? '#0B6BB8' : '#18221A';
  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    order.paymentMethod === 'dana' ? 'PEMBAYARAN VIA DANA' : 'PEMBAYARAN TUNAI',
    padX + 14,
    y + 22
  );

  if (order.paymentMethod === 'dana') {
    ctx.fillStyle = '#18221A';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(order.danaNumber, padX + 14, y + 44);
    ctx.fillStyle = '#5A665C';
    ctx.font = '400 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`a.n. ${STORE_INFO.danaAccountName}`, padX + 14, y + 62);
  } else {
    ctx.fillStyle = '#5A665C';
    ctx.font = '400 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Bayar langsung saat pesanan diterima', padX + 14, y + 42);
  }

  y += boxHeight + 28;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18221A';
  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Terima kasih telah memesan di Mixsuke!', width / 2, y);

  y += 16;
  ctx.fillStyle = '#6B7280';
  ctx.font = '400 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Simpan struk ini sebagai bukti pesanan Anda.', width / 2, y);

  // Crop final canvas tightly to actual rendered height
  const finalHeight = Math.min(estHeight, y + 28);
  const cropped = document.createElement('canvas');
  cropped.width = width * scale;
  cropped.height = finalHeight * scale;
  const cCtx = cropped.getContext('2d')!;
  cCtx.drawImage(canvas, 0, 0, width * scale, finalHeight * scale, 0, 0, width * scale, finalHeight * scale);
  return cropped;
}

export function downloadReceiptJPEG(order: OrderRecord): void {
  const canvas = renderReceiptToCanvas(order);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `Struk-Mixsuke-${order.orderCode}.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadReceiptPDF(order: OrderRecord): void {
  const pageWidth = 80; // Standard 80mm thermal receipt width
  const margin = 6;
  const contentWidth = pageWidth - margin * 2;

  // Estimate height dynamically in mm
  const baseHeight = 96;
  const itemsHeight = order.items.reduce(
    (sum, item) => sum + 16 + (item.note ? 4 : 0),
    0
  );
  const extraHeight =
    (order.deliveryAddress ? 10 : 0) + (order.note ? 10 : 0) + 22;
  const pageHeight = Math.max(130, baseHeight + itemsHeight + extraHeight);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageWidth, pageHeight],
  });

  let y = 10;

  // Header
  doc.setTextColor(20, 83, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('MIXSUKE', pageWidth / 2, y, { align: 'center' });

  y += 5;
  doc.setTextColor(90, 102, 92);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('MANIS - GURIH - BIKIN NAGIH', pageWidth / 2, y, { align: 'center' });

  y += 4.5;
  doc.setTextColor(40, 48, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(STORE_INFO.address, pageWidth / 2, y, { align: 'center' });

  y += 4;
  doc.setFontSize(7.5);
  doc.text(`WA / DANA: ${STORE_INFO.danaNumber}`, pageWidth / 2, y, {
    align: 'center',
  });

  const drawRule = (posY: number) => {
    doc.setDrawColor(195, 195, 188);
    doc.setLineDashPattern([1.2, 1.2], 0);
    doc.line(margin, posY, pageWidth - margin, posY);
    doc.setLineDashPattern([], 0);
  };

  y += 4;
  drawRule(y);
  y += 5;

  const drawMetaRow = (label: string, val: string) => {
    doc.setTextColor(95, 105, 98);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(label, margin, y);

    doc.setTextColor(24, 34, 26);
    doc.setFont('helvetica', 'bold');
    doc.text(val, pageWidth - margin, y, { align: 'right' });
    y += 4.6;
  };

  drawMetaRow('No. Struk', order.orderCode);
  drawMetaRow('Tanggal', formatDateTime(order.createdAtMs));
  drawMetaRow('Pemesan', order.customerName.slice(0, 26));
  if (order.customerPhone) {
    drawMetaRow('WhatsApp', order.customerPhone);
  }
  drawMetaRow(
    'Layanan',
    order.deliveryType === 'pickup' ? 'Ambil di Outlet' : 'Antar Cilodong'
  );
  drawMetaRow('Status', getStatusLabel(order.status));

  if (order.deliveryType === 'delivery' && order.deliveryAddress) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(80, 88, 82);
    const wrapped = doc.splitTextToSize(`Alamat: ${order.deliveryAddress}`, contentWidth);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 3.8 + 1.5;
  }

  drawRule(y);
  y += 5;

  doc.setTextColor(24, 34, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('RINCIAN PESANAN', margin, y);
  y += 5;

  for (const item of order.items) {
    doc.setTextColor(24, 34, 26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(item.productName.slice(0, 28), margin, y);
    doc.text(formatRupiah(item.subtotal), pageWidth - margin, y, { align: 'right' });
    y += 4;

    doc.setTextColor(95, 105, 98);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      `${item.quantity}x ${formatRupiah(item.unitPrice)} - ${item.variantName}`,
      margin,
      y
    );
    y += 3.8;
    doc.text(`Sajian: ${item.sweetness}`, margin, y);
    y += 3.8;

    if (item.note) {
      const noteLines = doc.splitTextToSize(`Catatan: ${item.note}`, contentWidth);
      doc.text(noteLines, margin, y);
      y += noteLines.length * 3.6;
    }
    y += 1.8;
  }

  if (order.note) {
    doc.setFontSize(7.5);
    doc.setTextColor(80, 88, 82);
    const wrappedNote = doc.splitTextToSize(`Catatan: ${order.note}`, contentWidth);
    doc.text(wrappedNote, margin, y);
    y += wrappedNote.length * 3.8 + 2;
  }

  drawRule(y);
  y += 6;

  doc.setTextColor(24, 34, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`TOTAL (${order.itemCount} porsi)`, margin, y);
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(11);
  doc.text(formatRupiah(order.totalAmount), pageWidth - margin, y, { align: 'right' });

  y += 7;
  doc.setFillColor(240, 247, 253);
  doc.setDrawColor(186, 224, 250);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');

  doc.setTextColor(11, 107, 184);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(
    order.paymentMethod === 'dana' ? 'PEMBAYARAN VIA DANA' : 'PEMBAYARAN TUNAI',
    margin + 3,
    y + 5.5
  );

  doc.setTextColor(24, 34, 26);
  doc.setFontSize(9);
  doc.text(
    order.paymentMethod === 'dana'
      ? `${order.danaNumber} (${STORE_INFO.danaAccountName})`
      : 'Bayar langsung di outlet / saat pengantaran',
    margin + 3,
    y + 11.5
  );

  y += 23;
  doc.setTextColor(24, 34, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Terima kasih telah memesan di Mixsuke!', pageWidth / 2, y, {
    align: 'center',
  });

  y += 4;
  doc.setTextColor(110, 118, 112);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(STORE_INFO.address, pageWidth / 2, y, { align: 'center' });

  doc.save(`Struk-Mixsuke-${order.orderCode}.pdf`);
}

import React, { useState } from 'react';
import {
  Check,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { CartItem, DeliveryType, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/format';

interface CartCheckoutViewProps {
  cart: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onGoToMenu: () => void;
  onSubmitOrder: (formData: {
    customerName: string;
    customerPhone: string;
    deliveryType: DeliveryType;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    note: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export const CartCheckoutView: React.FC<CartCheckoutViewProps> = ({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onGoToMenu,
  onSubmitOrder,
  isSubmitting,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('dana');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedDana, setCopiedDana] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const handleCopyDana = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.danaNumber);
      setCopiedDana(true);
      setTimeout(() => setCopiedDana(false), 2000);
    } catch {
      setErrorMsg(`Nomor DANA Mixsuke: ${STORE_INFO.danaNumber}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Keranjang belanja masih kosong.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Mohon masukkan nama pemesan terlebih dahulu.');
      return;
    }
    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      setErrorMsg('Mohon isi alamat atau patokan pengantaran sekitar Cilodong.');
      return;
    }

    await onSubmitOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryType,
      deliveryAddress: deliveryType === 'delivery' ? deliveryAddress.trim() : '',
      paymentMethod,
      note: note.trim(),
    });
  };

  if (cart.length === 0) {
    return (
      <section className="max-w-xl mx-auto py-14 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#F0EFE9] text-[#14532D] mx-auto flex items-center justify-center">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-[#18221A]">
          Keranjang Belanja Masih Kosong
        </h2>
        <p className="mt-2 text-sm text-[#5A665C] max-w-sm mx-auto leading-relaxed">
          Pilih Jasuke, Tansuke, atau Paket Hemat Es Jeruk Peras terlebih dahulu lalu tentukan varian rasa favorit Anda.
        </p>
        <button
          type="button"
          onClick={onGoToMenu}
          className="mt-6 inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
        >
          Lihat Menu Mixsuke
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E7E5DF] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18221A]">
            Keranjang & Pembayaran
          </h1>
          <p className="mt-1 text-sm text-[#5A665C]">
            {totalItems} porsi dipilih · Outlet {STORE_INFO.address}
          </p>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer whitespace-nowrap"
        >
          Kosongkan Keranjang
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Itemized Cart */}
        <div className="lg:col-span-7 space-y-3">
          {cart.map((item) => (
            <div
              key={item.cartKey}
              className="rounded-2xl bg-white border border-[#E7E5DF] p-4 flex gap-4 items-start"
            >
              <div className="w-20 h-20 rounded-xl bg-[#F4F3EC] p-2 flex items-center justify-center shrink-0">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#18221A] truncate">
                      {item.productName}
                    </h3>
                    <p className="text-xs text-[#14532D] font-medium mt-0.5">
                      {item.variantName} · {item.sweetnessName}
                    </p>
                    {item.note && (
                      <p className="text-xs text-[#5A665C] mt-1">
                        Catatan: {item.note}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartKey)}
                    aria-label={`Hapus ${item.productName}`}
                    className="min-h-[40px] min-w-[40px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#7A847C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#18221A] tabular-nums">
                    {formatRupiah(item.unitPrice * item.quantity)}
                    <span className="text-xs font-normal text-[#5A665C] ml-1.5">
                      ({formatRupiah(item.unitPrice)}/porsi)
                    </span>
                  </span>

                  <div className="flex items-center rounded-xl border border-[#DEDCD4] bg-[#FAFAF7]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cartKey, -1)}
                      aria-label="Kurangi porsi"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#18221A] hover:bg-[#ECEAE3] rounded-l-xl cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cartKey, 1)}
                      aria-label="Tambah porsi"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#18221A] hover:bg-[#ECEAE3] rounded-r-xl cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={onGoToMenu}
            className="w-full min-h-[44px] rounded-xl border border-dashed border-[#C9C7BE] text-sm font-semibold text-[#14532D] hover:bg-[#14532D]/[0.04] transition-colors cursor-pointer"
          >
            + Tambah Menu Lainnya
          </button>
        </div>

        {/* Right: Checkout & DANA Payment Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-[#18221A]">
            Detail Pemesanan & Pembayaran
          </h2>

          {errorMsg && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs font-medium text-[#B91C1C]">
              {errorMsg}
            </div>
          )}

          {/* Customer Info */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="customer-name"
                className="block text-xs font-semibold text-[#2D382F] mb-1.5"
              >
                Nama Pemesan *
              </label>
              <input
                id="customer-name"
                type="text"
                required
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Masukkan nama Anda"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="customer-phone"
                className="block text-xs font-semibold text-[#2D382F] mb-1.5"
              >
                Nomor WhatsApp Pemesan
              </label>
              <input
                id="customer-phone"
                type="tel"
                maxLength={24}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Contoh: 0812xxxxxxxx"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm font-mono text-[#18221A] placeholder:font-sans placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D] focus:bg-white"
              />
            </div>
          </div>

          {/* Delivery Method */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[#2D382F]">
              Metode Pengambilan
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryType('pickup')}
                className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                  deliveryType === 'pickup'
                    ? 'border-[#14532D] bg-[#14532D]/[0.05] text-[#14532D]'
                    : 'border-[#E7E5DF] bg-white text-[#2D382F] hover:border-[#C5C3BA]'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Ambil di Outlet</div>
                  <div className="text-[11px] text-[#5A665C]">Setu Cilodong</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                  deliveryType === 'delivery'
                    ? 'border-[#14532D] bg-[#14532D]/[0.05] text-[#14532D]'
                    : 'border-[#E7E5DF] bg-white text-[#2D382F] hover:border-[#C5C3BA]'
                }`}
              >
                <Truck className="w-4 h-4 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Antar Cilodong</div>
                  <div className="text-[11px] text-[#5A665C]">Konfirmasi WA</div>
                </div>
              </button>
            </div>

            {deliveryType === 'pickup' ? (
              <div className="flex items-start gap-2 text-xs text-[#5A665C] pt-1">
                <MapPin className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                <span>Lokasi ambil: {STORE_INFO.address} ({STORE_INFO.openHours})</span>
              </div>
            ) : (
              <div className="pt-1">
                <label
                  htmlFor="delivery-address"
                  className="block text-xs font-semibold text-[#2D382F] mb-1.5"
                >
                  Alamat / Patokan Pengantaran *
                </label>
                <textarea
                  id="delivery-address"
                  rows={2}
                  maxLength={240}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Contoh: Jl. Raya Abdul Gani, dekat gerbang Setu Cilodong"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D] focus:bg-white resize-none"
                />
              </div>
            )}
          </div>

          {/* Payment Method: DANA 089619774464 featured */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[#2D382F]">
              Metode Pembayaran
            </span>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('dana')}
                className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                  paymentMethod === 'dana'
                    ? 'border-[#118EEA] bg-[#F0F7FD]'
                    : 'border-[#E7E5DF] bg-white hover:border-[#C5C3BA]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Wallet className="w-5 h-5 text-[#118EEA] shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-[#18221A]">
                      Transfer DANA
                    </div>
                    <div className="text-xs font-mono text-[#0B6BB8] font-semibold">
                      {STORE_INFO.danaNumber}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#0B6BB8] whitespace-nowrap">
                  {paymentMethod === 'dana' ? 'Dipilih' : 'Pilih'}
                </span>
              </button>

              {paymentMethod === 'dana' && (
                <div className="rounded-xl bg-[#F0F7FD] border border-[#C3E2FA] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-[#0B6BB8]">
                        Rekening DANA Resmi Mixsuke
                      </div>
                      <div className="text-base font-bold font-mono text-[#18221A]">
                        {STORE_INFO.danaNumber}
                      </div>
                      <div className="text-xs text-[#4A554C]">
                        a.n. {STORE_INFO.danaAccountName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyDana}
                      className="min-h-[40px] px-3 py-2 rounded-lg bg-white border border-[#B5DBFA] text-xs font-semibold text-[#0B6BB8] hover:bg-[#E5F2FC] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {copiedDana ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#4A554C] leading-relaxed">
                    Lakukan transfer sesuai total tagihan ke nomor DANA di atas, lalu kirim bukti transfer bersamaan dengan pesan WhatsApp Anda.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'border-[#14532D] bg-[#14532D]/[0.05]'
                    : 'border-[#E7E5DF] bg-white hover:border-[#C5C3BA]'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#18221A]">
                    Bayar Tunai di Outlet / COD
                  </div>
                  <div className="text-xs text-[#5A665C]">
                    Bayar langsung saat pesanan diterima
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#14532D] whitespace-nowrap">
                  {paymentMethod === 'cash' ? 'Dipilih' : 'Pilih'}
                </span>
              </button>
            </div>
          </div>

          {/* General Note */}
          <div>
            <label
              htmlFor="order-note"
              className="block text-xs font-semibold text-[#2D382F] mb-1.5"
            >
              Catatan Pesanan <span className="font-normal text-[#5A665C]">(opsional)</span>
            </label>
            <input
              id="order-note"
              type="text"
              maxLength={240}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: diambil jam 16.30, sendok plastik 2"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D] focus:bg-white"
            />
          </div>

          {/* Summary & CTA */}
          <div className="pt-4 border-t border-[#ECEAE3] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#5A665C]">
                Total Pembayaran ({totalItems} porsi)
              </span>
              <span className="text-2xl font-bold text-[#14532D] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
            >
              {isSubmitting
                ? 'Menyimpan Pesanan...'
                : 'Buat Struk & Pesan via WhatsApp'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

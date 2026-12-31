import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { CartItem, Product } from '../types';
import { formatRupiah } from '../utils/format';

interface ProductDetailSheetProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const ProductDetailSheet: React.FC<ProductDetailSheetProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedFlavorId, setSelectedFlavorId] = useState('');
  const [selectedSweetnessId, setSelectedSweetnessId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedFlavorId(product.flavors[0]?.id || 'original');
      setSelectedSweetnessId(product.sweetnessOptions[0]?.id || 'normal');
      setQuantity(1);
      setNote('');
      setImgError(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const selectedFlavor =
    product.flavors.find((f) => f.id === selectedFlavorId) || product.flavors[0];
  const selectedSweetness =
    product.sweetnessOptions.find((s) => s.id === selectedSweetnessId) ||
    product.sweetnessOptions[0];

  const unitPrice =
    product.price +
    (selectedFlavor?.extraPrice || 0) +
    (selectedSweetness?.extraPrice || 0);
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    const cleanNote = note.trim().slice(0, 140);
    const cartKey = `${product.id}__${selectedFlavor.id}__${selectedSweetness.id}__${cleanNote.toLowerCase()}`;
    onAddToCart({
      cartKey,
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      variantId: selectedFlavor.id,
      variantName: selectedFlavor.name,
      sweetnessId: selectedSweetness.id,
      sweetnessName: selectedSweetness.name,
      note: cleanNote,
      quantity,
      unitPrice,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="w-full md:max-w-3xl max-h-[92vh] flex flex-col rounded-t-3xl md:rounded-2xl bg-white shadow-2xl overflow-hidden border border-[#E7E5DF]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="pt-2.5 pb-1 flex justify-center md:hidden bg-white shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[#D8D6CE]" />
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Image Showcase */}
            <div className="md:col-span-5 relative bg-[#F4F3EC] flex items-center justify-center p-6 md:p-8 min-h-[240px] md:min-h-[380px]">
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail produk"
                className="absolute top-3 right-3 md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 text-[#18221A] shadow-sm cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {!imgError ? (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`w-full max-h-[260px] md:max-h-[320px] object-contain drop-shadow-md ${
                    product.imageClassName || ''
                  }`}
                />
              ) : (
                <div className="w-full h-52 rounded-xl bg-[#EAE8DF] flex flex-col items-center justify-center text-center p-4">
                  <span className="font-display font-bold text-lg text-[#14532D]">
                    {product.name}
                  </span>
                  <span className="text-xs text-[#5A665C] mt-1">
                    {product.portionInfo}
                  </span>
                </div>
              )}
            </div>

            {/* Product Details & Variant Configurator */}
            <div className="md:col-span-7 p-5 sm:p-6 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#5A665C]">
                    <span>{product.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.portionInfo}</span>
                  </div>
                  <h2
                    id="pdp-title"
                    className="mt-1 text-2xl font-bold text-[#18221A] leading-tight"
                  >
                    {product.name}
                  </h2>
                  {product.subtitle && (
                    <p className="mt-0.5 text-sm font-medium text-[#14532D]">
                      {product.subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup detail produk"
                  className="hidden md:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5A665C] hover:bg-[#F4F3EC] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-[#14532D] tabular-nums">
                    {formatRupiah(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-[#7A847C] line-through tabular-nums">
                      {formatRupiah(product.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[#4A554C] leading-relaxed">
                  {product.description}
                </p>
                <p className="mt-2 text-xs text-[#5A665C]">
                  Komposisi: {product.ingredients.join(' · ')}
                </p>
              </div>

              <div className="border-t border-[#ECEAE3] pt-5">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#18221A]">
                    Pilih Varian Rasa
                  </h3>
                  <span className="text-xs text-[#5A665C]">Wajib pilih 1</span>
                </div>

                <div className="space-y-2">
                  {product.flavors.map((flavor) => {
                    const active = flavor.id === selectedFlavor.id;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => setSelectedFlavorId(flavor.id)}
                        className={`w-full min-h-[52px] text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          active
                            ? 'border-[#14532D] bg-[#14532D]/[0.05]'
                            : 'border-[#E7E5DF] bg-white hover:border-[#C5C3BA]'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                              active
                                ? 'bg-[#14532D] border-[#14532D] text-white'
                                : 'border-[#C5C3BA] bg-white'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#18221A]">
                              {flavor.name}
                            </div>
                            <div className="text-xs text-[#5A665C] line-clamp-1">
                              {flavor.description}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#14532D] tabular-nums whitespace-nowrap shrink-0">
                          {flavor.extraPrice > 0
                            ? `+${formatRupiah(flavor.extraPrice)}`
                            : 'Termasuk'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sweetness / Serving option */}
              <div className="border-t border-[#ECEAE3] pt-5">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#18221A]">
                    Tingkat Manis / Penyajian
                  </h3>
                  <span className="text-xs text-[#5A665C]">Pilih 1</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.sweetnessOptions.map((opt) => {
                    const active = opt.id === selectedSweetness.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedSweetnessId(opt.id)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          active
                            ? 'border-[#14532D] bg-[#14532D]/[0.05] text-[#14532D] font-semibold'
                            : 'border-[#E7E5DF] bg-white text-[#2D382F] hover:border-[#C5C3BA]'
                        }`}
                      >
                        <span className="text-xs sm:text-sm truncate">{opt.name}</span>
                        {opt.extraPrice > 0 && (
                          <span className="text-xs font-semibold tabular-nums whitespace-nowrap shrink-0">
                            +{formatRupiah(opt.extraPrice)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional customer note */}
              <div className="border-t border-[#ECEAE3] pt-5">
                <label
                  htmlFor="item-note"
                  className="block text-sm font-bold text-[#18221A] mb-2"
                >
                  Catatan untuk Penjual <span className="font-normal text-[#5A665C]">(opsional)</span>
                </label>
                <input
                  id="item-note"
                  type="text"
                  maxLength={140}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: keju dipisah, susu jangan terlalu banyak"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D] focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Purchase Bar */}
        <div className="shrink-0 border-t border-[#E7E5DF] bg-white px-5 py-3.5 pb-safe flex items-center justify-between gap-3">
          <div className="flex items-center rounded-xl border border-[#DEDCD4] bg-[#FAFAF7]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18221A] hover:bg-[#ECEAE3] rounded-l-xl transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center text-sm font-bold text-[#18221A] tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(30, q + 1))}
              aria-label="Tambah jumlah"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18221A] hover:bg-[#ECEAE3] rounded-r-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] active:scale-[0.99] transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Tambah ·</span>
            <span className="tabular-nums font-bold">{formatRupiah(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

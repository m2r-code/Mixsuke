import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Product } from '../types';
import { formatRupiah } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      role="button"
      tabIndex={0}
      className="group flex flex-col rounded-2xl bg-white border border-[#E7E5DF] overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-[#D4D2C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer text-left"
    >
      {/* Uniform 4:3 visual showcase */}
      <div className="relative aspect-[4/3] w-full bg-[#F4F3EC] overflow-hidden flex items-center justify-center p-4">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03] ${
              product.imageClassName || ''
            }`}
          />
        ) : (
          <div className="w-full h-full rounded-xl bg-[#EAE8DF] flex flex-col items-center justify-center text-center p-3">
            <span className="font-display text-base font-bold text-[#14532D]">
              {product.name}
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-[#5A665C]">
          <span>{product.categoryLabel}</span>
          {product.isBestSeller && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#14532D]">Favorit</span>
            </>
          )}
          {product.originalPrice && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#B91C1C]">Hemat</span>
            </>
          )}
        </div>

        <h3 className="mt-1 text-base font-bold text-[#18221A] leading-snug">
          {product.name}
        </h3>

        {product.subtitle && (
          <p className="mt-0.5 text-xs text-[#5A665C] line-clamp-1">
            {product.subtitle}
          </p>
        )}

        <p className="mt-2 text-xs text-[#4A554C] leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-[#F0EFE9] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-base font-bold text-[#14532D] tabular-nums whitespace-nowrap">
              {formatRupiah(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#8A928B] line-through tabular-nums whitespace-nowrap">
                {formatRupiah(product.originalPrice)}
              </span>
            )}
          </div>

          <span className="inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-xl bg-[#14532D] text-white text-xs font-semibold group-hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0">
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Pilih Rasa</span>
          </span>
        </div>
      </div>
    </article>
  );
};

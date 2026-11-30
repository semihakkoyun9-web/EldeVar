/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, ShoppingBag, Leaf, MapPin, Feather, BookOpen } from 'lucide-react';
import { Product } from '../types';
import { FREE_SHIPPING_THRESHOLD } from '../data/mockData';
import { ConditionKey, CONDITION_THEMES, resolveConditionKey } from '../utils/conditionTheme';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  onOpenPassport?: (product: Product) => void;
  activeConditionFilter?: ConditionKey | 'all';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleFavorite,
  onSelectProduct,
  onQuickAddToCart,
  activeConditionFilter,
}) => {
  if (!product) return null;

  const price = typeof product.price === 'number' ? product.price : 0;
  const isFreeShipping = price >= FREE_SHIPPING_THRESHOLD;
  
  // Safe condition theme resolution
  const conditionKey = product.conditionType || resolveConditionKey(product.condition);
  const theme = CONDITION_THEMES[conditionKey] || CONDITION_THEMES['az_kullanilmis'] || {
    borderClass: 'border-stone-300',
    badgeBgClass: 'bg-stone-100',
    badgeTextClass: 'text-stone-800',
    badgeBorderClass: 'border-stone-200',
    hexColor: '#78716c',
    label: 'İkinci El',
  };

  const isHighlighted = activeConditionFilter === conditionKey;

  const frameBorderClass = isHighlighted
    ? `${theme.borderClass} ring-3 ring-[#9E4424]/40 shadow-md`
    : `${theme.borderClass} border-2 hover:shadow-lg hover:border-[#9E4424]`;

  const coverImage = (product.images && product.images.length > 0 && product.images[0])
    ? product.images[0]
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

  const locationText = product.story?.originCity
    ? product.story.originCity.split('→')[0].trim()
    : (product.seller?.location ? product.seller.location.split(',')[0].trim() : 'Türkiye');

  const co2Kg = product.ecoSavings?.co2Kg ?? 2.4;

  return (
    <article
      id={`product-card-${product.id}`}
      className={`bg-white rounded-2xl ${frameBorderClass} transition-all duration-300 overflow-hidden flex flex-col group relative shadow-2xs`}
    >
      {/* Product Image Stage */}
      <div
        className="relative aspect-square w-full bg-[#FAF7F2] overflow-hidden cursor-pointer"
        onClick={() => onSelectProduct(product)}
      >
        <img
          src={coverImage}
          alt={product.title || 'Ürün'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Top-Left: Condition Color Pill & Story Era Seal */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10 max-w-[calc(100%-48px)]">
          <span
            className={`text-[10px] sm:text-xs font-bold tracking-tight px-2.5 py-1 rounded-full ${theme.badgeBgClass} ${theme.badgeTextClass} border ${theme.badgeBorderClass} shadow-xs flex items-center gap-1.5 backdrop-blur-xs truncate max-w-full`}
          >
            <span className="w-2 h-2 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: theme.hexColor }} />
            <span className="truncate">{theme.label}</span>
          </span>

          {product.story?.eraOrYear && (
            <span className="text-[9px] sm:text-[11px] font-semibold tracking-tight px-2 py-0.5 rounded-full bg-[#1C1917]/85 backdrop-blur-xs text-[#F5EDE1] border border-white/20 flex items-center gap-1 shadow-xs truncate max-w-full">
              <Feather className="w-3 h-3 text-[#E69C24] shrink-0" />
              <span className="truncate">{product.story.eraOrYear}</span>
            </span>
          )}
        </div>

        {/* Top-Right: Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          className={`absolute top-2 right-2 p-2 sm:p-2.5 rounded-full backdrop-blur-md transition-all shadow-sm z-20 cursor-pointer active:scale-90 ${
            isFavorite
              ? 'bg-white text-rose-500 ring-2 ring-rose-200'
              : 'bg-white/90 text-stone-600 hover:bg-white hover:text-stone-900'
          }`}
          aria-label={isFavorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 stroke-rose-500' : 'stroke-[2]'}`} />
        </button>

        {/* Bottom Bar on Image: Eco Savings & Size */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] sm:text-xs bg-white/95 backdrop-blur-md text-stone-800 px-2.5 py-1 rounded-xl border border-stone-200/90 shadow-2xs">
          <span className="flex items-center gap-1 text-emerald-800 font-bold truncate">
            <Leaf className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>{co2Kg} kg CO₂</span>
          </span>
          {product.size && (
            <span className="font-bold text-stone-800 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200 shrink-0 ml-1">
              Beden: {product.size}
            </span>
          )}
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between cursor-pointer" onClick={() => onSelectProduct(product)}>
        <div className="space-y-1.5">
          {/* Brand & Origin City */}
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-bold text-[#8C3F23] tracking-wider uppercase text-[11px] sm:text-xs truncate max-w-[65%]">
              {product.brand || 'Özel Parça'}
            </span>
            <span className="text-[11px] sm:text-xs text-stone-500 flex items-center gap-0.5 truncate max-w-[35%]">
              <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
              <span className="truncate">{locationText}</span>
            </span>
          </div>

          {/* Title */}
          <h3
            className="text-stone-900 font-serif font-bold text-xs sm:text-sm line-clamp-2 group-hover:text-[#9E4424] transition-colors leading-snug"
          >
            {product.title || 'İkinci El Ürün'}
          </h3>

          {/* Passport / Story Badge */}
          {product.story && (
            <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-[#8C3F23] bg-[#FAF3EB] px-2.5 py-0.5 rounded-full border border-[#EBD4BF]">
              <BookOpen className="w-3 h-3 text-[#9E4424] shrink-0" />
              <span>Hatıra Pasaportlu</span>
            </div>
          )}
        </div>

        {/* Price & Add to Cart */}
        <div className="pt-3 border-t border-[#F0EBE1] flex items-center justify-between gap-2 mt-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-base sm:text-lg font-black text-stone-900 whitespace-nowrap">
                {price.toLocaleString('tr-TR')} TL
              </span>
              {typeof product.originalPrice === 'number' && product.originalPrice > price && (
                <span className="text-xs text-stone-400 line-through whitespace-nowrap">
                  {product.originalPrice.toLocaleString('tr-TR')} TL
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
              {isFreeShipping ? (
                <span className="text-[10px] sm:text-[11px] text-emerald-800 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                  Ücretsiz Kargo
                </span>
              ) : (
                <span className="text-[10px] sm:text-[11px] text-stone-500 font-medium">
                  +Kargo
                </span>
              )}
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickAddToCart(product);
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#9E4424] hover:bg-[#85361A] active:scale-90 text-white transition-all shadow-xs flex items-center justify-center shrink-0 cursor-pointer"
            title="Sepete Ekle"
            aria-label="Sepete Ekle"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </article>
  );
};

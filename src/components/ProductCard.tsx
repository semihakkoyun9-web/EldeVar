import React from 'react';
import { BookOpen, Heart, Leaf, MapPin, ShoppingBag } from 'lucide-react';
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

export const ProductCard: React.FC<ProductCardProps> = ({ product, isFavorite, onToggleFavorite, onSelectProduct, onQuickAddToCart, onOpenPassport, activeConditionFilter }) => {
  if (!product) return null;
  const price = typeof product.price === 'number' ? product.price : 0;
  const isFreeShipping = price >= FREE_SHIPPING_THRESHOLD;
  const conditionKey = product.conditionType || resolveConditionKey(product.condition);
  const theme = CONDITION_THEMES[conditionKey] || CONDITION_THEMES.az_kullanilmis;
  const isHighlighted = activeConditionFilter === conditionKey;
  const coverImage = product.images?.[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80';
  const location = product.story?.originCity?.split('→')[0]?.trim() || product.seller?.location?.split(',')[0]?.trim() || 'Türkiye';

  return (
    <article className={`group flex min-w-0 flex-col overflow-hidden rounded-[20px] border-2 bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(44,32,24,0.10)] ${theme.borderClass} ${isHighlighted ? 'ring-2 ring-[#9E4424]/35 shadow-md' : 'shadow-[0_2px_8px_rgba(44,32,24,0.04)]'}`}>
      <div onClick={() => onSelectProduct(product)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelectProduct(product); }} className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-[#F3EEE6]">
        <img src={coverImage} alt={product.title || 'Vintage ürün'} referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5 sm:p-3">
          <span className={`inline-flex max-w-[75%] items-center gap-1.5 rounded-full border bg-white/95 px-2.5 py-1.5 text-[10px] font-bold shadow-sm backdrop-blur ${theme.badgeBorderClass} ${theme.badgeTextClass}`}>
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: theme.hexColor }} />
            <span className="truncate">{theme.label}</span>
          </span>
          <button onClick={(event) => { event.stopPropagation(); onToggleFavorite(product.id); }} aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/70 shadow-sm backdrop-blur transition ${isFavorite ? 'bg-white text-[#9E4424]' : 'bg-white/90 text-stone-600 hover:text-[#9E4424]'}`}>
            <Heart className={`h-[17px] w-[17px] ${isFavorite ? 'fill-[#9E4424]' : ''}`} />
          </button>
        </div>
        {product.story?.eraOrYear && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1C1917]/85 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur sm:bottom-3 sm:left-3">{product.story.eraOrYear} <span className="mx-1 text-white/40">·</span> Dönem parçası</span>}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8C3F23] sm:text-[11px]">
          <span className="truncate">{product.brand || 'Özel parça'}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium normal-case tracking-normal text-stone-500"><MapPin className="h-3 w-3" />{location}</span>
        </div>
        <button onClick={() => onSelectProduct(product)} className="mt-2 min-h-[42px] text-left font-serif text-[13px] font-bold leading-[1.35] text-[#1C1917] transition group-hover:text-[#8C3F23] sm:min-h-[46px] sm:text-[15px]">{product.title || 'Koleksiyon parçası'}</button>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-stone-500">
          {product.size && <span>{product.size}</span>}
          {product.ecoSavings?.co2Kg !== undefined && <span className="inline-flex items-center gap-1 text-emerald-800"><Leaf className="h-3 w-3" />{product.ecoSavings.co2Kg} kg CO₂</span>}
          {isFreeShipping && <span className="font-semibold text-emerald-800">Ücretsiz kargo</span>}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-[#F0EBE1] pt-3 sm:mt-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-[17px] font-extrabold tracking-tight text-[#1C1917] sm:text-xl">{price.toLocaleString('tr-TR')} TL</span>
              {typeof product.originalPrice === 'number' && product.originalPrice > price && <span className="text-[10px] text-stone-400 line-through sm:text-xs">{product.originalPrice.toLocaleString('tr-TR')} TL</span>}
            </div>
            {product.story && onOpenPassport && <button onClick={() => onOpenPassport(product)} className="mt-1 inline-flex items-center gap-1 rounded-md text-[10px] font-semibold text-[#8C3F23] hover:underline"><BookOpen className="h-3 w-3" /> Pasaportu gör</button>}
          </div>
          <button onClick={() => onQuickAddToCart(product)} aria-label="Sepete ekle" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#9E4424] text-white transition hover:bg-[#85361A] active:scale-95"><ShoppingBag className="h-[17px] w-[17px]" /></button>
        </div>
      </div>
    </article>
  );
};

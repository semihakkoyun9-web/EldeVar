import React, { useState } from 'react';
import { Bell, Heart, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { ProductCategory, NotificationItem, AuthUser } from '../types';
import { EldeVarSeal } from './EldeVarLogo';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  notifications: NotificationItem[];
  onOpenCategoriesModal: () => void;
  activeStoryFilter?: string | null;
  onClearStoryFilter?: () => void;
  onNavigateHome?: () => void;
  onNavigateFavorites?: () => void;
  onNavigateCart?: () => void;
  onNavigateMenu?: () => void;
  onOpenAuthModal?: () => void;
  currentUser?: AuthUser | null;
  favoritesCount?: number;
  cartCount?: number;
  className?: string;
}

const categories: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'kadin', label: 'Kadın' },
  { id: 'erkek', label: 'Erkek' },
  { id: 'canta_aksesuar', label: 'Çanta & Aksesuar' },
  { id: 'ayakkabi', label: 'Ayakkabı' },
  { id: 'elektronik', label: 'Analog & Teknoloji' },
  { id: 'ev_yasam', label: 'Ev & Koleksiyon' },
  { id: 'cocuk', label: 'Çocuk' },
];

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  notifications,
  onOpenCategoriesModal,
  activeStoryFilter,
  onClearStoryFilter,
  onNavigateHome,
  onNavigateFavorites,
  onNavigateCart,
  onNavigateMenu,
  onOpenAuthModal,
  currentUser,
  favoritesCount = 0,
  cartCount = 0,
  className = '',
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <header className={`sticky top-0 z-40 border-b border-[#E8DEC8] bg-[#FAF8F5]/95 pt-safe text-[#1C1917] shadow-[0_4px_18px_rgba(60,40,24,0.05)] backdrop-blur-xl ${className}`}>
      <div className="mx-auto flex h-[58px] max-w-7xl items-center justify-between gap-3 px-4">
        <button
          className="flex min-w-0 items-center gap-2.5 text-left"
          onClick={() => { onSelectCategory('all'); onClearStoryFilter?.(); onNavigateHome?.(); }}
          aria-label="EldeVar ana sayfa"
        >
          <EldeVarSeal size={36} />
          <span className="min-w-0">
            <span className="block truncate font-serif text-[20px] font-black leading-5 tracking-tight">EldeVarmı?</span>
            <span className="mt-0.5 block truncate text-[9px] leading-3 text-stone-500">Vintage • Hikâyeli • Güvenli</span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {onNavigateFavorites && (
            <button onClick={onNavigateFavorites} aria-label={`Favoriler${favoritesCount ? `, ${favoritesCount} ürün` : ''}`} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#E8DEC8] bg-white text-stone-700 transition hover:border-[#CFA98A] hover:text-[#9E4424]">
              <Heart className="h-[18px] w-[18px]" />
              {favoritesCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-[#9E4424] px-1 text-[9px] font-bold leading-4 text-white">{favoritesCount}</span>}
            </button>
          )}
          {onNavigateCart && (
            <button onClick={onNavigateCart} aria-label={`Sepet${cartCount ? `, ${cartCount} ürün` : ''}`} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#E8DEC8] bg-white text-stone-700 transition hover:border-[#CFA98A] hover:text-[#9E4424]">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-[#9E4424] px-1 text-[9px] font-bold leading-4 text-white">{cartCount}</span>}
            </button>
          )}
          <div className="relative">
            <button onClick={() => setShowNotifications((open) => !open)} aria-label="Bildirimler" className="relative grid h-10 w-10 place-items-center rounded-full border border-[#E8DEC8] bg-white text-stone-700 transition hover:border-[#CFA98A] hover:text-[#9E4424]">
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-[#9E4424] px-1 text-[9px] font-bold leading-4 text-white">{unreadCount}</span>}
            </button>
            {showNotifications && (
              <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-[#E8DEC8] bg-white p-4 text-left shadow-xl">
                <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-3">
                  <strong className="font-serif text-base">Bildirimler</strong>
                  <button onClick={() => setShowNotifications(false)} aria-label="Bildirimleri kapat" className="grid h-8 w-8 place-items-center rounded-full hover:bg-stone-100"><X className="h-4 w-4" /></button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.slice(0, 8).map((notification) => (
                    <article key={notification.id} className={`rounded-xl border p-3 ${notification.read ? 'border-stone-100 bg-stone-50' : 'border-[#E8DEC8] bg-[#FCF7F1]'}`}>
                      <div className="flex justify-between gap-3"><strong className="text-xs">{notification.title}</strong><span className="shrink-0 text-[10px] text-stone-400">{notification.time}</span></div>
                      <p className="mt-1 text-xs leading-relaxed text-stone-600">{notification.message}</p>
                    </article>
                  ))}
                  {notifications.length === 0 && <p className="py-5 text-center text-sm text-stone-500">Henüz bildirimin yok.</p>}
                </div>
              </div>
            )}
          </div>
          {(onNavigateMenu || onOpenAuthModal) && <button onClick={() => currentUser ? onNavigateMenu?.() : onOpenAuthModal?.()} aria-label={currentUser ? 'Hesabım' : 'Giriş yap'} title={currentUser ? 'Hesabım' : 'Giriş yap'} className="grid h-10 w-10 place-items-center rounded-full border border-[#E8DEC8] bg-[#F3E7D5] text-sm font-bold text-[#80391F]">{currentUser?.name?.[0]?.toLocaleUpperCase('tr-TR') || 'G'}</button>}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 pb-2.5">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Vintage ceket, analog makine, pikap ara…"
            className="h-11 w-full rounded-2xl border border-[#E8DEC8] bg-white pl-10 pr-9 text-[13px] text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#9E4424] focus:ring-2 focus:ring-[#9E4424]/10"
            aria-label="Ürün, marka veya hikâye ara"
          />
          {searchQuery && <button onClick={() => onSearchChange('')} aria-label="Aramayı temizle" className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400"><X className="h-4 w-4" /></button>}
        </label>
        <button onClick={onOpenCategoriesModal} aria-label="Filtreleri aç" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#E8DEC8] bg-[#F4EBDD] text-[#8C3F23] transition hover:bg-[#EBDCC8]">
          <SlidersHorizontal className="h-[18px] w-[18px]" />
        </button>
      </div>

      <nav aria-label="Ürün kategorileri" className="border-t border-[#EEE7DC] bg-white/70">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2">
          {categories.map((category) => {
            const active = selectedCategory === category.id && !activeStoryFilter;
            return <button key={category.id} onClick={() => { onClearStoryFilter?.(); onSelectCategory(category.id); onNavigateHome?.(); }} className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${active ? 'bg-[#9E4424] text-white' : 'border border-[#E8DEC8] bg-white text-stone-600 hover:border-[#CFA98A] hover:text-[#8C3F23]'}`}>{category.label}</button>;
          })}
        </div>
      </nav>
    </header>
  );
};

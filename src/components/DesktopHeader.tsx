import React, { useState } from 'react';
import { BookOpen, Heart, Search, ShoppingBag, Bell, Plus, Archive } from 'lucide-react';
import { ProductCategory, NotificationItem, AuthUser } from '../types';
import { TabType } from './BottomNav';
import { EldeVarSeal } from './EldeVarLogo';

interface DesktopHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  favoritesCount: number;
  cartCount: number;
  cartSubtotal: number;
  notifications: NotificationItem[];
  onOpenSellerModal: () => void;
  onOpenPassportSample: () => void;
  onOpenMemoryBox?: () => void;
  currentUser?: AuthUser | null;
  onOpenAuthModal?: () => void;
}

const categories: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tüm parçalar' },
  { id: 'kadin', label: 'Kadın' },
  { id: 'erkek', label: 'Erkek' },
  { id: 'ayakkabi', label: 'Ayakkabı' },
  { id: 'canta_aksesuar', label: 'Aksesuar' },
  { id: 'elektronik', label: 'Analog & teknoloji' },
  { id: 'ev_yasam', label: 'Ev & koleksiyon' },
  { id: 'cocuk', label: 'Çocuk' },
];

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  searchQuery, onSearchChange, selectedCategory, onSelectCategory, activeTab, onTabChange,
  favoritesCount, cartCount, cartSubtotal, notifications, onOpenSellerModal, onOpenPassportSample,
  onOpenMemoryBox, currentUser, onOpenAuthModal,
}) => {
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DEC8] bg-[#FAF8F5]/95 text-[#1C1917] shadow-[0_4px_18px_rgba(60,40,24,0.05)] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center gap-7 px-7 2xl:px-10">
        <button onClick={() => { onTabChange('home'); onSelectCategory('all'); }} aria-label="EldeVar ana sayfa" className="flex shrink-0 items-center gap-3 text-left">
          <EldeVarSeal size={44} />
          <span><span className="block font-serif text-[25px] font-black leading-6 tracking-tight">EldeVarmı?</span><span className="mt-1 block text-[10px] text-stone-500">Geçmişi olan parçalar, yeni bir hikâye</span></span>
        </button>

        <label className="relative mx-auto max-w-[610px] flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone-400" />
          <input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Vintage ceket, analog makine, plak veya marka ara" className="h-12 w-full rounded-2xl border border-[#E8DEC8] bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-[#9E4424] focus:ring-2 focus:ring-[#9E4424]/10" aria-label="Ürün, marka veya hikâye ara" />
        </label>

        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => onTabChange('wanted')} className={`inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition ${activeTab === 'wanted' ? 'bg-[#82391F] text-white' : 'bg-[#9E4424] text-white shadow-sm hover:bg-[#85361A]'}`}>
            <Search className="h-4 w-4" /> Arıyorum
            <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide">İstek aç</span>
          </button>
          <button onClick={onOpenSellerModal} className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#DFCBB6] bg-white px-4 text-sm font-bold text-[#82391F] transition hover:bg-[#F7EFE5]"><Plus className="h-4 w-4" /> İlan ver</button>
          <button onClick={() => onTabChange('favorites')} aria-label={`Favoriler (${favoritesCount})`} className="relative grid h-11 w-11 place-items-center rounded-2xl border border-[#E8DEC8] bg-white text-stone-700 hover:text-[#9E4424]"><Heart className="h-[18px] w-[18px]" />{favoritesCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-[#9E4424] px-1.5 text-[9px] font-bold leading-4 text-white">{favoritesCount}</span>}</button>
          <button onClick={() => onTabChange('cart')} aria-label={`Sepet (${cartCount})`} title={`${cartSubtotal.toLocaleString('tr-TR')} TL`} className="relative grid h-11 w-11 place-items-center rounded-2xl border border-[#E8DEC8] bg-white text-stone-700 hover:text-[#9E4424]"><ShoppingBag className="h-[18px] w-[18px]" />{cartCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-[#9E4424] px-1.5 text-[9px] font-bold leading-4 text-white">{cartCount}</span>}</button>
          <button onClick={() => currentUser ? onTabChange('menu') : onOpenAuthModal?.()} aria-label={currentUser ? 'Hesabım' : 'Giriş yap'} className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#E8DEC8] bg-white px-3 text-sm font-semibold text-stone-700 hover:border-[#CFA98A]">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#F3E7D5] text-xs font-bold text-[#82391F]">{currentUser?.name?.[0]?.toLocaleUpperCase('tr-TR') || 'G'}</span>{currentUser?.name?.split(' ')[0] || 'Giriş yap'}
          </button>
        </div>
      </div>

      <nav aria-label="Ana gezinme" className="border-t border-[#EEE7DC] bg-white/70">
        <div className="mx-auto flex h-11 max-w-[1440px] items-center justify-between gap-6 px-7 2xl:px-10">
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {categories.map((category) => <button key={category.id} onClick={() => { onSelectCategory(category.id); onTabChange('home'); }} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${selectedCategory === category.id && activeTab !== 'wanted' ? 'bg-[#F1E5D8] text-[#82391F]' : 'text-stone-600 hover:bg-[#F7F2EB] hover:text-[#82391F]'}`}>{category.label}</button>)}
            <button onClick={() => onTabChange('categories')} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-[#F7F2EB] hover:text-[#82391F]">Tüm filtreler</button>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={onOpenPassportSample} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#82391F] hover:bg-[#F7F2EB]"><BookOpen className="h-3.5 w-3.5" /> Hatıra Pasaportu</button>
            {onOpenMemoryBox && <button onClick={onOpenMemoryBox} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#82391F] hover:bg-[#F7F2EB]"><Archive className="h-3.5 w-3.5" /> Hatıra Kutusu</button>}
            <div className="relative">
              <button onClick={() => setShowNotifications((open) => !open)} aria-label={`Bildirimler${unreadCount ? `, ${unreadCount} okunmamış` : ''}`} className="relative grid h-9 w-9 place-items-center rounded-xl border border-[#E8DEC8] bg-white text-stone-600 hover:text-[#9E4424]"><Bell className="h-4 w-4" />{unreadCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-[#9E4424] px-1.5 text-[9px] font-bold leading-4 text-white">{unreadCount}</span>}</button>
              {showNotifications && <div className="absolute right-0 top-11 z-50 w-80 rounded-2xl border border-[#E8DEC8] bg-white p-3 shadow-xl"><strong className="block border-b border-stone-100 px-1 pb-2 font-serif text-sm">Bildirimler</strong><div className="max-h-64 space-y-2 overflow-y-auto pt-2">{notifications.slice(0, 6).map((notification) => <div key={notification.id} className={`rounded-xl p-2.5 text-xs ${notification.read ? 'bg-stone-50' : 'bg-[#FAF3EB]'}`}><div className="flex justify-between gap-2"><b>{notification.title}</b><span className="shrink-0 text-[10px] text-stone-400">{notification.time}</span></div><p className="mt-1 text-stone-600">{notification.message}</p></div>)}{notifications.length === 0 && <p className="py-4 text-center text-xs text-stone-500">Yeni bildirimin yok.</p>}</div></div>}
            </div>
            <span className="rounded-full bg-[#F1E5D8] px-3 py-1.5 text-[11px] font-semibold text-[#6B4B37]">Güvenli ve hikâyeli alışveriş</span>
          </div>
        </div>
      </nav>
    </header>
  );
};

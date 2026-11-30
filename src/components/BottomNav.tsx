import React from 'react';
import { Home, Plus, Search, ShoppingBag, User } from 'lucide-react';

export type TabType = 'home' | 'categories' | 'wanted' | 'favorites' | 'cart' | 'menu';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  favoritesCount: number;
  cartCount: number;
  onOpenSellerModal: () => void;
  className?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, cartCount, onOpenSellerModal, className = '' }) => {
  const navItem = (tab: TabType, label: string, Icon: React.ElementType) => {
    const active = activeTab === tab || (tab === 'home' && activeTab === 'categories');
    return (
      <button onClick={() => onTabChange(tab)} aria-current={active ? 'page' : undefined} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition ${active ? 'text-[#8C3F23]' : 'text-stone-500 hover:text-stone-800'}`}>
        <span className={`grid h-8 w-11 place-items-center rounded-2xl transition ${active ? 'bg-[#F4EBDD]' : ''}`}><Icon className={`h-[19px] w-[19px] ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} /></span>
        <span className="truncate">{label}</span>
      </button>
    );
  };

  return (
    <nav aria-label="Mobil gezinme" className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#E8DEC8] bg-white/95 pb-safe text-stone-600 shadow-[0_-5px_22px_rgba(60,40,24,0.08)] backdrop-blur-xl ${className}`}>
      <div className="mx-auto flex h-[68px] max-w-lg items-center justify-around px-2">
        {navItem('home', 'Keşfet', Home)}
        {navItem('wanted', 'Arıyorum', Search)}
        <button onClick={onOpenSellerModal} aria-label="Ücretsiz ilan ver" className="-mt-4 flex min-w-0 flex-1 flex-col items-center justify-center gap-1">
          <span className="grid h-[50px] w-[50px] place-items-center rounded-[18px] bg-[#9E4424] text-white shadow-lg shadow-[#9E4424]/25 ring-4 ring-white transition active:scale-95"><Plus className="h-6 w-6 stroke-[2.5]" /></span>
          <span className="text-[10px] font-bold text-[#8C3F23]">İlan ver</span>
        </button>
        <button onClick={() => onTabChange('cart')} aria-current={activeTab === 'cart' ? 'page' : undefined} aria-label="Sepetim" className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold ${activeTab === 'cart' ? 'text-[#8C3F23]' : 'text-stone-500'}`}>
          <span className={`relative grid h-8 w-11 place-items-center rounded-2xl ${activeTab === 'cart' ? 'bg-[#F4EBDD]' : ''}`}><ShoppingBag className="h-[19px] w-[19px]" />{cartCount > 0 && <span className="absolute right-1 top-0 min-w-4 rounded-full bg-[#9E4424] px-1 text-[9px] font-bold leading-4 text-white">{cartCount}</span>}</span><span>Sepet</span>
        </button>
        <button onClick={() => onTabChange('menu')} aria-current={activeTab === 'menu' ? 'page' : undefined} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold ${activeTab === 'menu' ? 'text-[#8C3F23]' : 'text-stone-500'}`}>
          <span className={`grid h-8 w-11 place-items-center rounded-2xl ${activeTab === 'menu' ? 'bg-[#F4EBDD]' : ''}`}><User className="h-[19px] w-[19px]" /></span><span>Hesabım</span>
        </button>
      </div>
    </nav>
  );
};

import React from 'react';
import { Check, Info } from 'lucide-react';
import { ConditionKey, CONDITION_THEMES } from '../utils/conditionTheme';

interface ConditionFrameSelectorProps {
  selectedCondition: ConditionKey | 'all';
  onSelectCondition: (condition: ConditionKey | 'all') => void;
  countsByCondition?: Partial<Record<ConditionKey | 'all', number>>;
  conditionCounts?: Partial<Record<ConditionKey | 'all', number>>;
}

const frames: { key: ConditionKey; title: string; note: string; status: string; border: string; dot: string }[] = [
  { key: 'yeni_gibi', title: 'Yeni gibi', note: 'Kusur yok · çok az kullanılmış', status: 'Zümrüt', border: 'border-emerald-500', dot: 'bg-emerald-500' },
  { key: 'az_kullanilmis', title: 'Az kullanılmış', note: 'Hafif iz · formu korunmuş', status: 'Mavi', border: 'border-blue-500', dot: 'bg-blue-500' },
  { key: 'cok_kullanilmis', title: 'Patinalı', note: 'Belirgin iz · işlevi kontrol edilmiş', status: 'Kehribar', border: 'border-amber-600', dot: 'bg-amber-600' },
  { key: 'vintage', title: 'Vintage / koleksiyon', note: 'Dönem parçası · kusur açıkça yazılır', status: 'Bordo', border: 'border-[#9E4424]', dot: 'bg-[#9E4424]' },
];

export const ConditionFrameSelector: React.FC<ConditionFrameSelectorProps> = ({ selectedCondition, onSelectCondition, countsByCondition, conditionCounts }) => {
  const counts = conditionCounts || countsByCondition;
  return (
    <section aria-label="Kondisyona göre filtrele" className="rounded-[24px] border border-[#E8DEC8] bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-base font-bold text-[#1C1917]">Kondisyonu çerçevesinden tanı</h3>
          <p className="mt-1 text-xs text-stone-500">Her ilanda kusurlar ve kullanım izleri ayrıca açıklanır.</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-1 text-[10px] font-medium text-stone-500"><Info className="h-3 w-3" /> Renkler kondisyonu anlatır</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <button onClick={() => onSelectCondition('all')} aria-pressed={selectedCondition === 'all'} className={`flex min-h-[86px] flex-col justify-between rounded-2xl border p-3 text-left transition ${selectedCondition === 'all' ? 'border-[#9E4424] bg-[#FAF3EB] ring-2 ring-[#9E4424]/10' : 'border-[#EEE7DC] bg-[#FCFBF9] hover:border-[#D9C3AC]'}`}>
          <span className="text-xs font-bold text-stone-800">Tümü</span><span className="text-[10px] text-stone-500">Her kondisyon</span><span className="text-[10px] font-bold text-[#8C3F23]">{counts?.all ?? '—'} parça</span>
        </button>
        {frames.map((frame) => {
          const theme = CONDITION_THEMES[frame.key];
          const selected = selectedCondition === frame.key;
          return (
            <button key={frame.key} onClick={() => onSelectCondition(frame.key)} aria-pressed={selected} className={`flex min-h-[86px] flex-col justify-between rounded-2xl border-l-[3px] border-y border-r p-3 text-left transition ${frame.border} ${selected ? `${theme.badgeBgClass} ring-2 ring-black/5` : 'border-y-[#EEE7DC] border-r-[#EEE7DC] bg-white hover:bg-[#FCFBF9]'}`}>
              <span className="flex w-full items-center justify-between gap-1"><span className="text-xs font-bold text-stone-800">{frame.title}</span>{selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#8C3F23]" />}</span>
              <span className="text-[10px] leading-snug text-stone-500">{frame.note}</span>
              <span className="flex items-center gap-1.5 text-[10px] font-semibold text-stone-500"><span className={`h-2 w-2 rounded-full ${frame.dot}`} />{frame.status}{counts?.[frame.key] !== undefined && <span className="ml-auto text-stone-400">{counts[frame.key]}</span>}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

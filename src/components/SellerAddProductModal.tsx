import React, { useState, useRef } from 'react';
import { 
  X, Upload, Plus, Trash2, Check, ShieldCheck, Feather, 
  MapPin, Eye, Edit3, ArrowRight, ArrowLeft, Store, Calculator, Image as ImageIcon, Link as LinkIcon, AlertCircle
} from 'lucide-react';
import { Product, ProductCategory, ProductCondition, AuthUser } from '../types';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../data/mockData';
import { CONDITION_THEMES, resolveConditionKey } from '../utils/conditionTheme';

interface SellerAddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  sellerEmail: string;
  onUpdateSellerEmail?: (email: string) => void;
  onAddProduct: (product: Product) => void;
  currentUser?: AuthUser | null;
}

const POPULAR_BRANDS = [
  'Zara', "Levi's", 'Nike', 'Burberry', 'Sony', 'Vakko', 'Dr. Martens', 'Schott NYC', 'Massimo Dutti', 'Özel Parça'
];

export const SellerAddProductModal: React.FC<SellerAddProductModalProps> = ({
  isOpen,
  onClose,
  sellerEmail,
  onAddProduct,
  currentUser,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab View: 'edit' or 'preview'
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  // Wizard Step: 1, 2, or 3
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('kadin');
  const [brand, setBrand] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Çok İyi (Az Kullanılmış)');
  const [size, setSize] = useState('');
  const [stock, setStock] = useState<number>(1);
  const [price, setPrice] = useState<number | ''>('');
  const [originalPrice, setOriginalPrice] = useState<number | ''>('');
  const [description, setDescription] = useState('');

  // Real photos state
  const [photos, setPhotos] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Memory Passport State (Optional storytelling)
  const [hasPassport, setHasPassport] = useState(false);
  const [eraOrYear, setEraOrYear] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [memoryQuote, setMemoryQuote] = useState('');
  const [sellerFarewell, setSellerFarewell] = useState('');

  // Objective Condition Verification Checklist (Madde 2 & 4)
  const [hasTag, setHasTag] = useState(false);
  const [hasFlaws, setHasFlaws] = useState(false);
  const [flawDetails, setFlawDetails] = useState('');
  const [isCleanAndOdorFree, setIsCleanAndOdorFree] = useState(true);
  const [isRepaired, setIsRepaired] = useState(false);
  const [conditionConfirmed, setConditionConfirmed] = useState(true);

  // Publishing State
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  if (!isOpen) return null;

  // Real File Upload Handler (FileReader -> base64)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFormError(null);
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos((prev) => {
            if (prev.length >= 8) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    if (e.target) e.target.value = '';
  };

  const handleAddPhotoByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setFormError('Lütfen geçerli bir resim web bağlantısı (http veya https) girin.');
      return;
    }
    setFormError(null);
    setPhotos((prev) => [...prev, trimmed]);
    setUrlInput('');
    setShowUrlField(false);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverPhoto = (index: number) => {
    setPhotos((prev) => {
      const selected = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      return [selected, ...rest];
    });
  };

  // Financial Calculations
  const numPrice = Number(price) || 0;
  const commissionRate = 0.10;
  const commissionAmount = Math.round(numPrice * commissionRate);
  const isFreeShippingForBuyer = numPrice >= FREE_SHIPPING_THRESHOLD;
  const netEarnings = Math.max(0, numPrice - commissionAmount);

  // Condition Theme
  const conditionKey = resolveConditionKey(condition);
  const activeConditionTheme = CONDITION_THEMES[conditionKey];

  // Wizard Step Validation
  const validateStep1 = () => {
    if (photos.length === 0) {
      setFormError('Lütfen ürününüz için en az 1 adet fotoğraf ekleyin.');
      return false;
    }
    if (!title.trim()) {
      setFormError('Lütfen bir ilan başlığı girin.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const validateStep2 = () => {
    if (!numPrice || numPrice <= 0) {
      setFormError('Lütfen geçerli bir satış fiyatı girin.');
      return false;
    }
    if (!description.trim()) {
      setFormError('Lütfen ürünün kondisyonu ve detayları hakkında kısa bir açıklama yazın.');
      return false;
    }
    if (hasFlaws && !flawDetails.trim()) {
      setFormError('Lütfen ürününüzdeki kusuru (leke, yırtık vb.) kısaca açıklayın.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (validateStep1()) setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validateStep2()) setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    setFormError(null);
    if (currentStep === 3) setCurrentStep(2);
    else if (currentStep === 2) setCurrentStep(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validateStep1()) {
      setCurrentStep(1);
      return;
    }
    if (!validateStep2()) {
      setCurrentStep(2);
      return;
    }

    if (!conditionConfirmed) {
      setFormError('Lütfen 48 Saat Havuz Hesap Güvencesini kabul ettiğinizi onaylayın.');
      return;
    }

    setIsPublishing(true);

    const catLabels: Record<ProductCategory, string> = {
      giyim: 'Giyim & Vintage',
      kadin: 'Kadın Giyim',
      erkek: 'Erkek Giyim',
      cocuk: 'Çocuk & Bebek',
      ayakkabi: 'Ayakkabı',
      canta_aksesuar: 'Çanta & Aksesuar',
      elektronik: 'Teknoloji & Analog',
      ev_yasam: 'Ev & Yaşam & Antika',
    };

    const cleanYear = eraOrYear.trim() || '2024';
    const cleanBrand = (brand.trim() || 'ELDE').split(' ')[0].toUpperCase();
    const passportCode = `EV-${cleanYear.replace(/\D/g, '') || '24'}-${cleanBrand}`;

    const newProd: Product = {
      id: `prod-user-${Date.now()}`,
      title: title.trim(),
      category,
      categoryLabel: catLabels[category] || 'İkinci El',
      price: numPrice,
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      stock: stock || 1,
      condition,
      conditionType: conditionKey,
      size: size.trim() || undefined,
      passportCode: hasPassport ? passportCode : undefined,
      brand: brand.trim() || 'Özel Parça',
      description: description.trim(),
      images: [...photos],
      conditionChecklist: {
        hasTag,
        hasFlaws,
        flawDetails: hasFlaws ? flawDetails.trim() : undefined,
        isCleanAndOdorFree,
        isRepaired,
      },
      seller: {
        id: currentUser?.id || `seller-semih-store`,
        name: currentUser?.name || 'Semih Akkoyun',
        email: currentUser?.email || sellerEmail,
        avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
        rating: currentUser?.rating || 5.0,
        salesCount: currentUser?.successfulSales || 16,
        location: currentUser?.city || `${originCity.trim() ? originCity.split(',')[0] : 'Eskişehir'}, Türkiye`,
        conditionAccuracyRate: 99,
      },
      story: hasPassport ? {
        eraOrYear: eraOrYear.trim() || 'Vintage',
        originCity: originCity.trim() || 'Türkiye',
        memoryQuote: memoryQuote.trim() || 'Özenle saklanmış hatıra parçası.',
        storyDetail: description.trim(),
        sellerFarewell: sellerFarewell.trim() || 'Yeni sahibine mutluluk getirmesi dileğiyle.',
        travelBadge: `📜 ${eraOrYear.trim() || 'Vintage'} Hatırası`,
      } : undefined,
      ecoSavings: {
        co2Kg: Number((numPrice * 0.018).toFixed(1)) || 12.0,
        waterLiters: Math.round(numPrice * 4.2) || 2800,
      },
      shippingFee: isFreeShippingForBuyer ? 0 : STANDARD_SHIPPING_FEE,
      views: 1,
      likes: 0,
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      onAddProduct(newProd);
      setIsPublishing(false);
      setIsPublished(true);
      setTimeout(() => {
        setIsPublished(false);
        onClose();
      }, 1400);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1917]/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF8F5] w-full max-w-2xl rounded-3xl shadow-2xl border border-[#E8E2D8] overflow-hidden my-auto max-h-[94vh] flex flex-col relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* TOP BAR */}
        <div className="bg-[#1C1917] text-white px-4 sm:px-6 py-3.5 flex items-center justify-between border-b border-[#2C2622] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 sm:p-2 rounded-xl bg-[#9E4424] text-white shadow-xs">
              <Store className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base tracking-tight text-white">
                Yeni İlan Ver
              </h3>
              <p className="text-[10px] sm:text-[11px] text-stone-300 font-sans">
                {currentUser?.name || 'Semih Akkoyun'} • 48 Saat Havuz Hesap Güvencesi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center bg-stone-800/80 p-0.5 rounded-xl border border-stone-700 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  activeTab === 'edit'
                    ? 'bg-[#9E4424] text-white font-bold shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                Form
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  activeTab === 'preview'
                    ? 'bg-[#9E4424] text-white font-bold shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                Önizleme
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-white hover:bg-stone-800 rounded-full transition-colors cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* STEP PROGRESS INDICATOR (3-Step Wizard) */}
        {activeTab === 'edit' && !isPublished && (
          <div className="bg-white border-b border-[#EAE4D9] px-4 sm:px-6 py-2.5 shrink-0">
            <div className="flex items-center justify-between max-w-md mx-auto">
              <div 
                onClick={() => setCurrentStep(1)} 
                className={`flex items-center gap-1.5 cursor-pointer transition-colors ${
                  currentStep === 1 ? 'text-[#9E4424] font-bold' : currentStep > 1 ? 'text-emerald-700 font-semibold' : 'text-stone-400'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  currentStep === 1 ? 'bg-[#9E4424] text-white' : currentStep > 1 ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                }`}>
                  {currentStep > 1 ? '✓' : '1'}
                </span>
                <span className="text-[11px] sm:text-xs">Temel Bilgiler</span>
              </div>

              <div className="w-8 h-0.5 bg-stone-200" />

              <div 
                onClick={() => { if (validateStep1()) setCurrentStep(2); }} 
                className={`flex items-center gap-1.5 cursor-pointer transition-colors ${
                  currentStep === 2 ? 'text-[#9E4424] font-bold' : currentStep > 2 ? 'text-emerald-700 font-semibold' : 'text-stone-400'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  currentStep === 2 ? 'bg-[#9E4424] text-white' : currentStep > 2 ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                }`}>
                  {currentStep > 2 ? '✓' : '2'}
                </span>
                <span className="text-[11px] sm:text-xs">Kondisyon & Fiyat</span>
              </div>

              <div className="w-8 h-0.5 bg-stone-200" />

              <div 
                onClick={() => { if (validateStep1() && validateStep2()) setCurrentStep(3); }} 
                className={`flex items-center gap-1.5 cursor-pointer transition-colors ${
                  currentStep === 3 ? 'text-[#9E4424] font-bold' : 'text-stone-400'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  currentStep === 3 ? 'bg-[#9E4424] text-white' : 'bg-stone-200 text-stone-600'
                }`}>
                  3
                </span>
                <span className="text-[11px] sm:text-xs">Pasaport & Onay</span>
              </div>
            </div>
          </div>
        )}

        {/* BODY AREA */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6">
          
          {/* Published Success Overlay */}
          {isPublished && (
            <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 space-y-2 animate-in zoom-in-95">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h4 className="font-serif font-bold text-lg">İlanınız Başarıyla Yayında!</h4>
              <p className="text-xs text-emerald-800 max-w-sm mx-auto">
                Eşyanız vitrine ve mağazanıza eklendi. Alıcılar Havuz Hesap güvencesiyle satın alabilir.
              </p>
            </div>
          )}

          {/* Form Error Alert */}
          {formError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {activeTab === 'preview' ? (
            /* REAL PREVIEW CARD */
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div>
                  <h4 className="font-serif font-bold text-base text-stone-900">Vitrin Kartı Önizlemesi</h4>
                  <p className="text-xs text-stone-500">Alıcıların anasayfada ve mağazanızda göreceği canlı görünüm</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition-colors cursor-pointer"
                >
                  ← Forma Dön
                </button>
              </div>

              {photos.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-stone-300 p-6 space-y-2">
                  <ImageIcon className="w-10 h-10 text-stone-300 mx-auto" />
                  <p className="text-sm font-semibold text-stone-700">Henüz fotoğraf yüklenmedi</p>
                  <p className="text-xs text-stone-400">Önizleme için önce forma dönüp en az 1 fotoğraf yükleyin.</p>
                </div>
              ) : (
                <div className="max-w-sm mx-auto bg-white rounded-2xl border-2 border-stone-200 overflow-hidden shadow-lg">
                  <div className="relative aspect-square w-full bg-stone-100 overflow-hidden">
                    <img src={photos[0]} alt={title || 'Ürün'} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${activeConditionTheme.badgeBgClass} ${activeConditionTheme.badgeTextClass} border ${activeConditionTheme.badgeBorderClass}`}>
                        {condition}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span className="font-bold text-[#8C3F23] uppercase">{brand || 'Özel Parça'}</span>
                      <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {originCity || 'Eskişehir'}</span>
                    </div>

                    <h4 className="font-serif font-bold text-sm text-stone-900 line-clamp-1">{title || 'İlan Başlığı'}</h4>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-base font-extrabold text-stone-950 font-sans">
                        {numPrice > 0 ? `${numPrice.toLocaleString('tr-TR')} TL` : 'Fiyat Belirtilmedi'}
                      </span>
                      <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                        {isFreeShippingForBuyer ? 'Ücretsiz Kargo' : '+Kargo'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* 3-STEP WIZARD FORM */
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* ================= STEP 1: FOTOĞRAFLAR & TEMEL BİLGİLER ================= */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Fotoğraflar */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E2D8] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif font-bold text-sm text-[#1C1917] flex items-center gap-1.5">
                        <span>📸 Fotoğraflar (En az 1 adet) *</span>
                      </h4>
                      <span className="text-xs font-semibold text-stone-500">{photos.length} / 8</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                      {photos.map((photoUrl, idx) => (
                        <div
                          key={idx}
                          className="group relative aspect-square rounded-xl overflow-hidden border-2 border-stone-200 bg-stone-100 shadow-xs"
                        >
                          <img src={photoUrl} alt="" className="w-full h-full object-cover" />
                          {idx === 0 && (
                            <div className="absolute top-1 left-1 bg-[#9E4424] text-white text-[8px] font-bold px-1.5 py-0.2 rounded shadow-xs">
                              Kapak
                            </div>
                          )}
                          <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetCoverPhoto(idx)}
                                className="p-1 px-1.5 rounded bg-white text-stone-800 text-[9px] font-bold cursor-pointer"
                              >
                                Kapak
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              className="p-1.5 rounded bg-rose-600 text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {photos.length < 8 && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="aspect-square rounded-xl border-2 border-dashed border-stone-300 hover:border-[#9E4424] bg-[#FAF8F5] hover:bg-white transition-all flex flex-col items-center justify-center gap-1 text-stone-600 hover:text-[#9E4424] cursor-pointer p-2 text-center"
                        >
                          <Upload className="w-5 h-5 text-[#9E4424]" />
                          <span className="text-[11px] font-bold">Fotoğraf Ekle</span>
                        </button>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {/* URL Link */}
                    <div className="pt-1">
                      {!showUrlField ? (
                        <button
                          type="button"
                          onClick={() => setShowUrlField(true)}
                          className="text-[11px] text-[#9E4424] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <LinkIcon className="w-3 h-3" />
                          <span>Web linki (URL) ile fotoğraf ekle</span>
                        </button>
                      ) : (
                        <div className="flex gap-2 items-center bg-[#FAF8F5] p-2 rounded-xl border border-stone-200">
                          <input
                            type="url"
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            placeholder="https://..."
                            className="flex-1 text-xs p-1.5 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9E4424]"
                          />
                          <button
                            type="button"
                            onClick={handleAddPhotoByUrl}
                            className="px-2.5 py-1.5 bg-[#9E4424] text-white text-xs font-bold rounded-lg cursor-pointer"
                          >
                            Ekle
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowUrlField(false)}
                            className="p-1 text-stone-400 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Temel Bilgiler */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E2D8] space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-stone-800 block mb-1">
                        İlan Başlığı *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn: 90'lar Orijinal Levi's 501 Kot Pantolon"
                        className="w-full text-xs sm:text-sm p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424] focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Kategori *
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as ProductCategory)}
                          className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                        >
                          <option value="kadin">Kadın Giyim</option>
                          <option value="erkek">Erkek Giyim</option>
                          <option value="canta_aksesuar">Çanta & Aksesuar</option>
                          <option value="ayakkabi">Ayakkabı</option>
                          <option value="elektronik">Teknoloji & Analog</option>
                          <option value="ev_yasam">Ev & Yaşam & Antika</option>
                          <option value="cocuk">Çocuk & Bebek</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Marka
                        </label>
                        <input
                          type="text"
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          placeholder="Örn: Zara, Levi's, Sony..."
                          className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Beden / Ebat
                        </label>
                        <input
                          type="text"
                          value={size}
                          onChange={(e) => setSize(e.target.value)}
                          placeholder="S, M, L, 38..."
                          className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Stok Adedi
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setStock(Math.max(1, stock - 1))}
                            className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 font-bold flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={stock}
                            onChange={(e) => setStock(Math.max(1, Number(e.target.value)))}
                            className="w-12 text-center font-bold text-xs p-1.5 bg-[#FAF8F5] border border-stone-300 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => setStock(stock + 1)}
                            className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 font-bold flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step 1 Actions */}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-6 py-3 rounded-xl bg-[#9E4424] hover:bg-[#85361A] text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md active:scale-95"
                    >
                      <span>2. Adıma Geç (Kondisyon & Fiyat)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ================= STEP 2: KONDİSYON, KUSUR KONTROLÜ & FİYAT ================= */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Kondisyon Seçimi */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E2D8] space-y-3">
                    <label className="text-xs font-bold text-stone-800 block">
                      Eşya Kondisyonu *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { val: 'Kusursuz (Yeni Gibi)' as ProductCondition, label: '🟢 Kusursuz', desc: 'Etiketli / 1-2 kez giyilmiş' },
                        { val: 'Çok İyi (Az Kullanılmış)' as ProductCondition, label: '🟡 Çok İyi', desc: 'Tertemiz, deformasyonsuz' },
                        { val: 'İyi (Yaşanmışlık İzi Var)' as ProductCondition, label: '🟠 İyi / Patinalı', desc: 'Hafif kullanım izi var' },
                        { val: 'Vintage / Koleksiyonluk' as ProductCondition, label: '🟣 Vintage', desc: 'Dönemine has koleksiyonluk' },
                      ].map((c) => (
                        <div
                          key={c.val}
                          onClick={() => setCondition(c.val)}
                          className={`p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                            condition === c.val
                              ? 'border-[#9E4424] bg-[#FAF5EE] font-bold text-[#1C1917] ring-1 ring-[#9E4424]'
                              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                          }`}
                        >
                          <div className="text-xs">{c.label}</div>
                          <div className="text-[10px] text-stone-500">{c.desc}</div>
                        </div>
                      ))}
                    </div>

                    {/* Kusur Beyanı */}
                    <div className="pt-2">
                      <label className="flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer bg-[#FAF8F5] border-stone-200">
                        <input
                          type="checkbox"
                          checked={hasFlaws}
                          onChange={(e) => setHasFlaws(e.target.checked)}
                          className="w-4 h-4 text-amber-600 rounded"
                        />
                        <span className="text-[11px] font-medium text-stone-700">
                          Eşyada ufak bir kusur, leke veya deformasyon var
                        </span>
                      </label>

                      {hasFlaws && (
                        <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
                          <label className="text-[11px] font-bold text-amber-900">
                            Kusur Açıklaması *
                          </label>
                          <input
                            type="text"
                            required={hasFlaws}
                            value={flawDetails}
                            onChange={(e) => setFlawDetails(e.target.value)}
                            placeholder="Örn: Fermuarında hafif takılma var..."
                            className="w-full text-xs p-2 bg-white border border-amber-300 rounded-lg"
                          />
                        </div>
                      )}
                    </div>

                    {/* Açıklama */}
                    <div className="pt-1">
                      <label className="text-xs font-semibold text-stone-800 block mb-1">
                        Ürün Açıklaması *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Kumaşı, rengi ve genel durumu hakkında bilgi verin..."
                        className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                      />
                    </div>
                  </div>

                  {/* Fiyatlandırma */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E2D8] space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Satış Fiyatı (TL) *
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            required
                            min={10}
                            value={price}
                            onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder="450"
                            className="w-full text-sm font-bold p-2.5 pl-7 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                          />
                          <span className="absolute left-2.5 top-3 text-stone-400 font-bold">₺</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-stone-800 block mb-1">
                          Orijinal Fiyatı (Opsiyonel)
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min={10}
                            value={originalPrice}
                            onChange={(e) => setOriginalPrice(e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder="1200"
                            className="w-full text-sm p-2.5 pl-7 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424]"
                          />
                          <span className="absolute left-2.5 top-3 text-stone-400 font-bold">₺</span>
                        </div>
                      </div>
                    </div>

                    {numPrice > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                        <span className="font-semibold text-emerald-900">Hesabınıza Geçecek Net Tutar:</span>
                        <strong className="text-base text-emerald-800">{netEarnings.toLocaleString('tr-TR')} TL</strong>
                      </div>
                    )}
                  </div>

                  {/* Step 2 Actions */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold cursor-pointer"
                    >
                      ← Geri
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-6 py-3 rounded-xl bg-[#9E4424] hover:bg-[#85361A] text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md active:scale-95"
                    >
                      <span>3. Adıma Geç (Pasaport & Onay)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ================= STEP 3: HATIRA PASAPORTU & YAYINLAMA ================= */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Hatıra Pasaportu (Opsiyonel) */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E2D8] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Feather className="w-4 h-4 text-[#9E4424]" />
                        <h4 className="font-serif font-bold text-sm text-[#1C1917]">
                          Hafıza Pasaportu Ekle (Opsiyonel)
                        </h4>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasPassport}
                          onChange={(e) => setHasPassport(e.target.checked)}
                          className="w-4 h-4 accent-[#9E4424] rounded"
                        />
                        <span className="text-xs text-stone-600 font-semibold">Aktif Et</span>
                      </label>
                    </div>

                    {hasPassport ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-100">
                        <div>
                          <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                            Dönem / Yıl
                          </label>
                          <input
                            type="text"
                            value={eraOrYear}
                            onChange={(e) => setEraOrYear(e.target.value)}
                            placeholder="Örn: 90'lar, 2012"
                            className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                            Satın Alındığı Şehir
                          </label>
                          <input
                            type="text"
                            value={originCity}
                            onChange={(e) => setOriginCity(e.target.value)}
                            placeholder="Örn: Eskişehir, Kadıköy"
                            className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                            Kısa Hatıra / Veda Notu
                          </label>
                          <input
                            type="text"
                            value={memoryQuote}
                            onChange={(e) => setMemoryQuote(e.target.value)}
                            placeholder="Örn: Çok severek korundu, yeni sahibine uğur getirsin..."
                            className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl"
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500">
                        Eşyanızın hatırasını paylaşarak alıcılarla duygusal bağ kurabilir ve ilanınızı öne çıkarabilirsiniz.
                      </p>
                    )}
                  </div>

                  {/* 48 Saat Havuz Hesap Güvencesi Onayı (Madde 7 & 4 Zorunluluğu) */}
                  <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={conditionConfirmed}
                        onChange={(e) => setConditionConfirmed(e.target.checked)}
                        className="mt-0.5 w-4 h-4 text-[#9E4424] rounded"
                      />
                      <span className="text-[11px] text-emerald-950 leading-relaxed">
                        <strong>48 Saat Havuz Hesap Korumasını Onaylıyorum:</strong> İlanda beyan ettiğim kondisyon alıcıya ulaştığında uyuşmazsa alıcı koşulsuz iade hakkına sahiptir. Doğru beyanlar Satıcı Kondisyon Skorumu (%99+) korur.
                      </span>
                    </label>
                  </div>

                  {/* Step 3 Actions */}
                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold cursor-pointer"
                    >
                      ← Geri
                    </button>

                    <button
                      type="submit"
                      disabled={isPublishing}
                      className="flex-1 py-3 px-6 rounded-xl bg-[#9E4424] hover:bg-[#85361A] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isPublishing ? (
                        <span>İlanınız Yayınlanıyor...</span>
                      ) : (
                        <>
                          <span>İlanı Vitrine Çıkar</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

            </form>
          )}

        </div>
      </div>
    </div>
  );
};

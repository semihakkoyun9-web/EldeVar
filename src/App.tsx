/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { DesktopHeader } from './components/DesktopHeader';
import { DesktopSidebar } from './components/DesktopSidebar';
import { BottomNav, TabType } from './components/BottomNav';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartView } from './components/CartView';
import { FavoritesView } from './components/FavoritesView';
import { MenuView } from './components/MenuView';
import { CheckoutModal } from './components/CheckoutModal';
import { SellerAddProductModal } from './components/SellerAddProductModal';
import { CategoriesModal } from './components/CategoriesModal';
import { ConditionFrameSelector } from './components/ConditionFrameSelector';
import { StandardFilterBar, StandardFilters } from './components/StandardFilterBar';
import { StoryPassportViewer } from './components/StoryPassportViewer';
import { CategoriesView } from './components/CategoriesView';
import { HomeBottomSection } from './components/HomeBottomSection';
import { WantedItemsView } from './components/WantedItemsView';
import { CookieBanner } from './components/CookieBanner';
import { ContactModal } from './components/ContactModal';
import { FaqModal } from './components/FaqModal';
import { MakeOfferModal } from './components/MakeOfferModal';
import { MemoryBoxModal } from './components/MemoryBoxModal';
import { AuthModal } from './components/AuthModal';
import { AdminPasswordPromptModal } from './components/AdminPasswordPromptModal';
import { AdminProductManagerModal } from './components/AdminProductManagerModal';

import { Product, ProductCategory, CartItem, Coupon, Order, NotificationItem, UserPreferences, ProductVariation, WantedItem, WantedOffer, ProductOffer, KeepsakeItem, AuthUser } from './types';
import { INITIAL_PRODUCTS, AVAILABLE_COUPONS, STANDARD_SIZES, STANDARD_BRANDS, INITIAL_OFFERS, INITIAL_KEEPSAKES } from './data/mockData';
import { INITIAL_WANTED_ITEMS } from './data/mockWantedData';
import { ConditionKey, resolveConditionKey } from './utils/conditionTheme';
import { Sparkles, X, BookOpen, Feather, LayoutGrid, Grid3X3, ArrowUpDown, Compass, ArrowRight, ChevronRight, Search, Plus, ShieldCheck, Leaf } from 'lucide-react';
import { WordPressBridge } from './services/wpBridge';
import {
  fetchFirebaseOrders,
  fetchFirebaseProducts,
  fetchFirebaseWantedItems,
  firebaseAuth,
  getOrCreateUserProfile,
  logoutFirebaseUser,
  onAuthStateChanged,
  saveFirebaseOrder,
  saveFirebaseProduct,
  saveFirebaseWantedItem,
} from './services/firebase';

function getInitialStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    const parsed: unknown = JSON.parse(item);
    // Lists are consumed with array methods throughout the app. Ignore stale
    // values with the wrong top-level shape instead of crashing during render.
    if (Array.isArray(fallback)) return (Array.isArray(parsed) ? parsed : fallback) as T;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSavedProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string' && typeof value.title === 'string' &&
    typeof value.price === 'number' && Array.isArray(value.images) &&
    isRecord(value.seller) && isRecord(value.ecoSavings);
}

function setStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }
}

export default function App() {
  // Desktop grid columns preference (3 or 4 columns)
  const [desktopCols, setDesktopCols] = useState<3 | 4>(3);

  // Products Catalog (with LocalStorage)
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = getInitialStorage<Product[]>('eldevar_products_v12_collectibles', []);
    if (saved && saved.length > 0) {
      const userCustom = saved.filter(
        (p) => isSavedProduct(p) &&
          (p.id.startsWith('prod-user-') || p.id.startsWith('custom-deal-'))
      );
      return [...userCustom, ...INITIAL_PRODUCTS];
    }
    const oldSaved = getInitialStorage<Product[]>('eldevar_products_v10_perspectives', []);
    const userCustomProducts = oldSaved.filter(
      (p) => isSavedProduct(p) &&
        (p.id.startsWith('prod-user-') || p.id.startsWith('custom-deal-'))
    );
    return [...userCustomProducts, ...INITIAL_PRODUCTS];
  });

  // Standard Filters State
  const [standardFilters, setStandardFilters] = useState<StandardFilters>({
    category: 'all',
    size: 'all',
    brand: 'all',
    priceRange: 'all',
    sortBy: 'newest',
  });

  // Condition Frame Filter State (Dynamic frame coloring feature)
  const [selectedCondition, setSelectedCondition] = useState<ConditionKey | 'all'>('all');

  // Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Signature Feature: Memory Passport Modal
  const [selectedPassportProduct, setSelectedPassportProduct] = useState<Product | null>(null);

  // Navigation
  const [activeTab, setActiveTab] = useState<TabType>('home');

  // Favorites (with LocalStorage)
  const [favorites, setFavorites] = useState<string[]>(() =>
    getInitialStorage('eldevar_favorites', ['prod-1', 'prod-6', 'prod-3'])
  );

  // Cart (with LocalStorage)
  const [cart, setCart] = useState<CartItem[]>(() =>
    getInitialStorage('eldevar_cart', [
      {
        product: INITIAL_PRODUCTS[0], // Vintage Leather Bomber
        selectedVariation: INITIAL_PRODUCTS[0].variations?.[0],
        quantity: 1,
      },
    ])
  );
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Firebase Authentication is the source of truth for signed-in accounts.
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const customerEmail = currentUser?.email || 'misafir@eldevar.com';
  const sellerEmail = currentUser?.email || 'semihakkoyun9@gmail.com';

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTriggerReason, setAuthTriggerReason] = useState<'create_listing' | 'general' | 'offer' | 'memory_box'>('general');
  const [pendingActionAfterAuth, setPendingActionAfterAuth] = useState<((user: AuthUser) => void) | null>(null);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `✨ Hoş Geldiniz, ${user.name}!`,
        message: 'EldeVar hesabınızla başarıyla oturum açtınız. Artık ilan verebilir ve eşya hatıralarını saklayabilirsiniz.',
        time: 'Şimdi',
        read: false,
        type: 'system',
      },
      ...prev,
    ]);
    if (pendingActionAfterAuth) {
      const act = pendingActionAfterAuth;
      setPendingActionAfterAuth(null);
      act(user);
    }
  };

  const handleLogout = async () => {
    await logoutFirebaseUser();
    setCurrentUser(null);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: '👋 Güvenli Çıkış Yapıldı',
        message: 'Oturumunuz başarıyla kapatıldı. Misafir modundasınız.',
        time: 'Şimdi',
        read: false,
        type: 'system',
      },
      ...prev,
    ]);
  };

  const handleOpenSellerModalGuarded = () => {
    if (!currentUser) {
      setAuthTriggerReason('create_listing');
      setPendingActionAfterAuth(() => () => setIsSellerModalOpen(true));
      setIsAuthModalOpen(true);
      return;
    }
    setIsSellerModalOpen(true);
  };

  // Orders belong to the signed-in Firebase account.
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!firebaseAuth) return;
    return onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setOrders([]);
        return;
      }
      try {
        setCurrentUser(await getOrCreateUserProfile(firebaseUser));
      } catch (error) {
        console.error('Firebase profile could not be loaded:', error);
      }
    });
  }, []);

  // Kurumsal & Yasal Modallar (Kural 7, 8 ve Dokan)
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const [globalLegalModal, setGlobalLegalModal] = useState<string | null>(null);

  // Offers State (Pazarlık & Fiyat Teklifleri)
  const [offers, setOffers] = useState<ProductOffer[]>(() =>
    getInitialStorage('eldevar_product_offers', INITIAL_OFFERS)
  );
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerTargetProduct, setOfferTargetProduct] = useState<Product | null>(null);

  // Keepsakes State (Hatıra Kutusu & Emanet Sandığı - Fiyatsız)
  const [keepsakes, setKeepsakes] = useState<KeepsakeItem[]>(() =>
    getInitialStorage('eldevar_keepsakes', INITIAL_KEEPSAKES)
  );
  const [isMemoryBoxOpen, setIsMemoryBoxOpen] = useState(false);

  // Wanted Items Feature (with LocalStorage)
  const [wantedItems, setWantedItems] = useState<WantedItem[]>(() =>
    getInitialStorage('eldevar_wanted_items', INITIAL_WANTED_ITEMS)
  );

  // Admin Panel Secret Access (7 clicks + Password verification)
  const [isAdminPasswordModalOpen, setIsAdminPasswordModalOpen] = useState(false);
  const [isAdminProductManagerOpen, setIsAdminProductManagerOpen] = useState(false);

  // Sync to LocalStorage
  useEffect(() => {
    setStorage('eldevar_products_v12_collectibles', products);
    setStorage('eldevar_products', products);
  }, [products]);

  useEffect(() => {
    setStorage('eldevar_cart', cart);
  }, [cart]);

  useEffect(() => {
    if (!currentUser) {
      setOrders([]);
      return;
    }
    fetchFirebaseOrders(currentUser.id)
      .then(setOrders)
      .catch((error) => console.error('Firebase orders could not be loaded:', error));
  }, [currentUser?.id]);

  useEffect(() => {
    setStorage('eldevar_favorites', favorites);
  }, [favorites]);

  useEffect(() => {
    setStorage('eldevar_product_offers', offers);
  }, [offers]);

  useEffect(() => {
    setStorage('eldevar_keepsakes', keepsakes);
  }, [keepsakes]);

  useEffect(() => {
    setStorage('eldevar_wanted_items', wantedItems);
  }, [wantedItems]);

  // Sync with WordPress REST API if running in WordPress environment
  useEffect(() => {
    if (WordPressBridge.isWordPress()) {
      WordPressBridge.fetchProducts().then((wpProducts) => {
        if (wpProducts && wpProducts.length > 0) {
          setProducts(wpProducts);
        }
      });
      WordPressBridge.fetchWantedItems().then((wpWanted) => {
        if (wpWanted && wpWanted.length > 0) {
          setWantedItems(wpWanted);
        }
      });
    }
    fetchFirebaseProducts()
      .then((remoteProducts) => {
        if (remoteProducts?.length) {
          setProducts((localProducts) => {
            const merged = new Map(localProducts.map((product) => [product.id, product]));
            remoteProducts.forEach((product) => merged.set(product.id, product));
            return [...merged.values()];
          });
        }
      })
      .catch((error) => console.error('Firebase products could not be loaded:', error));
    fetchFirebaseWantedItems()
      .then((remoteWantedItems) => {
        if (remoteWantedItems?.length) {
          setWantedItems((localItems) => {
            const merged = new Map(localItems.map((item) => [item.id, item]));
            remoteWantedItems.forEach((item) => merged.set(item.id, item));
            return [...merged.values()];
          });
        }
      })
      .catch((error) => console.error('Firebase wanted items could not be loaded:', error));
  }, []);

  // User Preferences
  const [preferences, setPreferences] = useState<UserPreferences>({
    clothingSize: 'M',
    shoeSize: '41',
    favoriteBrands: ["Levi's", 'Schott NYC', 'Sony', 'Yashica'],
    preferredCategories: ['giyim', 'elektronik'],
  });

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'EldeVar’a Hoş Geldiniz',
      message: 'Her eşyanın bir geçmişi, her alışverişin bir hikâyesi var. Keşfetmeye başlayın.',
      time: 'Şimdi',
      read: false,
      type: 'system',
    },
    {
      id: 'notif-2',
      title: 'Ücretsiz Kargo Ayrıcalığı',
      message: '750 TL ve üzeri siparişlerinizde sigortalı kargo tamamen ücretsiz.',
      time: '1 saat önce',
      read: true,
      type: 'system',
    },
  ]);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] = useState(false);

  const handleAddWantedItem = (newItem: WantedItem, authenticatedUser?: AuthUser) => {
    const owner = currentUser || authenticatedUser;
    if (!owner) {
      setPendingActionAfterAuth(() => (user: AuthUser) => handleAddWantedItem(newItem, user));
      setIsAuthModalOpen(true);
      return;
    }
    const ownedItem: WantedItem = {
      ...newItem,
      buyer: {
        ...newItem.buyer,
        id: owner.id,
        name: owner.name,
        city: owner.city || newItem.buyer.city,
      },
    };
    setWantedItems((prev) => [ownedItem, ...prev]);
    saveFirebaseWantedItem(ownedItem, owner.id).catch((error) => {
      console.error('Firebase wanted item could not be saved:', error);
      setNotifications((previous) => [{
        id: `notif-${Date.now()}`,
        title: 'Arama ilanı kaydedilemedi',
        message: 'İlan bu tarayıcıda görünüyor ancak Firestore bağlantısı başarısız oldu.',
        time: 'Şimdi', read: false, type: 'system',
      }, ...previous]);
    });
    if (WordPressBridge.isWordPress() && !firebaseAuth) {
      WordPressBridge.createWantedItem(ownedItem);
    }
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: '✨ Arama İlanınız Yayınlandı!',
        message: `"${newItem.title}" için arama ilanı açıldı. Evinde bu eşyayı saklayan satıcılar teklif verdiğinde bilgilendirileceksiniz.`,
        time: 'Şimdi',
        read: false,
        type: 'system',
      },
      ...prev,
    ]);
  };

  const handleInstantBuyFromOffer = (wantedItem: WantedItem, offer: WantedOffer) => {
    const agreedProduct: Product = {
      id: `custom-deal-${Date.now()}`,
      title: `${wantedItem.title} (Özel Anlaşmalı Satış)`,
      category: wantedItem.category,
      categoryLabel: wantedItem.categoryLabel,
      price: offer.offerPrice,
      condition: offer.productCondition,
      brand: wantedItem.brand || 'Özel Koleksiyon',
      description: `${offer.description} (Güvenlik Kodu: ${offer.verificationCode} - %100 EldeVar Havuz Hesap Korumalı Özel Anlaşma)`,
      images: offer.photos && offer.photos.length > 0 ? offer.photos : wantedItem.sampleImages,
      seller: {
        id: offer.sellerId,
        name: offer.sellerName,
        email: 'satici@eldevar.com',
        avatar: offer.sellerAvatar,
        rating: offer.sellerRating,
        salesCount: 15,
        location: offer.sellerLocation,
      },
      ecoSavings: {
        co2Kg: 9.2,
        waterLiters: 1600,
      },
      shippingFee: 0,
      views: 1,
      likes: 1,
      createdAt: 'Bugün',
    };

    handleAddToCart(agreedProduct);
    setActiveTab('cart');

    setWantedItems((prev) =>
      prev.map((item) =>
        item.id === wantedItem.id ? { ...item, status: 'deal_made' as const } : item
      )
    );

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: '🤝 Özel Güvenli İlan Oluşturuldu!',
        message: `${offer.sellerName} ile ${offer.offerPrice} TL fiyatta anlaştınız. Ürün sepetinize eklendi, Havuz Hesap korumasıyla siparişinizi güvenle tamamlayabilirsiniz.`,
        time: 'Az önce',
        read: false,
        type: 'offer',
      },
      ...prev,
    ]);
  };

  // Toggle Favorite
  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Add To Cart (with variation fallback)
  const handleAddToCart = (product: Product, variation?: ProductVariation) => {
    const effectiveVariation =
      variation ||
      (product.isVariable && product.variations && product.variations.length > 0
        ? product.variations[0]
        : undefined);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedVariation?.id === effectiveVariation?.id
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        return [...prev, { product, selectedVariation: effectiveVariation, quantity: 1 }];
      }
    });

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Sepete Eklendi',
      message: `"${product.title}" sepetinize eklendi.`,
      time: 'Yeni',
      read: false,
      type: 'system',
    };
    setNotifications((n) => [newNotif, ...n]);
  };

  // Delete User Product
  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    setFavorites((prev) => prev.filter((id) => id !== productId));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'İlan Kaldırıldı',
        message: 'İlanınız başarıyla mağazanızdan ve vitrinden kaldırıldı.',
        time: 'Şimdi',
        read: false,
        type: 'vendor',
      },
      ...prev,
    ]);
  };

  // Buy Now (Direct to checkout)
  const handleBuyNow = (product: Product, variation?: ProductVariation) => {
    handleAddToCart(product, variation);
    setIsCheckoutModalOpen(true);
  };

  // Cart quantity update
  const handleUpdateQuantity = (index: number, newQty: number) => {
    if (newQty < 1) return;
    setCart((prev) => {
      const updated = [...prev];
      updated[index].quantity = newQty;
      return updated;
    });
  };

  // Cart item remove
  const handleRemoveItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  // Apply Coupon
  const handleApplyCoupon = (code: string): { success: boolean; message: string } => {
    const found = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === code.toUpperCase());
    if (!found) {
      return { success: false, message: 'Geçersiz kupon kodu. ELDEVAR10 deneyebilirsiniz.' };
    }

    const currentSubtotal = cart.reduce((acc, item) => {
      const price = item.selectedVariation ? item.selectedVariation.price : item.product.price;
      return acc + price * item.quantity;
    }, 0);

    if (currentSubtotal < found.minSpend) {
      return {
        success: false,
        message: `Bu kupon en az ${found.minSpend} TL alışverişlerde geçerlidir.`,
      };
    }

    setAppliedCoupon(found);
    return { success: true, message: `"${found.code}" kuponu başarıyla uygulandı!` };
  };

  // Add Product by Seller
  const handleAddVendorProduct = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
    if (currentUser) {
      saveFirebaseProduct(newProd, currentUser.id).catch((error) => {
        console.error('Firebase product could not be saved:', error);
        setNotifications((previous) => [{
          id: `notif-${Date.now()}`,
          title: 'Ürün kaydedilemedi',
          message: 'Ürün bu tarayıcıda görünüyor ancak Firestore bağlantısı başarısız oldu.',
          time: 'Şimdi', read: false, type: 'system',
        }, ...previous]);
      });
    } else if (WordPressBridge.isWordPress()) {
      WordPressBridge.createProduct(newProd);
    }

    const vendorNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'İlanınız Yayında',
      message: `"${newProd.title}" hatıra pasaportuyla birlikte EldeVar pazaryerinde sergileniyor.`,
      time: 'Az önce',
      read: false,
      type: 'vendor',
    };
    setNotifications((n) => [vendorNotif, ...n]);
  };

  // Order Success (Havale/EFT)
  const handleOrderSuccess = async (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedCoupon(null);
    if (currentUser) {
      saveFirebaseOrder(newOrder, currentUser.id).catch((error) => {
        console.error('Firebase order could not be saved:', error);
        setNotifications((previous) => [{
          id: `notif-${Date.now()}`,
          title: 'Sipariş kaydedilemedi',
          message: 'Sipariş bu tarayıcıda görünüyor ancak Firestore bağlantısı başarısız oldu.',
          time: 'Şimdi', read: false, type: 'system',
        }, ...previous]);
      });
    } else if (WordPressBridge.isWordPress()) {
      WordPressBridge.createOrder(newOrder);
    }

    // Satın alınan ürünleri Hatıra Kutusuna otomatik ekle (Fiyatsız, anılarıyla)
    newOrder.items.forEach((item) => {
      const p = item.product;
      const newKeepsake: KeepsakeItem = {
        id: `keep-ord-${Date.now()}-${p.id}`,
        productId: p.id,
        title: p.title,
        image: p.images[0],
        brand: p.brand,
        categoryLabel: p.categoryLabel,
        passportCode: p.passportCode,
        eraOrYear: p.story?.eraOrYear,
        originCity: p.story?.originCity,
        travelBadge: p.story?.travelBadge,
        sellerFarewell: p.story?.sellerFarewell,
        sellerName: p.seller.name,
        acquiredDate: 'Bugün',
      };
      setKeepsakes((prevKeepsakes) => [newKeepsake, ...prevKeepsakes]);
    });

    const emailNotif: NotificationItem = {
      id: `notif-ord-${Date.now()}`,
      title: `Sipariş #${newOrder.orderNumber} Alındı (Havale Bekleniyor)`,
      message: `Banka havalesi talimatları ve hatıra kartı gönderim bilgisi ${newOrder.customer.email} adresinize iletildi. Eşyalarınız Hatıra Kutunuza eklendi.`,
      time: 'Az önce',
      read: false,
      type: 'order',
    };
    setNotifications((n) => [emailNotif, ...n]);
  };

  // Offer handlers
  const handleOpenMakeOffer = (product: Product) => {
    setOfferTargetProduct(product);
    setIsOfferModalOpen(true);
  };

  const handleCreateOffer = (newOfferData: Omit<ProductOffer, 'id' | 'createdAt' | 'status'>) => {
    const newOffer: ProductOffer = {
      ...newOfferData,
      id: `offer-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOffers((prev) => [newOffer, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-offer-${Date.now()}`,
        title: '💬 Yeni Fiyat Teklifi Alındı',
        message: `${newOffer.buyerName}, "${newOffer.productTitle}" için ${newOffer.offeredPrice} TL teklif sundu (%${newOffer.discountPercentage} indirim).`,
        time: 'Az önce',
        read: false,
        type: 'offer',
      },
      ...prev,
    ]);
  };

  const handleAcceptOffer = (offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'accepted' as const } : o))
    );
  };

  const handleRejectOffer = (offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'rejected' as const } : o))
    );
  };

  const handleAddKeepsakeNote = (keepsakeId: string, note: string) => {
    setKeepsakes((prev) =>
      prev.map((k) => (k.id === keepsakeId ? { ...k, buyerPersonalNote: note } : k))
    );
  };

  // Reset all filters
  const handleResetFilters = () => {
    setStandardFilters({
      category: 'all',
      size: 'all',
      brand: 'all',
      priceRange: 'all',
      sortBy: 'newest',
    });
    setSelectedCondition('all');
    setSearchQuery('');
  };

  // Calculate condition counts
  const conditionCounts = useMemo(() => {
    const counts: Record<ConditionKey | 'all', number> = {
      all: products.length,
      yeni_gibi: 0,
      az_kullanilmis: 0,
      cok_kullanilmis: 0,
      vintage: 0,
    };
    products.forEach((p) => {
      const c = p.conditionType || resolveConditionKey(p.condition);
      counts[c] += 1;
    });
    return counts;
  }, [products]);

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory | 'all', number> = {
      all: products.length,
      giyim: 0,
      kadin: 0,
      erkek: 0,
      cocuk: 0,
      ayakkabi: 0,
      canta_aksesuar: 0,
      elektronik: 0,
      ev_yasam: 0,
    };
    products.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category] += 1;
      }
    });
    return counts;
  }, [products]);

  // Filter products by Standard Filters + Condition + Search Query
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        if (standardFilters.category !== 'all' && p.category !== standardFilters.category) {
          return false;
        }

        // Size filter
        if (standardFilters.size !== 'all') {
          const productSize = p.size || '';
          if (!productSize.toLowerCase().includes(standardFilters.size.toLowerCase())) {
            // Also check variation sizes if variable
            const hasVarMatch = p.variations?.some((v) =>
              v.size ? v.size.toLowerCase().includes(standardFilters.size.toLowerCase()) : false
            );
            if (!hasVarMatch) return false;
          }
        }

        // Brand filter
        if (standardFilters.brand !== 'all') {
          if (!p.brand.toLowerCase().includes(standardFilters.brand.toLowerCase())) {
            return false;
          }
        }

        // Price range filter
        if (standardFilters.priceRange !== 'all') {
          if (standardFilters.priceRange === '0-500' && p.price > 500) return false;
          if (standardFilters.priceRange === '500-1500' && (p.price < 500 || p.price > 1500)) return false;
          if (standardFilters.priceRange === '1500-3000' && (p.price < 1500 || p.price > 3000)) return false;
          if (standardFilters.priceRange === '3000+' && p.price < 3000) return false;
        }

        // Condition filter
        if (selectedCondition !== 'all') {
          const condKey = p.conditionType || resolveConditionKey(p.condition);
          if (condKey !== selectedCondition) return false;
        }

        // Search query filter (searches title, brand, description, and story details)
        const query = searchQuery.trim().toLowerCase();
        if (query) {
          const matches =
            p.title.toLowerCase().includes(query) ||
            p.brand.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            (p.passportCode && p.passportCode.toLowerCase().includes(query)) ||
            (p.story?.memoryQuote && p.story.memoryQuote.toLowerCase().includes(query)) ||
            (p.story?.originCity && p.story.originCity.toLowerCase().includes(query));
          if (!matches) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (standardFilters.sortBy === 'price_asc') {
          return a.price - b.price;
        }
        if (standardFilters.sortBy === 'price_desc') {
          return b.price - a.price;
        }
        if (standardFilters.sortBy === 'likes') {
          return (b.likes || 0) - (a.likes || 0);
        }
        // newest
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, standardFilters, selectedCondition, searchQuery]);

  // Favorite products list
  const favoriteProducts = useMemo(() => {
    return products.filter((p) => favorites.includes(p.id));
  }, [products, favorites]);

  // Total cart items count & subtotal
  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => {
      const price = item.selectedVariation ? item.selectedVariation.price : item.product.price;
      return acc + price * item.quantity;
    }, 0);
  }, [cart]);

  const hasActiveFilters =
    standardFilters.category !== 'all' ||
    standardFilters.size !== 'all' ||
    standardFilters.brand !== 'all' ||
    standardFilters.priceRange !== 'all' ||
    selectedCondition !== 'all' ||
    searchQuery.trim() !== '';

  // User's own products listed on platform
  const userProducts = useMemo(() => {
    return products.filter(
      (p) => p.seller.email === sellerEmail || p.id.startsWith('prod-user-')
    );
  }, [products, sellerEmail]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] flex flex-col font-sans selection:bg-[#9E4424]/15 selection:text-[#9E4424]">
      {/* 1A. DESKTOP HEADER (Visible on desktop screens) */}
      <div className="hidden xl:block">
        <DesktopHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={standardFilters.category}
          onSelectCategory={(cat) => {
            setStandardFilters((prev) => ({ ...prev, category: cat }));
          }}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          favoritesCount={favorites.length}
          cartCount={cartCount}
          cartSubtotal={cartSubtotal}
          notifications={notifications}
          onOpenSellerModal={handleOpenSellerModalGuarded}
          onOpenPassportSample={() => setSelectedPassportProduct(products[0])}
          onOpenMemoryBox={() => setIsMemoryBoxOpen(true)}
          currentUser={currentUser}
          onOpenAuthModal={() => {
            setAuthTriggerReason('general');
            setIsAuthModalOpen(true);
          }}
        />
      </div>

      {/* 1B. MOBILE TOP BAR (Visible on mobile screens) */}
      <div className="xl:hidden">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={standardFilters.category}
          onSelectCategory={(cat) => {
            setStandardFilters((prev) => ({ ...prev, category: cat }));
          }}
          notifications={notifications}
          onOpenCategoriesModal={() => setIsCategoriesModalOpen(true)}
          onNavigateHome={() => setActiveTab('home')}
          onNavigateFavorites={() => setActiveTab('favorites')}
          onNavigateCart={() => setActiveTab('cart')}
          onNavigateMenu={() => setActiveTab('menu')}
          onOpenAuthModal={() => {
            setAuthTriggerReason('general');
            setIsAuthModalOpen(true);
          }}
          currentUser={currentUser}
          favoritesCount={favorites.length}
          cartCount={cartCount}
        />
      </div>

      {/* 2. MAIN VIEW CONTENT */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div>
            {/* ========================================================= */}
            {/* A. E-COMMERCE ANASAYFA (SADE, HIZLI & ÜRÜN ODAKLI) */}
            {/* ========================================================= */}
            <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-5 pb-28 sm:px-7 sm:py-8 sm:pb-32">
              
              <section className="relative overflow-hidden rounded-[28px] border border-[#E8DEC8] bg-[linear-gradient(120deg,#FBF7F0_0%,#F5EBDD_100%)] p-5 sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#D9C3AC]/45 sm:h-80 sm:w-80" />
                <div className="pointer-events-none absolute -right-3 -top-11 h-48 w-48 rounded-full border border-[#D9C3AC]/45 sm:h-64 sm:w-64" />
                <div className="relative grid gap-7 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-12">
                  <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#DFCBB6] bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8C3F23] sm:text-xs">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9E4424]" /> Seçilmiş vintage & koleksiyon parçaları
                    </div>
                    <h1 className="mt-4 max-w-2xl font-serif text-[30px] font-black leading-[1.07] tracking-tight text-[#1C1917] sm:text-4xl lg:text-[52px]">
                      Aradığın parça, <span className="text-[#9E4424]">bir hikâyeyle</span> burada.
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-6 text-stone-600 sm:text-base sm:leading-7">
                      Analog makinelerden zamansız tasarımlara; kondisyonu açık, geçmişi anlatılan özel ikinci el parçaları keşfet. Bulamadığın şeyi iste, elinde olanlar sana ulaşsın.
                    </p>
                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                      <button onClick={() => setActiveTab('wanted')} className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-[#9E4424] px-6 text-sm font-bold text-white shadow-md shadow-[#9E4424]/15 transition hover:bg-[#85361A] active:scale-[0.98]">
                        <Search className="h-[18px] w-[18px]" /> Bunu Arıyorum <ArrowRight className="h-4 w-4" />
                      </button>
                      <button onClick={() => document.getElementById('vitrin-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#D8C4AE] bg-white/80 px-6 text-sm font-bold text-stone-700 transition hover:bg-white">
                        Koleksiyonu keşfet <ChevronRight className="h-4 w-4 text-[#9E4424]" />
                      </button>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-stone-600">
                      <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#9E4424]" /> Güvenli ödeme</span>
                      <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4 text-[#9E4424]" /> Hatıra Pasaportu</span>
                      <span className="inline-flex items-center gap-1.5"><Leaf className="h-4 w-4 text-emerald-700" /> Daha uzun ürün ömrü</span>
                    </div>
                  </div>

                  <button onClick={() => setActiveTab('wanted')} className="group relative overflow-hidden rounded-[24px] border border-[#D9C3AC] bg-white p-5 text-left shadow-[0_14px_40px_rgba(89,53,31,0.08)] transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6 lg:max-w-md lg:justify-self-end">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#F4EBDD] text-[#8C3F23]"><Search className="h-5 w-5" /></span>
                      <span className="rounded-full bg-[#F7F1E8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#8C3F23]">Tersine pazar</span>
                    </div>
                    <span className="mt-5 block font-serif text-xl font-bold text-[#1C1917] sm:text-2xl">Listede yok mu?</span>
                    <span className="mt-2 block text-sm leading-6 text-stone-600">Aradığın model, dönem veya hikâyeyi yaz. Satıcılar ürün ve kondisyon bilgisiyle sana teklif göndersin.</span>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#9E4424]">Talep oluştur <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </button>
                </div>
              </section>

              {/* 2. VİTRİNDEKİ ÜRÜNLER (KATEGORİLER ÜST GEZİNMEDE TEK KEZ GÖSTERİLİR) */}
              <div id="vitrin-section" className="space-y-4 pt-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E2D8]">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-serif font-black text-stone-900 tracking-tight">
                      {standardFilters.category === 'all' 
                        ? 'Vitrindeki Parçalar' 
                        : `${products.find(p => p.category === standardFilters.category)?.categoryLabel || 'Kategori'} Parçaları`}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3EB] text-[#8C3F23] text-xs font-extrabold border border-[#EBD4BF]">
                      {filteredProducts.length} Ürün
                    </span>
                  </div>
                  <label className="flex h-10 items-center gap-2 self-start rounded-xl border border-[#E8DEC8] bg-white px-3 text-xs font-semibold text-stone-600 sm:self-auto">
                    <ArrowUpDown className="h-3.5 w-3.5 text-[#9E4424]" />
                    <span>Sırala</span>
                    <select value={standardFilters.sortBy} onChange={(event) => setStandardFilters((prev) => ({ ...prev, sortBy: event.target.value as StandardFilters['sortBy'] }))} aria-label="Ürünleri sırala" className="max-w-[140px] bg-transparent text-xs font-bold text-[#1C1917] outline-none">
                      <option value="newest">En yeni</option>
                      <option value="price_asc">Fiyat artan</option>
                      <option value="price_desc">Fiyat azalan</option>
                      <option value="likes">Popüler</option>
                    </select>
                  </label>

                </div>

                <ConditionFrameSelector selectedCondition={selectedCondition} onSelectCondition={setSelectedCondition} conditionCounts={conditionCounts} />

                {/* Ürünler Izgarası: Mobil 2-kolon, Masaüstü 3 veya 4 kolon (CANLI E-TİCARET LİSTESİ) */}
                <div className={`grid grid-cols-2 ${
                  desktopCols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-3 xl:grid-cols-4'
                } gap-3 sm:gap-6`}>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isFavorite={favorites.includes(product.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelectProduct={setSelectedProduct}
                      onQuickAddToCart={(prod) => handleAddToCart(prod)}
                      activeConditionFilter={selectedCondition}
                      onOpenPassport={(prod) => setSelectedPassportProduct(prod)}
                    />
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-6 space-y-3">
                    <p className="text-sm font-semibold text-stone-700">Seçilen filtrede şu an ürün bulunmuyor.</p>
                    <button
                      onClick={() => {
                        setStandardFilters((prev) => ({ ...prev, category: 'all' }));
                        setSelectedCondition('all');
                      }}
                      className="px-5 py-2.5 bg-[#9E4424] text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-[#85361A] transition-colors"
                    >
                      Tüm Filtreleri Temizle
                    </button>
                  </div>
                )}
              </div>

              {/* 4. "BUNU ARIYORUM" CANLI TALEP MASASI (VİTRİNİN ALTINDA AKICI GEÇİŞ) */}
              <section className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8E2D8] shadow-2xs space-y-4 mt-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-[#9E4424] bg-[#FAF3E8] px-2.5 py-0.5 rounded-full border border-[#EBD6C3]">
                        Bunu Arıyorum
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-emerald-700">Tersine Pazar Masası</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-serif font-black text-stone-900">
                      Aradığınız eşyayı bulamadınız mı? İlan açın, elinde olanlar teklif versin
                    </h3>
                  </div>

                  <button
                    onClick={() => setActiveTab('wanted')}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#9E4424] hover:text-[#85361A] bg-[#FAF4ED] hover:bg-[#F4ECE0] border border-[#E7D7C1] px-4 py-2.5 rounded-full transition-all cursor-pointer shadow-2xs shrink-0"
                  >
                    <span>Tüm Talepleri Gör & İlan Aç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3 Örnek Talep Kartı */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {wantedItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveTab('wanted')}
                      className="p-3.5 rounded-2xl border border-[#EFE8DD] bg-[#FAF8F5] hover:bg-[#FAF4ED] hover:border-[#DFCBB6] transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-stone-400">
                          <span className="font-semibold text-[#8C3F23]">{item.categoryLabel}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#EAE4D9] text-stone-600 font-bold">
                            {item.offersCount} Teklif
                          </span>
                        </div>
                        <h4 className="font-serif font-bold text-stone-900 text-sm group-hover:text-[#9E4424] transition-colors line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-stone-600 line-clamp-2 italic">
                          "{item.storyWhy}"
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#EDE5D8] flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-stone-400 block">Hedef Bütçe:</span>
                          <span className="font-extrabold text-stone-900">
                            {item.targetBudgetMin.toLocaleString('tr-TR')} - {item.targetBudgetMax.toLocaleString('tr-TR')} TL
                          </span>
                        </div>
                        <span className="font-bold text-[#9E4424] text-[11px] group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          <span>Bende Var!</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* ========================================================= */}
            {/* C. KULLANICININ İSTEDİĞİ GÖRSEL EN ALT KISIM (HomeBottomSection) */}
            {/* Kazanç Bannerı, Popüler Kategoriler, Markalar, 3 Güven Kartı & Footer */}
            {/* ========================================================= */}
            <HomeBottomSection
              onOpenSellerModal={handleOpenSellerModalGuarded}
              onNavigateCategory={(cat, keyword) => {
                setStandardFilters((prev) => ({
                  ...prev,
                  category: cat,
                  brand: 'all',
                }));
                if (keyword) {
                  setSearchQuery(keyword);
                }
                setActiveTab('categories');
              }}
              onSelectBrand={(brand) => {
                setStandardFilters((prev) => ({
                  ...prev,
                  brand,
                }));
                setActiveTab('categories');
              }}
              onOpenContact={() => setIsContactOpen(true)}
              onOpenFaq={() => setIsFaqOpen(true)}
              onOpenLegal={(docId) => setGlobalLegalModal(docId)}
              onOpenAdminPasswordModal={() => setIsAdminPasswordModalOpen(true)}
            />
          </div>
        )}

        {/* 3. KULLANICININ İSTEDİĞİ KATEGORİLER & SOL FİLTRE SAYFASI */}
        {activeTab === 'categories' && (
          <CategoriesView
            products={products}
            filteredProducts={filteredProducts}
            standardFilters={standardFilters}
            onFilterChange={(key, value) => {
              setStandardFilters((prev) => ({ ...prev, [key]: value }));
            }}
            onResetFilters={handleResetFilters}
            selectedCondition={selectedCondition}
            onSelectCondition={setSelectedCondition}
            conditionCounts={conditionCounts}
            categoryCounts={categoryCounts}
            availableBrands={STANDARD_BRANDS}
            availableSizes={STANDARD_SIZES}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectProduct={setSelectedProduct}
            onQuickAddToCart={(prod) => handleAddToCart(prod)}
            onOpenPassport={(prod) => setSelectedPassportProduct(prod)}
            onOpenPassportSample={() => setSelectedPassportProduct(products[0])}
            onOpenAdvancedModal={() => setIsCategoriesModalOpen(true)}
            onNavigateHome={() => setActiveTab('home')}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        )}

        {activeTab === 'wanted' && (
          <WantedItemsView
            wantedItems={wantedItems}
            onAddWantedItem={handleAddWantedItem}
            onInstantBuyFromOffer={handleInstantBuyFromOffer}
            onNavigateHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favoriteProducts={favoriteProducts}
            onToggleFavorite={handleToggleFavorite}
            onSelectProduct={setSelectedProduct}
            onQuickAddToCart={(prod) => handleAddToCart(prod)}
            onContinueShopping={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'cart' && (
          <CartView
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={() => setCart([])}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={() => setAppliedCoupon(null)}
            onProceedToCheckout={() => setIsCheckoutModalOpen(true)}
            onContinueShopping={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'menu' && (
          <MenuView
            customerEmail={customerEmail}
            sellerEmail={sellerEmail}
            orders={orders}
            preferences={preferences}
            onUpdatePreferences={setPreferences}
            onOpenSellerModal={handleOpenSellerModalGuarded}
            onNavigateHome={() => setActiveTab('home')}
            onOpenContact={() => setIsContactOpen(true)}
            onOpenFaq={() => setIsFaqOpen(true)}
            userProducts={userProducts}
            onDeleteProduct={handleDeleteProduct}
            offers={offers}
            onAcceptOffer={handleAcceptOffer}
            onRejectOffer={handleRejectOffer}
            onOpenMemoryBox={() => setIsMemoryBoxOpen(true)}
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            onOpenAuthModal={() => {
              setAuthTriggerReason('general');
              setIsAuthModalOpen(true);
            }}
            onOpenAdminPasswordModal={() => setIsAdminPasswordModalOpen(true)}
          />
        )}
      </main>

      {/* 3. MOBILE-FIRST FIXED BOTTOM BAR (Visible only on mobile) */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        favoritesCount={favorites.length}
        cartCount={cartCount}
        onOpenSellerModal={handleOpenSellerModalGuarded}
        className="xl:hidden"
      />

      {/* 4. KAPSAMLI STANDART KATEGORİ & FİLTRELER MODALI */}
      <CategoriesModal
        isOpen={isCategoriesModalOpen}
        onClose={() => setIsCategoriesModalOpen(false)}
        selectedCategory={standardFilters.category}
        onSelectCategory={(cat) => setStandardFilters((prev) => ({ ...prev, category: cat }))}
        selectedSize={standardFilters.size}
        onSelectSize={(size) => setStandardFilters((prev) => ({ ...prev, size }))}
        selectedBrand={standardFilters.brand}
        onSelectBrand={(brand) => setStandardFilters((prev) => ({ ...prev, brand }))}
        priceRange={standardFilters.priceRange}
        onSelectPriceRange={(priceRange) => setStandardFilters((prev) => ({ ...prev, priceRange }))}
        selectedCondition={selectedCondition}
        onSelectCondition={setSelectedCondition}
        onResetAll={handleResetFilters}
        matchingCount={filteredProducts.length}
      />

      {/* 5. ÜRÜN DETAY MODALI */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onOpenPassport={(prod) => setSelectedPassportProduct(prod)}
        onOpenMakeOffer={handleOpenMakeOffer}
      />

      {/* 5B. PAZARLIK & FİYAT TEKLİFİ MODALI (ÇÖZÜM 2 / SEÇENEK 2) */}
      <MakeOfferModal
        isOpen={isOfferModalOpen}
        onClose={() => {
          setIsOfferModalOpen(false);
          setOfferTargetProduct(null);
        }}
        product={offerTargetProduct}
        onSubmitOffer={handleCreateOffer}
      />

      {/* 5C. EŞYA HATIRA KUTUSU & EMANET SANDIĞI (FİYATSIZ, ANILAR VE VEDA NOTLARI) */}
      <MemoryBoxModal
        isOpen={isMemoryBoxOpen}
        onClose={() => setIsMemoryBoxOpen(false)}
        keepsakes={keepsakes}
        onAddPersonalNote={handleAddKeepsakeNote}
      />

      {/* 6. SİTEYE ÖZGÜ İMZA ÖZELLİK: EŞYA HAFIZA PASAPORTU & MEKTUP GÖRÜNTÜLEYİCİ */}
      <StoryPassportViewer
        isOpen={!!selectedPassportProduct}
        product={selectedPassportProduct}
        onClose={() => setSelectedPassportProduct(null)}
        onSelectProduct={(prod: Product) => {
          setSelectedPassportProduct(null);
          setSelectedProduct(prod);
        }}
      />

      {/* 7. SATICI ÜRÜN & HATIRA EKLEME MODALI */}
      <SellerAddProductModal
        isOpen={isSellerModalOpen}
        onClose={() => setIsSellerModalOpen(false)}
        sellerEmail={sellerEmail}
        onUpdateSellerEmail={() => {}}
        onAddProduct={handleAddVendorProduct}
        currentUser={currentUser}
      />

      {/* 7B. GİRİŞ & KAYIT / İLAN VERME GÜVENLİK MODALI */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingActionAfterAuth(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        triggerReason={authTriggerReason}
      />

      {/* 8. CHECKOUT MODALI (Havale/EFT, Kapıda Ödeme, Kredi Kartı) */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cart={cart}
        appliedCoupon={appliedCoupon}
        customerEmail={customerEmail}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* 9. İLETİŞİM & HARİTA MODALI (Kural 8) */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        profileEmail={WordPressBridge.getSiteInfo().currentUser?.email || currentUser?.email || ''}
        profileName={WordPressBridge.getSiteInfo().currentUser?.name || currentUser?.name || ''}
      />

      {/* 10. SIKÇA SORULAN SORULAR MODALI (Kural 8) */}
      <FaqModal
        isOpen={isFaqOpen}
        onClose={() => setIsFaqOpen(false)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* 11. ÇEREZ ONAY BARI (Kural 7) */}
      <CookieBanner
        onOpenCookiePolicy={() => setGlobalLegalModal('cookies')}
      />

      {/* 12. GENEL YASAL VE KURUMSAL METİNLER MODALI (Kural 7 & Dokan) */}
      {globalLegalModal && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] w-full max-w-xl rounded-2xl shadow-2xl border border-[#E4D8C4] overflow-hidden max-h-[85vh] flex flex-col animate-in fade-in">
            <div className="bg-white border-b border-[#E8E2D8] px-5 py-3.5 flex items-center justify-between">
              <span className="font-serif font-bold text-sm text-[#1C1917]">
                {globalLegalModal === 'about' && 'EldeVar Hikâyesi & Manifesto'}
                {globalLegalModal === 'privacy' && 'KVKK Aydınlatma Metni & Gizlilik'}
                {globalLegalModal === 'cookies' && 'Çerez (Cookie) Politikası'}
                {globalLegalModal === 'sales' && 'Mesafeli Satış Sözleşmesi (C2C)'}
                {globalLegalModal === 'returns' && 'İade ve Cayma Hakkı Şartları'}
                {globalLegalModal === 'dokan' && 'Dokan Lite Pazaryeri & Komisyon Yapısı'}
              </span>
              <button
                onClick={() => setGlobalLegalModal(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-xs text-stone-700 space-y-3.5 leading-relaxed font-sans">
              {globalLegalModal === 'about' && (
                <>
                  <h4 className="font-serif font-bold text-base text-[#1C1917]">
                    "Eski hikâyeler yeni sahibiyle canlanıyor."
                  </h4>
                  <p className="italic font-serif text-[#9E4424] bg-[#FAF3E8] p-3 rounded-xl border border-[#EBD7BF]">
                    Bizde eşyalar yalnızca birer ticari meta değildir; her ceketin omzunda bir konserin, her analog vizörde bir seyahatin, her lambaderde gece yarılarının tanıklığı vardır.
                  </p>
                  <p>
                    EldeVar, seri üretilmiş nesnelerin yerine hafızası olan eşyaları yeni sahipleriyle buluşturur. Her siparişte satıcı el yazısıyla hazırladığı hatıra kartını pakete iliştirir. Böylece satın aldığınız her ürün, hayatınıza yeni bir hikâye katar ve gezegenimize karbon tasarrufu sağlar.
                  </p>
                </>
              )}

              {globalLegalModal === 'cookies' && (
                <>
                  <h4 className="font-bold text-sm text-stone-900">EldeVar Çerez (Cookie) Politikası</h4>
                  <p>
                    EldeVar platformu, ziyaretçilerine daha güvenli, hızlı ve kişiselleştirilmiş bir alışveriş deneyimi sunmak amacıyla 6698 sayılı KVKK ve ilgili mevzuat uyarınca çerezler kullanmaktadır.
                  </p>
                  <div className="space-y-2 bg-white p-3 rounded-xl border border-stone-200">
                    <div>
                      <strong className="text-stone-900 block font-semibold">1. Zorunlu Çerezler:</strong>
                      <span>Sepet yönetimi, WooCommerce ödeme oturumları ve güvenlik için zorunludur.</span>
                    </div>
                    <div>
                      <strong className="text-stone-900 block font-semibold">2. İşlevsel Çerezler:</strong>
                      <span>Kullanıcının beden ve takip ettiği vintage markaları hatırlamasını sağlar.</span>
                    </div>
                    <div>
                      <strong className="text-stone-900 block font-semibold">3. Performans ve Analitik:</strong>
                      <span>Ziyaretçi trafiğini ve karbon tasarrufu etkisini anonim ölçümlememizi sağlar.</span>
                    </div>
                  </div>
                  <p>
                    Çerez tercihlerinizi tarayıcınızın gizlilik ayarlarından dilediğiniz zaman değiştirebilirsiniz.
                  </p>
                </>
              )}

              {globalLegalModal === 'privacy' && (
                <>
                  <h4 className="font-bold text-sm text-stone-900">Gizlilik Politikası & KVKK Aydınlatma Metni</h4>
                  <p>
                    6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu sıfatıyla EldeVar Pazaryeri A.Ş. tarafından toplanan ad, soyad, telefon, adres ve e-posta verileriniz, yalnızca sipariş teslimatı ve kargo takibi amaçlarıyla işlenir.
                  </p>
                  <p>
                    Verileriniz kesinlikle izinsiz üçüncü taraflarla paylaşılmaz ve yüksek güvenlikli sunucularda şifreli olarak muhafaza edilir.
                  </p>
                </>
              )}

              {globalLegalModal === 'sales' && (
                <>
                  <h4 className="font-bold text-sm text-stone-900">Mesafeli Satış Sözleşmesi (C2C)</h4>
                  <p>
                    İşbu sözleşme 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri doğrultusunda düzenlenmiştir.
                  </p>
                  <p>
                    EldeVar platformu "Aracı Hizmet Sağlayıcı" konumundadır. Alıcı tarafından ödenen ürün tutarı, ürün kargolanıp teslim alınana kadar EldeVar havuz güvence hesabında blokeli kalır.
                  </p>
                </>
              )}

              {globalLegalModal === 'returns' && (
                <>
                  <h4 className="font-bold text-sm text-stone-900">İade ve Cayma Hakkı Şartları</h4>
                  <p>
                    İkinci el ürünlerde tekillik esastır. Satıcının ilanında belirttiği açıklamaya ve fotoğraflara uygun olarak teslim edilen ürünlerde keyfi cayma hakkı bulunmamaktadır.
                  </p>
                  <p>
                    Ancak üründe ilanda belirtilmeyen gizli bir kusur, yırtık, hasar veya sahtelik olması durumunda, teslimat anından itibaren 48 saat içinde kargo tespit tutanağı veya fotoğraflı taleple iade süreci başlatılır ve ücret eksiksiz iade edilir.
                  </p>
                </>
              )}

              {globalLegalModal === 'dokan' && (
                <>
                  <h4 className="font-bold text-sm text-stone-900">Dokan Lite Pazaryeri & %10 Komisyon Modeli</h4>
                  <p>
                    EldeVar, WordPress Dokan Lite altyapısıyla çalışan çok satıcılı bir C2C pazaryeridir.
                  </p>
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
                    <strong>Komisyon Oranı Tanımı:</strong>
                    <p>
                      Platformumuzda tamamlanan her satıştan <strong>%10 Platform Komisyonu</strong> kesilir. 
                      Kalan %90 tutar, alıcı teslimat onayını verdikten sonra satıcının IBAN hesabına aktarılır.
                    </p>
                  </div>
                  <p>
                    Satıcılar kendi Dokan panelleri üzerinden ürünlerini listeleyebilir, siparişlerini ve satış gelirlerini anlık takip edebilir.
                  </p>
                </>
              )}
            </div>
            <div className="p-3 bg-white border-t border-[#E8E2D8] text-right">
              <button
                onClick={() => setGlobalLegalModal(null)}
                className="px-5 py-2 bg-[#9E4424] text-white rounded-xl text-xs font-semibold hover:bg-[#85361A] cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 13. SÜPER YÖNETİCİ ŞİFRE DOĞRULAMA MODALI (7 TIKLAMA İLE AÇILIR) */}
      <AdminPasswordPromptModal
        isOpen={isAdminPasswordModalOpen}
        onClose={() => setIsAdminPasswordModalOpen(false)}
        onSuccess={() => {
          setIsAdminPasswordModalOpen(false);
          setIsAdminProductManagerOpen(true);
        }}
      />

      {/* 14. SÜPER YÖNETİCİ ÜRÜN VE GÖRSEL KONTROL PANELİ */}
      <AdminProductManagerModal
        isOpen={isAdminProductManagerOpen}
        onClose={() => setIsAdminProductManagerOpen(false)}
        products={products}
        onSaveProducts={(newProducts) => {
          setProducts(newProducts);
          setNotifications((prev) => [
            {
              id: `notif-admin-${Date.now()}`,
              title: '🛡️ Yönetici Güncellemesi',
              message: 'Ürün kataloğu, fotoğraflar ve açıklamalar başarıyla güncellendi.',
              time: 'Az önce',
              read: false,
              type: 'system',
            },
            ...prev,
          ]);
        }}
      />
    </div>
  );
}


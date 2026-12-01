import { FirebaseError, initializeApp, getApp, getApps } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getAuth } from 'firebase/auth';
import type { AuthUser, Order, Product, WantedItem } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredConfig = [firebaseConfig.apiKey, firebaseConfig.authDomain, firebaseConfig.projectId, firebaseConfig.appId];
export const isFirebaseConfigured = requiredConfig.every((value) => typeof value === 'string' && value.length > 0);

const firebaseApp = isFirebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : null;

export const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;
export const firestore: Firestore | null = firebaseApp ? getFirestore(firebaseApp) : null;
const firebaseFunctions = firebaseApp ? getFunctions(firebaseApp, 'europe-west1') : null;

export function firebaseSetupError(): string {
  return 'Firebase bağlantı ayarları eksik. Firebase web uygulamasının ayarlarını .env.local dosyasına ekleyin.';
}

export function getFirebaseErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    const messages: Record<string, string> = {
      'auth/invalid-credential': 'E-posta veya şifre hatalı.',
      'auth/invalid-email': 'Geçerli bir e-posta adresi yazın.',
      'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var.',
      'auth/weak-password': 'Şifreniz en az 6 karakter olmalı.',
      'auth/popup-closed-by-user': 'Google giriş penceresi kapatıldı.',
      'auth/popup-blocked': 'Tarayıcı Google giriş penceresini engelledi. Açılır pencerelere izin verip tekrar deneyin.',
      'auth/operation-not-allowed': 'Bu giriş yöntemi Firebase Console’da etkin değil.',
      'auth/unauthorized-domain': 'Bu site adresi Firebase Authentication yetkili alan adlarına eklenmeli.',
      'auth/network-request-failed': 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      'permission-denied': 'Firebase girişi başarılı oldu, ancak Firestore erişim izni reddedildi. Firebase Console > Firestore > Rules bölümünde proje klasöründeki firestore.rules kurallarını yayımlayın.',
      'functions/unauthenticated': 'E-posta göndermek için önce hesabınıza giriş yapın.',
      'functions/resource-exhausted': 'Kısa sürede çok fazla mesaj gönderdiniz. Daha sonra tekrar deneyin.',
      'functions/not-found': 'E-posta sunucusu Firebase projesine henüz dağıtılmamış.',
      'functions/internal': 'E-posta gönderilemedi. Firebase projesinde Cloud Functions etkin değil veya SMTP ayarları tamamlanmamış; mesaj gönderilmedi.',
      'functions/unavailable': 'E-posta servisine şu anda ulaşılamıyor. Firebase Cloud Functions dağıtımını ve SMTP ayarlarını kontrol edin.',
    };
    return messages[error.code] || error.message || 'İşlem tamamlanamadı. Firebase ayarlarınızı kontrol edin.';
  }
  return error instanceof Error ? error.message : 'Beklenmeyen bir hata oluştu.';
}

function profileFromUser(user: User, data: Partial<AuthUser> = {}): AuthUser {
  const name = data.name || user.displayName || user.email?.split('@')[0] || 'EldeVar kullanıcısı';
  return {
    id: user.uid,
    name,
    username: data.username || (user.email?.split('@')[0] || user.uid).toLowerCase(),
    email: user.email || '',
    avatar: data.avatar || user.photoURL || '',
    phone: data.phone,
    city: data.city || '',
    iban: data.iban,
    bio: data.bio || '',
    role: data.role || 'buyer',
    isVerified: user.emailVerified,
    memberSince: data.memberSince || new Date().toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }),
    rating: data.rating ?? 0,
    successfulSales: data.successfulSales ?? 0,
    availableBalance: data.availableBalance ?? 0,
    pendingBalance: data.pendingBalance ?? 0,
  };
}

export async function getOrCreateUserProfile(user: User, newProfile?: Partial<AuthUser>): Promise<AuthUser> {
  if (!firestore) throw new Error(firebaseSetupError());
  const userRef = doc(firestore, 'users', user.uid);
  const snapshot = await getDoc(userRef);
  const profile = profileFromUser(user, {
    ...(snapshot.exists() ? snapshot.data() as Partial<AuthUser> : {}),
    ...newProfile,
  });
  const profileDocument = {
    id: profile.id,
    name: profile.name,
    username: profile.username,
    email: profile.email,
    avatar: profile.avatar,
    phone: profile.phone || '',
    city: profile.city || '',
    iban: profile.iban || '',
    bio: profile.bio || '',
    role: profile.role,
    isVerified: profile.isVerified,
    memberSince: profile.memberSince,
    updatedAt: serverTimestamp(),
  };
  await setDoc(userRef, profileDocument, { merge: true });
  return profile;
}

export async function registerWithEmail(name: string, email: string, password: string, city: string, role: AuthUser['role']): Promise<AuthUser> {
  if (!firebaseAuth) throw new Error(firebaseSetupError());
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  await updateProfile(credential.user, { displayName: name });
  return getOrCreateUserProfile(credential.user, { name, city, role });
}

export async function loginWithEmail(email: string, password: string): Promise<AuthUser> {
  if (!firebaseAuth) throw new Error(firebaseSetupError());
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  return getOrCreateUserProfile(credential.user);
}

export async function loginWithGoogle(): Promise<AuthUser> {
  if (!firebaseAuth) throw new Error(firebaseSetupError());
  const credential = await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
  return getOrCreateUserProfile(credential.user);
}

export async function resetPassword(email: string): Promise<void> {
  if (!firebaseAuth) throw new Error(firebaseSetupError());
  await sendPasswordResetEmail(firebaseAuth, email);
}

export async function logoutFirebaseUser(): Promise<void> {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
}

export { onAuthStateChanged };

export async function fetchFirebaseProducts(): Promise<Product[] | null> {
  if (!firestore) return null;
  const snapshot = await getDocs(collection(firestore, 'products'));
  return snapshot.docs.map((item) => item.data() as Product);
}

export async function saveFirebaseProduct(product: Product, ownerId: string): Promise<void> {
  if (!firestore) throw new Error(firebaseSetupError());
  await setDoc(doc(firestore, 'products', product.id), { ...product, ownerId, updatedAt: serverTimestamp() });
}

export async function fetchFirebaseWantedItems(): Promise<WantedItem[] | null> {
  if (!firestore) return null;
  const snapshot = await getDocs(collection(firestore, 'wantedItems'));
  return snapshot.docs.map((item) => item.data() as WantedItem);
}

export async function saveFirebaseWantedItem(item: WantedItem, ownerId: string): Promise<void> {
  if (!firestore) throw new Error(firebaseSetupError());
  await setDoc(doc(firestore, 'wantedItems', item.id), { ...item, ownerId, updatedAt: serverTimestamp() });
}

export async function fetchFirebaseOrders(ownerId: string): Promise<Order[]> {
  if (!firestore) throw new Error(firebaseSetupError());
  const orderQuery = query(collection(firestore, 'orders'), where('ownerId', '==', ownerId));
  const snapshot = await getDocs(orderQuery);
  return snapshot.docs
    .map((item) => item.data() as Order)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveFirebaseOrder(order: Order, ownerId: string): Promise<void> {
  if (!firestore) throw new Error(firebaseSetupError());
  await setDoc(doc(firestore, 'orders', order.id), { ...order, ownerId, updatedAt: serverTimestamp() });
}

export const CONTACT_RECIPIENT_EMAIL =
  (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || 'semihakkoyun9@gmail.com';

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  subjectLabel?: string;
  message: string;
}

export interface ContactEmailResult {
  success: boolean;
  trackingCode: string;
  delivery: 'firebase-function' | 'formsubmit' | 'activation-required';
  savedToFirestore: boolean;
  activationMessage?: string;
}

export async function sendContactEmail(data: ContactEmailPayload): Promise<ContactEmailResult> {
  const cleanName = data.name.trim().slice(0, 100);
  const cleanEmail = data.email.trim().slice(0, 254);
  const cleanSubject = (data.subjectLabel || data.subject).replace(/[\r\n]+/g, ' ').trim().slice(0, 120);
  const cleanMessage = data.message.trim().slice(0, 5000);

  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !cleanSubject || !cleanMessage) {
    throw new Error('Lütfen ad, geçerli e-posta, konu ve mesaj alanlarını eksiksiz doldurun.');
  }

  const trackingCode = `EV-TALEP-${Math.floor(1000 + Math.random() * 9000)}`;

  // 1. Fire-and-forget Firestore log for signed-in Firebase/Google users (NEVER blocks email delivery)
  if (firestore && firebaseAuth?.currentUser) {
    const msgId = `contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    void setDoc(doc(firestore, 'contactMessages', msgId), {
      id: msgId,
      trackingCode,
      userId: firebaseAuth.currentUser.uid,
      name: cleanName,
      email: firebaseAuth.currentUser.email || cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      recipient: CONTACT_RECIPIENT_EMAIL,
      createdAt: serverTimestamp(),
    }).catch(() => {
      // Firestore rules for contactMessages may not be deployed yet; never block email sending.
    });
  }

  // 2. Optional Firebase Cloud Functions (only if explicitly enabled on a Blaze plan)
  if (
    import.meta.env.VITE_USE_FIREBASE_CONTACT_FUNCTION === 'true' &&
    firebaseFunctions &&
    firebaseAuth?.currentUser
  ) {
    try {
      const sendViaFunction = httpsCallable(firebaseFunctions, 'sendContactEmail');
      await sendViaFunction({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      return {
        success: true,
        trackingCode,
        delivery: 'firebase-function',
        savedToFirestore: true,
      };
    } catch (fnError) {
      console.warn('Firebase Cloud Function e-posta gönderimi başarısız, FormSubmit ile devam ediliyor:', fnError);
    }
  }

  // 3. Automatic free email delivery via FormSubmit AJAX (FormData avoids CORS preflight; literal '@' required in path)
  const formData = new FormData();
  formData.append('name', cleanName);
  formData.append('email', cleanEmail);
  formData.append('_replyto', cleanEmail);
  formData.append('_subject', `[EldeVarMı İletişim] ${cleanSubject} (#${trackingCode})`);
  formData.append('_template', 'table');
  formData.append('_captcha', 'false');
  formData.append('takip_kodu', `#${trackingCode}`);
  formData.append('konu', cleanSubject);
  formData.append(
    'hesap_durumu',
    firebaseAuth?.currentUser
      ? `Firebase / Google Doğrulanmış (${firebaseAuth.currentUser.email || firebaseAuth.currentUser.uid})`
      : 'Misafir Ziyaretçi'
  );
  formData.append('message', cleanMessage);

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch(`https://formsubmit.co/ajax/${CONTACT_RECIPIENT_EMAIL}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('E-posta sunucusu 15 saniye içinde yanıt vermedi (zaman aşımı). Lütfen tekrar deneyin.');
    }
    throw new Error('E-posta sunucusuna bağlanılamadı. Reklam engelleyici veya ağ kısıtlaması isteği engelliyor olabilir.');
  } finally {
    window.clearTimeout(timeoutId);
  }

  let responseData: { success?: boolean | string; message?: string } = {};
  try {
    responseData = await response.json();
  } catch {
    responseData = {};
  }

  const rawMessage = String(responseData.message || '');
  const lowerMessage = rawMessage.toLowerCase();

  if (lowerMessage.includes('activation') || lowerMessage.includes('activate')) {
    return {
      success: false,
      trackingCode,
      delivery: 'activation-required',
      savedToFirestore: Boolean(firestore && firebaseAuth?.currentUser),
      activationMessage: `İlk kez otomatik e-posta gönderimi yapıldığı için ${CONTACT_RECIPIENT_EMAIL} adresine tek seferlik aktivasyon e-postası gönderildi. Gelen kutunuzdan (veya Spam klasöründen) "Activate Form" bağlantısına bir kez tıkladıktan sonra tekrar gönderin; bundan sonraki tüm mesajlar doğrudan otomatik iletilecektir.`,
    };
  }

  if (response.ok && (responseData.success === true || responseData.success === 'true')) {
    return {
      success: true,
      trackingCode,
      delivery: 'formsubmit',
      savedToFirestore: Boolean(firestore && firebaseAuth?.currentUser),
    };
  }

  throw new Error(rawMessage || `E-posta servisi yanıt vermedi (HTTP ${response.status}). Lütfen tekrar deneyin.`);
}


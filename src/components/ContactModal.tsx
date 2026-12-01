import React, { useEffect, useState } from 'react';
import { X, Mail, Phone, MapPin, Send, CheckCircle2, Clock, MessageSquare, Instagram, ShieldCheck, AlertCircle } from 'lucide-react';
import { WordPressBridge } from '../services/wpBridge';
import { CONTACT_RECIPIENT_EMAIL, sendContactEmail } from '../services/firebase';

const SUBJECT_LABELS: Record<string, string> = {
  siparis: 'Sipariş & Kargo Durumu Takibi',
  satici: 'Dokan Satıcı Başvurusu & İlan Yardımı',
  iade: 'İade & Cayma Talebi',
  pasaport: 'Eşya Hafıza Pasaportu Hakkında',
  oneri: 'Öneri, İş Birliği ve Genel Sorular',
};

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileEmail?: string;
  profileName?: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, profileEmail = '', profileName = '' }) => {
  const [name, setName] = useState(profileName);
  const [email, setEmail] = useState(profileEmail);
  const [subject, setSubject] = useState('siparis');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activationNotice, setActivationNotice] = useState('');
  const [draftUrl, setDraftUrl] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(profileName);
    setEmail(profileEmail);
    setSubmitError('');
    setActivationNotice('');
    setDraftUrl('');
  }, [isOpen, profileEmail, profileName]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setActivationNotice('');
    setDraftUrl('');

    const subjectLabel = SUBJECT_LABELS[subject] || subject;

    try {
      if (WordPressBridge.isWordPress()) {
        const result = await WordPressBridge.sendContactMessage({ name, email, subject: subjectLabel, message });
        if (!result.success) throw new Error(result.error || 'E-posta gönderilemedi.');
        setTrackingCode(`EV-TALEP-${Math.floor(1000 + Math.random() * 9000)}`);
        setIsSent(true);
      } else {
        const result = await sendContactEmail({
          name,
          email,
          subject,
          subjectLabel,
          message,
        });

        if (result.delivery === 'activation-required') {
          setActivationNotice(
            result.activationMessage ||
              `İlk kez otomatik e-posta gönderimi yapıldığı için ${CONTACT_RECIPIENT_EMAIL} adresine aktivasyon e-postası gönderildi. Gelen kutunuzdan "Activate Form" linkine bir kez tıklayıp tekrar gönderin.`
          );
          return;
        }

        setTrackingCode(result.trackingCode);
        setIsSent(true);
      }
    } catch (error) {
      if (!WordPressBridge.isWordPress()) {
        const mailSubject = `[EldeVarMı İletişim] ${subjectLabel}`;
        const mailBody = `Ad Soyad: ${name}\nGönderen e-posta: ${email}\nKonu: ${subjectLabel}\n\n${message}`;
        const fallbackUrl = `mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
        setDraftUrl(fallbackUrl);
        setSubmitError(
          error instanceof Error
            ? `${error.message} İnternet bağlantınızı kontrol edip tekrar deneyebilir veya alternatif olarak e-posta uygulamanızla gönderebilirsiniz.`
            : 'Otomatik e-posta servisine şu anda ulaşılamıyor. Lütfen tekrar deneyin.'
        );
      } else {
        setSubmitError(error instanceof Error ? error.message : 'E-posta gönderilemedi. Lütfen daha sonra tekrar deneyin.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1917]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF8F5] w-full max-w-4xl rounded-3xl shadow-2xl border border-[#E8E2D8] overflow-hidden my-auto max-h-[92vh] flex flex-col relative animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-white border-b border-[#E8E2D8] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FAF3EB] text-[#9E4424] border border-[#EBD4BF]">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#1C1917]">
                İletişim & Destek Merkezi
              </h3>
              <p className="text-xs text-stone-500 font-sans">
                Sorularınız, iş ortaklığı ve sipariş desteği için bize ulaşın
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Grid: Sol İletişim Bilgileri & Harita | Sağ İletişim Formu */}
        <div className="overflow-y-auto p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sol Kolon (5 Grid): Kurumsal Bilgiler & Harita */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white p-5 rounded-2xl border border-[#E8E2D8] shadow-xs space-y-4">
              <h4 className="font-serif font-bold text-sm text-[#1C1917] pb-2 border-b border-[#F0EBE1]">
                Kurumsal İletişim Bilgileri
              </h4>

              <div className="space-y-3.5 text-xs text-stone-700">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-stone-100 text-stone-700 shrink-0">
                    <MapPin className="w-4 h-4 text-[#9E4424]" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5">Merkez Ofis</strong>
                    <span>Eskişehir Teknik Üniversitesi Teknopark & Moda Cad. No: 42 Kadıköy / İstanbul</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-stone-100 text-stone-700 shrink-0">
                    <Mail className="w-4 h-4 text-[#9E4424]" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5">E-posta</strong>
                    <a href="mailto:semihakkoyun9@gmail.com" className="text-[#9E4424] hover:underline">
                      semihakkoyun9@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-stone-100 text-stone-700 shrink-0">
                    <Phone className="w-4 h-4 text-[#9E4424]" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5">Müşteri Destek Hattı</strong>
                    <span className="font-mono font-medium">0850 308 00 26</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-pink-50 text-pink-700 border border-pink-200 shrink-0">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5">Instagram Destek & Kurucu</strong>
                    <a
                      href="https://www.instagram.com/semih.akkoyunn/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-pink-600 hover:text-pink-700 font-semibold hover:underline"
                    >
                      @semih.akkoyunn (Semih Akkoyun)
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-stone-100 text-stone-700 shrink-0">
                    <Clock className="w-4 h-4 text-[#9E4424]" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5">Çalışma Saatleri</strong>
                    <span>Hafta içi 09:00 – 18:00 (Hafta sonu nöbetçi destek)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* İnteraktif Harita (Kural 8: Form ve Harita Gereksinimi) */}
            <div className="bg-white p-3 rounded-2xl border border-[#E8E2D8] shadow-xs overflow-hidden">
              <span className="text-[11px] font-bold text-stone-700 block mb-2 px-1">
                📍 Konum & Ulaşım Haritası (Kadıköy / Eskişehir Ofis)
              </span>
              <div className="w-full h-44 rounded-xl overflow-hidden border border-[#EDE7DD] relative">
                <iframe
                  title="EldeVar Merkez Harita"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.666617066914!2d29.0232!3d40.9885!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab8675c94285b%3A0x6b8bcde5543c7b8e!2zTW9kYSwgS2FkxLFrw7Z5L8Swc3RhbmJ1bA!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full grayscale-[25%] contrast-[1.05]"
                />
              </div>
            </div>
          </div>

          {/* Sağ Kolon (7 Grid): İletişim Formu */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-7 rounded-2xl border border-[#E8E2D8] shadow-xs">
            {isSent ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 animate-in fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="font-serif font-bold text-xl text-[#1C1917]">
                  Mesajınız Başarıyla İletildi!
                </h4>
                <p className="text-xs text-stone-600 max-w-md leading-relaxed">
                  Teşekkür ederiz. İlettiğiniz talep <strong>#{trackingCode || 'EV-TALEP'}</strong> takip koduyla destek ekibimize ulaştı.
                  Mesajınız <strong>{CONTACT_RECIPIENT_EMAIL}</strong> adresine otomatik e-posta olarak gönderildi. En kısa sürede <strong>{email}</strong> adresinize dönüş yapacağız.
                </p>
                <button
                  onClick={() => {
                    setIsSent(false);
                    setMessage('');
                    setTrackingCode('');
                  }}
                  className="mt-2 px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-all cursor-pointer"
                >
                  Yeni Mesaj Gönder
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0EBE1]">
                  <h4 className="font-serif font-bold text-sm text-[#1C1917]">
                    Bize Mesaj Gönderin
                  </h4>
                  {profileEmail && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      Hesap Doğrulandı
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Adınız Soyadınız *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Örn: Semih Akkoyun"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      E-posta Adresiniz *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="adiniz@example.com"
                      value={email}
                      readOnly={Boolean(profileEmail)}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424] focus:bg-white ${profileEmail ? 'text-stone-600 cursor-not-allowed' : ''}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                    Konu Seçimi
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424] focus:bg-white text-stone-800"
                  >
                    <option value="siparis">Sipariş & Kargo Durumu Takibi</option>
                    <option value="satici">Dokan Satıcı Başvurusu & İlan Yardımı</option>
                    <option value="iade">İade & Cayma Talebi</option>
                    <option value="pasaport">Eşya Hafıza Pasaportu Hakkında</option>
                    <option value="oneri">Öneri, İş Birliği ve Genel Sorular</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                    Mesajınız *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Lütfen sorunuzu veya iletmek istediğiniz detayları buraya yazınız..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#FAF8F5] border border-stone-300 rounded-xl focus:outline-none focus:border-[#9E4424] focus:bg-white"
                  />
                </div>

                {activationNotice && (
                  <div role="status" className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{activationNotice}</p>
                  </div>
                )}

                {submitError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                    {submitError}{' '}
                    {draftUrl && (
                      <a href={draftUrl} className="font-semibold underline underline-offset-2">
                        E-posta uygulaması ile gönder
                      </a>
                    )}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[10px] text-stone-400">
                    * Zorunlu alanlar. Kişisel verileriniz KVKK kapsamında korunmaktadır.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-[#9E4424] hover:bg-[#85361A] text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Gönderiliyor...</span>
                    ) : (
                      <>
                        <span>Mesajı İlet</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

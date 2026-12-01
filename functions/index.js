const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const nodemailer = require('nodemailer');

initializeApp();

const smtpHost = defineString('SMTP_HOST');
const smtpPort = defineString('SMTP_PORT', { default: '587' });
const smtpUser = defineString('SMTP_USER');
const smtpFrom = defineString('SMTP_FROM');
const smtpPassword = defineSecret('SMTP_PASSWORD');
const db = getFirestore();
const recipient = 'semihakkoyun9@gmail.com';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_MESSAGES_PER_WINDOW = 5;

exports.sendContactEmail = onCall(
  { region: 'europe-west1', maxInstances: 2, secrets: [smtpPassword] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'E-posta göndermek için önce hesabınıza giriş yapın.');
    }

    const name = String(request.data?.name || '').trim().slice(0, 100);
    const email = String(request.data?.email || '').trim().slice(0, 254);
    const subject = String(request.data?.subject || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 120);
    const message = String(request.data?.message || '').trim().slice(0, 5000);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      throw new HttpsError('invalid-argument', 'Lütfen tüm alanları doğru şekilde doldurun.');
    }

    const now = Date.now();
    const rateRef = db.collection('privateRateLimits').doc(request.auth.uid);
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(rateRef);
      const previous = snapshot.exists ? snapshot.data() : {};
      const windowStart = Number(previous.windowStart || 0);
      const count = windowStart && now - windowStart < RATE_LIMIT_WINDOW_MS ? Number(previous.count || 0) : 0;
      if (count >= MAX_MESSAGES_PER_WINDOW) {
        throw new HttpsError('resource-exhausted', 'Kısa sürede çok fazla mesaj gönderdiniz. Daha sonra tekrar deneyin.');
      }
      transaction.set(rateRef, {
        windowStart: count ? windowStart : now,
        count: count + 1,
      });
    });

    const port = Number(smtpPort.value());
    const transport = nodemailer.createTransport({
      host: smtpHost.value(),
      port,
      secure: port === 465,
      auth: { user: smtpUser.value(), pass: smtpPassword.value() },
    });

    try {
      await transport.sendMail({
        from: `EldeVar İletişim <${smtpFrom.value()}>`,
        to: recipient,
        replyTo: { name, address: email },
        subject: `[EldeVar İletişim] ${subject}`,
        text: `Ad Soyad: ${name}\nGönderen e-posta: ${email}\nKonu: ${subject}\n\n${message}`,
      });
      return { success: true };
    } catch (error) {
      console.error('Contact email delivery failed:', error);
      throw new HttpsError('internal', 'E-posta gönderilemedi. Lütfen daha sonra tekrar deneyin.');
    }
  },
);

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/13452720-a131-4fdb-b178-00f27dd226d3

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Firebase bağlantısı

Bu uygulama `eldevar-2b8e9` Firebase projesi için hazırlanmıştır. Firebase Console’da bir **Web app** kaydedip Project settings > Your apps bölümündeki yapılandırma değerlerini proje kökündeki `.env.local` dosyasına ekleyin. `.env.example` dosyasında gereken değişken adları vardır. Firebase web yapılandırması herkese açık istemci ayarlarıdır; SMTP parolasını bu dosyaya koymayın.

Firebase Console > Authentication > Sign-in method bölümünde **Email/Password** ve **Google** yöntemlerini etkinleştirin. Authentication > Settings > Authorized domains bölümüne yerel geliştirme adresini (`localhost`) ve canlı site alan adını ekleyin.

`firestore.rules` dosyası kullanıcı profillerini, siparişleri, ürünleri ve arama ilanlarını kullanıcı kimliğine göre sınırlar. Kurallar varsayılan olarak tüm erişimi reddettiği için bu uygulama kurallar Firebase projesine dağıtılmadan Firestore işlemleri çalışmaz. Firebase CLI kurulduktan ve doğru Google hesabıyla giriş yapıldıktan sonra proje kökünde `firebase deploy --only firestore:rules` komutuyla kuralları yayımlayın.

### İletişim e-postası

WordPress tema/eklenti kurulumu, iletişim formunu ücretsiz WordPress REST uç noktasına gönderir. Sunucu `wp_mail` ile mesajı `semihakkoyun9@gmail.com` adresine iletir; giriş yapan ziyaretçinin profil e-postası formda kullanılır ve yanıt adresi olur. E-posta teslimatı WordPress barındırıcısının posta ayarlarına bağlıdır. Barındırıcı `wp_mail` gönderimini desteklemiyorsa, sunucuda ücretsiz SMTP eklentisi/sağlayıcı ayarı gerekir.

WordPress dışında web / Vercel / yerel Vite kurulumu iletişim formunu ücretsiz **FormSubmit AJAX** servisiyle doğrudan `semihakkoyun9@gmail.com` adresine otomatik e-posta olarak gönderir (Firebase Spark ücretsiz planında da çalışır, Blaze planı gerektirmez). Google/Firebase hesabıyla giriş yapan kullanıcıların adı ve e-postası forma otomatik doldurulur ve mesajları ayrıca Firestore `contactMessages` koleksiyonuna kaydedilir. İlk gönderimde `semihakkoyun9@gmail.com` adresine gelen tek seferlik **Activate Form** bağlantısına tıklandıktan sonra tüm mesajlar doğrudan gelen kutusuna otomatik düşer. İleride Firebase Blaze planına geçilip Cloud Functions dağıtılırsa `.env.local` içine `VITE_USE_FIREBASE_CONTACT_FUNCTION=true` eklenerek Cloud Functions üzerinden gönderim de etkinleştirilebilir.

WordPress paketini güncellemek için `npm run package:wp` komutunu çalıştırın. Sonra yeni `eldevar-theme.zip` veya `eldevar-plugin.zip` paketini WordPress sitenize yükleyin.

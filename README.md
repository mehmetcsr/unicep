# UniCep 3.1 — çevrimdışı Android demosu

Üniversite öğrencileri için kampüs uygulaması: ders grupları, haftalık program, kulüpler, etkinlikler, StudyMatch çalışma arkadaşı eşleştirme ve sohbet. Bu sürüm sunucusuz, tamamen cihaz içinde çalışan bir Android demosu; sonraki aşama sunucu tarafı.

Android 8+ için tek APK. Sunucu, hesap veya internet gerekmez. Diğer cihazlara veri iletilmez. Örnek öğrenciler ve etkinlikler açıkça demo olarak etiketlenmiştir.

## 3.1 okunabilirlik ve kullanım düzeltmeleri

- Ana içerikler 16 px; eski 8–10 px yazılar kaldırıldı. En küçük yardımcı etiket 12 px.
- Açık/koyu temada açıklama, bağlantı ve düğme renkleri ayrıldı; yorum/paylaş simgelerinin soluk kalması giderildi.
- 320 px ekran için menü, kulüp kartları, saat alanları ve uzun metinler düzenlendi. StudyMatch alt menüde “Eşleş” adıyla yer alır.
- Yanıt seçerken, dosya eklerken ve sohbetler arasında dolaşırken metin taslağı oturum belleğinde korunur. Gönderilen taslak temizlenir. Uygulama yeniden başlatılınca gönderilmemiş taslaklar tutulmaz.
- Yanıt/dosya çubuğu büyüdüğünde mesajlar için ayrılan alan otomatik güncellenir.
- Formlar başlığa odaklanır; klavye dolaşımı pencere içinde kalır. Kapatma düğmesi kaydırırken erişilebilir tutulur.
- /telefon.html önizlemesi 393 px genişlikte ölçeklemeden gösterir; yüksekliği panele uyar. APK ana ekranı bu çerçeveyi kullanmaz.
- Otomatik testler: `npm test` ile 59 test. Fiziksel telefon/Android sistem davranışları ayrıca doğrulanmalıdır.

## 3.0 yenilikleri

- Şifresiz yerel profil oluşturma, profil seçerek giriş ve verileri silmeden çıkış. Gerçek kimlik doğrulaması değildir.
- Aynı üniversite ve normalize edilmiş ders kodu için otomatik ders grubu; katılma/ayrılma ve üyelik bazlı sohbet erişimi.
- Ders grubunda Duyurular, Paylaşımlar, Notlar, Sınıf ve Programım sekmeleri; metin, fotoğraf ve PDF paylaşımı.
- Süreli ders duyuruları: derslik değişikliği, iptal, sınav/ödev ve yoklama bilgisi. Kodlar süre sonunda gizlenir. Öğrenci paylaşımıdır; resmî yoklama kaydı oluşturulmaz.
- Haftalık programda ders adı, hoca, derslik ve saat; çakışma kontrolü, düzenleme, isteğe bağlı haftalık Android bildirimi (0–60 dakika önce) ve 16 haftalık ICS dışa aktarma.
- Ana ekrandan ders grubuna/programa hızlı erişim; sohbetlerde Dersler filtresi; görselleri büyütme ve indirme.
- Eski kayıtlar açılışta ders gruplarına taşınır. Üniversite/ders değişince üyelikler yeniden hesaplanır.

## Önceki sürümden korunanlar

- Ana menüde Kulüpler: kategori ve isim araması, kulüplerim, başvurularım ve yönettiklerim filtreleri.
- Kulüp sayfasında Akış, Etkinlikler, Üyeler, Kaynaklar, Hakkında ve kurucu için Yönetim sekmeleri.
- Kurucu tarafından topluluk kuralları, kategori ve üyelik onayı ayarı; başvuru yanıtlama, üye çıkarma ve sohbet erişimini kapatma.
- Kulüpte bir paylaşımı sabitleme, metin/PDF/fotoğraf/düz metin dosyalı herkese açık kulüp kaynakları.
- Sosyal akışta kulüplerim, derslerim, sorular ve etkileşime göre popüler sıralama; hızlı soru ve anket oluşturma; yorum yazarı veya gönderi sahibi tarafından yorum silme.
- Yaklaşan, bugün, sonraki yedi gün, katıldıklarım, kulüplerim ve geçmiş/iptal etkinlik filtreleri; kategori ve konum araması.
- Sohbetlerde arkadaş, kulüp, grup ve etkinlik filtreleri ve isim araması.
- Tüm araçlar ekranı; ders toplulukları, kaynaklar, ilanlar, planlayıcı, Pomodoro ve kaydedilenlere açıklamalı erişim.
- Tek bildirim açıldığında yalnızca ilgili bildirim okundu işaretlenir.

Sürüm kodu 4 (3.1.0), paket com.unicep.kampus. Önceki APK ile aynı demo imzalama anahtarı kullanılır. Uygulamayı kaldırmadan 3.1 APK'yı güncelleme olarak kurmak mevcut cihaz kayıtlarını korumak üzere tasarlanmıştır; güncellemeden önce Ayarlar'dan yedek almak önerilir. Temel veri şeması 1 olarak korunur; akademik uzantı sürümü 1'dir ve eski yedekler kabul edilir. Yeni arşivde özel imzalama anahtarı bulunmaz. Yeni sürümün yedeğini eski APK'ya yükleme.

## Deneme

APK’yı telefonunda aç ve cihazın istediği kurulum iznini ver. Profilini düzenle veya örnek profille başla. Ayarlar → Demo profilleri bölümünden diğer yerel profillere geçerek mesajlaşma, çalışma istekleri, kulüp başvuruları ve etkinlik giriş kontrolünü deneyebilirsin. Uygulama kaldırılırsa cihaz verileri kaybolur; Ayarlar’dan JSON yedeği al.

## Kapsam

StudyMatch ortak ders/müsaitlik/çalışma tercihi puanlaması, eşleşme istekleri ve çalışma planı; gönderi/fotoğraf/anket/yorum/hikâye; takip ve engelleme; kulüp ve üyelik onayı; etkinlik kontenjanı/bekleme listesi/QR bileti/kodla giriş; yerel sohbet/dosya/ses kaydı; ders kaynakları; ilanlar; ders programı/görevler/Pomodoro; arama/kaydetme; Android yerel hatırlatma/yerel paylaşım/yedek/kaynak dışa aktarma.

QR bileti üretilir; kamera ile QR tarama bu sürüme dahil değildir. Organizatör katılım kodunu yazar. Yerel hatırlatmalar Android izinlerine ve pil yönetimine bağlıdır, dakik zaman garantisi verilmez.

## Kaynak

web/ bağımlılıksız HTML/CSS/JavaScript arayüzü; model.js testlenebilir veri işlemleri; seed.js örnek içerikler. android/ yerel WebView kabuğu, dosya kaydetme, mikrofon ve hatırlatma köprüsü. Uygulama INTERNET izni istemez. Yerel varlıklar https://unicep.local adresinde WebView içinden sunulur; dış ağ istekleri engellenir.

Önizleme: `node preview.mjs` → http://127.0.0.1:4173. Port doluysa `node preview.mjs 4187` kullan. Paketlenen arayüzü denemek için `node preview.mjs 4188 build/assets/web`. Test: `npm test` (model ve akademik alan testleri).

Derleme: önce `npm install`, ardından `build-apk.ps1` komutunu çalıştır. Araçlar varsayılan olarak ../android-tools altında aranır: platform-35/android.jar, build-tools 35 aapt2/d8/apksigner/zipalign/core-lambda-stubs.jar ve Java 17+. JDK yoksa Java 17 JRE + ECJ 3.26 ile derlenebilir. Araç konumlarını script parametresiyle ayarla. Gerçek mağaza dağıtımı için kendi özel imzalama anahtarını kullan. APK'nın içindeki kaynak arşivinde araçlar ve özel imzalama anahtarı bulunmaz.

Android System WebView güncel tutulmalıdır. Tarayıcı önizlemesinde mikrofon, indirme ve bildirim davranışları tarayıcıya bağlıdır; APK dosya kaydetme ve bildirim için yerel Android köprüsünü kullanır. Fiziksel Android cihazında kurulum, mikrofon, dosya kaydetme ve pil yönetimi testleri dağıtımdan önce yapılmalıdır.

## Sonraki sunucu aşaması

Kimlik doğrulama, ortak veritabanı, medya depolama, cihazlar arası iletişim ve push bildirimler eklenmelidir. Bu demo bunları çevrimiçiymiş gibi göstermez. Demo profili geçişi yalnızca yerel test içindir.

## Lisanslar

Manrope: SIL Open Font License 1.1. qrcode-generator: MIT (Kazuhiko Arase). Üçüncü taraf lisansları web/ klasörüne dahildir.

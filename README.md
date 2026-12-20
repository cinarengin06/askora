# Askora • Başlangıç

Bu klasör tasarım ve geliştirme paketidir. Askora.html dosyasını tarayıcıda açıp “Örneği incele” ve “Örnek sayfayla dene” adımlarını izleyin. Fotoğraf önizlemesi yereldir. Soru tanıma, analiz ve haftalık özet sabit örneklerle gösterilir. ekranlar/ içindeki ayrı dosyalar statik referanstır.

## Codex’e gönderilecek mesaj

Askora klasöründeki 00-Codex.md talimatlarını uygula. 01–04 belgelerini ve görsel referansları incele. Mevcut projelere dokunmadan bağımsız Askora mobil uygulamasını oluştur. Planı yazdıktan sonra kodlamaya geç. İlk teslimde 05-Sprintler.md içindeki Sprint 0 ve Sprint 1’i uçtan uca çalıştır, test et ve ardından bağımsız kalan işleri sürdür. Gerçek servis olmadan çalışan demo modu sağla. Canlıya yayınlama. Sonunda başlatma komutlarını, test sonuçlarını ve eksikleri bildir.

## Dosya düzeni

ZIP yüklenemiyorsa arşivi açıp klasörü Codex çalışma alanına yerleştirin. Yeni boş bir depoda belgeleri docs/askora/ altında tutun. Uygulama kaynaklarını proje kökünde oluşturun. Görsel referanslar uygulamaya gömülmeyecek. React Native kaynakları ve mağaza derlemeleri bu pakette henüz bulunmuyor.

## Mobil uygulamayı başlatma

```sh
npm ci
npm start
npm run android
npm run ios
```

Expo SDK 54 uyumlu Expo Go veya uygulama derlemesi gerekir. iOS simülatörü için Xcode ve Android için ADB tarafından görülen bir emülatör gerekir. Varsayılan canlı modda doğrulanmış veli hesabı ve analiz sunucusu gerekir. Aşağıdaki örnek davranışlar yalnızca demo modunda geçerlidir. Galeri ve kamera fotoğrafları yerelde önizlenir. Çoklu, tek, okunaksız, ortak paragraf ve beş ders seçenekleri sabit örneklerdir. Sınıf tercihi cihazda, geri kalan demo durumu oturumda tutulur.

## Doğrulama

```sh
npm run typecheck
npm run lint
npm test
```

RLS testi PGlite içinde yerel PostgreSQL politikalarını, Supabase Auth ve Storage şemalarının hafif karşılıklarıyla çalıştırır. Bu kontrol tam Supabase dağıtım testi değildir.

## Sprint 2 · Canlı bağlantı

Node 22.9+ kullanın. `.env.example` dosyasını yerel `.env` dosyasına kopyalayın. Mobil değişkenlere Supabase adresini, yayımlanabilir anahtarı ve analiz adresini yazın. Model anahtarını yalnız sunucu ortamına ekleyin. `AI_PROVIDER` için `gemini` veya `openai`, `AI_MODEL` için görsel giriş ve JSON destekleyen bir model seçin. İlgili `GEMINI_API_KEY` veya `OPENAI_API_KEY` değerini tanımlayın.

Askora uzak projesinde başlangıç şeması SQL Editor üzerinden uygulandı. Migration dosyasını yalnızca yeni ve boş bir ortam kurarken uygulayın. E-posta doğrulamasını etkinleştirin. Canlı akış için `EXPO_PUBLIC_ASKORA_MODE=live` kullanın. Sunucu doğrulanmış veli oturumunu ve profil sınıfını denetler. Her uygulama açılışında tekrar giriş gerekir.

Ayrı terminallerde `npm run server` ve `npm start` çalıştırın. Android emülatörü için `adb reverse tcp:8787 tcp:8787` ile sunucuya erişim verin. Yerel Supabase kullanıyorsanız aynı işlemi Supabase API portu için de uygulayın. Uzak bağlantılarda HTTPS kullanın.

Fotoğraf, algılama sırasında JPEG olarak gönderilir. Çözüm için seçilen alan, ilgili ortak metin ve varsa işlem fotoğrafı kullanılır. Sunucu görseli istek belleğinde işler. Uygulama geçici kopyalarını başarılı analiz, yeni sayfa veya oturum kapanışında temizler. Profil Supabase’de tutulur. İncelenen sorular ve kontroller oturumla sınırlıdır. Sağlayıcının kendi saklama koşullarını gerçek veriden önce doğrulayın.

İsteğe bağlı `EXPO_PUBLIC_ASKORA_MODE=demo` modu için sunucu veya anahtar gerekmez. Bu klasördeki Android SDK için `export ANDROID_HOME="$PWD/.local/android"` kullanabilirsiniz.

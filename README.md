# Askora

Askora, velilerin bir soru fotoğrafından çözüme, öğrenme analizine ve evde birlikte yapılabilecek bir çalışmaya ulaşmasını sağlayan iOS ve Android uygulamasıdır. Expo SDK 54, React Native, TypeScript ve Expo Router kullanır.

## Mobil uygulama

Node.js 22.9 veya üzeriyle bağımlılıkları yükleyin ve yerel ortam dosyasını hazırlayın.

```sh
npm ci
cp -n .env.example .env
```

`.env` içinde `EXPO_PUBLIC_SUPABASE_URL` ve `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` değerlerini ayarlayın. `EXPO_PUBLIC_ANALYSIS_URL` boş bırakıldığında uygulama aynı Supabase projesinin `/functions/v1/analysis` adresini kullanır. `npm start` ile Expo geliştirme sunucusunu başlatın. Telefona kurulmuş bağımsız uygulama, internet üzerinden Supabase’e bağlanır. Expo Go ile geliştirme sırasında Metro gerekir.

Hesapsız örnekler için `EXPO_PUBLIC_ASKORA_MODE=demo` seçilebilir. Varsayılan `live` modu doğrulanmış veli oturumu ister.

## E-posta koduyla giriş

Veli, yalnızca e-posta adresini girer ve gelen tek kullanımlık 6 haneli kodu uygulamada doğrular. Yerel Supabase Auth için `supabase/config.jsonc`, `supabase/templates/magic_link.html` şablonunu kullanır.

Askora'nın Supabase projesinde de **Authentication → Emails → Magic link or OTP** şablonu `{{ .Token }}` içerecek şekilde ayarlanmalıdır. Supabase yönetim ekranı bu şablonu düzenlemek için özel SMTP yapılandırması istiyor; özel SMTP olmadan varsayılan gönderim yalnızca proje ekibindeki önceden yetkilendirilmiş e-posta adreslerine gider. Bu nedenle canlı projede SMTP ve OTP e-posta şablonu ayarlanmadan herkese çalışan kod teslimi tamamlanmış sayılmaz.

## Supabase ve Gemini

Yeni bir ortam için `supabase/migrations` altındaki başlangıç şemasını uygulayın. Supabase Edge Functions Secrets bölümüne `GEMINI_API_KEY` ve isteğe bağlı `AI_MODEL` ekleyin. Model anahtarı yalnızca sunucuda kullanılır.

```sh
supabase functions deploy analysis --project-ref "$PROJECT_REF"
```

`analysis` işlevi, gelen Bearer belirtecini Supabase Auth ile doğrular. Onaylı e-posta, veliye ait profil ve sınıf eşleşmesi gerekir. Veritabanı sorguları oturum sahibinin RLS kurallarına tabidir. Eski JWT imzasına özgü ağ geçidi kontrolü kapalıdır.

Algılama sırasında sayfa fotoğrafı, çözüm sırasında seçilen bölge, ilgili ortak metin ve varsa işlem fotoğrafı Gemini’ye iletilir. İşlev görselleri istek belleğinde işler. Profil Supabase’de, soru geçmişi ve mini kontroller uygulama oturumunda tutulur.

## Geliştirme

`npm run typecheck`, `npm run lint` ve `npm test` komutları yerel kontrolleri çalıştırır. `server/` altındaki Node.js sunucusu isteğe bağlı yerel geliştirme içindir. Bulut işlevi ve yerel sunucu aynı sağlayıcı ve veri şemalarını kullanır.

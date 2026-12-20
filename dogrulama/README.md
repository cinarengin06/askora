# Askora doğrulama kanıtı

Android 15 (API 35), ARM64 emülatör ve Expo Go 54.0.8 kullanıldı. 360 dp düzende tanıtım ve profil geçişi, 1. ve 3. soruların seçimi, ayrı soru durumları, üç sonuç sekmesi, mini kontrol, örnek hafta ve iki soruluk geçmiş açıldı.

`npm test` seçilmeyen soruya istek gönderilmemesini, soru durumlarının ayrılığını, okunaksız sayfayı, ortak paragrafı, beş dersin çözümünü, kısmi hatayı ve yerel satır erişim kurallarını doğrular. iOS için paketleme kontrolü simülatörde ekran ve erişilebilirlik denetiminin yerini tutmaz.

Yaklaşık 412 dp düzende yazı ölçeği 1,30 ile ana ekran, kamera izni reddi, galeri seçimi ve kırpma, sanal Android kamera ile fotoğraf çekimi ve yerel önizleme doğrulandı. Android ve iOS Expo paketleri dışa aktarıldı.

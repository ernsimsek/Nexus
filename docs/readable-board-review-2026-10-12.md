# Saha kartları okunabilirlik kontrolü · 12 Ekim 2026

Küçük dikey saha kartları yerine geniş kartlar kullanıldı. Görsel, ad, güncel güç ve yetenek ayrı gösterilir. Dolu hatlara boş hatlardan daha fazla yükseklik ayrılır. Fare ve klavye odağı büyük önizleme açar; tıklama/dokunma tam ayrıntı ekranını açar. Kısa ekranlarda ad ve güç önceliklidir; tam metne ayrıntılardan erişilir. Dar ve dolu hatlar yatay kaydırılır.

Önizleme ekran sınırlarına göre yerleştirilir, tıklamaları engellemez ve Escape, yeniden boyutlandırma, hat kaydırma, odak kaybı ve raund geçişlerinde kapanır. Ayrıntılarda etkiler sonrası güç gösterilir; temel güç farklıysa ayrıca yazılır. Görseller mevcut yerel WebP dosyalarından gelir. Yeni bağımlılık veya oyun kuralı eklenmedi.

## Doğrulama

- `npm test`: 72 başarılı, 0 başarısız; 320 deterministik maç simülasyonu dahil.
- `npm run lint`, `npm run typecheck`, `npm run build`: başarılı.
- Gerçek tarayıcıda 1536×708, 1440×900, 390×844, 320×568 ve 844×390 kontrol edildi. Sayfa taşmadı, el ve pas düğmesi görünür kaldı.
- 1536×708 örneğinde saha kartı yaklaşık 184 piksel genişliğindeydi; 1440×900 örneğinde yaklaşık 173×88 piksel. Mobilde 152 piksel genişlik korunur; çok kısa ekranlarda 142 piksel kullanılır.
- Spark Wisp moral sonrası sahada ve ayrıntıda 4, temel güçte 3 gösterdi.
- Saha kartına tıklamayla ayrıntı açma, Escape ile kapatma, dolu hattaki karta tıklayarak seçili kartı yerleştirme ve Iron Colossus'u elden kuşatma hattına sürükleme doğrulandı.
- Mobil boyutta kart ayrıntıları açıldı. Yatay ekranda büyük önizleme ekranın içinde kaldı.
- Tıklamaları yakalayan hat düğmesinin üzerinde saha kartlarının bulunması sağlandı. Boş hat simgeleri ve kısa yatay ekrandaki skor kutuları küçültüldü. Son derlemede 844×390 boyutunda altı hattın tüm skor kutuları kendi sınırları içinde ölçüldü.
- Tarayıcı konsolunda kontrol sırasında hata veya uyarı yoktu.

## Ekran görüntüleri

- [Masaüstü ve büyük önizleme](screenshots/readable-board-desktop.png)
- [Mobil savaş masası](screenshots/readable-board-mobile.png)

Ekran görüntüleri dolu hatlarla kaydedildi. En kısa yatay ekranlarda resim küçük kalır; kart adı ve güç korunur, büyük önizleme ve ayrıntılar tam içeriği sağlar. Kontroller Chromium üzerinde yapıldı; diğer tarayıcılarda bu turda cihaz testi yapılmadı.

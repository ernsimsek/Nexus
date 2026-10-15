# Güncelleme kapanış kontrolü · 12 Ekim 2026

Gwent esintili NEXUS güncellemesi tamamlandı. Kapsam: mevcut yerel tek oyunculu uygulamanın tüm sayfaları, oyun motoru ve AI, kayıtlar, kartlar, güvenlik, performans, klavye kullanımı ve responsive arayüz. Önceki raporlar tarihsel kayıtlardır; bu belge son derlemeyi özetler.

## Son düzeltmeler

- Ana sayfanın otomatik kart döngüsü artık kart animasyonları ve hareket azaltma tercihlerine uyar. Sekme gizlenince zamanlayıcı durdurulur; kart okunurken fare/klavye etkileşimi ve ayrıntı penceresi açıkken otomatik kart değişmez. Görünmeyen vitrin kartları klavye hedefi olmaktan çıkarıldı.
- Eski yerel kayıtların geçişinde yazma başarısızlığı artık başarıyla okunan veriyi gizlemez. Dolu veya yazması engellenmiş depolamada eski desteler ve görsel tercihler kullanılabilir; yazma işlemi güvenli biçimde başarısız olur. Üç regresyon testi eklendi.
- Modal odak döngüsüne `summary` dahil edildi; kapalı `details` içindeki form alanları, gizli ve inert öğeler dışarıda tutulur. Chromium kapalı form alanlarının yerleşim dikdörtgenlerini koruyabildiğinden kapalı panel ayrıca kontrol edilir. Kart ayrıntısındaki eylemi olmayan görselden gereksiz Tab durağı kaldırıldı.
- Önceki saha kartı düzeltmeleri korundu: geniş kartlar, ayrı ad/güç/yetenek, büyük önizleme, güncel ve temel güç, dokunarak ayrıntı açma, dolu hatlarda daha fazla alan ve kısa ekran skor düzeltmeleri.

## Otomatik kontroller

- **75/75 test başarılı**, 0 başarısız. [Test çıktısı](update-final-tests-2026-10-12.txt).
- Testler: puanlama, özel etkiler, pas/boş el, üç raund, geçersiz komutlar, yasal hedefler, AI, 320 tohumlu maçta durum ve kart örneği korunumu, kayıt doğrulaması, CSV formül koruması, çeviriler ve 38 kart görseli.
- Ek olarak 16 hazır deste eşleşmesinde **1.600 simülasyon**, **0 yarım kalan maç**. [Sonuçlar](update-final-balance-2026-10-12.txt). Bu kontrol kilitlenme/bitirme ve dağılım ölçümüdür; insan oyuncular arasında kusursuz denge iddiası değildir.
- `npm run lint`, `npm run typecheck`, `npm run build` ve `git diff --check`: başarılı.

## Güvenlik ve kayıtlar

- npm kayıt sunucusuna bağlanılarak alınan güncel denetim: **0 bilinen bağımlılık açığı**. [Denetim çıktısı](update-final-audit-2026-10-12.json).
- Üretim CSP aktif. Betikler/bağlantılar aynı kökenle sınırlı; satır içi JavaScript, eval, nesne eklentileri ve base etiketi kapalı. Satır içi CSS mevcut React/Framer stilleri için izinli.
- Depolama boyutu, kart kimlikleri, deste kopyaları, sayılar, tarih ve metin uzunlukları doğrulanıyor. Eski kayıtlar korunuyor; geçiş yazma hatası da artık geçerli veriyi gizlemiyor.
- Kullanıcı metinleri React metni olarak gösteriliyor. Tarayıcı testinde HTML benzeri bir deste adı kaydedildi, yenilendi ve metin olarak kaldı; HTML öğesi oluşturulmadı. Sadece bu kontrol için oluşturulan geçici deste silindi, mevcut dört deste korundu.
- Aktif akışta eval veya kullanıcı girdisini HTML olarak çalıştıran yol bulunmadı. Kaynak/dağıtılan yerel varlıkların anahtar/parola desen taramasında eşleşme bulunmadı. Kullanılmayan genel grafik bileşeninin CSS şablonu kullanıcı verisine bağlı değil.

Denetim mevcut istemci uygulaması içindir. Projede çevrim içi sunucu, hesap sistemi veya sunucu tarafı hile önleme yoktur. HTTP güvenlik başlıkları ve frame-ancestors, ileride seçilecek barındırma ortamında yapılandırılmalıdır. Bağımlılık denetimi ve kaynak incelemesi bütün olası açıkların yokluğunu kanıtlamaz.

## Performans

- Yoğun 30 birimlik saha: iki tarafın puanı için ortanca **0,004241 ms**, AI kararı için **0,540935 ms**. [Ölçüm](update-final-performance-2026-10-12.json). Bu makinede motor ölçümüdür; FPS veya kullanıcı cihazı performansı değildir.
- Sayfalar ayrı parçalar halinde yükleniyor; kart görselleri yerel, 512×512 WebP ve liste görselleri gecikmeli yükleniyor. Partikül çizimi sekme gizlenince zaten duruyor; ana sayfa kart döngüsü de bu davranışa eklendi.
- Son ana JS gzip **128,71 kB**, maç JS **14,24 kB**, ana CSS **16,74 kB**, maç CSS **6,08 kB**.

## Gerçek tarayıcı kontrolleri

- Son üretim derlemesinde yedi sayfa, 320×568, 768×1024, 1280×720 ve 1440×900 boyutlarında: **28 kontrol**, yatay taşma veya gözlenen yüklenmiş görselde hata yok. Her sayfada üretim CSP bulundu. [Gözlemler](update-final-responsive-2026-10-12.json).
- Maç hazırlığı ve raund sonucu 390×844'te; savaş masası 844×390'da ayrıca kontrol edildi. El ve pas düğmesi ekran içinde kaldı. Dolu hatlar kendi içinde yatay kaydırılır.
- Koleksiyon araması, boş sonuç, filtre sıfırlama, kart ayrıntısı, Escape ve odağın geri dönmesi doğrulandı. Son ayrıntı penceresinde Tab odağı pencere içinde kaldı.
- Deste oluşturma, isim değiştirme, normal kartlarda iki/kahramanda bir kopya sınırı, yenileme sonrası kayıt ve geçici test destesinin kaldırılması doğrulandı.
- Türkçe/İngilizce geçişi ve hareket azaltma tercihi kontrol edildi; başlangıçtaki Türkçe ve görsel tercihler geri yüklendi.
- Tam maçta 10 kartlık el, iki kart değişim sınırı, birlik çağrısı, çevik kahraman, casusun iki kart çekmesi, sıhhiyeci hedef seçimi, pas, raund sonucu, saha temizliği ve kalan elin korunması çalıştı. Örnek maç 15–17 ve 23–25 ile iki raundda tamamlandı; kayıt profile geçti.
- Son derlemede açılış eli sırasında maçtan çekilme de doğrulandı. Sonuç penceresinde kapalı formun son Tab durağı özet başlığıdır; Tab/Shift+Tab pencere içinde döner. Açık formda da döngü doğrulandı.
- 404 ekranı ve ana sayfaya dönüş çalıştı. Tarayıcı hata/uyarı kaydı boştu. Geçici ekran boyutu değişiklikleri geri alındı.

Kontroller Chromium üzerinde yapıldı; gerçek iOS/Android cihazları ve ayrı Safari/Firefox çalıştırması yapılmadı. Yerel test maçları geçmişte görünür; önceki kayıtlar silinmedi.

## Görseller

- [Son ana sayfa](screenshots/update-final-home.png)
- [Tam maç sonucu](screenshots/update-final-match-result.png)
- [Geniş saha kartları](screenshots/readable-board-desktop.png)
- [Mobil saha](screenshots/readable-board-mobile.png)

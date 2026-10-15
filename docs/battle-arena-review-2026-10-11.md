# Savaş masası arayüzü kontrolü · 11 Ekim 2026

## Değişiklik

Maç ekranı, paylaşılan Gwent görüntüsündeki masa düzeninden esinlenerek yeniden kuruldu. Rakibin kuşatma, menzilli ve yakın hatları üstte; oyuncunun yakın, menzilli ve kuşatma hatları altta. Skorlar, raund taşları, el/deste ve mezarlık bilgileri solda. El ve pas düğmesi ekran içinde kalır. Maç boyunca küresel gezinme çubukları kaldırılır; ana sayfa, rehber, geçmiş ve çekilme araçları üstte bulunur.

Kartlar Pointer Events ile fare veya dokunmatik işaretçi üzerinden sürüklenebilir. Kartı seçip vurgulanan hedefi tıklama/dokunma ve Tab/Enter ile oynama da desteklenir. Sürükleme görüntüsü fare hareketlerinde doğrudan CSS dönüşümüyle taşınır; güç hesapları her hareket için tekrar yapılmaz. Geçerli hedefler `getLegalActions` çıktısından türetilir, bırakma anında güncel oyun durumuyla tekrar doğrulanır.

Casuslar rakip hattına, borazanlar kendi hattına, hava ve genel yakım ortadaki özel alana gider. Yem yalnızca uygun dost birimi hedefler. Sıhhiyeci yerleştirildikten sonra mezarlıktan geri gelecek birim seçilir; seçimden önce hamle tüketilmez. Geçersiz bırakma kartı elde tutar. Escape, işaretçi iptali ve pencere odağı kaybı sürükleme görüntüsünü temizler.

## Otomatik kontroller

- `npm test`: **65 / 65 başarılı**; bunların 6'sı yeni masa yerleşim testidir.
- Yeni testler: sabit/çevik birimler ve casusların doğru tarafı, borazan/bozma/yakım hedefleri, şifacı seçimleri ve kahraman bağışıklığı, yem hedefleri, özel alan ve tekrarlanan hava, sıra/pas/raund sonu ve eski kart seçimi.
- Mevcut motor testleri 320 farklı tohumla oynanan maçlarda kartların korunmasını ve geçerli hamleleri de kontrol eder.
- ESLint, JavaScript tip kontrolü ve üretim derlemesi başarılı.
- Oyun kuralları ve bağımlılıklar bu arayüz çalışmasında değiştirilmedi. Önceki bağımlılık güvenlik denetiminin ayrıntıları `final-quality-review-2026-10-11.md` ve `dependency-audit.json` içinde korunur.

## Gerçek tarayıcıda doğrulanan akışlar

- Açılış eli onayı, tıklayarak karta seçim ve uygun hatta oynama.
- Ember Pack kartını fareyle elden yakın hatta sürükleyip oynama; birlik çağrısı etkisi ve el/deste sayılarının güncellenmesi.
- Storm Lancer'ı yanlış rakip hattına sürükleme: kart elde kaldı, saha değişmedi, sürükleme görüntüsü temizlendi. Ardından geçerli hatta tıklayarak oynandı.
- Casusun yalnızca rakip hattını vurgulaması, o hatta yerleşmesi ve iki kart çekmesi.
- Klavyede Enter ile borazan seçimi ve menzilli hatta oynama; hat puanının 8'den 16'ya çıkması.
- Pas onayı, raund sonucu, ikinci raunda geçiş ve elde kalan kartların korunması.
- İkinci raundda şifacı hedef penceresi: seçimden önce şifacı elde kaldı; Frost Pack seçilince şifacı ve canlandırılan birim doğru hatlara yerleşti.
- Geçmiş penceresinde Tab odağı pencere içinde kaldı; Escape kapattı.
- Son tarayıcı kontrolünde uyarı/hata günlüğü boştu.

Dokunmatik işaretçiler için kod yolu Pointer Events üzerinden ortak çalışır. Gerçek telefon donanımında parmakla sürükleme ayrıca denenmedi; mobil boyutlarda yerleşim ve tıklama/klavye yolu tarayıcıda kontrol edildi.

## Ekran boyutları

| Görünüm | Sonuç |
| --- | --- |
| 320 × 740 | Altı hat, el ve pas görünür; sayfa taşması yok |
| 360 × 640 | Altı hat, el ve pas görünür; sayfa taşması yok |
| 390 × 844 | Altı hat, el ve pas görünür; sayfa taşması yok |
| 768 × 1024 | Altı hat, el ve pas görünür; sayfa taşması yok |
| 844 × 390 | Yatay, sıkışık düzen; sayfa taşması yok |
| 1280 × 720 | Altı hat, el ve pas görünür; sayfa taşması yok |
| 1440 × 900 | Görsel masaüstü kontrolü başarılı |
| 1920 × 1080 | Altı hat, el ve pas görünür; sayfa taşması yok |

Ölçülen boyutlarda sayfanın `scrollWidth/clientWidth` ve `scrollHeight/clientHeight` değerleri eşit. Çok sayıda kart içeren el ve savaş hatları yalnızca kendi içlerinde yatay kaydırılır. Son testlerde boyut geçici olarak değiştirilmiş, teslim öncesinde varsayılan boyuta döndürülmüştür.

## Görseller

- [Masaüstü savaş masası](screenshots/arena-desktop.jpg)
- [Mobil savaş masası](screenshots/arena-mobile.jpg)

Yeni CSS yalnızca maç sayfasıyla yüklenir: 15,49 kB / 4,02 kB gzip. Yeni sürükleme kütüphanesi veya bağımlılık eklenmedi. Kartlar mevcut yerel WebP çizimlerini kullanır.

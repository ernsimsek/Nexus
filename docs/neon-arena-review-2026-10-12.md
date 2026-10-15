# NEXUS arayüzüne dönüş · 12 Ekim 2026

## Düzeltilen sorunlar

Başlangıç eli, boş savaş masası altındaki kısa el bölmesine yerleştirildiği için açıklama ve onay satırı kart yüksekliğini tüketiyordu. Açılış artık ayrı bir hazırlık alanında gösterilir. Kartlar masaüstünde 190–250 px yükseklikte, telefonda 194 px yükseklikte kalır. Kart listesi kendi içinde kaydırılır; onay düğmesi ayrı bir alt satırda görünür. Kart görseli, adı, güç değeri, hattı ve yetenek özeti okunabilir; bilgi düğmesi tam ayrıntıları açar. En fazla iki kart değiştirme kuralı korunur.

Kahverengi, ahşap ve altın ağırlıklı masa tasarımı kaldırıldı. Arka plan, paneller, vurgular, kart çerçeveleri ve düğmeler uygulamanın mevcut `--background`, `--card`, `--foreground`, `--nexus-cyan`, `--nexus-violet`, `--nexus-magenta` ve yazı tipi değişkenlerini kullanır. Neon illüstrasyonlar korunur. Hat ve güçlendirme simgeleri Lucide ikonlarıyla güncellendi.

Yan paneller, ortalanmış bir flex sütunundaki içerik panel yüksekliğini aştığında dışarı taşıyordu. Skor, isim, raund taşları, el/deste bilgisi ve mezarlık düğmesi artık açık grid satır ve sütunlarında yer alır. Kısa masaüstü ve yatay ekranlar için sıkı düzenler vardır. Çok kısa yatay ekranda pas durumu isim yanında bayrakla gösterilir. El açıklaması ve pas düğmesi ayrı sütunlardadır; uygun hedef bulunmadığı mesajı artık alan dışına mutlak konumlanmaz.

Savaş masası, kart eli ve pas düğmesi aynı ekranda kalır. Kart yerleştirme kuralları ve sürükleme motoru değiştirilmedi.

## Kontroller

- **65/65 test başarılı.** Motor, hedef seçimi, depo güvenliği ve 320 farklı tohumla maç akışları dahil mevcut testler çalıştırıldı.
- ESLint, tip kontrolü ve üretim derlemesi başarılı.
- Tarayıcıda başlangıç kartlarını tıklama/Enter ile seçme, iki kart sınırı, kart ayrıntıları ve Escape ile kapatma doğrulandı.
- İki kart değiştirerek açılışı onaylama ve oyuna geçiş çalıştı.
- Yeni tasarımda Ember Pack'i fareyle yakın hatta sürükleme, birlik çağrısı ve başka kartı seçip vurgulanan hatta tıklayarak oynama çalıştı.
- Pas, raund sonucu ve sonraki raunda geçiş doğrulandı.
- Türkçe ve İngilizce arayüz metinleri kontrol edildi; test sonunda önceki Türkçe dil tercihi geri yüklendi.
- Tarayıcıdaki son hata/uyarı günlüğü boştu.

## Görünüm ölçümleri

Hazırlık alanı 320×568, 390×844, 844×390, 1280×650, 1440×900 ve 1920×885 boyutlarında kontrol edildi. En küçük görünümde bile kart yüksekliği 194 px; masaüstü 1440×900 görünümünde kart görseli yaklaşık **213×225 px**. Onay satırı kart listesinden sonra yer alır; metin ve düğme dikdörtgenleri kesişmez; düğme ekran içinde kalır.

Savaş masası 320×568, 360×640, 390×844, 844×390, 1280×621, 1280×650 ve 1920×885 boyutlarında kontrol edildi. Mezarlık, skor ve diğer görünen panel çocuklarının sınırları panel içindedir. Masa ve el bölümü kesişmez; el bölümünün altı ekran içinde kalır. Her iki taraf pas geçmişken kısa ekran kontrolleri tekrarlandı ve panel taşması görülmedi. Masaüstü görünümünde panel öğelerinin birbirleriyle kesişmediği ayrıca ölçüldü.

Hazırlık kartları ve dolu savaş hatlarının kendi içindeki kaydırma dışında sayfa taşması yoktur. Geçici ekran boyutu ayarları teslim öncesi sıfırlandı. Gerçek telefon donanımındaki parmakla sürükleme ayrıca denenmedi; mobil boyutlarda yerleşim tarayıcıda kontrol edildi.

## Ekran görüntüleri

- [Büyük başlangıç eli · masaüstü](screenshots/neon-opening-desktop.jpg)
- [Büyük başlangıç eli · mobil](screenshots/neon-opening-mobile.jpg)
- [Neon savaş masası · masaüstü](screenshots/neon-battle-desktop.jpg)
- [Neon savaş masası · mobil](screenshots/neon-battle-mobile.jpg)

Yeni bağımlılık eklenmedi. 11 Ekim'deki kahverengi masa ekranları ve raporu önceki tasarımın kayıtlarıdır; güncel tasarım bu belgede gösterilir.

# NEXUS · Son kalite ve çeşitlilik kontrolü

11 Ekim 2026. İnceleme kapsamı: yerel React/Vite uygulaması, Gwent esintili raund motoru, AI, depolama, kart havuzu, masaüstü ve mobil arayüz. Önceki raporlar tarihsel ölçümlerdir; bu belge güncel sonuçları içerir.

## Yapılan düzeltmeler

- Puanlama, her birim için aynı sırayı tekrar taramak yerine sıra bilgilerini iki geçişte topluyor. React sahayı durum değişiminde bir kez hesaplıyor; AI her aday hamlenin iki tarafını birlikte değerlendiriyor. Değişebilir motor taslaklarını bozabilecek bir önbellek kullanılmıyor.
- Koleksiyon filtresindeki çıkış ve yerleşim animasyonları, hızlı tıklamada kaybolan kartın başka kartın üzerine gelmesine ve yanlış ayrıntının açılmasına yol açıyordu. Liste artık doğrudan güncelleniyor. Kartın kendi etkileşim animasyonu korunuyor.
- Koleksiyon 320 pikselde tek sütuna sığabiliyor. Hat ve etki filtreleri, filtre sıfırlama ve erişilebilir sonuç bildirimi eklendi.
- El kartları rakibin sırasında devre dışı kalıyor. Seçilen kartın eylem paneli mobilde görünür alana kaydırılıyor. Sahadaki birimler klavye veya dokunmayla incelenebiliyor.
- Uygun hedef olmayan özel kartlar nedeni açıklıyor. Birlik çağrısı, yakılan birimler, çekilen kartlar, diriltme, yem ve bozma etkileri görünür bildirim ve hamle geçmişine yazılıyor. Başlangıç eli onaylandıktan sonra eski değiştirme yönergesi gösterilmiyor.
- Maçtan çekilme, AI sırasında da aynı doğrulanmış motor komutunu kullanıyor.
- Hazır stratejiler ve kaydedilen desteler maç seçiminde ayrıldı. Güncel hazır desteler denenirken önceki kişisel desteler korunuyor. Rakip stratejisi seçilebiliyor.

## Yeni kartlar

Toplam **38 kart**: 20 birim, 18 özel kart. 8 yeni birim ve 2 yeni özel kart, Türkçe/İngilizce kuralları ve farklı görselleriyle eklendi.

| Kart | Hat / güç | Kural |
| --- | --- | --- |
| Ember Pack · c013 | Yakın / 6 | Aynı kartın diğer kopyalarını elden ve desteden çağırır. |
| Frost Pack · c014 | Menzilli / 4 | Aynı kartın diğer kopyalarını elden ve desteden çağırır. |
| Storm Lancer · c015 | Yakın / 5 | Rakip yakın hattı en az 10 güçteyse en güçlü uygun birimleri yakar. |
| Siege Twins · c016 | Kuşatma / 4 | Aynı hattaki kopya sayısıyla güç çarpılır. |
| Dawn Medic · c017 | Yakın / 3 | Kahraman olmayan birimi atılanlardan geri getirir; yeteneği yeniden çalışır. |
| Aether Scout · c018 | Kuşatma / 3 | Rakibe yerleşir; sahibine en fazla 2 kart çektirir. |
| Eclipse Phoenix · c019 | Yakın veya menzilli / 9 | Çevik kahraman; özel etkilerden korunur. |
| Sun Warden · c020 | Menzilli / 5 | Kendi hattını havadan korur; ayrıldığı anda koruma biter. |
| Disruption Pulse · s007 | Özel | Seçilen rakip hattındaki borazanı atar; birimler kalır. |
| Row Inferno · a006 | Özel | En az 10 güçteki rakip hattının en güçlü uygun birimlerini yakar. |

Birlik çağrısı atılan kartları çağırmaz ve ek kopyaları yeni bir oyuncu hamlesi saymaz. Siper yalnızca bulunduğu taraf ve hattı etkiler. Yakım eşit güçteki hedefleri, saha değişmeden önce birlikte belirler; kahramanlar ve yemler korunur.

İki yeni hazır deste: **Ember Alliance** ve **Storm Keepers**. İlk örnek dağılımlar simülasyonla karşılaştırıldı ve kart avantajı/güçlendirme dağılımları düzenlendi. Son ölçümde Ember Alliance aynasında 47–44 galibiyet ve 9 beraberlik; Storm Keepers aynasında 45–46 galibiyet ve 9 beraberlik çıktı. Farklı desteler arasındaki avantajlar devam ediyor; bu küçük AI örneklemi insan oyuncular arasında kusursuz denge kanıtı değildir.

## Performans

`npm run benchmark:engine` aynı tohum, açılış eli ve 30 birimlik sentetik yoğun saha üzerinde yedi ölçümün ortancasını verir. Sonuçlar bu makineye ve koşullara aittir; FPS ölçümü değildir.

| Ölçüm | Önce | Sonra | Yaklaşık azalma |
| --- | --- | --- | --- |
| İki tarafın toplam puanı | 0,017794 ms | 0,006301 ms | %65 |
| AI hamle seçimi | 0,745897 ms | 0,563950 ms | %24 |

Ham sonuçlar: [önce](performance-before.json), [sonra](performance-after.json). Yeni görseller 512×512 WebP, her biri yaklaşık 91–123 kB; toplam ek boyut 1.105.720 bayt. Görseller yerel, asenkron çözümleniyor ve kart listelerinde gecikmeli yükleniyor. Sayfalar ayrı JS parçaları olarak yükleniyor. Son ana JS parçası gzip 128,24 kB, maç parçası gzip 9,51 kB, CSS gzip 17,00 kB.

## Güvenlik

- Güncel `npm audit` sonucu: **0 bilinen bağımlılık açığı**, tüm önem düzeyleri sıfır. [Ham denetim](dependency-audit.json).
- Üretim HTML'ine CSP eklendi: betikler ve bağlantılar aynı kökenle sınırlı; nesne eklentileri ve base etiketi engelli. Google Fonts yalnızca font ve stil kaynaklarında izinli. React/Framer'ın dinamik stilleri için satır içi CSS izinli; satır içi JS ve eval izinli değil. Geliştirme HMR'ı üretim CSP'sini kullanmaz.
- Yerel kayıtlar okunurken 2 milyon karakter sınırı, deste sayısı/kart sayısı/metin uzunluğu sınırları, bilinen kart kimlikleri ve tekrarlı deste kimliği kontrolü var. Bilinmeyen deste ve maç alanları aktarılmıyor.
- Maç kayıtlarının sayıları, tarihler, isimler ve iç içe raund puanları doğrulanıyor. Bozuk veri profil sayılarının NaN olmasına veya arayüz hatasına neden olamıyor. Maç kayıtları çağıranın sonradan değiştiremeyeceği biçimde kopyalanıyor. Çeviri aramasında constructor/__proto__ gibi prototip anahtarları metin olarak korunuyor; nesne veya işlev dönüp arayüzü bozamıyor.
- Geri bildirim tarihleri, puanları ve yorum tipi/uzunluğu doğrulanıyor. CSV'de formül çalıştırabilecek başlangıçlar etkisizleştiriliyor.
- Eski kayıt alanları korunuyor. Kullanıcı metinleri React tarafından metin olarak işleniyor; aktif oyun akışında kullanıcı metnini HTML veya JS olarak çalıştıran yol bulunmadı. Depoda bulunan, oyun tarafından kullanılmayan genel grafik bileşeninin CSS şablonu kullanıcı girdisine bağlı değil.

Bu uygulama yerel ve istemci tarafında çalışan bir prototiptir. İnceleme çevrim içi sunucu, kimlik doğrulama veya sunucu tarafı hile önleme kapsamına girmez; bunlar projede mevcut değildir. CSP'nin HTTP başlığıyla sunulması ve frame-ancestors gibi başlık gerektiren kurallar, ileride seçilecek barındırma ortamında ayrıca yapılandırılmalıdır.

## Test ve ekran sonuçları

- **59/59 otomatik test başarılı**. [Son test çıktısı](final-test-results.txt).
- Motor testlerinde **320 tohumlu maç**, tüm 16 deste eşleşmesini kapsıyor: yasal hamle, kaynak durumun değişmemesi, 40 kart örneğinin kaybolmaması/çoğalmaması ve en fazla üç raundda bitiş doğrulanıyor.
- Ayrıca 16 eşleşmede maç boyunca **listelenen her yasal alternatif hamle** ayrı ayrı uygulanıp kart örneklerinin korunması kontrol ediliyor.
- Son denge çalışması **1.600 maç**: 16 eşleşmenin her birinde 100 maç; **0 yarım kalan maç**. [Son dağılımlar](balance-final.json). İlk zayıf örneklerin teşhis çıktısı [burada](balance-expanded.txt).
- `npm run lint`, `npm run typecheck`, `npm run build` ve `git diff --check` başarılı.
- Chromium üzerinde geliştirme sürümünün yedi sayfası 320, 390, 768, 1024, 1440 pikselde; üretim sürümünün yedi sayfası 390 ve 1440 pikselde kontrol edildi. Sayfa dışına yatay taşma veya gözlenen yüklenmiş görsellerde hata yok. [49 sayfa/genişlik gözlemi](responsive-checks.json). Gerçek iOS/Android cihaz ve ayrı Safari/Firefox çalıştırması yapılmadı.
- Üretimde CSP aktifken tüm sayfalar açıldı; tarayıcı uyarı/hata kaydı boştu. İngilizce yeni kart kuralları kontrol edilip Türkçe tercih geri yüklendi.
- Üretim maçında 10 kartlık el, en fazla iki değişim, birlik çağrısı, casus çekişi, çevik kahraman, hedefli yakım, bağ, moral, sıhhiyeci-casus zinciri, pas, raund geçişi ve tamamlanmış maç kaydı elle doğrulandı. Yenileme sonrası profil yeni sonucu korudu; önceki maç kaydı da kaldı.
- Kart ayrıntı penceresinin Escape ile kapanması ve odağı seçilen karta geri vermesi kontrol edildi. 320 pikselde ayrıntı kaydırılabilir ve kapanabilir.

## Görseller ve kanıtlar

Yeni görseller built-in **image_gen** ile, özgün anime savaş yaratığı/enerji illüstrasyonu yönünde üretildi. Her kart için ayrı çağrı ve ayrı prompt kullanıldı; tüm son dosyalar `public/art/cards/` içinde: `c013.webp`, `c014.webp`, `c015.webp`, `c016.webp`, `c017.webp`, `c018.webp`, `c019.webp`, `c020.webp`, `s007.webp`, `a006.webp`.

Tam promptlar, kaynak dosyalar ve son yollar: [yeni kart görsel manifesti](new-card-art-sources.json). Bütün 38 kartın yerel WebP'si, boyutu, benzersiz dosya içeriği ve motor/görünüm eşlemesi test ediliyor. Yeni görseller temas sayfasında ayrıca gözle incelendi.

- [10 yeni görsel](screenshots/new-card-art.jpg)
- [Masaüstü maç](screenshots/qa-desktop-match.jpg)
- [Mobil raund sonucu](screenshots/qa-mobile-round.jpg)
- [Tamamlanan maç](screenshots/qa-match-result.jpg)

# İlk oynanış kalibrasyonu

Bu kayıt, motorun ilk denge kontrolüdür; insan oyuncuların kazanma oranı tahmini değildir.

## Yöntem

- İki hazır deste aynı basit AI karar politikasıyla oynatıldı.
- Her eşleşmede destelerin oyuncu/AI koltukları 200'er kez değiştirildi.
- Her maç ayrı sabit seed ile başladı; iki taraf da açılış elini aynı mulligan politikasıyla seçti.
- Eşleşme başına 400 maç çalıştırıldı.

## Bulgular ve değişiklik

| Kontrol destesi | Aggro galibiyeti | Kontrol galibiyeti | Ortalama tur |
|---|---:|---:|---:|
| İlk liste | 106 / 400 (%26,5) | 294 / 400 (%73,5) | 13,43 |
| İki Guard değiştirildi | 172 / 400 (%43,0) | 228 / 400 (%57,0) | 13,09 |

Chrono Control listesindeki `Neon Sentinel` ve `Quantum Knight`, sırasıyla `Shadow Dancer` ve `Spark Wisp` ile değiştirildi. İlk liste aynı anda iki yüksek dayanıklılıklı Guard içeriyordu; Guard kuralı, rakibin yüz saldırılarını bu birimleri kaldırana kadar kapatıyordu. Değişiklik desteye iki daha kırılgan, erken baskı kurabilen seçenek ekledi. Kontrol destesi hâlâ hafif avantajlı, ancak fark önemli ölçüde azaldı.

## Sınırlamalar ve takip

Bu sonuçlar AI'ın hamle önceliklerine bağlıdır. İnsan oyuncular hedef seçimi ve hamle sıralamasında farklı oynayacağı için bu oranlar canlı denge hedefi olarak kullanılmamalıdır. Önceki aynalı deste ölçümünde ilk oyuncu Quantum Aggro ile %55,5; Chrono Control ile %63 kazandı. İlk oyuncu avantajı ayrıca ölçülmeli ve ikinci oyuncuya küçük, anlaşılır bir telafi seçeneği (ör. tek kullanımlık Nexus enerjisi) değerlendirilmelidir.

Sonraki denge turunda AI'ın kendi sahasını savunma ve ölümcül hamleleri önceliklendirme davranışı iyileştirilmeli; ardından desteler hem aynı AI ile hem de insan denemeleriyle yeniden gözden geçirilmelidir.

## İlk başlayan oyuncu telafisi

Maçın ilk oyuncusu seed'e bağlı olarak seçilir; böylece tekrar üretilebilir maçlarda başlama sırası da sabit kalır. İkinci oyuncu ilk dört turunun her birinde bir ek mana alır. Birim testleri iki başlama sırasını, dört bonus turunu ve bonusun sonra sona ermesini doğrular. Bu telafi, gerçek oyuncu maçlarından oran toplanana kadar geçici denge ayarı olarak görülmelidir.

## AI karar güncellemesi

AI artık mevcut cana göre ölümcül saldırı ve hasar büyülerini önceliklendirir; birim saldırılarında öldürme değeri ile olası kaybı tartar. Temel senaryolar testlerle kapsandı. Bu sezgisel puanlama güçlü oyuncu stratejisi anlamına gelmez; sonraki denge ölçümünde AI'ın değişen kararlarının etkisi ayrıca izlenmelidir.

## Maç sonu akışı

Sonuç ekranı artık gerçek maç durumundan sonuç, tur, oynanan kart, kalan can ve sahadaki birim sayılarını gösterir. Aynı desteyle rematch ve maçtan gelen desteyi Deck Builder'a geri taşıma akışı eklendi. Özet ve kart sayacı için regresyon testleri eklendi.

Deck Builder desteleri artık tarayıcının yerel depolamasında saklanır. Sayfa yenileme veya maçtan deste düzenlemeye dönüş deste adını ve listesini kaybettirmez. Bu kayıt cihaz/tarayıcıya özeldir; hesap senkronizasyonu sağlamaz.

Kart yüzü, kart inceleme penceresi ve maçtaki seçili kart paneli artık aynı uygulanabilir kural metnini kullanır. Hedef gerektirmeyen kartlar açıklama görülmeden oynanmaz; önce seçilir, sonra onaylanır. Maç sonuçları cihazda son 50 maç olarak saklanır. Bu prototipte çevrim içi eşitleme veya sunucu hesabı yoktur.

Ek kontrol sırasında saldırı ile lider canı sıfıra düşünce maçın hemen sonuçlanmaması düzeltildi; bunun için ayrı bir regresyon testi eklendi.

Profil sayfası artık son 50 yerel maçtan galibiyet, oran, seri ve deste istatistiklerini hesaplar. Örnek çevrim içi liderlik tablosu kaldırılıp bağlantı durumunu açıklayan bir ekran eklendi. Settings sayfasında görsel tercihler artık kaydedilip kartlarda, parçacıklarda ve hareket azaltmada uygulanıyor; ses ve online bildirim kontrolleri desteklenmediği için pasif açıklamaya dönüştürüldü.

İlk açılışta temel amaç, mana, hedefleme, anahtar sözcükler, ikinci oyuncu telafisi ve deste tükenmesini anlatan kısa bir savaş rehberi gösterilir. Oyuncu rehberi kapattıktan sonra tercih yerelde saklanır; maç ekranındaki `RULES` düğmesiyle her zaman yeniden açılabilir.

Deste bittikten sonraki boş çekişler artık artan Nexus yorgunluğu uygular: 1, 2, 3 ve devamı. Bu değişiklikten sonra 1.200 maçlık eşleşmede Aggro %51,1, Control %48,9 kaldı; ilk koltuk oranı %51,4 oldu.

## Güncel deste dengesi kalibrasyonu

Yeni AI ile her eşleşme 1.200 kez, başlama sırası yarı yarıya değiştirilerek oynatıldı. Her iki koltuk aynı karar AI'ını kullandı. İkinci oyuncuya tek seferlik yüksek mana vermek yerine, ilk dört turunda her tur +1 mana verildi; bu, erken oyuna tek seferde aşırı yük bindirmeden avantajı azaltan daha yumuşak bir eğri sağladı.

| Deste ayarı | Aggro-Control sonucu | İlk koltuk galibiyeti | Ortalama tur |
|---|---:|---:|---:|
| Kontrol'de ek Guard yok | Aggro %59,4 – Kontrol %40,6 | %52,8 | 9,93 |
| Kontrol'e 1 Neon Sentinel eklendi | Aggro %51,1 – Kontrol %48,9 | %51,4 | 10,22 |
| Kontrol'e 2 Guard eklendi | Aggro %43,0 – Kontrol %57,0 | %51,7 | 10,46 |

Bu nedenle Chrono Control'a bir `Neon Sentinel` eklendi; yüksek maliyetli `Chrono Sage` çıkarıldı. Aynalı maçta Aggro ilk koltuk %55,0; Kontrol ilk koltuk %48,3 kazandı. Saldırıyla ölümcül hasar sonrası maçın geç bitmesi düzeltilince simülasyon aynı galibiyet oranlarını verdi; ortalama tur 10,22 olarak güncellendi. İki deste arasındaki fark ve başlama sırası bu AI modeli altında makul sınıra yaklaştı. Bu sonuç insan oyuncu dengesini kanıtlamaz; test yardımcı aracı `npm run simulate:balance -- 1200` ile tekrar üretilebilir.

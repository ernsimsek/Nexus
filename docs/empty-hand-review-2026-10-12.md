# Boş el ve raund geçişi · 12 Ekim 2026

Kullanıcı ilk raundu kazandıktan sonra kart alamadığını ve AI'ın maçı çok hızlı kazandığını bildirdi; ilk raundun sonunda elinde kart kalmadığını doğruladı.

Motor bu senaryoda yeni kart çekmez. El boşalınca oyuncu otomatik pas geçer. AI'ın elinde puan ekleyen kartlar kalmışsa, ikinci ve üçüncü raundu çok az hamleyle kazanabilir. Raundlar arasında `NEXT_ROUND` komutu gerekir; AI raund sonucu aşamasında hamle seçemez. İki tarafın eli de boşsa sonraki raund beraberlikle hesaplanır; otomatik olarak AI'a verilmez.

Kurallar korunarak açıklamalar iyileştirildi:

- El boşaldığında otomatik pasın nedeni Türkçe/İngilizce hamle günlüğüne yazılır.
- Son iki kartta yeni raundda kart çekilmeyeceği belirtilir.
- Boş el bölümü ve durum satırı otomatik pası açıkça gösterir.
- Raund sonucu ekranı sonraki raunda kalan kart sayısını ve el boşsa sonucunu gösterir.
- Rehber ve README bu durumu açıklar.

Üç regresyon testi eklendi: ilk raundu kazanan boş elli oyuncunun kalan iki raundu kaybetmesi ve her geçişin ayrı komut gerektirmesi; iki boş elde beraberliğin AI'a yanlış galibiyet vermemesi; elde saklanan kartların sonraki raundda oynanabilmesi ve yeni günlüklerin Türkçe çevirisi.

**68/68 test**, lint, tip kontrolü ve üretim derlemesi başarılı. Gerçek tarayıcıda normal kart oynama yolu kullanılarak el tüketildi; ilk raund 80–63 kazanıldı ve sıfır kart açıklaması sonuç penceresinde doğrulandı. Tarayıcı hata/uyarı günlüğü boştu.

[Boş elle kazanılan raundun yeni açıklaması](screenshots/empty-hand-round-warning.jpg)

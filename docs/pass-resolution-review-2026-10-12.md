# Pas ve AI kararları · 12 Ekim 2026

Kullanıcı pas verdiği her raundun AI lehine bitmesini sorguladı. Somut örneği: oyuncu **23**, AI **26** puandayken pas vermek.

Bu durumda AI zaten öndedir. AI stratejisi, pas veren rakibinden yüksek puandaysa doğrudan `PASS` seçer. İki taraf pas verdiğinde motor mevcut toplamları karşılaştırır: **23–26, AI raundu kazanır**. AI'a ilave puan verilmez ve ekstra kart oynanmaz. Mevcut uygulamada zorluk seviyesi ayarı bulunmaz; tek karar stratejisi vardır.

Pas, o raundda kart oynamayı bırakır. Oyuncu kart oynadığında sıra zaten otomatik olarak rakibe geçer. Pas verdikten sonra rakip birden fazla kart oynayabilir; bu kural her iki tarafa da uygulanır. Rakip yetişemezse pas veren taraf yine kazanır.

## Kontroller ve arayüz düzeltmesi

Dört hedefli test eklendi:

- Pas mevcut puanı, eli veya raund taşlarını değiştirmez. Oyuncu 20 puanda pas verdiğinde AI toplam 12 puana ulaşırsa oyuncu kazanır.
- Oyuncu 6 puanda pas verirse AI uygun bir 8 puanlık kart oynayıp pas verir; diğer kartlarını saklar.
- Bildirilen **23–26** senaryosunda AI ekstra kart oynamadan pas verir; puanlar değişmeden raundu kazanır.
- AI pas verdiğinde oyuncu oynamaya devam ederek AI'ın 8 puanını 11 puanla geçebilir.

**72/72 test başarılı.** Lint, tip kontrolü ve üretim derlemesi başarılı. Zorluk veya kazanma kuralları değiştirilmedi.

Düğme artık **Raundu pas geç** der. Onay ekranı sıranın kart oynandıktan sonra otomatik geçtiğini, pasın kalıcı olduğunu ve rakibin oynamaya devam edebileceğini açıklar. Onay öncesinde iki tarafın puanı ve rakibin kart sayısı gösterilir. Gerçek tarayıcıda bu metinler ve puanlar doğrulandı; 320×568 görünümünde puan kutuları birbirine girmedi ve pencere ekrana sığdı.

[Yeni pas açıklaması ve puan özeti](screenshots/pass-round-explanation.jpg)

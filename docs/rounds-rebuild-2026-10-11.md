# NEXUS raund sistemi · 11 Ekim 2026

## Tasarım

Referans Witcher 3 içindeki Gwent'tir. Resmi [Gwent oyun rehberi](https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/en-Manual-Gwent-ONLINE.pdf) temel alınmıştır: her hamlede tek kart, üç savaş hattı, toplam güç, 10 kartlık açılış eli, en fazla iki değişim, kalıcı pas, elde kalan kartların sonraki raunda taşınması ve iki raund kaybında maçın bitmesi. Eşit puanda iki taraf da bir taş kaybeder.

NEXUS özgün kart adlarını ve daha önce üretilen 28 illüstrasyonu kullanır. Bu sürümde kolay anlaşılır tek ortak kart havuzu vardır. Gwent'in tüm fraksiyon ve lider sistemlerini kopyalamaz: lider yetenekleri ve fraksiyon pasifleri bu sürümde yer almaz. Deste 20 kart, en az 12 birim, normal kart başına iki ve kahraman başına bir kopyayla sınırlıdır. Tüm kartlar prototipte açıktır.

## Değişiklik

Önceki can, mana, birim saldırısı, Guard/Rush/Barrier, Nexus yükü, yorgunluk ve tur sonu sistemi kaldırıldı; ilgili motor dosyaları ve o sisteme ait testler silindi. Yeni motor sıfırdan oluşturuldu.

Kartların güç, hat, kahraman, hedef ve yetenek tanımları tek kaynakta tutulur. Koleksiyon, kart ayrıntısı, deste oluşturucu ve maç ekranı aynı tanımları gösterir. Mana maliyeti ve can/saldırı istatistikleri yerine güç ve hat görünür. Destede mana eğrisi yerine hat dağılımı vardır.

Casus rakibe puan verir ve sahibine desteden en fazla iki kart çektirir. Sıhhiyeci atılan kahraman olmayan bir birimi tekrar oynar; geri gelen casus tekrar kart çektirir. Geri gelen sıhhiyeci, atılan kartlardaki ilk uygun birimi otomatik seçer. Çevik birimler elle yakın/menzilli seçer; sıhhiyeci tarafından geri gelen çevik birim varsayılan yakın hattına yerleşir.

Birlik bağı temel gücü aynı hattaki kopya sayısıyla çarpar; moral diğer kahraman olmayan birimlere +1 verir. Hava temel gücü iki tarafta da 1 yapar; ardından bağ/moral/borazan uygulanır. Borazan aynı hatta birikmez. Kahramanların gücü değişmez ve yakım/yem/sıhhiyeci hedefi olamaz. Yem sıfır güçlü bir yer tutucu bırakır. Yakım eşit güçteki en güçlü uygun kartları iki taraftan eşzamanlı kaldırır.

## Arayüz ve AI

Yeni maç girişi üç adımlı açıklama gösterir. Türkçe/İngilizce rehber, iki kartlık açılış değişimi, her tarafın üç hattı ve toplamı, eldeki/destedeki kart sayıları, raund taşları, kartın tam kuralı, hedef/hat seçimi, pasın kalıcı olduğu uyarısı, raund sonucu ve sonraki raund düğmesi eklendi. Raund sonucu incelenirken saha korunur; sonraki raunda geçerken temizlenir.

AI aynı motorun yasal hamlelerini kullanır. Açık saha puanını, kendi elini ve rakibin kart sayısını değerlendirir; rakibin gizli kart kimliklerini karar için kullanmaz. Pas geçmiş rakibi geçince kart harcamayı bırakır. AI sezgisel bir başlangıç stratejisidir; insanlarla oynanış ve denge değerlendirmesi sürdürülmelidir.

## Kayıt uyumluluğu

Yeni desteler, maçlar, rehber ve geri bildirimler `nexus.rounds.*` anahtarları kullanır. Önceki kayıtlar silinmez veya yeni oyun sonuçlarıyla karıştırılmaz. Kullanıcının dil ve görsel tercihleri korunur. Eski desteler otomatik dönüştürülmez; yeni örnek desteler kullanılır. Kart dosyaları korunmuştur.

## Doğrulama

- 43/43 test başarılı. Eski savaş testlerinin yerine raund/puan/pas testleri yazıldı.
- 100 deterministik AI maçı boyunca geçişlerin yasal olması, önceki durumun değişmemesi, tekrar üretilebilirlik ve tüm 40 kart örneğinin tekil olarak korunması denetlendi.
- 600 denge simülasyonunun tamamı sonuçlandı: Vanguard aynası 82/93 galibiyet ve 25 beraberlik; Strategists aynası 93/96 galibiyet ve 11 beraberlik; çapraz eşleşme 73/107 galibiyet ve 20 beraberlik. Tamamlanmayan maç yoktu. Bu sonuçlar deste güçlerinin eşit olduğunu kanıtlamaz; Strategists çapraz eşleşmede daha güçlü görünüyor.
- Lint, JavaScript tip kontrolü ve üretim derlemesi başarılı.
- Tarayıcıda yeni Türkçe rehber, iki kart değişim sınırı, Enter ile onay, AI'ın ilk hamlesi, casusun rakip hattına yerleşmesi/iki kart çekmesi, tek kart sonrası sıra geçişi, kuşatma puanı, pas, raund sonucu ve sonraki raundda elin korunması kontrol edildi.
- 1240×900 masaüstü ve 390×844 mobil ekran test edildi. Mobilde yatay taşma yok; çevik kartın menzilli hat seçimi doğru uygulandı.
- Maç iki raund kaybıyla sonuçlandı; 10–14 ve 8–11 raund sonuçları gösterildi. Yeni profil bir maç/üç oynanan kart kaydetti; yenilemeden sonra korundu. Önceki oyun kayıtları dahil edilmedi. Tarayıcı hata günlüğü boştu.

[Ekran: masaüstü](screenshots/rounds-desktop.jpg) · [Ekran: mobil](screenshots/rounds-mobile.jpg)

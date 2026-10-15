# NEXUS yeniden analiz raporu

Son tarama: 25 Eylül 2026

## Mevcut durum

Proje artık görsel bir demo yerine baştan sona oynanabilen yerel bir kart oyunu prototipidir. Oyun kuralları React ekranından ayrılmıştır; oyuncu ve AI aynı yasal hamle üretimini ve komut doğrulamasını kullanır. Desteler, maç geçmişi ve tercihler tarayıcıda saklanır.

## Tamamlanan kritik alanlar

- Kart oynama, hedefleme, saldırı, tur, mana, mulligan ve maç sonucu
- Guard, Rush ve Barrier kuralları
- Kart metni ile motor etkisinin aynı içerik kaynağından gelmesi
- İlk oyuncu telafisi ve tekrar üretilebilir denge simülasyonu
- Ölümcül saldırının maçı hemen bitirmesi
- Artan deste tükenme hasarı
- AI'ın ölümcül hamle ve takas değerlendirmesi
- Deste ve maç geçmişinin yerel kaydı
- Gerçek yerel veriden hesaplanan profil
- Çalışan görsel ayarlar ve ilk oyuncu rehberi
- Test, lint, typecheck ve üretim build hattı

## Kalan önemli işler

1. İnsan oynanış testleri: AI simülasyonu eğlenceyi, kartların anlaşılmasını veya maç temposu hissini ölçmez.
2. Kart içeriği derinliği: 28 kart çalışıyor ancak bazı eski tema fikirleri sadeleştirilmiş efektlerle temsil ediliyor. Yeni kartlar eklenmeden önce özgün Nexus mekaniği seçilmeli.
3. Maç sunumu: AI turu tek anda çözülüyor. Hamle olaylarını kısa bir kuyrukla göstermek okunabilirliği artırır; kurallar yine anlık ve deterministik kalmalıdır.
4. Kayıt şeması sürümleri: Yerel kayıt anahtarları sürümlü olsa da gelecekteki içerik değişimleri için açık veri göçleri henüz yok.
5. Çevrim içi kapsam: hesap, sunucu otoritesi, eşleştirme ve gerçek liderlik tablosu bulunmuyor.
6. Ses ve erişilebilirlik: görsel hareket azaltma çalışıyor; klavye odağı, ekran okuyucu anlatımı ve ses geri bildirimi ayrıca ele alınmalı.

## Önerilen geliştirme sırası

1. AI hamlelerini olay bazlı gösteren okunabilir maç akışı
2. Klavye kullanımı ve erişilebilir hedefleme
3. İnsan test oturumlarından veri toplama ekranı
4. NEXUS'a özgü tek bir ana mekanik için küçük dikey prototip
5. Kayıt göçleri ve isteğe bağlı çevrim içi mimari

## 26 Eylül 2026 kod incelemesi

- Uygulama, eski Base44 ekran demosundan ayrılıp yerel ve oynanabilir bir kart oyunu prototipine dönüşmüş. Kurallar `src/game/domain` altında saf modüllere, AI tercihleri `src/game/ai` altına, React oturumu `src/game/session` altına taşınmış.
- Yerel deste, maç geçmişi, ayarlar ve rehber kayıtları tarayıcı depolamasına dayanıyor. Hesap, bulut eşitleme ve çevrim içi rakip bulunmuyor; profil ve sıralama ekranları bunu yerel deneyim olarak açıklıyor.
- Kart kataloğu `src/lib/gameData.js`, uygulanabilir maç metni ve efektleri `src/game/content/cardRules.js` içinde iki katmana ayrılmış. Kural metninin efektle uyumunu koruyan testler var; yeni kart eklerken her iki katmanın da birlikte güncellenmesi gerekiyor.
- Klavye erişilebilirliği hâlâ önemli bir açık: `GameCard` tıklanabilir bir `motion.div`, deste seçimi de `GlassPanel` tıklamasıyla çalışıyor. Bu etkileşimler düğme/klavye davranışı ve odak görünümüyle tamamlanmalı.
- Uygulama arayüzü İngilizce, README ve tasarım belgeleri Türkçe. Ürün dili henüz tutarlı bir yerelleştirme kararıyla yönetilmiyor.
- `package.json` içinde kart oyunu akışında kullanılmayan Stripe, harita, zengin metin ve grafik kütüphaneleri gibi eski prototip bağımlılıkları duruyor. Kullanım taraması yapılıp gereksiz olanlar ayrı bir bakım diliminde kaldırılabilir.
- Mevcut maç oturumu sayfa yenilemesinde devam etmiyor; yerel kayıtlar tamamlanan maç özetleriyle sınırlı. Etkin maç kaydı ve şema göçleri daha sonraki bir kapsam.

### Başlatılan geliştirme

AI hamleleri artık tek bir senkron güncellemede çözülmüyor. Oturum her yasal AI komutundan sonra yeni maç durumunu yayınlıyor; maç ekranı AI'ın son hamlesini canlı durum olarak gösteriyor. Böylece kurallar deterministik kalırken oyuncu tur içindeki kararları sırayla görebiliyor. Bu dilim için lint, typecheck ve üretim derlemesi başarılı oldu; test paketi bu incelemede çalıştırılmadı.

### Güncel öncelik

1. Kart ve deste etkileşimlerine klavye/odak desteği eklemek; ekran okuyucu durum metinlerini tamamlamak.
2. İnsan oynanış oturumu ve kısa geri bildirim kaydıyla maç temposu, kart anlaşılırlığı ve AI turunun algılanan hızı hakkında veri toplamak.
3. UI dilini seçip arayüz metinlerini tek bir yerelleştirme katmanına taşımak.
4. Bağımlılık kullanım taraması yapıp eski prototip paketlerini azaltmak.
5. Maç kayıt şemaları için sürüm yükseltme/göç stratejisi belirlemek.
6. NEXUS'a özgü ana mekanik için küçük bir oynanış deneyi tasarlamak.

### Bu geliştirme turunun tamamlanması · 26 Eylül 2026

Kullanıcı isteğiyle yukarıdaki kalan alanlar sırayla uygulandı:

1. **Erişilebilirlik:** Kartlar ve hedefler klavyeyle kullanılabiliyor; odak göstergeleri, ekran okuyucu durum duyuruları, erişilebilir etiketler, modal odak döngüsü, Escape ile kapatma ve önceki odağa dönüş eklendi.
2. **Oynanış testi:** Maç sonunda eğlence, tempo, kart açıklığı, AI hızı ve Nexus Nabzı hakkındaki 1–5 puanlar ile isteğe bağlı notlar bu cihazda saklanıyor. Profil sayfası CSV dışa aktarabiliyor.
3. **Yerelleştirme:** İngilizce ve Türkçe seçimi ayarlara eklendi; arayüz, kart açıklamaları ve maç kayıtları seçilen dili kullanıyor. Tercih kalıcı.
4. **Bağımlılıklar:** Kaynakta kullanılmayan 16 doğrudan paket kaldırıldı; npm lockfile güncellendi.
5. **Kayıt göçleri:** Deste, ayarlar, maç geçmişi, rehber, geri bildirim ve dil tercihleri v1 anahtarlarından ortak v2 şema zarfına taşınıyor. Eski ham kayıt silinmiyor; bozuk veya erişilemeyen depolama güvenli varsayılana dönüyor.
6. **NEXUS mekaniği:** Tur sonunda en fazla 2 harcanmamış mana, en fazla 6 Nexus yükü olarak saklanır. 3 yük harcayan Nabız, rakip komutana 3 hasar verir. AI bunu yasal hamle olarak kullanır; arayüzde yük göstergesi, rehber açıklaması ve geri bildirim puanı bulunur.

Bu sürüm doğrulamasında `npm run lint`, `npm run typecheck` ve 34 test başarılı oldu. Üretim derlemesi başarılı; ana JavaScript paketi 503.75 kB kaldı ve Vite'ın 500 kB öneri uyarısını veriyor. Denge simülasyonunda her biri 1.200 maçlık üç senaryoda tamamlanmayan maç veya beraberlik çıkmadı. İlk koltuk ayna eşleşmelerinde %52,7 ve %47,2 kazandı; çapraz eşleşmede ilk koltuk %51 kazandı. Bunlar ön denge sinyalleridir, insan testlerinin yerini tutmaz.

Üründe hâlâ çevrim içi hesap/eşitleme, gerçek rakip eşleştirme ve sunucu liderlik tablosu yok. Bu prototipin yerel tek oyunculu hedefi için bekleyen entegrasyon dilimi kalmadı; sonraki ürün kararı insan testinden gelecek geri bildirimlere dayanmalı.

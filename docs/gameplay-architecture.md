# NEXUS Oyun Mekaniği ve Akış Mimarisi

> Tasarım taslağı — 25 Eylül 2026. Bu belge oyun motorunun sınırlarını ve ilk oynanabilir sürümün önerilen kurallarını tanımlar. Kart değerleri ve denge ayarları oyun denemeleriyle değişebilir.

## Amaç

NEXUS'un mevcut maç ekranı hem arayüzü hem kuralları hem de rakip davranışını tek React bileşeninde tutuyor. Bu, ilk görsel prototip için hızlıydı; gerçek kart etkileri, hedef seçimi, AI ve çevrim içi oyun eklendikçe kırılganlaşır. Yeni temel şu özellikleri sağlamalı:

- Kurallar arayüzden bağımsız ve deterministik olmalı.
- Her hamle kurallar tarafından doğrulanmalı; oyuncu ve AI aynı kuralları kullanmalı.
- Kart kataloğu, kart örneği ve maç içi kart durumu birbirinden ayrılmalı.
- Tur ve efekt çözümü açık sırada ilerlemeli; gecikmeli UI zamanlayıcıları oyun durumunu değiştirmemeli.
- Maç durumu JSON olarak saklanıp tekrar yüklenebilmeli. Bu, çevrim içi sunucuyu şimdi kurmadan daha sonra eklemeyi mümkün kılar.
- Var olan görsel dil ve genel React yapısı korunmalı; tüm uygulama baştan yazılmamalı.

## Önerilen katmanlar

```text
React ekranı
   │ oyuncu girdisi / ekrana yansıtma
   ▼
Maç oturumu (uygulama katmanı)
   │ komutları motora iletir, olayları sunuma taşır
   ▼
Saf oyun motoru (kurallar + geçişler + efekt çözümü)
   │ sabit kart tanımları ve kural ayarları
   ▼
İçerik kataloğu
```

Kalıcı kayıt veya çevrim içi oyun geldiğinde depolama/ağ adaptörleri oturum katmanına eklenir. Saf motor bunların hangisinin kullanıldığını bilmez.

## Dosya sınırları

```text
src/
  game/
    domain/
      constants.js          # Can, mana, el ve saha sınırları gibi ayarlar
      state.js              # Yeni maç oluşturma ve başlangıç durumu
      targeting.js          # Kart hedeflerinin geçerliliği
      effects.js             # Hasar, iyileştirme, çekme ve kart efektleri
      combat.js              # Saldırı hedefleri ve hasar çözümü
      turnFlow.js           # Tur başlatma/bitirme, çekme ve kaynak yenileme
      transition.js         # Komut doğrulama ve durum geçişleri
      engine.js             # Domain modüllerinin dışa açılan yüzeyi
      selectors.js          # Arayüzün göstereceği türetilmiş bilgiler
    content/
      cardRules.js          # Geçiş katmanı: kart metni ile uygulanabilir efektler
    ai/
      chooseAction.js       # Yasal hamleler içinden AI tercihi
      chooseMulligan.js     # AI açılış eli tercihi
    session/
      useGameSession.js     # React için oturum adaptörü
  pages/
    Match.jsx               # Yalnızca oyun durumunu gösterir ve komut gönderir
```

Dosyalar küçük kaldığı sürece birkaç domain modülü birleştirilebilir. Önemli olan dosya sayısı değil, arayüzün kural uygulamaması ve motorun React'e bağımlı olmamasıdır.

## Maç durumu

Maç durumu tek bir kaynak olmalı; can, el, mana, saha ve mezarlık farklı React state'lerinde birbirinden bağımsız tutulmamalı.

- `matchId`, `status`, `turnNumber`, `activePlayerId`, `phase`
- Her oyuncu için `health`, `mana`, `deck`, `hand`, `board`, `graveyard`
- Her maç kartı için katalog `definitionId`'sinden ayrı benzersiz `instanceId`
- Birim örneğinde `attack`, `maxHealth`, `currentHealth`, `keywords`, geçici/kalıcı değiştiriciler ve saldırı hakkı
- `rngSeed` ve sürüm numarası: karıştırma ve rastgele seçimlerin yeniden üretilebilir olması için
- Sonuç ve oyun olayları: kart çekme, hasar, yok olma, tur başlangıcı, kazanma/kaybetme

`ALL_CARDS` içindeki `owned` alanı oyuncu envanterinin kalıcı kaynağı olmamalı. Kart kataloğu herkes için sabit tanımdır; sahiplik/kopya sayısı oyuncu koleksiyonunda, maçtaki kart ise benzersiz örnek olarak tutulur.

## Komutlar ve geçişler

Arayüz doğrudan can veya kart listesi değiştirmez. Yalnızca komut gönderir:

- `PLAY_CARD(cardInstanceId, target?)`
- `DECLARE_ATTACK(attackerInstanceId, target)`
- `END_TURN`
- `MULLIGAN(cardInstanceIds)`
- `CONCEDE`

Motor her komutta aktif oyuncuyu, evreyi, mana yeterliliğini, kartın elde oluşunu, hedefin geçerliliğini, saldırı hakkını ve saha sınırını kontrol eder. Geçersiz komut durumu değiştirmez; arayüz kullanıcıya anlaşılır hata gösterebilir.

Bir geçişin sonucu kavramsal olarak `{ state, events }` olur. Motor saf kalır: DOM, ses, animasyon, toast, ağ veya `setTimeout` çağırmaz. Sunum katmanı olayları animasyon ve maç günlüğüne dönüştürür. Animasyon gecikse veya kapansa bile kural sonucu değişmez.

## Tur evreleri

İlk sürüm için önerilen akış:

1. `MULLIGAN`: İki taraf başlangıç elindeki istemediği kartları bir kez değiştirir.
2. `TURN_START`: Sırası gelen oyuncunun mana sınırı artar, manası yenilenir, bir kart çeker ve birimleri hazır olur.
3. `MAIN`: Oyuncu mana yettiği sürece kart oynar ve hazır birimlerle saldırır; hamle sırası serbesttir.
4. `TURN_END`: Tur sonu efektleri sırayla çözülür, sıra diğer oyuncuya geçer.
5. `FINISHED`: Kazanma/beraberlik/teslim olma sonucu kilitlenir; yeni komutlar reddedilir.

Tur zamanlamaları tek modülde sabit ve açık olmalı. Örneğin “oyuncu turu başında çek, sonra mana yenile” gibi örtük veya bileşenler arasında dağılmış kurallar olmamalı. İlk oyuncu avantajı için başlangıç eli/ilk çekiş farkı ayrı bir kural ayarı olarak tutulmalı.

## Kart ve efekt modeli

Kartın görünen açıklaması ile çalıştırılan etki aynı tanımdan üretilmeli. Etkiler güvenli ve sınırlı bir yapılandırma olarak yazılır; metin çalıştırma/eval kullanılmaz.

Örnek kavram:

```js
{
  id: 's001',
  type: 'spell',
  cost: 2,
  effects: [{ trigger: 'onPlay', kind: 'dealDamage', amount: 3, target: 'enemyUnitOrHero' }]
}
```

İlk efekt sözlüğü küçük tutulmalı: `dealDamage`, `heal`, `draw`, `modifyStats`, `destroy`, `summon`, `grantKeyword`. Efektin hedef türü ve zamanlaması açıkça tanımlanır; motor oynatma öncesi gerekli hedef yoksa kartın oynanmasını reddeder veya kart tanımında açıkça “hedefsiz oynanabilir” kuralı bulunur.

Kart metinleri bu tanımlardan otomatik üretilebilir ya da başlangıçta aynı içerik kaynağıyla elle doğrulanır. Metin ile motor davranışının farklılaşmasına izin verilmez. “Her büyü maliyeti kadar hasar verir” gibi genel varsayımlar kaldırılır.

## Savaş ve hedef seçimi

- Oyuncu saldıran birimi ve hedefi kendisi seçer.
- Normal saldırı yüzü veya geçerli bir rakip birimi hedefler.
- Birimler aynı savaş çözümünde birbirlerine hasar verir; sonuçlar sonra yok olma ve ölüm efektleriyle işlenir.
- `Guard` gibi anahtar sözcükler varsa yasal hedefleri açıkça kısıtlar.
- Hedef seçimi efekt türüne göre yapılır; rastgele hedef yalnızca kart metni bunu söylüyorsa kullanılır.
- Ekipman bir karta bağlanıyorsa sahibini ve kaldırılma/yok olma davranışını tanımlayan gerçek bir ilişki olur; basit bir buff ile aynı şey sayılmaz.

## AI ve çevrim içi genişleme

AI yalnızca `legalActions(state)` benzeri bir arayüzden yasal hamleleri alır, kendi politikasına göre birini seçer ve aynı komutları motora gönderir. Kuralları kopyalayıp ayrı uygulamaz. Böylece önce yerel AI ile oynanabilir prototip çıkar; daha sonra AI yerine sunucudan gelen oyuncu komutları kullanılabilir.

Çevrim içi oyun şu an kapsam dışıdır. Ancak motorun komut doğrulaması, seri hale getirilebilir durumu ve seed'i baştan düzenli tutulursa ileride sunucu otoritesi, tekrar oynatma ve hata inceleme yolu açılır. Bu mimari tek başına hile koruması sağlamaz; gerçek rekabetçi oyunda otorite sunucuda olmalıdır.

## Önerilen ilk oynanış kapsamı

Başlangıç değerleri deneme amaçlıdır; denge garantisi değildir:

- 20 kartlık deste, aynı karttan en fazla 2 kopya
- 30 oyuncu canı, her tur artan ve en fazla 10 olan mana
- 5 birimlik saha sınırı
- 1'e 1 oyuncu ve yerel AI
- Birimler oynandıkları tur saldırmaz; hızlı saldırı gibi istisnalar anahtar sözcük olur
- Küçük bir anahtar sözcük seti: `Guard`, `Rush`, `Barrier`
- Ekstra tur, uzun süreli bağışıklık ve tüm sahayı temizleyen etkiler ilk denge sürümünde kullanılmaz
- Nexus'a özgü boyut/alan mekaniği, temel tur ve savaş akışı anlaşılır olduktan sonra eklenir

Amaç baştan büyük bir kart oyunu motoru yapmak değil; küçük içerik setiyle eğlenceli kararları doğrulayabilecek, kuralları büyüdükçe dağılmayacak bir çekirdek kurmaktır.

## Mevcut projeden geçiş

1. `gameData.js` içindeki kart kataloğu için `content/cardRules.js` geçiş eşlemesi oluştur; maçta uygulanan kart metni ve efekt aynı kaynaktan gösterilsin.
2. `Match.jsx` içindeki kuralları saf domain modüllerine çıkar; maç ekranını oturum kancasına bağla.
3. `DeckBuilder` için seçili/aktif deste kimliğini maç başlangıcına aktar; geçersiz desteyle maç başlatma.
4. AI'ı ayrı politika olarak ekle; maç motorundan bağımsız tut.
5. Ana sayfa, profil, koleksiyon ve ayarlar gibi diğer alanlara ancak temel maç akışı oturduktan sonra geç.

Bu geçiş, görsel arayüzü çöpe atmadan oyun mantığını değiştirmeyi sağlar. İlk kodlama adımı `game/domain` çekirdeği ve küçük bir başlangıç kart seti olmalıdır; mevcut `Match.jsx` sonradan bu çekirdeğin istemcisi haline gelir.

## İlk uygulama dilimi

İlk çalışan sürüm, mimarinin küçük bir dikey kesitidir. Oyuncu başlangıç elinden istediği kartları bir kez değiştirir; AI maliyeti 4 ve üstü kartları değiştirmeyi dener. Sonraki turlarda mana yenilenir ve bir kart çekilir. Elindeki kartlardan kurallara uygun olanlar oynanabilir; oyuncu hedefleri seçer; rakip AI aynı komut doğrulama ve geçiş motorunu kullanır. AI turu ilk sürümde tek oturum güncellemesi içinde çözülür, görsel animasyonlar oyun kurallarını geciktirmez. Domain mantığı hedefleme, efektler, savaş, tur akışı ve geçiş modüllerine ayrılmıştır; `engine.js` bunları ekran katmanına sunan ince bir yüzeydir.

Kart efektlerinin ilk uygulaması, var olan kart kataloğuna geçiş uyumluluğu sağlayan bir kurallar eşlemesi kullanır. Bu, koleksiyon ve deste ekranlarını bu aşamada yeniden yazmadan maçta gerçek, açık kurallar çalıştırmayı sağlar. Kart metni maç içinde motorun uyguladığı etkiyle eşleştirilir. Sonraki içerik adımında katalog ve efekt tanımları tek yeni içerik kaynağına taşınmalıdır.

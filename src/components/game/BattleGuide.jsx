import React, { useRef } from 'react';
import { X } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useDialogAccessibility } from '@/hooks/useDialogAccessibility';
export default function BattleGuide({ onClose }) {
  const { locale } = useLocale();
  const tr = locale === 'tr';
  const ref = useRef(null);
  useDialogAccessibility(ref, onClose);
  const lessons = tr ? [
    ['1 · Kartı masaya yerleştir', 'Kartı elinden vurgulanan hatta sürükle veya kartı seçip uygun alana dokun. Klavyeyle Tab ve Enter kullanabilirsin. Her hamlede bir kart oynanır; sonra sıra rakibe geçer.'],
    ['2 · Toplam gücü yükselt', 'Üç hattın gücü toplanır. Örneğin 6 + 4 + 8 = 18 puan. Birimler saldırmaz; hedefin rakipten daha yüksek toplamdır.'],
    ['3 · Pası doğru zamanda kullan', 'Pas dediğinde o raundda artık kart oynayamazsın. Rakip istediği kadar kart oynayıp sonra pas geçebilir. İki taraf da pas geçince raund biter.'],
    ['4 · Elini üç raund için yönet', 'Başlangıçta 10 kart alır, en fazla 2 tanesini değiştirirsin. Yeni tur ve raundlarda otomatik kart çekilmez. Elinde kalan kartlar sonraki raunda taşınır. Elin boşaldığında otomatik pas geçersin; sonraki raundlarda oynayacak kartın kalmaz.'],
    ['5 · İki raund kazan', 'Raundu düşük puanla bitiren bir taş kaybeder. Beraberlikte iki taraf da bir taş kaybeder. İki taşı biten maçı kaybeder; ikisi de aynı anda biterse maç beraberedir.'],
    ['6 · Kartın kuralını oku', 'Casus rakibe güç verir ama sana 2 kart çektirir. Hava iki tarafı da etkiler. Kahramanlar özel etkilerden korunur. Sıhhiyeci, atılan birimi geri getirir.'],
    ['Masa · Özel hedefler', 'Hava ve genel yakım kartlarını masanın ortasındaki özel alana bırak. Borazan kendi hattına, casus rakip hattına oynanır. Yem için kendi birimine dokun; sıhhiyeciyi yerleştirdikten sonra mezarlıktan geri gelecek kartı seç.'],
    ['Yeni · Birlik çağrısı ve siper', 'Birlik çağrısı aynı kartın diğer kopyalarını elinden ve destenden sahaya getirir; atılanları çağırmaz. Siper, birim sahadayken kendi hattını havadan korur. Bozma rakibin borazanını, hedefli yakım ise seçilen hattın en güçlü birimlerini kaldırır.'],
  ] : [
    ['1 · Place a card', 'Drag a card from your hand to a highlighted destination, or select it and tap the destination. Use Tab and Enter with a keyboard. Play one card per turn, then your opponent plays.'],
    ['2 · Build your total', 'Add all three rows: 6 + 4 + 8 = 18 points. Units do not attack; aim for a higher total than your opponent.'],
    ['3 · Pass wisely', 'Once you pass, you cannot play again this round. Your opponent can keep playing until they pass. Both passing ends the round.'],
    ['4 · Manage one hand', 'Start with 10 cards and exchange up to 2. There is no automatic draw on turns or rounds. Keep cards for the next round. An empty hand automatically passes; you have no cards to play in later rounds.'],
    ['5 · Win two rounds', 'The lower score loses a gem. A tie costs both players a gem. Losing both gems loses the match; both losing their last gem means a draw.'],
    ['6 · Read the card', 'Spies give your opponent strength but draw you 2 cards. Weather affects both sides. Heroes ignore special effects. Medics revive discarded units.'],
    ['Table · Special targets', 'Drop weather and global scorch in the central special area. Horns enter your rows; spies enter enemy rows. Tap your own unit for a decoy. After placing a medic, choose the card to revive from your discard pile.'],
    ['New · Muster and shelter', 'Muster brings matching copies from your hand and deck, never the discard pile. Shelter protects its own row from weather while the unit remains. Disruption removes an enemy horn; row burn removes the strongest eligible units in the chosen row.'],
  ];
  return <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="round-guide-title" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
    <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-nexus-cyan/30 bg-card p-6 pt-14">
      <button className="absolute right-4 top-4 rounded-lg p-2 hover:bg-white/10" data-dialog-initial-focus onClick={onClose} aria-label={tr ? 'Rehberi kapat' : 'Close guide'}><X size={20} /></button>
      <div className="text-xs uppercase tracking-widest text-nexus-cyan">NEXUS · {tr ? 'Yeni kurallar' : 'New rules'}</div>
      <h2 id="round-guide-title" className="mt-2 text-2xl font-display font-bold">{tr ? 'Bir kart. Bir karar. Üç raund.' : 'One card. One choice. Three rounds.'}</h2>
      <div className="my-5 grid gap-3 sm:grid-cols-2">{lessons.map(([title, body]) => <div key={title} className="rounded-xl bg-white/5 p-4"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}</div>
      <div className="mb-4 rounded-xl bg-amber-300/10 p-3 text-sm text-amber-200">{tr ? 'İpucu: Bir raundu bilerek bırakıp güçlü kartlarını son raunda saklamak iyi bir strateji olabilir.' : 'Tip: Giving up one round to save strong cards for the last round can be a good strategy.'}</div>
      <button onClick={onClose} className="w-full rounded-xl bg-nexus-cyan py-3 font-bold text-black">{tr ? 'Anladım, oynayalım' : 'Got it, let’s play'}</button>
    </div>
  </div>;
}

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import BattleArena from '@/components/game/BattleArena';
import BattleGuide from '@/components/game/BattleGuide';
import { useLocale } from '@/i18n/LocaleProvider';
import { useGameSession } from '@/game/session/useGameSession';
import { completeTutorial, hasCompletedTutorial } from '@/game/session/tutorialStorage';
import { recordMatch } from '@/game/session/matchHistory';
import { loadDecks } from '@/game/session/deckStorage';
import { getMatchSummary } from '@/game/domain/engine';
import { SAMPLE_DECKS } from '@/lib/gameData';

const primary = 'rounded-xl bg-nexus-cyan px-5 py-3 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40';
const secondary = 'rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-nexus-cyan';
export default function Match() {
  const { t, locale } = useLocale();
  const say = (tr, en) => locale === 'tr' ? tr : en;
  const location = useLocation();
  const { state, start, dispatch, concede, error } = useGameSession();
  const [menuError, setMenuError] = useState('');
  const [showGuide, setShowGuide] = useState(() => !hasCompletedTutorial());
  const availableDecks = useMemo(() => loadDecks(), []);
  const [chosenDeckId, setChosenDeckId] = useState('template:d003');
  const [opponentDeckId, setOpponentDeckId] = useState('d004');
  const deck = location.state?.deck || SAMPLE_DECKS.find(d => 'template:' + d.id === chosenDeckId) || availableDecks.find(d => d.id === chosenDeckId) || SAMPLE_DECKS[2];
  const opponentDeck = SAMPLE_DECKS.find(d => d.id === opponentDeckId) || SAMPLE_DECKS[3];
  useEffect(() => {
    if (state?.status !== 'finished') return;
    const summary = getMatchSummary(state);
    recordMatch({ id: state.matchId, ruleset: 'nexus-rounds', result: summary.result, playedAt: new Date().toISOString(),
      deckId: deck.id, deckName: deck.name, turns: summary.turns, cardsPlayed: summary.cardsPlayed, rounds: summary.rounds });
  }, [state, deck.id, deck.name]);
  function begin() {
    try { start(deck.cards, opponentDeck.cards); setMenuError(''); }
    catch (e) { setMenuError(e.message); }
  }
  const guide = showGuide && <BattleGuide onClose={() => { completeTutorial(); setShowGuide(false); }} />;
  if (state) return <><BattleArena key={state.matchId} state={state} dispatch={dispatch} concede={concede} begin={begin} deck={deck} opponentDeck={opponentDeck} onGuide={() => setShowGuide(true)} error={error} />{guide}</>;
  return <PageShell title="NEXUS · Round strategy" subtitle="One card per turn. Win two rounds. Save your hand.">
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{deck.name} · {say('20 kart · 10 kartlık açılış eli', '20 cards · 10-card opening hand')}</span><button className={secondary} onClick={() => setShowGuide(true)}><BookOpen className="mr-2 inline h-4 w-4" />{say('Nasıl oynanır?', 'How to play')}</button></div>
      <div className="rounded-2xl border border-nexus-cyan/25 bg-card p-6 md:p-10">
        <div className="text-xs uppercase tracking-widest text-nexus-cyan">{say('Gwent esintili · savaş masası', 'Gwent inspired · battle table')}</div>
        <h2 className="mt-3 text-2xl font-display font-bold">{say('En yüksek güç kazanır.', 'The highest strength wins.')}</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{say('Sırayla birer kart oynayın. Kartlar üç hatta güç toplar. İkiniz de pas geçince yüksek toplam raundu kazanır. İki raund kazanan maçı alır.', 'Take turns playing one card. Units add strength to three rows. When both players pass, the higher total wins the round. Win two rounds to win the match.')}</p>
        <div className="my-6 grid gap-3 sm:grid-cols-3">{[
          [say('1 · Kartı yerleştir', '1 · Place a card'), say('Kartı uygun hatta sürükle veya seçip vurgulanan alana dokun.', 'Drag a card to a valid row, or select it and tap a highlighted destination.')],
          [say('2 · Gücü karşılaştır', '2 · Compare strength'), say('Yakın + menzilli + kuşatma = toplam puanın.', 'Close + ranged + siege = your total score.')],
          [say('3 · Zamanında pas geç', '3 · Pass wisely'), say('Kartların sonraki raunda kalır. Her şeyi ilk raundda harcama.', 'Your remaining hand carries over. Do not spend everything in round one.')],
        ].map(([title, body]) => <div key={title} className="rounded-xl bg-white/5 p-4"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{body}</p></div>)}</div>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          {!location.state?.deck && <label className="text-sm">{say('Desten', 'Your deck')}<select className="mt-2 w-full rounded-xl border border-white/20 bg-background p-3" value={chosenDeckId} onChange={e => setChosenDeckId(e.target.value)}><optgroup label={say('Hazır stratejiler', 'Ready strategies')}>{SAMPLE_DECKS.map(d => <option key={d.id} value={'template:' + d.id}>{d.name}</option>)}</optgroup><optgroup label={say('Kaydedilen desteler', 'Saved decks')}>{availableDecks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup></select></label>}
          <label className="text-sm">{say('Rakip stratejisi', 'Opponent strategy')}<select className="mt-2 w-full rounded-xl border border-white/20 bg-background p-3" value={opponentDeckId} onChange={e => setOpponentDeckId(e.target.value)}>{SAMPLE_DECKS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        </div>
        <div className="flex flex-wrap gap-3"><button className={primary} onClick={begin}>{say('Maçı başlat', 'Start match')}</button><Link className={secondary} to="/decks">{say('Deste düzenle', 'Edit deck')}</Link></div>
      </div>
      {(error || menuError) && <div role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-red-300">{t(error || menuError)}</div>}
    </div>{guide}
  </PageShell>;
}

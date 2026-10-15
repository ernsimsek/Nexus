import React, { useEffect, useState, useMemo } from 'react';
import { Plus, Minus, Trash2, BookOpen } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import { RARITIES, SAMPLE_DECKS } from '@/lib/gameData';
import { GAME_CARDS, getGameCard } from '@/game/content/cardRules';
import { useToast } from '@/components/ui/use-toast';
import { Link, useLocation } from 'react-router-dom';
import { validateDeck } from '@/game/domain/engine';
import { loadDecks, saveDecks, upsertDeck } from '@/game/session/deckStorage';
import { useLocale } from '@/i18n/LocaleProvider';

const MAX_DECK_SIZE = 20;
const MAX_COPIES = 2;

export default function DeckBuilder() {
  const { t } = useLocale();
  const location = useLocation();
  const { toast } = useToast();
  const ownedCards = GAME_CARDS.filter(c => c.owned);
  const incomingDeck = location.state?.deck;
  const [decks, setDecks] = useState(() => upsertDeck(loadDecks(), incomingDeck));
  const [activeDeckId, setActiveDeckId] = useState(() => incomingDeck?.id || loadDecks()[0]?.id || null);
  const [inspectCard, setInspectCard] = useState(null);

  useEffect(() => { saveDecks(decks); }, [decks]);

  const activeDeck = decks.find(d => d.id === activeDeckId);
  const deckCards = useMemo(() => {
    if (!activeDeck) return [];
    const counts = {};
    activeDeck.cards.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    return Object.entries(counts).map(([id, count]) => ({ card: getGameCard(id), count })).filter(e => e.card);
  }, [activeDeck]);

  const totalCards = activeDeck?.cards.length || 0;
  const avgCost = deckCards.length > 0 ? (deckCards.reduce((s, e) => s + (e.card.power || 0) * e.count, 0) / totalCards).toFixed(1) : 0;
  const deckValidation = activeDeck ? validateDeck(activeDeck.cards) : { valid: false };

  function createNewDeck() {
    if (decks.length >= 100) return;
    const newDeck = {
      id: `d${Date.now()}`,
      name: 'New Deck',
      cards: [],
      description: 'A fresh deck waiting to be built.',
    };
    setDecks([...decks, newDeck]);
    setActiveDeckId(newDeck.id);
  }

  function addCard(cardId) {
    if (!activeDeck) return;
    const count = activeDeck.cards.filter(id => id === cardId).length;
    if (count >= (getGameCard(cardId).hero ? 1 : MAX_COPIES)) {
      toast({ title: t('Limit reached'), description: t('Maximum {count} copies per card.', { count: getGameCard(cardId).hero ? 1 : MAX_COPIES }) });
      return;
    }
    if (activeDeck.cards.length >= MAX_DECK_SIZE) {
      toast({ title: t('Deck full'), description: t('Maximum {count} cards per deck.', { count: MAX_DECK_SIZE }) });
      return;
    }
    setDecks(decks.map(d =>
      d.id === activeDeckId ? { ...d, cards: [...d.cards, cardId] } : d
    ));
  }

  function removeCard(cardId) {
    if (!activeDeck) return;
    const idx = activeDeck.cards.indexOf(cardId);
    if (idx === -1) return;
    const newCards = [...activeDeck.cards];
    newCards.splice(idx, 1);
    setDecks(decks.map(d => d.id === activeDeckId ? { ...d, cards: newCards } : d));
  }

  function deleteDeck() {
    setDecks(decks.filter(d => d.id !== activeDeckId));
    setActiveDeckId(decks.find(d => d.id !== activeDeckId)?.id || null);
    toast({ title: t('Deck deleted') });
  }

  function renameDeck(name) {
    setDecks(decks.map(d => d.id === activeDeckId ? { ...d, name } : d));
  }

  return (
    <PageShell title="Deck Builder" subtitle="Build and manage your battle decks">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Deck List Sidebar */}
        <div className="lg:w-64 shrink-0 space-y-3">
          <button
            onClick={createNewDeck}
            className="w-full px-4 py-3 bg-gradient-to-r from-nexus-cyan/10 to-nexus-violet/10 border border-nexus-cyan/20 rounded-xl text-sm font-body text-nexus-cyan hover:from-nexus-cyan/15 hover:to-nexus-violet/15 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />{t(" New Deck ")}</button>
          {SAMPLE_DECKS.some(sample => !decks.some(d => d.id === sample.id)) && <button className="w-full rounded-xl border border-nexus-cyan/20 px-3 py-3 text-sm text-nexus-cyan" onClick={() => setDecks(previous => SAMPLE_DECKS.reduce((all, sample) => all.some(d => d.id === sample.id) ? all : upsertDeck(all, sample), previous))}>{t('Add strategy decks')}</button>}

          {decks.map(deck => (
            <GlassPanel
              key={deck.id}
              type="button"
              aria-pressed={activeDeckId === deck.id}
              className={`p-3 cursor-pointer transition-all ${activeDeckId === deck.id ? 'border-nexus-cyan/30 bg-nexus-cyan/[0.04]' : ''}`}
              onClick={() => setActiveDeckId(deck.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-body text-foreground">{deck.name}</div>
                  <div className="text-xs text-muted-foreground font-body">{deck.cards.length}/{MAX_DECK_SIZE}{t(" cards")}</div>
                </div>
                <BookOpen className={`w-4 h-4 ${activeDeckId === deck.id ? 'text-nexus-cyan' : 'text-muted-foreground/30'}`} />
              </div>
            </GlassPanel>
          ))}
        </div>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-6">
          {activeDeck ? (
            <>
              {/* Deck Header */}
              <GlassPanel className="p-4" glow>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      aria-label={t('Deck name')}
                      maxLength={80}
                      value={activeDeck.name}
                      onChange={e => renameDeck(e.target.value)}
                      className="bg-transparent text-lg font-display font-bold text-foreground focus:outline-none border-b border-transparent focus:border-nexus-cyan/30 pb-0.5 w-full"
                    />
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground font-body">
                      <span>{totalCards}/{MAX_DECK_SIZE}{t(" cards")}</span>
                      <span>{t("Avg strength: ")}{avgCost}</span>
                    </div>
                    {!deckValidation.valid && <div className="text-[10px] text-amber-400 mt-2">{t("20 cards, at least 12 units. Max 2 copies; Heroes max 1.")}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to="/match"
                      state={{ deck: activeDeck }}
                      aria-disabled={!deckValidation.valid}
                      onClick={event => { if (!deckValidation.valid) event.preventDefault(); }}
                      className={`px-3 py-2 rounded-lg text-xs font-display font-bold transition-colors ${deckValidation.valid ? 'bg-gradient-to-r from-nexus-cyan to-nexus-violet text-white' : 'bg-white/[0.04] text-muted-foreground/50 cursor-not-allowed'}`}
                    >{t("Battle ")}</Link>
                    <button
                      onClick={deleteDeck}
                      aria-label={t("Delete deck")}
                      className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">{['melee', 'ranged', 'siege'].map(row => <span key={row}>{t(row)}: {deckCards.filter(e => e.card.row === row).reduce((sum, e) => sum + e.count, 0)}</span>)}<span>{t('Special card')}: {deckCards.filter(e => !e.card.row).reduce((sum, e) => sum + e.count, 0)}</span></div>
              </GlassPanel>

              {/* Deck Cards */}
              <GlassPanel className="p-4">
                <h3 className="text-sm font-display font-bold text-foreground mb-3">{t("Deck Cards")}</h3>
                {deckCards.length === 0 ? (
                  <p className="text-xs text-muted-foreground font-body py-4 text-center">{t("Add cards from your collection below.")}</p>
                ) : (
                  <div className="space-y-1">
                    {deckCards.sort((a, b) => (a.card.power || 0) - (b.card.power || 0)).map(({ card, count }) => (
                      <div
                        key={card.id}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors group"
                      >
                        <div className="w-6 h-6 rounded-full bg-nexus-cyan/15 flex items-center justify-center text-xs font-display font-bold text-nexus-cyan shrink-0">
                          {(card.power || 0)}
                        </div>
                        <span className="flex-1 text-sm font-body text-foreground truncate">{card.name}</span>
                        <span className="text-xs font-body text-muted-foreground mr-2" style={{ color: RARITIES[card.rarity].color }}>
                          {t(RARITIES[card.rarity].name)}
                        </span>
                        <span className="text-xs font-display text-muted-foreground">{t("x")}{count}</span>
                        <button type="button" aria-label={t('Remove {name} from deck', { name: card.name })} onClick={() => removeCard(card.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400/50 hover:text-red-400 transition-colors focus-visible:ring-2 focus-visible:ring-nexus-cyan">
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </GlassPanel>

              {/* Available Cards */}
              <div>
                <h3 className="text-sm font-display font-bold text-foreground mb-3">{t("Your Collection")}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {ownedCards.map(card => {
                    const inDeck = activeDeck.cards.filter(id => id === card.id).length;
                    return (
                      <div key={card.id} className="relative">
                        <GameCard card={card} size="sm" onClick={() => addCard(card.id)} />
                        {inDeck > 0 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-nexus-cyan text-[10px] font-display font-bold text-black flex items-center justify-center">
                            {inDeck}
                          </div>
                        )}
                        {inDeck >= (card.hero ? 1 : MAX_COPIES) && (
                          <div className="pointer-events-none absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                            <span className="text-[10px] font-body text-muted-foreground">{t("MAX")}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <BookOpen className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground font-body">{t("Create a deck to get started.")}</p>
            </div>
          )}
        </div>
      </div>

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </PageShell>
  );
}

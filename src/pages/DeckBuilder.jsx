import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Save, Trash2, ChevronDown, BookOpen } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import { ALL_CARDS, SAMPLE_DECKS, getCardById, RARITIES, CARD_TYPES } from '@/lib/gameData';
import { useToast } from '@/components/ui/use-toast';

const MAX_DECK_SIZE = 20;
const MAX_COPIES = 2;

export default function DeckBuilder() {
  const { toast } = useToast();
  const ownedCards = ALL_CARDS.filter(c => c.owned);
  const [decks, setDecks] = useState(SAMPLE_DECKS);
  const [activeDeckId, setActiveDeckId] = useState(SAMPLE_DECKS[0]?.id || null);
  const [deckName, setDeckName] = useState('');
  const [inspectCard, setInspectCard] = useState(null);

  const activeDeck = decks.find(d => d.id === activeDeckId);
  const deckCards = useMemo(() => {
    if (!activeDeck) return [];
    const counts = {};
    activeDeck.cards.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    return Object.entries(counts).map(([id, count]) => ({ card: getCardById(id), count })).filter(e => e.card);
  }, [activeDeck]);

  const totalCards = activeDeck?.cards.length || 0;
  const avgCost = deckCards.length > 0 ? (deckCards.reduce((s, e) => s + e.card.cost * e.count, 0) / totalCards).toFixed(1) : 0;

  function createNewDeck() {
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
    if (count >= MAX_COPIES) {
      toast({ title: 'Limit reached', description: `Maximum ${MAX_COPIES} copies per card.` });
      return;
    }
    if (activeDeck.cards.length >= MAX_DECK_SIZE) {
      toast({ title: 'Deck full', description: `Maximum ${MAX_DECK_SIZE} cards per deck.` });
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
    toast({ title: 'Deck deleted' });
  }

  function renameDeck(name) {
    setDecks(decks.map(d => d.id === activeDeckId ? { ...d, name } : d));
  }

  return (
    <PageShell title="Deck Builder" subtitle="Build and manage your battle decks">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Deck List Sidebar */}
        <div className="lg:w-64 flex-shrink-0 space-y-3">
          <button
            onClick={createNewDeck}
            className="w-full px-4 py-3 bg-gradient-to-r from-nexus-cyan/10 to-nexus-violet/10 border border-nexus-cyan/20 rounded-xl text-sm font-body text-nexus-cyan hover:from-nexus-cyan/15 hover:to-nexus-violet/15 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Deck
          </button>

          {decks.map(deck => (
            <GlassPanel
              key={deck.id}
              className={`p-3 cursor-pointer transition-all ${activeDeckId === deck.id ? 'border-nexus-cyan/30 bg-nexus-cyan/[0.04]' : ''}`}
              onClick={() => setActiveDeckId(deck.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-body text-foreground">{deck.name}</div>
                  <div className="text-xs text-muted-foreground font-body">{deck.cards.length}/{MAX_DECK_SIZE} cards</div>
                </div>
                <BookOpen className={`w-4 h-4 ${activeDeckId === deck.id ? 'text-nexus-cyan' : 'text-muted-foreground/30'}`} />
              </div>
            </GlassPanel>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {activeDeck ? (
            <>
              {/* Deck Header */}
              <GlassPanel className="p-4" glow>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={activeDeck.name}
                      onChange={e => renameDeck(e.target.value)}
                      className="bg-transparent text-lg font-display font-bold text-foreground focus:outline-none border-b border-transparent focus:border-nexus-cyan/30 pb-0.5 w-full"
                    />
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground font-body">
                      <span>{totalCards}/{MAX_DECK_SIZE} cards</span>
                      <span>Avg cost: {avgCost}</span>
                    </div>
                  </div>
                  <button
                    onClick={deleteDeck}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Mana curve */}
                <div className="flex items-end gap-1 mt-4 h-16">
                  {Array.from({ length: 10 }, (_, i) => {
                    const count = deckCards.filter(e => e.card.cost === i + 1).reduce((s, e) => s + e.count, 0);
                    const maxH = Math.max(...Array.from({ length: 10 }, (_, j) => deckCards.filter(e => e.card.cost === j + 1).reduce((s, e) => s + e.count, 0)), 1);
                    const h = (count / maxH) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                        <div className="w-full rounded-t bg-nexus-cyan/20 transition-all" style={{ height: `${h}%`, minHeight: count > 0 ? '4px' : '0px' }} />
                        <span className="text-[8px] text-muted-foreground font-body">{i + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </GlassPanel>

              {/* Deck Cards */}
              <GlassPanel className="p-4">
                <h3 className="text-sm font-display font-bold text-foreground mb-3">Deck Cards</h3>
                {deckCards.length === 0 ? (
                  <p className="text-xs text-muted-foreground font-body py-4 text-center">Add cards from your collection below.</p>
                ) : (
                  <div className="space-y-1">
                    {deckCards.sort((a, b) => a.card.cost - b.card.cost).map(({ card, count }) => (
                      <div
                        key={card.id}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors group"
                      >
                        <div className="w-6 h-6 rounded-full bg-nexus-cyan/15 flex items-center justify-center text-xs font-display font-bold text-nexus-cyan flex-shrink-0">
                          {card.cost}
                        </div>
                        <span className="flex-1 text-sm font-body text-foreground truncate">{card.name}</span>
                        <span className="text-xs font-body text-muted-foreground mr-2" style={{ color: RARITIES[card.rarity].color }}>
                          {RARITIES[card.rarity].name}
                        </span>
                        <span className="text-xs font-display text-muted-foreground">x{count}</span>
                        <button onClick={() => removeCard(card.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400/50 hover:text-red-400 transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </GlassPanel>

              {/* Available Cards */}
              <div>
                <h3 className="text-sm font-display font-bold text-foreground mb-3">Your Collection</h3>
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
                        {inDeck >= MAX_COPIES && (
                          <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                            <span className="text-[10px] font-body text-muted-foreground">MAX</span>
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
              <p className="text-sm text-muted-foreground font-body">Create a deck to get started.</p>
            </div>
          )}
        </div>
      </div>

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </PageShell>
  );
}
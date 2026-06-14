import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import { ALL_CARDS, RARITIES, CARD_TYPES } from '@/lib/gameData';

const typeFilters = ['all', ...Object.keys(CARD_TYPES)];
const rarityFilters = ['all', ...Object.keys(RARITIES)];

export default function Collection() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [inspectCard, setInspectCard] = useState(null);
  const [showOwned, setShowOwned] = useState(false);

  const filtered = useMemo(() => {
    return ALL_CARDS.filter(card => {
      if (search && !card.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== 'all' && card.type !== typeFilter) return false;
      if (rarityFilter !== 'all' && card.rarity !== rarityFilter) return false;
      if (showOwned && !card.owned) return false;
      return true;
    });
  }, [search, typeFilter, rarityFilter, showOwned]);

  const ownedCount = ALL_CARDS.filter(c => c.owned).length;

  return (
    <PageShell title="Card Collection" subtitle={`${ownedCount} / ${ALL_CARDS.length} cards collected`}>
      {/* Filters */}
      <GlassPanel className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search cards..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-sm font-body text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-nexus-cyan/30"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Type filter */}
          <div className="flex gap-1.5 flex-wrap">
            {typeFilters.map(t => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-2 rounded-lg text-xs font-body transition-colors ${
                  typeFilter === t
                    ? 'bg-nexus-cyan/15 text-nexus-cyan border border-nexus-cyan/25'
                    : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                {t === 'all' ? 'All Types' : CARD_TYPES[t]?.name}
              </button>
            ))}
          </div>

          {/* Rarity filter */}
          <div className="flex gap-1.5 flex-wrap">
            {rarityFilters.map(r => (
              <button
                key={r}
                onClick={() => setRarityFilter(r)}
                className={`px-3 py-2 rounded-lg text-xs font-body transition-colors ${
                  rarityFilter === r
                    ? 'bg-nexus-violet/15 text-nexus-violet border border-nexus-violet/25'
                    : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                {r === 'all' ? 'All' : RARITIES[r]?.name}
              </button>
            ))}
          </div>

          {/* Owned toggle */}
          <button
            onClick={() => setShowOwned(!showOwned)}
            className={`px-3 py-2 rounded-lg text-xs font-body transition-colors flex-shrink-0 ${
              showOwned
                ? 'bg-nexus-emerald/15 text-nexus-emerald border border-nexus-emerald/25'
                : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
            }`}
          >
            {showOwned ? 'Owned Only' : 'Show All'}
          </button>
        </div>
      </GlassPanel>

      {/* Results count */}
      <div className="text-xs text-muted-foreground font-body mb-4">
        {filtered.length} card{filtered.length !== 1 ? 's' : ''} found
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((card, i) => (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.02, duration: 0.3 }}
              className={`flex justify-center ${!card.owned ? 'opacity-40 grayscale' : ''}`}
            >
              <GameCard card={card} size="md" onClick={setInspectCard} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Filter className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-body">No cards match your filters.</p>
        </div>
      )}

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </PageShell>
  );
}
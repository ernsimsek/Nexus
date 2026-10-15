import React, { useState, useMemo } from 'react';
import { Search, Filter, X } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import { RARITIES, CARD_TYPES } from '@/lib/gameData';
import { GAME_CARDS } from '@/game/content/cardRules';
import { useLocale } from '@/i18n/LocaleProvider';
import { ROWS, ROW_LABELS } from '@/game/content/roundCards';

const typeFilters = ['all', ...Object.keys(CARD_TYPES)];
const rarityFilters = ['all', ...Object.keys(RARITIES)];

export default function Collection() {
  const { t } = useLocale();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [inspectCard, setInspectCard] = useState(null);
  const [showOwned, setShowOwned] = useState(false);
  const [rowFilter, setRowFilter] = useState('all');
  const [effectFilter, setEffectFilter] = useState('all');
  const effects = [...new Set(GAME_CARDS.map(card => card.effect).filter(Boolean))];

  const filtered = useMemo(() => {
    return GAME_CARDS.filter(card => {
      if (search && !card.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== 'all' && card.type !== typeFilter) return false;
      if (rarityFilter !== 'all' && card.rarity !== rarityFilter) return false;
      if (showOwned && !card.owned) return false;
      if (rowFilter !== 'all' && (rowFilter === 'special' ? card.type === 'character' : card.row !== rowFilter && !(card.agile && ['melee', 'ranged'].includes(rowFilter)))) return false;
      if (effectFilter !== 'all' && (effectFilter === 'hero' ? !card.hero : card.effect !== effectFilter)) return false;
      return true;
    });
  }, [search, typeFilter, rarityFilter, showOwned, rowFilter, effectFilter]);

  const ownedCount = GAME_CARDS.filter(c => c.owned).length;

  return (
    <PageShell title="Card Collection" subtitle={t('{count} / {total} cards collected', { count: ownedCount, total: GAME_CARDS.length })}>
      {/* Filters */}
      <GlassPanel className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              aria-label={t("Search cards...")}
              placeholder={t("Search cards...")}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-sm font-body text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-nexus-cyan/30"
            />
            {search && (
              <button type="button" aria-label={t('Clear search')} onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Type filter */}
          <div className="flex gap-1.5 flex-wrap">
            {typeFilters.map(typeId => (
              <button
                key={typeId}
                type="button"
                aria-pressed={typeFilter === typeId}
                onClick={() => setTypeFilter(typeId)}
                className={`px-3 py-2 rounded-lg text-xs font-body transition-colors ${
                  typeFilter === typeId
                    ? 'bg-nexus-cyan/15 text-nexus-cyan border border-nexus-cyan/25'
                    : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                {typeId === 'all' ? t('All Types') : t(CARD_TYPES[typeId]?.name)}
              </button>
            ))}
          </div>

          {/* Rarity filter */}
          <div className="flex gap-1.5 flex-wrap">
            {rarityFilters.map(r => (
              <button
                key={r}
                type="button"
                aria-pressed={rarityFilter === r}
                onClick={() => setRarityFilter(r)}
                className={`px-3 py-2 rounded-lg text-xs font-body transition-colors ${
                  rarityFilter === r
                    ? 'bg-nexus-violet/15 text-nexus-violet border border-nexus-violet/25'
                    : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                {r === 'all' ? t('All') : t(RARITIES[r]?.name)}
              </button>
            ))}
          </div>

          {/* Owned toggle */}
          <button
            type="button"
            aria-pressed={showOwned}
            onClick={() => setShowOwned(!showOwned)}
            className={`px-3 py-2 rounded-lg text-xs font-body transition-colors shrink-0 ${
              showOwned
                ? 'bg-nexus-emerald/15 text-nexus-emerald border border-nexus-emerald/25'
                : 'bg-white/[0.03] text-muted-foreground border border-white/[0.06] hover:bg-white/[0.06]'
            }`}
          >
            {t(showOwned ? 'Owned Only' : 'Show All')}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <label className="text-xs text-muted-foreground">{t('Combat row')}<select className="ml-2 rounded-lg border border-white/15 bg-background p-2" value={rowFilter} onChange={e => setRowFilter(e.target.value)}><option value="all">{t('All')}</option>{ROWS.map(row => <option key={row} value={row}>{t(ROW_LABELS[row])}</option>)}<option value="special">{t('Special card')}</option></select></label>
          <label className="text-xs text-muted-foreground">{t('Card effect')}<select className="ml-2 rounded-lg border border-white/15 bg-background p-2" value={effectFilter} onChange={e => setEffectFilter(e.target.value)}><option value="all">{t('All')}</option><option value="hero">{t('Hero')}</option>{effects.map(effect => <option key={effect} value={effect}>{t(effect)}</option>)}</select></label>
          <button className="rounded-lg px-3 py-2 text-xs text-nexus-cyan" onClick={() => { setSearch(''); setTypeFilter('all'); setRarityFilter('all'); setShowOwned(false); setRowFilter('all'); setEffectFilter('all'); }}>{t('Reset filters')}</button>
        </div>
      </GlassPanel>

      {/* Results count */}
      <div className="text-xs text-muted-foreground font-body mb-4" aria-live="polite">
        {t(filtered.length === 1 ? '1 card found' : '{count} cards found', { count: filtered.length })}</div>

      {/* Card Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 md:gap-4">
          {filtered.map(card => (
            <div
              key={card.id}
              className={`flex justify-center ${!card.owned ? 'opacity-40 grayscale' : ''}`}
            >
              <GameCard card={card} size="md" onClick={setInspectCard} />
            </div>
          ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Filter className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-body">{t("No cards match your filters.")}</p>
        </div>
      )}

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </PageShell>
  );
}

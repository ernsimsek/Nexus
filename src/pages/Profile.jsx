import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Flame, Heart, Swords, Target, Trophy, Zap } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import StatCard from '@/components/game/StatCard';
import { GAME_CARDS } from '@/game/content/cardRules';
import { getMatchRecordStats, loadMatchHistory } from '@/game/session/matchHistory';
import { loadDecks } from '@/game/session/deckStorage';
import { feedbackCsv, loadPlaytestFeedback } from '@/game/session/playtestFeedback';
import { useLocale } from '@/i18n/LocaleProvider';

const resultColor = { victory: 'text-nexus-cyan', defeat: 'text-red-400', draw: 'text-amber-300' };
const resultLabel = { victory: 'Victory', defeat: 'Defeat', draw: 'Draw' };

export default function Profile() {
  const { t, locale } = useLocale();
  const history = useMemo(() => loadMatchHistory(), []);
  const playtestFeedback = useMemo(() => loadPlaytestFeedback(), []);
  const stats = getMatchRecordStats(history);
  const deckCount = loadDecks().length;
  const cardsCollected = GAME_CARDS.filter(card => card.owned).length;
  const streakLabel = stats.currentStreak
    ? `${stats.currentStreak}${stats.currentStreakResult === 'victory' ? 'W' : 'L'}`
    : '—';

  function downloadPlaytestFeedback() {
    const file = new Blob([feedbackCsv(playtestFeedback)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexus-playtest-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageShell title="Player Profile" subtitle="Local progress saved on this device">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassPanel className="p-6 md:p-8 mb-6" glow glowColor="cyan">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-nexus-cyan to-nexus-violet flex items-center justify-center">
              <span className="text-3xl font-display font-black text-white">{t("N")}</span>
            </div>
            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl font-display font-bold text-foreground">{t("Nexus Pilot")}</h2>
              <div className="inline-flex mt-2 px-3 py-1 rounded-full bg-nexus-violet/15 border border-nexus-violet/25 text-xs font-display font-bold text-nexus-violet">{t("LOCAL PROFILE")}</div>
              <p className="text-xs text-muted-foreground font-body mt-3">{t("Stats come from matches saved in this browser. They are not online rankings.")}</p>
            </div>
            <div className="grid grid-cols-3 gap-5 text-center">
              <div><div className="text-2xl font-display font-bold text-nexus-cyan">{stats.wins}</div><div className="text-xs text-muted-foreground font-body">{t("Wins")}</div></div>
              <div><div className="text-2xl font-display font-bold text-red-400">{stats.losses}</div><div className="text-xs text-muted-foreground font-body">{t("Losses")}</div></div>
              <div><div className="text-2xl font-display font-bold text-nexus-gold">{stats.winRate === null ? '—' : `${stats.winRate}%`}</div><div className="text-xs text-muted-foreground font-body">{t("Win rate")}</div></div>
            </div>
          </div>
        </GlassPanel>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard icon={Swords} label="Saved Games" value={stats.total} color="cyan" delay={0.1} />
        <StatCard icon={Flame} label="Current Streak" value={streakLabel} subtext={t('Best: {count}', { count: stats.bestStreak })} color="magenta" delay={0.15} />
        <StatCard icon={Target} label="Cards Collected" value={`${cardsCollected}/${GAME_CARDS.length}`} color="violet" delay={0.2} />
        <StatCard icon={Trophy} label="Saved Decks" value={deckCount} color="gold" delay={0.25} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h3 className="text-sm font-display font-bold text-foreground mb-3">{t("Battle Statistics")}</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          <StatCard icon={Zap} label="Cards Played" value={stats.cardsPlayed.toLocaleString()} color="cyan" delay={0.25} />
          <StatCard icon={Clock} label="Average Actions" value={stats.averageTurns ?? '—'} color="violet" delay={0.3} />
          <StatCard icon={Heart} label="Draws" value={stats.draws} color="magenta" delay={0.35} />
        </div>
      </motion.div>

      <GlassPanel className="overflow-hidden mb-6">
        <div className="px-4 py-3 border-b border-white/[0.04]">
          <h3 className="text-sm font-display font-bold text-foreground">{t("Recent Matches")}</h3>
        </div>
        {history.length ? <div className="divide-y divide-white/[0.03]">
          {history.slice(0, 10).map(match => (
            <div key={match.id} className="flex items-center gap-3 px-4 py-3">
              <span className={`w-16 text-xs font-display font-bold ${resultColor[match.result]}`}>{t(resultLabel[match.result])}</span>
              <span className="flex-1 min-w-0 text-sm text-foreground truncate">{match.deckName || t('Unknown deck')}</span>
              <span className="text-xs text-muted-foreground">{match.turns ?? '—'}{t(" actions")}</span>
              <span className="hidden sm:block text-[10px] text-muted-foreground/60">{match.playedAt ? new Date(match.playedAt).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US') : ''}</span>
            </div>
          ))}
        </div> : <div className="px-4 py-10 text-center text-sm text-muted-foreground font-body">{t("No saved matches yet. Finish a battle to start your local record.")}</div>}
      </GlassPanel>

      <GlassPanel className="p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-display font-bold text-foreground">{t("Human Playtest Feedback")}</h3>
            <p className="text-xs text-muted-foreground font-body mt-1">{t('{count} responses saved in this browser. Export them to review playtest sessions.', { count: playtestFeedback.length })}</p>
          </div>
          <button type="button" disabled={!playtestFeedback.length} onClick={downloadPlaytestFeedback} className="px-4 py-2 rounded-lg bg-nexus-cyan/15 text-nexus-cyan text-xs font-display font-bold disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan">{t("EXPORT CSV")}</button>
        </div>
      </GlassPanel>

      <GlassPanel className="p-5" glow glowColor="gold">
        <h3 className="text-sm font-display font-bold text-foreground mb-4">{t("Personal Records")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div><div className="text-xs text-muted-foreground font-body">{t("Fastest Win")}</div><div className="text-lg font-display font-bold text-nexus-cyan mt-1">{stats.fastestWinTurns === null ? '—' : t('{count} actions', { count: stats.fastestWinTurns })}</div></div>
          <div><div className="text-xs text-muted-foreground font-body">{t("Longest Match")}</div><div className="text-lg font-display font-bold text-foreground mt-1">{stats.longestMatchTurns === null ? '—' : t('{count} actions', { count: stats.longestMatchTurns })}</div></div>
          <div><div className="text-xs text-muted-foreground font-body">{t("Most Played Deck")}</div><div className="text-lg font-display font-bold text-nexus-violet mt-1 truncate">{stats.mostPlayedDeck || '—'}</div></div>
        </div>
      </GlassPanel>

      <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground/50 font-body">
        <Calendar className="w-3 h-3" />
        <span>{t('Local profile · {count} of the latest 50 matches saved', { count: history.length })}</span>
      </div>
    </PageShell>
  );
}

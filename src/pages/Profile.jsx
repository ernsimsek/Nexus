import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Swords, Target, Zap, TrendingUp, Calendar, Heart, Star, Flame, Clock } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import StatCard from '@/components/game/StatCard';
import { PLAYER_PROFILE, MATCH_STATS } from '@/lib/gameData';

const p = PLAYER_PROFILE;
const winRate = ((p.wins / p.totalGames) * 100).toFixed(1);

export default function Profile() {
  return (
    <PageShell title="Commander Profile" subtitle="Your journey through the Nexus">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassPanel className="p-6 md:p-8 mb-6" glow glowColor="cyan">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-nexus-cyan to-nexus-violet flex items-center justify-center">
                <span className="text-3xl font-display font-black text-white">{p.name[0]}</span>
              </div>
              <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-nexus-gold/20 border border-nexus-gold/30 text-[10px] font-display font-bold text-nexus-gold">
                Lv.{p.level}
              </div>
            </div>

            {/* Info */}
            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl font-display font-bold text-foreground">{p.name}</h2>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
                <span className="px-3 py-1 rounded-full bg-nexus-violet/15 border border-nexus-violet/25 text-xs font-display font-bold text-nexus-violet">
                  {p.rank}
                </span>
              </div>

              {/* XP Bar */}
              <div className="mt-4 max-w-xs mx-auto md:mx-0">
                <div className="flex justify-between text-[10px] text-muted-foreground font-body mb-1">
                  <span>Level {p.level}</span>
                  <span>{p.xp.toLocaleString()} / {p.xpToNext.toLocaleString()} XP</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-nexus-cyan to-nexus-violet"
                    initial={{ width: 0 }}
                    animate={{ width: `${(p.xp / p.xpToNext) * 100}%` }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                  />
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="flex gap-6 text-center">
              <div>
                <div className="text-2xl font-display font-bold text-nexus-cyan">{p.wins}</div>
                <div className="text-xs text-muted-foreground font-body">Wins</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-red-400">{p.losses}</div>
                <div className="text-xs text-muted-foreground font-body">Losses</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-nexus-gold">{winRate}%</div>
                <div className="text-xs text-muted-foreground font-body">Win Rate</div>
              </div>
            </div>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard icon={Swords} label="Total Games" value={p.totalGames} color="cyan" delay={0.1} />
        <StatCard icon={Flame} label="Win Streak" value={p.winStreak} subtext={`Best: ${p.bestStreak}`} color="magenta" delay={0.15} />
        <StatCard icon={Target} label="Cards Collected" value={`${p.cardsCollected}/${p.totalCards}`} color="violet" delay={0.2} />
        <StatCard icon={Star} label="Decks Built" value={p.decksBuilt} color="gold" delay={0.25} />
      </div>

      {/* Battle Statistics */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h3 className="text-sm font-display font-bold text-foreground mb-3">Battle Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          <StatCard icon={Zap} label="Total Damage" value={MATCH_STATS.totalDamageDealt.toLocaleString()} color="cyan" delay={0.35} />
          <StatCard icon={Heart} label="Cards Played" value={MATCH_STATS.totalCardsPlayed.toLocaleString()} color="violet" delay={0.4} />
          <StatCard icon={TrendingUp} label="Spells Cast" value={MATCH_STATS.totalSpellsCast} color="magenta" delay={0.45} />
          <StatCard icon={Trophy} label="Perfect Games" value={MATCH_STATS.perfectGames} color="gold" delay={0.5} />
          <StatCard icon={Flame} label="Comeback Wins" value={MATCH_STATS.comebackWins} color="cyan" delay={0.55} />
          <StatCard icon={Clock} label="Avg Game" value={MATCH_STATS.averageGameLength} color="violet" delay={0.6} />
        </div>
      </motion.div>

      {/* Records */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <GlassPanel className="p-6" glow glowColor="gold">
          <h3 className="text-sm font-display font-bold text-foreground mb-4">Records</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-xs text-muted-foreground font-body">Longest Game</div>
              <div className="text-lg font-display font-bold text-foreground mt-1">{MATCH_STATS.longestGame}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground font-body">Fastest Win</div>
              <div className="text-lg font-display font-bold text-nexus-cyan mt-1">{MATCH_STATS.shortestWin}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground font-body">Most Played Card</div>
              <div className="text-lg font-display font-bold text-nexus-violet mt-1">{MATCH_STATS.mostPlayedCard}</div>
            </div>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Member Since */}
      <div className="flex items-center justify-center gap-2 mt-8 text-xs text-muted-foreground/40 font-body">
        <Calendar className="w-3 h-3" />
        <span>Member since {new Date(p.joinDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
      </div>
    </PageShell>
  );
}
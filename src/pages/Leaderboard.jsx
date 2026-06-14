import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, TrendingUp } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import { LEADERBOARD_DATA } from '@/lib/gameData';

const rankColors = {
  1: { bg: 'from-amber-400/20 to-amber-600/5', border: 'border-amber-400/40', text: 'text-amber-400', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]' },
  2: { bg: 'from-slate-300/15 to-slate-400/5', border: 'border-slate-300/30', text: 'text-slate-300', glow: '' },
  3: { bg: 'from-orange-500/15 to-orange-700/5', border: 'border-orange-500/30', text: 'text-orange-400', glow: '' },
};

export default function Leaderboard() {
  const top3 = LEADERBOARD_DATA.slice(0, 3);
  const rest = LEADERBOARD_DATA.slice(3);

  return (
    <PageShell title="Leaderboard" subtitle="Top commanders of the Nexus">
      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Reorder: 2nd, 1st, 3rd on desktop */}
        {[top3[1], top3[0], top3[2]].map((player, i) => {
          const actualRank = player.rank;
          const rc = rankColors[actualRank];
          const isFirst = actualRank === 1;
          return (
            <motion.div
              key={player.name}
              className={`${isFirst ? 'md:order-2' : i === 0 ? 'md:order-1' : 'md:order-3'}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassPanel className={`p-6 text-center border ${rc.border} bg-gradient-to-b ${rc.bg} ${rc.glow} ${isFirst ? 'md:-mt-4' : ''}`}>
                {/* Rank icon */}
                <div className="flex justify-center mb-3">
                  {actualRank === 1 ? <Crown className={`w-8 h-8 ${rc.text}`} /> : actualRank === 2 ? <Medal className={`w-7 h-7 ${rc.text}`} /> : <Trophy className={`w-6 h-6 ${rc.text}`} />}
                </div>

                {/* Avatar */}
                <div className={`w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-gradient-to-br ${actualRank === 1 ? 'from-amber-400 to-orange-500' : actualRank === 2 ? 'from-slate-300 to-slate-500' : 'from-orange-400 to-orange-600'}`}>
                  <span className="text-xl font-display font-black text-white">{player.name[0]}</span>
                </div>

                <h3 className={`text-lg font-display font-bold ${rc.text}`}>{player.name}</h3>
                <div className="text-xs text-muted-foreground font-body mt-1">{player.rankTier}</div>
                <div className="text-xs text-muted-foreground font-body">Lv.{player.level}</div>

                <div className="mt-4 flex justify-center gap-4 text-center">
                  <div>
                    <div className="text-sm font-display font-bold text-foreground">{player.wins}</div>
                    <div className="text-[10px] text-muted-foreground font-body">Wins</div>
                  </div>
                  <div>
                    <div className="text-sm font-display font-bold text-nexus-cyan">{player.winRate}%</div>
                    <div className="text-[10px] text-muted-foreground font-body">Win Rate</div>
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          );
        })}
      </div>

      {/* Full Rankings */}
      <GlassPanel className="overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.04]">
          <h3 className="text-sm font-display font-bold text-foreground">Full Rankings</h3>
        </div>
        <div className="divide-y divide-white/[0.03]">
          {LEADERBOARD_DATA.map((player, i) => {
            const isCurrentPlayer = player.name === 'NexusRunner';
            return (
              <motion.div
                key={player.name}
                className={`flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02] transition-colors ${isCurrentPlayer ? 'bg-nexus-cyan/[0.03]' : ''}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                {/* Rank */}
                <div className={`w-8 text-center font-display font-bold text-sm ${player.rank <= 3 ? rankColors[player.rank]?.text || 'text-foreground' : 'text-muted-foreground'}`}>
                  {player.rank}
                </div>

                {/* Avatar */}
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${isCurrentPlayer ? 'bg-gradient-to-br from-nexus-cyan to-nexus-violet' : 'bg-white/[0.05]'}`}>
                  <span className="text-xs font-display font-bold text-white">{player.name[0]}</span>
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-body ${isCurrentPlayer ? 'text-nexus-cyan font-semibold' : 'text-foreground'} truncate`}>
                    {player.name}
                    {isCurrentPlayer && <span className="text-[10px] text-nexus-cyan/60 ml-1">(You)</span>}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-body">{player.rankTier}</div>
                </div>

                {/* Stats */}
                <div className="hidden sm:flex items-center gap-6 text-xs font-body text-muted-foreground">
                  <div className="text-center w-16">
                    <span className="text-foreground font-semibold">{player.wins}</span> W
                  </div>
                  <div className="text-center w-16">
                    <span className="text-foreground font-semibold">{player.losses}</span> L
                  </div>
                </div>

                {/* Win rate */}
                <div className="text-right">
                  <div className={`text-sm font-display font-bold ${player.winRate >= 70 ? 'text-nexus-emerald' : player.winRate >= 50 ? 'text-nexus-cyan' : 'text-red-400'}`}>
                    {player.winRate}%
                  </div>
                  <div className="text-[10px] text-muted-foreground font-body">Lv.{player.level}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassPanel>
    </PageShell>
  );
}
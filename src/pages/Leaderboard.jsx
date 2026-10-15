import React from 'react';
import { Link } from 'react-router-dom';
import { Globe2, Swords, Trophy, UserRound } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import { getMatchRecordStats, loadMatchHistory } from '@/game/session/matchHistory';
import { useLocale } from '@/i18n/LocaleProvider';

export default function Leaderboard() {
  const { t } = useLocale();
  const stats = getMatchRecordStats(loadMatchHistory());

  return (
    <PageShell title="Leaderboard" subtitle="Online commander rankings">
      <GlassPanel className="max-w-3xl mx-auto p-8 md:p-12 text-center" glow glowColor="violet">
        <div className="w-16 h-16 rounded-2xl bg-nexus-violet/15 border border-nexus-violet/25 flex items-center justify-center mx-auto mb-5">
          <Globe2 className="w-8 h-8 text-nexus-violet" />
        </div>
        <h2 className="text-2xl font-display font-bold text-foreground mb-3">{t("Online rankings are not connected yet")}</h2>
        <p className="max-w-xl mx-auto text-sm text-muted-foreground font-body leading-relaxed mb-7">{t("Matches currently run against the local Nexus AI, so there is no shared ranking to display. Your own record is saved on this device and remains available in your profile. ")}</p>
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto mb-8">
          <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4">
            <Trophy className="w-4 h-4 text-nexus-gold mx-auto mb-2" />
            <div className="text-xl font-display font-bold text-foreground">{stats.wins}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("Local wins")}</div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4">
            <Swords className="w-4 h-4 text-nexus-cyan mx-auto mb-2" />
            <div className="text-xl font-display font-bold text-foreground">{stats.total}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("Saved matches")}</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/profile" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-sm font-display font-bold text-foreground hover:bg-white/[0.08] transition-colors">
            <UserRound className="w-4 h-4" />{t(" LOCAL PROFILE ")}</Link>
          <Link to="/match" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-nexus-cyan to-nexus-violet text-sm font-display font-bold text-white">
            <Swords className="w-4 h-4" />{t(" PLAY A MATCH ")}</Link>
        </div>
      </GlassPanel>
    </PageShell>
  );
}

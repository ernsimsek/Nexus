import React from 'react';
import { motion } from 'framer-motion';
import GlassPanel from './GlassPanel';
import { useLocale } from '@/i18n/LocaleProvider';

export default function StatCard({ icon: Icon, label, value, subtext = null, color = 'cyan', delay = 0 }) {
  const { t } = useLocale();
  const colorMap = {
    cyan: 'text-nexus-cyan',
    violet: 'text-nexus-violet',
    magenta: 'text-nexus-magenta',
    gold: 'text-nexus-gold',
    emerald: 'text-nexus-emerald',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <GlassPanel className="p-4" glow glowColor={color}>
        <div className="flex items-start gap-3">
          {Icon && (
            <div className={`p-2 rounded-lg bg-white/[0.03] ${colorMap[color]}`}>
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground font-body">{t(label)}</div>
            <div className={`text-xl font-display font-bold ${colorMap[color]} mt-0.5`}>{value}</div>
            {subtext && <div className="text-xs text-muted-foreground/60 font-body mt-0.5">{t(subtext)}</div>}
          </div>
        </div>
      </GlassPanel>
    </motion.div>
  );
}

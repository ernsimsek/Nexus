import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { RARITIES, CARD_TYPES } from '@/lib/gameData';
import { ROW_LABELS } from '@/game/content/roundCards';
import GameCard from './GameCard';
import { useLocale } from '@/i18n/LocaleProvider';
import { useDialogAccessibility } from '@/hooks/useDialogAccessibility';

export default function CardInspectModal({ card, onClose }) {
  const { t } = useLocale();
  const dialogRef = useRef(null);
  useDialogAccessibility(dialogRef, onClose, Boolean(card));
  if (!card) return null;
  const rarity = RARITIES[card.rarity];
  const type = CARD_TYPES[card.type];
  const displayedPower = card.battlePower ?? card.power;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-inspect-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Content */}
        <motion.div
          className="relative z-10 flex max-h-[calc(100dvh-2rem)] flex-col md:flex-row items-center gap-6 max-w-3xl w-full overflow-y-auto rounded-2xl bg-card/95 p-5 pt-12 md:p-8"
          initial={{ scale: 0.8, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close card details")}
            data-dialog-initial-focus
            className="absolute top-2 right-2 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors focus-visible:ring-2 focus-visible:ring-nexus-cyan"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>

          {/* Large card */}
          <div className="shrink-0">
            <GameCard card={{ ...card, power: displayedPower }} size="xl" interactive={true} />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div>
                <h2 id="card-inspect-title" className="text-2xl md:text-3xl font-display font-bold text-foreground">{card.name}</h2>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                <span
                  className="text-xs font-display font-bold px-3 py-1 rounded-full"
                  style={{ color: rarity.color, backgroundColor: `${rarity.color}20`, border: `1px solid ${rarity.color}40` }}
                >
                  {t(rarity.name)}
                </span>
                <span className="text-xs font-body text-muted-foreground px-3 py-1 rounded-full bg-white/5 border border-white/10">
                  {type?.icon} {t(type?.name)}
                </span>
              </div>
            </div>

            <p className="text-sm text-foreground/70 font-body leading-relaxed">{t(card.description)}</p>

            {(card.text || card.ability) && (
              <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-4">
                <div className="text-xs font-display text-nexus-cyan/70 uppercase tracking-wider mb-1">{t("Battle rule")}</div>
                <p className="text-sm text-foreground font-body">{t(card.text || card.ability)}</p>
              </div>
            )}

            <div className="flex gap-6"><div><div className="text-xs text-muted-foreground">{t(card.battlePower === undefined ? 'Strength' : 'Current strength')}</div><div className="text-2xl text-nexus-cyan">{displayedPower ?? '✦'}</div>{card.battlePower !== undefined && card.battlePower !== card.power && <div className="text-xs text-muted-foreground">{t('Base strength')}: {card.power ?? '✦'}</div>}</div><div><div className="text-xs text-muted-foreground">{t('Combat row')}</div><div className="text-sm">{card.row ? t(ROW_LABELS[card.row]) : t('Special card')}{card.hero ? ' · ' + t('Hero') : ''}</div></div></div>

            {card.flavor && (
              <p className="text-xs italic text-muted-foreground/60 font-body">{t(card.flavor)}</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

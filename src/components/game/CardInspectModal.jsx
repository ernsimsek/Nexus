import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { RARITIES, CARD_TYPES } from '@/lib/gameData';
import GameCard from './GameCard';

export default function CardInspectModal({ card, onClose }) {
  if (!card) return null;
  const rarity = RARITIES[card.rarity];
  const type = CARD_TYPES[card.type];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
          className="relative z-10 flex flex-col md:flex-row items-center gap-8 max-w-3xl w-full"
          initial={{ scale: 0.8, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 md:right-0 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>

          {/* Large card */}
          <div className="flex-shrink-0">
            <GameCard card={card} size="xl" interactive={true} />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">{card.name}</h2>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                <span
                  className="text-xs font-display font-bold px-3 py-1 rounded-full"
                  style={{ color: rarity.color, backgroundColor: `${rarity.color}20`, border: `1px solid ${rarity.color}40` }}
                >
                  {rarity.name}
                </span>
                <span className="text-xs font-body text-muted-foreground px-3 py-1 rounded-full bg-white/5 border border-white/10">
                  {type?.icon} {type?.name}
                </span>
              </div>
            </div>

            <p className="text-sm text-foreground/70 font-body leading-relaxed">{card.description}</p>

            {card.ability && (
              <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-4">
                <div className="text-xs font-display text-nexus-cyan/70 uppercase tracking-wider mb-1">Ability</div>
                <p className="text-sm text-foreground font-body">{card.ability}</p>
              </div>
            )}

            <div className="flex items-center justify-center md:justify-start gap-6">
              <div className="text-center">
                <div className="text-xs text-muted-foreground font-body">Cost</div>
                <div className="text-xl font-display font-bold text-nexus-cyan">{card.cost}</div>
              </div>
              {card.attack !== null && (
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-body">Attack</div>
                  <div className="text-xl font-display font-bold text-red-400">{card.attack}</div>
                </div>
              )}
              {card.health !== null && (
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-body">Health</div>
                  <div className="text-xl font-display font-bold text-green-400">{card.health}</div>
                </div>
              )}
            </div>

            {card.flavor && (
              <p className="text-xs italic text-muted-foreground/60 font-body">{card.flavor}</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
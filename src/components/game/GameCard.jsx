import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { RARITIES, CARD_TYPES } from '@/lib/gameData';
import { ROW_LABELS } from '@/game/content/roundCards';
import { useNexusSettings } from '@/components/game/SettingsProvider';
import { useLocale } from '@/i18n/LocaleProvider';

const rarityGradients = {
  common: 'from-slate-500/20 to-slate-600/10',
  rare: 'from-blue-500/25 to-blue-700/10',
  epic: 'from-purple-500/30 to-purple-700/10',
  legendary: 'from-amber-400/30 to-orange-600/10',
  mythic: 'from-pink-500/35 to-rose-700/15',
};

const rarityBorders = {
  common: 'border-slate-500/30',
  rare: 'border-blue-400/40',
  epic: 'border-purple-400/50',
  legendary: 'border-amber-400/60',
  mythic: 'border-pink-400/60',
};

const rarityGlows = {
  common: '',
  rare: 'shadow-[0_0_15px_rgba(59,130,246,0.15)]',
  epic: 'shadow-[0_0_20px_rgba(168,85,247,0.2)]',
  legendary: 'shadow-[0_0_25px_rgba(245,158,11,0.25)]',
  mythic: 'shadow-[0_0_30px_rgba(236,72,153,0.3)]',
};

const typeIcons = {
  character: '⚔️',
  spell: '✨',
  ability: '🔮',
  equipment: '🛡️',
};

export default function GameCard({ card, size = 'md', onClick = null, selected = false, flipped = false, interactive = true, disabled = false }) {
  const { t } = useLocale();
  const { settings } = useNexusSettings();
  const prefersReducedMotion = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const [isHovering, setIsHovering] = useState(false);
  const [failedArt, setFailedArt] = useState(null);
  const cardRef = useRef(null);
  const canAnimateCard = interactive && settings.cardAnimations && !settings.reducedMotion && !prefersReducedMotion;

  const sizeClasses = {
    sm: 'w-28 h-40',
    md: 'w-40 h-56',
    lg: 'w-52 h-72',
    xl: 'w-64 h-[360px]',
  };

  const textSizes = {
    sm: { name: 'text-[9px]', stats: 'text-[8px]', cost: 'text-[10px]' },
    md: { name: 'text-xs', stats: 'text-[10px]', cost: 'text-sm' },
    lg: { name: 'text-sm', stats: 'text-xs', cost: 'text-base' },
    xl: { name: 'text-base', stats: 'text-sm', cost: 'text-lg' },
  };

  function handleMouseMove(e) {
    if (!canAnimateCard || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = ((e.clientY - centerY) / (rect.height / 2)) * -8;
    const y = ((e.clientX - centerX) / (rect.width / 2)) * 8;
    rotateX.set(x);
    rotateY.set(y);
  }

  function handleMouseLeave() {
    rotateX.set(0);
    rotateY.set(0);
    setIsHovering(false);
  }

  if (flipped) {
    return (
      <motion.div
        className={`${sizeClasses[size]} rounded-xl bg-gradient-to-br from-nexus-surface to-black border border-white/10 flex items-center justify-center`}
        whileHover={canAnimateCard ? { scale: 1.03 } : {}}
      >
        <div className="text-2xl font-display text-nexus-cyan/30 tracking-widest rotate-45">{t("N")}</div>
      </motion.div>
    );
  }

  const rarity = RARITIES[card.rarity];
  const ts = textSizes[size];
  const CardSurface = onClick ? motion.button : motion.div;
  const cardDescription = t(card.text || card.ability || '');
  const cardTypeName = CARD_TYPES[card.type]?.name || card.type;

  return (
    <CardSurface
      ref={cardRef}
      type={onClick ? 'button' : undefined}
      disabled={onClick ? disabled : undefined}
      className={`${sizeClasses[size]} relative group select-none shrink-0 text-left ${onClick ? 'appearance-none border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-background' : ''}`}
      style={{
        perspective: '800px',
        transformStyle: 'preserve-3d',
      }}
      aria-label={onClick ? t('{name}, strength {cost}{description}', { name: card.name, cost: (card.power ?? '✦'), description: cardDescription ? `. ${cardDescription}` : '' }) : undefined}
      aria-pressed={onClick ? selected : undefined}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick ? () => onClick(card) : undefined}
      whileHover={canAnimateCard ? { scale: 1.05, y: -4 } : {}}
      whileTap={canAnimateCard && onClick ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <motion.div
        className={`
          w-full h-full rounded-xl overflow-hidden border
          ${rarityBorders[card.rarity]}
          ${settings.glowEffects ? rarityGlows[card.rarity] : ''}
          bg-gradient-to-b ${rarityGradients[card.rarity]}
          backdrop-blur-sm cursor-pointer
          transition-shadow duration-300
        `}
        style={{
          rotateX: canAnimateCard ? rotateX : 0,
          rotateY: canAnimateCard ? rotateY : 0,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Hover glow overlay */}
        {isHovering && interactive && settings.glowEffects && (
          <div
            className="absolute inset-0 rounded-xl pointer-events-none z-10 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${rarity.glow}, transparent 70%)`,
            }}
          />
        )}

        {/* Card content */}
        <div className="relative z-20 h-full flex flex-col p-2">
          {/* Top: Cost + Name */}
          <div className="flex items-center gap-1.5 mb-1">
            <div className="w-6 h-6 rounded-full bg-nexus-cyan/20 border border-nexus-cyan/30 flex items-center justify-center shrink-0">
              <span className={`${ts.cost} font-display font-bold text-nexus-cyan`}>{(card.power ?? '✦')}</span>
            </div>
            <span className={`${ts.name} font-heading font-semibold text-foreground truncate`}>{card.name}</span>
          </div>

          {/* Art area */}
          <div className={`relative flex-1 rounded-lg overflow-hidden mb-1.5 bg-gradient-to-br ${rarityGradients[card.rarity]} border border-white/5`}>
            {card.art && failedArt !== card.art ? (
              <img
                src={card.art}
                alt={card.name}
                loading={size === 'xl' ? 'eager' : 'lazy'}
                decoding="async"
                width={512}
                height={512}
                draggable={false}
                onError={() => setFailedArt(card.art)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : <div className="absolute inset-0 flex items-center justify-center">
              <span className={size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-3xl' : 'text-5xl'}>
                {typeIcons[card.type]}
              </span>
            </div>}
            {/* Rarity badge */}
            <div className="absolute top-1 right-1">
              <span
                className={`${ts.stats} font-display font-bold px-1.5 py-0.5 rounded-full bg-black/80 backdrop-blur-sm`}
                style={{ color: rarity.color }}
              >
                {t(rarity.name)}
              </span>
            </div>
          </div>

          {/* Type */}
          <div className={`${ts.stats} text-muted-foreground mb-0.5 font-body`}>
            {card.row ? t(ROW_LABELS[card.row]) : t(cardTypeName)}
          </div>

          {/* Ability text */}
          {size !== 'sm' && (card.text || card.ability) && (
            <div className={`${ts.stats} text-foreground/70 leading-tight mb-1 line-clamp-2 font-body`}>
              {cardDescription}
            </div>
          )}

          <div className={`${ts.stats} mt-auto font-bold text-amber-200`}>{card.hero ? t('Hero') : card.effect ? t(card.effect) : t('Strength') + ' ' + card.power}</div>
        </div>
      </motion.div>
    </CardSurface>
  );
}

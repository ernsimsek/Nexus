import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { RARITIES, CARD_TYPES } from '@/lib/gameData';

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

export default function GameCard({ card, size = 'md', onClick, draggable = false, flipped = false, interactive = true }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const cardRef = useRef(null);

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
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = ((e.clientY - centerY) / (rect.height / 2)) * -8;
    const y = ((e.clientX - centerX) / (rect.width / 2)) * 8;
    setTilt({ x, y });
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
    setIsHovering(false);
  }

  if (flipped) {
    return (
      <motion.div
        className={`${sizeClasses[size]} rounded-xl bg-gradient-to-br from-nexus-surface to-black border border-white/10 flex items-center justify-center`}
        whileHover={{ scale: 1.03 }}
      >
        <div className="text-2xl font-display text-nexus-cyan/30 tracking-widest rotate-45">N</div>
      </motion.div>
    );
  }

  const rarity = RARITIES[card.rarity];
  const ts = textSizes[size];

  return (
    <motion.div
      ref={cardRef}
      className={`${sizeClasses[size]} relative group select-none flex-shrink-0`}
      style={{
        perspective: '800px',
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onClick?.(card)}
      whileHover={interactive ? { scale: 1.05, y: -4 } : {}}
      whileTap={interactive ? { scale: 0.97 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <motion.div
        className={`
          w-full h-full rounded-xl overflow-hidden border
          ${rarityBorders[card.rarity]}
          ${rarityGlows[card.rarity]}
          bg-gradient-to-b ${rarityGradients[card.rarity]}
          backdrop-blur-sm cursor-pointer
          transition-shadow duration-300
        `}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Hover glow overlay */}
        {isHovering && interactive && (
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
            <div className="w-6 h-6 rounded-full bg-nexus-cyan/20 border border-nexus-cyan/30 flex items-center justify-center flex-shrink-0">
              <span className={`${ts.cost} font-display font-bold text-nexus-cyan`}>{card.cost}</span>
            </div>
            <span className={`${ts.name} font-heading font-semibold text-foreground truncate`}>{card.name}</span>
          </div>

          {/* Art area */}
          <div className={`relative flex-1 rounded-lg overflow-hidden mb-1.5 bg-gradient-to-br ${rarityGradients[card.rarity]} border border-white/5`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-3xl' : 'text-5xl'}>
                {typeIcons[card.type]}
              </span>
            </div>
            {/* Rarity badge */}
            <div className="absolute top-1 right-1">
              <span
                className={`${ts.stats} font-display font-bold px-1.5 py-0.5 rounded-full`}
                style={{ color: rarity.color, backgroundColor: `${rarity.color}15` }}
              >
                {rarity.name}
              </span>
            </div>
          </div>

          {/* Type */}
          <div className={`${ts.stats} text-muted-foreground mb-0.5 font-body`}>
            {CARD_TYPES[card.type]?.name || card.type}
          </div>

          {/* Ability text */}
          {size !== 'sm' && card.ability && (
            <div className={`${ts.stats} text-foreground/70 leading-tight mb-1 line-clamp-2 font-body`}>
              {card.ability}
            </div>
          )}

          {/* Bottom stats */}
          {(card.attack !== null || card.health !== null) && (
            <div className="flex items-center justify-between mt-auto">
              {card.attack !== null && (
                <div className="flex items-center gap-0.5">
                  <span className={`${ts.stats} text-red-400 font-display font-bold`}>⚔ {card.attack}</span>
                </div>
              )}
              {card.health !== null && (
                <div className="flex items-center gap-0.5">
                  <span className={`${ts.stats} text-green-400 font-display font-bold`}>♥ {card.health}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
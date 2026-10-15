import React from 'react';

export default function GlassPanel({ children, className = '', glow = false, glowColor = 'cyan', onClick = null, ...props }) {
  const PanelElement = onClick ? 'button' : 'div';
  const glowMap = {
    cyan: 'shadow-[0_0_30px_rgba(34,211,238,0.08)]',
    violet: 'shadow-[0_0_30px_rgba(168,85,247,0.08)]',
    gold: 'shadow-[0_0_30px_rgba(245,158,11,0.08)]',
    magenta: 'shadow-[0_0_30px_rgba(236,72,153,0.08)]',
    none: '',
  };

  return (
    <PanelElement
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      {...props}
      className={`
        relative rounded-xl border border-white/[0.06]
        bg-gradient-to-b from-white/[0.05] to-white/[0.02]
        backdrop-blur-xl
        ${glow ? glowMap[glowColor] || glowMap.cyan : ''}
        ${onClick ? 'block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-background' : ''}
        ${className}
      `}
    >
      {children}
    </PanelElement>
  );
}

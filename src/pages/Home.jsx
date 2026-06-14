import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Swords, Layers, BookOpen, Trophy, ChevronRight, Zap, Shield, Star } from 'lucide-react';
import NavBar from '@/components/game/NavBar';
import ParticleField from '@/components/game/ParticleField';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import { ALL_CARDS, RARITIES } from '@/lib/gameData';

const showcaseCards = ALL_CARDS.filter(c => ['legendary', 'mythic', 'epic'].includes(c.rarity)).slice(0, 5);

const features = [
  { icon: Swords, title: 'Strategic Battles', desc: 'Outthink opponents with deep tactical gameplay across dimensional battlefields.', color: 'cyan' },
  { icon: Layers, title: 'Vast Collection', desc: 'Over 30 unique cards across 4 types and 5 rarities. Build your ultimate arsenal.', color: 'violet' },
  { icon: Shield, title: 'Deck Mastery', desc: 'Craft powerful deck archetypes and dominate the metagame with precision.', color: 'gold' },
  { icon: Trophy, title: 'Ranked Climb', desc: 'Ascend through competitive ranks from Bronze to Mythic and claim your throne.', color: 'magenta' },
];

const colorClasses = {
  cyan: { text: 'text-nexus-cyan', bg: 'bg-nexus-cyan/10', border: 'border-nexus-cyan/20' },
  violet: { text: 'text-nexus-violet', bg: 'bg-nexus-violet/10', border: 'border-nexus-violet/20' },
  gold: { text: 'text-nexus-gold', bg: 'bg-nexus-gold/10', border: 'border-nexus-gold/20' },
  magenta: { text: 'text-nexus-magenta', bg: 'bg-nexus-magenta/10', border: 'border-nexus-magenta/20' },
};

export default function Home() {
  const [inspectCard, setInspectCard] = useState(null);
  const [activeShowcase, setActiveShowcase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveShowcase(prev => (prev + 1) % showcaseCards.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <NavBar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <ParticleField count={50} color="#22d3ee" />

        {/* Radial gradient backgrounds */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-nexus-cyan/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-nexus-violet/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {/* Text */}
            <div className="flex-1 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-nexus-cyan/10 border border-nexus-cyan/20 mb-6">
                  <Zap className="w-3 h-3 text-nexus-cyan" />
                  <span className="text-xs font-body text-nexus-cyan">Season 4 is Live</span>
                </div>

                <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-black tracking-tight">
                  <span className="text-foreground">ENTER THE</span>
                  <br />
                  <span className="bg-gradient-to-r from-nexus-cyan via-nexus-violet to-nexus-magenta bg-clip-text text-transparent">
                    NEXUS
                  </span>
                </h1>

                <p className="text-base md:text-lg text-muted-foreground font-body mt-6 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                  A next-generation card game where dimensions collide. Collect powerful cards, build strategic decks, and battle across reality.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 justify-center lg:justify-start">
                  <Link
                    to="/match"
                    className="px-8 py-3.5 bg-gradient-to-r from-nexus-cyan to-nexus-violet rounded-xl font-display font-bold text-sm tracking-wider text-white hover:opacity-90 transition-opacity flex items-center gap-2"
                  >
                    <Swords className="w-4 h-4" />
                    PLAY NOW
                  </Link>
                  <Link
                    to="/collection"
                    className="px-8 py-3.5 bg-white/[0.04] border border-white/10 rounded-xl font-body text-sm text-foreground hover:bg-white/[0.08] transition-colors"
                  >
                    View Collection
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Floating Cards */}
            <motion.div
              className="flex-1 flex items-center justify-center relative"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <div className="relative w-72 h-80 md:w-80 md:h-96">
                {showcaseCards.map((card, i) => {
                  const isActive = i === activeShowcase;
                  const offset = i - activeShowcase;
                  return (
                    <motion.div
                      key={card.id}
                      className="absolute left-1/2 top-1/2"
                      animate={{
                        x: `calc(-50% + ${offset * 20}px)`,
                        y: `calc(-50% + ${Math.abs(offset) * 8}px)`,
                        scale: isActive ? 1 : 0.85 - Math.abs(offset) * 0.05,
                        rotateY: offset * 8,
                        zIndex: isActive ? 10 : 5 - Math.abs(offset),
                        opacity: Math.abs(offset) > 2 ? 0 : 1 - Math.abs(offset) * 0.2,
                      }}
                      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    >
                      <GameCard card={card} size="lg" onClick={setInspectCard} />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronRight className="w-5 h-5 text-muted-foreground/40 rotate-90" />
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">DIMENSIONAL WARFARE</h2>
          <p className="text-muted-foreground font-body mt-3 max-w-md mx-auto">
            Master every aspect of the Nexus to become a legendary duelist.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feat, i) => {
            const cc = colorClasses[feat.color];
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassPanel className="p-6 h-full" glow glowColor={feat.color}>
                  <div className={`w-10 h-10 rounded-lg ${cc.bg} border ${cc.border} flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${cc.text}`} />
                  </div>
                  <h3 className="font-display font-bold text-foreground text-sm mb-2">{feat.title}</h3>
                  <p className="text-xs text-muted-foreground font-body leading-relaxed">{feat.desc}</p>
                </GlassPanel>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Card Showcase */}
      <section className="relative py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">LEGENDARY ARSENAL</h2>
          <p className="text-muted-foreground font-body mt-3">Discover cards that shape reality itself.</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-4">
          {ALL_CARDS.filter(c => c.rarity !== 'common').slice(0, 8).map((card, i) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <GameCard card={card} size="md" onClick={setInspectCard} />
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/collection"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/[0.04] border border-white/10 rounded-xl font-body text-sm text-foreground hover:bg-white/[0.08] transition-colors"
          >
            View Full Collection <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 px-4 md:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <GlassPanel className="p-12 md:p-16" glow glowColor="violet">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-gradient-to-br from-nexus-cyan to-nexus-violet flex items-center justify-center">
              <Star className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mt-4">READY TO BATTLE?</h2>
            <p className="text-muted-foreground font-body mt-3 max-w-md mx-auto">
              Build your deck, enter the arena, and prove your mastery across dimensions.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
              <Link
                to="/match"
                className="px-8 py-3.5 bg-gradient-to-r from-nexus-violet to-nexus-magenta rounded-xl font-display font-bold text-sm tracking-wider text-white hover:opacity-90 transition-opacity"
              >
                START BATTLE
              </Link>
              <Link
                to="/decks"
                className="px-8 py-3.5 bg-white/[0.04] border border-white/10 rounded-xl font-body text-sm text-foreground hover:bg-white/[0.08] transition-colors"
              >
                Build a Deck
              </Link>
            </div>
          </GlassPanel>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-nexus-cyan to-nexus-violet flex items-center justify-center">
              <span className="text-[10px] font-display font-bold text-white">N</span>
            </div>
            <span className="text-xs font-body text-muted-foreground">NEXUS Card Game</span>
          </div>
          <p className="text-xs text-muted-foreground/50 font-body">A premium digital card game experience.</p>
        </div>
      </footer>

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </div>
  );
}
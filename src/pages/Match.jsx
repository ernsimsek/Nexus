import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Heart, Zap, RotateCcw, Clock, SkipForward, Eye } from 'lucide-react';
import GameCard from '@/components/game/GameCard';
import GlassPanel from '@/components/game/GlassPanel';
import CardInspectModal from '@/components/game/CardInspectModal';
import ParticleField from '@/components/game/ParticleField';
import { ALL_CARDS, getOwnedCards } from '@/lib/gameData';
import { Link } from 'react-router-dom';

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const STARTING_HEALTH = 30;
const STARTING_MANA = 1;
const MAX_MANA = 10;
const HAND_SIZE = 4;

export default function Match() {
  const [gameState, setGameState] = useState('menu'); // menu, playing, victory, defeat
  const [playerHealth, setPlayerHealth] = useState(STARTING_HEALTH);
  const [opponentHealth, setOpponentHealth] = useState(STARTING_HEALTH);
  const [playerMana, setPlayerMana] = useState(STARTING_MANA);
  const [maxMana, setMaxMana] = useState(STARTING_MANA);
  const [turn, setTurn] = useState(1);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [hand, setHand] = useState([]);
  const [opponentHand, setOpponentHand] = useState(3);
  const [battlefield, setBattlefield] = useState([]);
  const [opponentField, setOpponentField] = useState([]);
  const [deck, setDeck] = useState([]);
  const [graveyard, setGraveyard] = useState([]);
  const [log, setLog] = useState([]);
  const [inspectCard, setInspectCard] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [drawAnimation, setDrawAnimation] = useState(false);

  const addLog = useCallback((msg) => {
    setLog(prev => [{ text: msg, time: Date.now() }, ...prev].slice(0, 20));
  }, []);

  function startGame() {
    const owned = getOwnedCards();
    const shuffled = shuffleArray(owned);
    const startHand = shuffled.slice(0, HAND_SIZE);
    const remaining = shuffled.slice(HAND_SIZE);

    setGameState('playing');
    setPlayerHealth(STARTING_HEALTH);
    setOpponentHealth(STARTING_HEALTH);
    setPlayerMana(STARTING_MANA);
    setMaxMana(STARTING_MANA);
    setTurn(1);
    setIsPlayerTurn(true);
    setHand(startHand);
    setOpponentHand(3);
    setBattlefield([]);
    setOpponentField(generateOpponentField());
    setDeck(remaining);
    setGraveyard([]);
    setLog([{ text: 'Game started. Your turn.', time: Date.now() }]);
    setSelectedAttacker(null);
  }

  function generateOpponentField() {
    const aiCards = shuffleArray(ALL_CARDS.filter(c => c.type === 'character')).slice(0, 2);
    return aiCards.map(c => ({ ...c, currentHealth: c.health, canAttack: false }));
  }

  function playCard(card, index) {
    if (!isPlayerTurn) return;
    if (card.cost > playerMana) {
      addLog(`Not enough mana for ${card.name}.`);
      return;
    }

    setPlayerMana(prev => prev - card.cost);
    setHand(prev => prev.filter((_, i) => i !== index));

    if (card.type === 'character') {
      setBattlefield(prev => [...prev, { ...card, currentHealth: card.health, canAttack: false }]);
      addLog(`Summoned ${card.name}.`);
    } else if (card.type === 'spell') {
      // Spell: deal damage to random opponent or opponent's field
      const dmg = card.cost + 1;
      if (opponentField.length > 0 && Math.random() > 0.4) {
        setOpponentField(prev => {
          const target = Math.floor(Math.random() * prev.length);
          const updated = [...prev];
          updated[target] = { ...updated[target], currentHealth: updated[target].currentHealth - dmg };
          if (updated[target].currentHealth <= 0) {
            addLog(`${card.name} destroyed ${updated[target].name}!`);
            return updated.filter((_, i) => i !== target);
          }
          addLog(`${card.name} dealt ${dmg} damage to ${updated[target].name}.`);
          return updated;
        });
      } else {
        setOpponentHealth(prev => Math.max(0, prev - dmg));
        addLog(`${card.name} dealt ${dmg} damage to opponent.`);
      }
      setGraveyard(prev => [...prev, card]);
    } else if (card.type === 'ability' || card.type === 'equipment') {
      // Buff a random friendly character
      if (battlefield.length > 0) {
        setBattlefield(prev => {
          const target = Math.floor(Math.random() * prev.length);
          const buff = card.type === 'equipment' ? { attack: (card.attack || 0), health: (card.health || 0) } : { attack: 2, health: 1 };
          const updated = [...prev];
          updated[target] = {
            ...updated[target],
            attack: updated[target].attack + buff.attack,
            currentHealth: updated[target].currentHealth + buff.health,
            health: updated[target].health + buff.health,
          };
          addLog(`${card.name} buffed ${updated[target].name} (+${buff.attack}/+${buff.health}).`);
          return updated;
        });
      } else {
        addLog(`${card.name} had no target.`);
      }
      setGraveyard(prev => [...prev, card]);
    }
  }

  function attackWith(fieldIndex) {
    if (!isPlayerTurn) return;
    const attacker = battlefield[fieldIndex];
    if (!attacker || !attacker.canAttack) return;

    if (selectedAttacker === fieldIndex) {
      setSelectedAttacker(null);
      return;
    }
    setSelectedAttacker(fieldIndex);
  }

  function attackTarget(targetType, targetIndex) {
    if (selectedAttacker === null) return;
    const attacker = battlefield[selectedAttacker];

    if (targetType === 'face') {
      setOpponentHealth(prev => {
        const next = Math.max(0, prev - attacker.attack);
        addLog(`${attacker.name} attacks opponent for ${attacker.attack} damage.`);
        return next;
      });
    } else {
      const target = opponentField[targetIndex];
      setOpponentField(prev => {
        const updated = [...prev];
        updated[targetIndex] = { ...updated[targetIndex], currentHealth: updated[targetIndex].currentHealth - attacker.attack };
        if (updated[targetIndex].currentHealth <= 0) {
          addLog(`${attacker.name} destroyed ${target.name}!`);
          return updated.filter((_, i) => i !== targetIndex);
        }
        addLog(`${attacker.name} dealt ${attacker.attack} to ${target.name}.`);
        return updated;
      });
      // Counter-attack
      setBattlefield(prev => {
        const updated = [...prev];
        if (updated[selectedAttacker]) {
          updated[selectedAttacker] = { ...updated[selectedAttacker], currentHealth: updated[selectedAttacker].currentHealth - (target?.attack || 0) };
          if (updated[selectedAttacker].currentHealth <= 0) {
            addLog(`${attacker.name} was destroyed by ${target?.name || 'opponent'}.`);
            setGraveyard(g => [...g, updated[selectedAttacker]]);
            return updated.filter((_, i) => i !== selectedAttacker);
          }
        }
        return updated;
      });
    }

    setBattlefield(prev => prev.map((c, i) => i === selectedAttacker ? { ...c, canAttack: false } : c));
    setSelectedAttacker(null);
  }

  function endTurn() {
    setIsPlayerTurn(false);
    addLog('Turn ended. Opponent\'s turn...');

    setTimeout(() => {
      // Opponent attacks
      opponentField.forEach(opp => {
        if (battlefield.length > 0 && Math.random() > 0.5) {
          const targetIdx = Math.floor(Math.random() * battlefield.length);
          setBattlefield(prev => {
            const updated = [...prev];
            if (updated[targetIdx]) {
              updated[targetIdx] = { ...updated[targetIdx], currentHealth: updated[targetIdx].currentHealth - opp.attack };
              if (updated[targetIdx].currentHealth <= 0) {
                addLog(`${opp.name} destroyed your ${updated[targetIdx].name}!`);
                setGraveyard(g => [...g, updated[targetIdx]]);
                return updated.filter((_, i) => i !== targetIdx);
              }
              addLog(`${opp.name} dealt ${opp.attack} to your ${updated[targetIdx].name}.`);
            }
            return updated;
          });
        } else {
          const dmg = opp.attack;
          setPlayerHealth(prev => Math.max(0, prev - dmg));
          addLog(`${opp.name} attacks you for ${dmg} damage.`);
        }
      });

      // Opponent summons
      if (opponentField.length < 4 && Math.random() > 0.4) {
        const newCard = shuffleArray(ALL_CARDS.filter(c => c.type === 'character')).slice(0, 1)[0];
        if (newCard) {
          setOpponentField(prev => [...prev, { ...newCard, currentHealth: newCard.health, canAttack: false }]);
          addLog(`Opponent summoned ${newCard.name}.`);
          setOpponentHand(prev => Math.max(0, prev - 1));
        }
      }

      setTimeout(() => {
        // Start new player turn
        setTurn(prev => prev + 1);
        setMaxMana(prev => Math.min(MAX_MANA, prev + 1));
        setPlayerMana(Math.min(MAX_MANA, maxMana + 1));
        setBattlefield(prev => prev.map(c => ({ ...c, canAttack: true })));
        setIsPlayerTurn(true);

        // Draw a card
        setDeck(prev => {
          if (prev.length > 0) {
            const drawn = prev[0];
            setHand(h => [...h, drawn]);
            addLog(`Drew ${drawn.name}.`);
            setDrawAnimation(true);
            setTimeout(() => setDrawAnimation(false), 600);
            return prev.slice(1);
          }
          return prev;
        });

        addLog('Your turn.');
      }, 1200);
    }, 1000);
  }

  // Check win/loss
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (opponentHealth <= 0) setGameState('victory');
    if (playerHealth <= 0) setGameState('defeat');
  }, [playerHealth, opponentHealth, gameState]);

  // Menu screen
  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        <ParticleField count={30} color="#a855f7" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-nexus-violet/5 rounded-full blur-3xl" />

        <motion.div
          className="relative z-10 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-display font-black text-foreground mb-3">BATTLE ARENA</h1>
          <p className="text-muted-foreground font-body mb-8">Enter the Nexus and prove your worth.</p>

          <div className="flex flex-col gap-3 items-center">
            <button
              onClick={startGame}
              className="px-10 py-4 bg-gradient-to-r from-nexus-cyan to-nexus-violet rounded-xl font-display font-bold text-sm tracking-wider text-white hover:opacity-90 transition-opacity flex items-center gap-3"
            >
              <Swords className="w-5 h-5" />
              START BATTLE
            </button>
            <Link
              to="/decks"
              className="px-8 py-3 bg-white/[0.04] border border-white/10 rounded-xl font-body text-sm text-foreground hover:bg-white/[0.08] transition-colors"
            >
              Edit Decks
            </Link>
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground font-body mt-2 transition-colors">
              Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Victory / Defeat
  if (gameState === 'victory' || gameState === 'defeat') {
    const isVictory = gameState === 'victory';
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        <ParticleField count={60} color={isVictory ? '#22d3ee' : '#ef4444'} />

        <motion.div
          className="relative z-10 text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 15 }}
        >
          <motion.div
            className={`text-6xl md:text-8xl font-display font-black mb-4 ${isVictory ? 'bg-gradient-to-r from-nexus-cyan to-nexus-emerald bg-clip-text text-transparent' : 'text-red-500'}`}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {isVictory ? 'VICTORY' : 'DEFEAT'}
          </motion.div>
          <p className="text-muted-foreground font-body mb-6">
            {isVictory ? 'You dominated the Nexus!' : 'The Nexus has claimed you.'}
          </p>
          <p className="text-xs text-muted-foreground font-body mb-8">
            Turns: {turn} | Cards played: {graveyard.length + battlefield.length}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={startGame}
              className="px-8 py-3 bg-gradient-to-r from-nexus-cyan to-nexus-violet rounded-xl font-display font-bold text-sm text-white hover:opacity-90 transition-opacity"
            >
              Play Again
            </button>
            <Link
              to="/"
              className="px-8 py-3 bg-white/[0.04] border border-white/10 rounded-xl font-body text-sm text-foreground hover:bg-white/[0.08] transition-colors"
            >
              Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Game Board
  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden select-none">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-nexus-violet/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-nexus-cyan/3 rounded-full blur-3xl" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 py-2 bg-black/40 backdrop-blur-xl border-b border-white/[0.04]">
        <Link to="/" className="text-xs font-display text-muted-foreground hover:text-foreground transition-colors">← EXIT</Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs font-body text-muted-foreground">
            <Clock className="w-3 h-3" />
            Turn {turn}
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-display font-bold ${isPlayerTurn ? 'bg-nexus-cyan/15 text-nexus-cyan' : 'bg-red-500/15 text-red-400'}`}>
            {isPlayerTurn ? 'YOUR TURN' : 'OPPONENT'}
          </div>
        </div>
        <div className="text-xs font-body text-muted-foreground">Deck: {deck.length}</div>
      </div>

      {/* Opponent Area */}
      <div className="relative z-10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <span className="text-sm font-display font-bold text-red-400">AI</span>
          </div>
          <div>
            <div className="text-sm font-body text-foreground">Nexus AI</div>
            <div className="flex items-center gap-2">
              <Heart className="w-3 h-3 text-red-400" />
              <span className="text-xs font-display font-bold text-red-400">{opponentHealth}</span>
              <span className="text-xs text-muted-foreground font-body">| {opponentHand} cards</span>
            </div>
          </div>
        </div>
      </div>

      {/* Opponent Field */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4" onClick={() => selectedAttacker !== null && attackTarget('face')}>
        <div className="flex gap-3 justify-center flex-wrap">
          {opponentField.map((card, i) => (
            <motion.div
              key={`opp-${card.id}-${i}`}
              className={`relative ${selectedAttacker !== null ? 'cursor-crosshair' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (selectedAttacker !== null) attackTarget('field', i);
              }}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GameCard card={{ ...card, health: card.currentHealth }} size="sm" interactive={false} />
              {/* Health overlay */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/70 rounded-full px-2 py-0.5">
                <span className="text-[10px] font-display text-red-400">⚔{card.attack}</span>
                <span className="text-[10px] font-display text-green-400">♥{card.currentHealth}</span>
              </div>
              {selectedAttacker !== null && (
                <div className="absolute inset-0 rounded-xl border-2 border-red-500/50 bg-red-500/10 flex items-center justify-center">
                  <Swords className="w-5 h-5 text-red-400" />
                </div>
              )}
            </motion.div>
          ))}
          {opponentField.length === 0 && (
            <div className="text-xs text-muted-foreground/30 font-body">No opponent units</div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="relative z-10 flex items-center justify-center py-1">
        <div className="w-2/3 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        {selectedAttacker !== null && (
          <button
            onClick={() => attackTarget('face')}
            className="absolute px-4 py-1.5 bg-red-500/15 border border-red-500/25 rounded-full text-xs font-display text-red-400 hover:bg-red-500/25 transition-colors"
          >
            Attack Face
          </button>
        )}
      </div>

      {/* Player Field */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="flex gap-3 justify-center flex-wrap">
          {battlefield.map((card, i) => (
            <motion.div
              key={`own-${card.id}-${i}`}
              className={`relative ${card.canAttack && isPlayerTurn ? 'cursor-pointer' : ''} ${selectedAttacker === i ? 'ring-2 ring-nexus-cyan rounded-xl' : ''}`}
              onClick={() => card.canAttack && isPlayerTurn && attackWith(i)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GameCard card={{ ...card, health: card.currentHealth }} size="sm" interactive={false} />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/70 rounded-full px-2 py-0.5">
                <span className="text-[10px] font-display text-red-400">⚔{card.attack}</span>
                <span className="text-[10px] font-display text-green-400">♥{card.currentHealth}</span>
              </div>
              {card.canAttack && isPlayerTurn && (
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-nexus-cyan animate-pulse" />
              )}
            </motion.div>
          ))}
          {battlefield.length === 0 && (
            <div className="text-xs text-muted-foreground/30 font-body">Play character cards here</div>
          )}
        </div>
      </div>

      {/* Player Info + Hand */}
      <div className="relative z-10 bg-black/40 backdrop-blur-xl border-t border-white/[0.04]">
        {/* Player stats bar */}
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-green-400" />
              <span className="text-sm font-display font-bold text-green-400">{playerHealth}</span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_MANA }, (_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full border ${i < playerMana ? 'bg-nexus-cyan border-nexus-cyan' : 'bg-transparent border-white/10'}`}
                />
              ))}
              <span className="text-xs font-display text-nexus-cyan ml-1">{playerMana}/{maxMana}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-body">Grave: {graveyard.length}</span>
            {isPlayerTurn && (
              <button
                onClick={endTurn}
                className="px-4 py-2 bg-gradient-to-r from-nexus-violet to-nexus-magenta rounded-lg font-display font-bold text-xs text-white hover:opacity-90 transition-opacity flex items-center gap-1.5"
              >
                <SkipForward className="w-3 h-3" />
                END TURN
              </button>
            )}
          </div>
        </div>

        {/* Hand */}
        <div className="flex items-center justify-center gap-2 px-4 pb-4 pt-1 overflow-x-auto">
          <AnimatePresence>
            {hand.map((card, i) => (
              <motion.div
                key={`hand-${card.id}-${i}`}
                initial={{ opacity: 0, y: 40, rotateZ: -5 }}
                animate={{ opacity: 1, y: 0, rotateZ: 0 }}
                exit={{ opacity: 0, y: -40, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className={`flex-shrink-0 ${card.cost <= playerMana && isPlayerTurn ? '' : 'opacity-50'}`}
              >
                <GameCard
                  card={card}
                  size="sm"
                  onClick={() => {
                    if (isPlayerTurn && card.cost <= playerMana) playCard(card, i);
                  }}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          {hand.length === 0 && (
            <div className="text-xs text-muted-foreground/30 font-body py-4">No cards in hand</div>
          )}
        </div>
      </div>

      {/* Match Log - bottom right floating */}
      <div className="absolute bottom-32 right-3 z-20 w-48 max-h-32 overflow-y-auto hidden md:block">
        <div className="space-y-0.5">
          {log.slice(0, 5).map((entry, i) => (
            <motion.div
              key={entry.time + i}
              className="text-[10px] text-muted-foreground/50 font-body px-2 py-0.5 bg-black/30 rounded"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {entry.text}
            </motion.div>
          ))}
        </div>
      </div>

      {inspectCard && <CardInspectModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </div>
  );
}
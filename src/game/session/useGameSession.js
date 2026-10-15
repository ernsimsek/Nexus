import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseAiAction } from '@/game/ai/chooseAction';
import { AI, PLAYER, applyCommand, createMatch } from '@/game/domain/engine';
export function useGameSession() {
  const [state, setState] = useState(null);
  const [error, setError] = useState('');
  const current = useRef(null);
  const start = useCallback((playerDeck, aiDeck) => {
    const next = createMatch(playerDeck, aiDeck);
    current.current = next; setState(next); setError('');
  }, []);
  const dispatch = useCallback(command => {
    if (!current.current || (current.current.activePlayerId === AI && current.current.phase === 'main')) return;
    const result = applyCommand(current.current, command);
    if (result.error) { setError(result.error); return false; }
    current.current = result.state; setState(result.state); setError(''); return true;
  }, []);
  const isAiThinking = state?.status === 'playing' && state.phase === 'main' && state.activePlayerId === AI;
  useEffect(() => {
    if (!isAiThinking) return;
    const timer = setTimeout(() => {
      if (current.current !== state) return;
      const action = chooseAiAction(state, AI) || { type: 'PASS', playerId: AI };
      const result = applyCommand(state, action);
      if (result.error) { setError(result.error); return; }
      current.current = result.state; setState(result.state);
    }, 650);
    return () => clearTimeout(timer);
  }, [state, isAiThinking]);
  const concede = useCallback(() => {
    if (!current.current || current.current.status !== 'playing') return;
    const next = applyCommand(current.current, { type: 'CONCEDE', playerId: PLAYER }).state;
    current.current = next; setState(next); setError('');
  }, []);
  return { state, error, start, dispatch, concede, isAiThinking, clearError: () => setError(''), playerId: PLAYER };
}

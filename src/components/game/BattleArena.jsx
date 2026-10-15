import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Crosshair, Flag, History, Info, Radar, Swords, Trophy, X, Zap } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useDialogAccessibility } from '@/hooks/useDialogAccessibility';
import { AI, PLAYER, getBattleScores, getLegalActions } from '@/game/domain/engine';
import { getGameCard } from '@/game/content/cardRules';
import { ROWS, ROW_LABELS } from '@/game/content/roundCards';
import { actionsForZone, getBoardPlacements } from '@/game/session/boardPlacement';
import CardInspectModal from './CardInspectModal';
import BoardCard, { BoardCardPreview } from './BoardCard';
import PlaytestFeedbackForm from './PlaytestFeedbackForm';
import './battleArena.css';

const effectSymbols = { spy: '◉', medic: '+', bond: '∞', muster: '≋', morale: '↑', shelter: '☀', scorchRow: '♨', weather: '❄', horn: '×2', decoy: '↩', scorch: '♨', burnRow: '♨', disrupt: '×', clearWeather: '☀' };
const rowSymbols = { melee: '⚔', ranged: '➶', siege: '♜' };
const rowIcons = { melee: Swords, ranged: Crosshair, siege: Radar };

function ArenaCard({ card, strength = card.power, selected = false, disabled = false, onClick, onPointerDown = undefined, onPointerMove = undefined, onPointerUp = undefined, onPointerCancel = undefined, zone = undefined, label, className = '' }) {
  return <button type="button" className={`arena-card ${card.hero ? 'is-hero' : ''} ${selected ? 'is-selected' : ''} ${className}`} disabled={disabled}
    aria-label={label} aria-pressed={selected} data-drop-zone={zone} data-card-id={card.id} onClick={onClick}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}>
    <img src={card.art} alt="" draggable={false} width="512" height="512" decoding="async" />
    <span className="arena-card-power">{strength ?? '✦'}</span>
    <span className="arena-card-name">{card.name}</span>
    <span className="arena-card-effect" aria-hidden="true">{card.hero ? '★' : effectSymbols[card.effect] || rowSymbols[card.row] || '✦'}</span>
  </button>;
}

function ArenaDialog({ title, children, onClose, className = '' }) {
  const { locale } = useLocale();
  const ref = useRef(null);
  useDialogAccessibility(ref, onClose);
  return <div className="arena-modal-backdrop"><section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="arena-dialog-title" className={`arena-dialog ${className}`}>
    <header><h2 id="arena-dialog-title">{title}</h2><button type="button" onClick={onClose} aria-label={locale === 'tr' ? 'Kapat' : 'Close'}><X size={20} /></button></header>
    {children}
  </section></div>;
}

export default function BattleArena({ state, dispatch, concede, begin, deck, opponentDeck, onGuide, error }) {
  const { t, locale } = useLocale();
  const say = (tr, en) => locale === 'tr' ? tr : en;
  const [selectedId, setSelectedId] = useState(null);
  const [exchange, setExchange] = useState([]);
  const [inspect, setInspect] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [pending, setPending] = useState([]);
  const [notice, setNotice] = useState('');
  const [dragCard, setDragCard] = useState(null);
  const [overZone, setOverZone] = useState('');
  const [previewAnchor, setPreviewAnchor] = useState(null);
  const drag = useRef(null);
  const ghost = useRef(null);
  const hand = useRef(null);
  const suppressClick = useRef(false);
  const currentState = useRef(state);
  currentState.current = state;
  const scores = useMemo(() => getBattleScores(state), [state]);
  const legalActions = useMemo(() => getLegalActions(state, PLAYER), [state]);
  const placements = useMemo(() => getBoardPlacements(state, selectedId, legalActions), [state, selectedId, legalActions]);
  const selected = state.players[PLAYER].hand.find(card => card.instanceId === selectedId);
  const definition = selected && getGameCard(selected.definitionId);
  const player = state.players[PLAYER];
  const opponent = state.players[AI];
  const myTurn = state.phase === 'main' && state.status === 'playing' && state.activePlayerId === PLAYER && !player.passed;
  const isResult = state.phase === 'roundEnd' || state.status === 'finished';
  const [resultVisible, setResultVisible] = useState(true);
  const previewUnit = previewAnchor && [...player.board, ...opponent.board].find(unit => unit.instanceId === previewAnchor.instanceId);
  const previewOpen = previewUnit && !inspect && !dialog && !pending.length && !dragCard && !(isResult && resultVisible);
  const rowSize = (id, row) => state.players[id].board.some(unit => unit.row === row) ? 'minmax(0, var(--arena-filled-row))' : 'minmax(0, var(--arena-empty-row))';
  const fieldStyle = { gridTemplateRows: [...[...ROWS].reverse().map(row => rowSize(AI, row)), 'var(--arena-special-height)', ...ROWS.map(row => rowSize(PLAYER, row))].join(' ') };
  const logText = entry => t(entry.text, Object.fromEntries(Object.entries(entry.values || {}).map(([key, value]) => [key, typeof value === 'string' ? t(value) : value])));

  function cancelDrag() { drag.current = null; setDragCard(null); setOverZone(''); }
  useEffect(() => {
    if (!myTurn) { setSelectedId(null); setPending([]); cancelDrag(); }
  }, [myTurn, state.matchId, state.phase]);
  useEffect(() => { setResultVisible(true); setPreviewAnchor(null); }, [state.phase, state.matchId]);
  useEffect(() => {
    function cancel(event) { if (event.type === 'blur' || event.key === 'Escape') { cancelDrag(); setSelectedId(null); setPreviewAnchor(null); } }
    function resize() { setPreviewAnchor(null); }
    window.addEventListener('keydown', cancel); window.addEventListener('blur', cancel);
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('keydown', cancel); window.removeEventListener('blur', cancel); window.removeEventListener('resize', resize); };
  }, []);

  function preview(unit, element) {
    if (drag.current?.active) return;
    const { left, right, top, bottom } = element.getBoundingClientRect();
    setPreviewAnchor({ instanceId: unit.instanceId, left, right, top, bottom });
  }
  function dismissPreview(instanceId) { setPreviewAnchor(previous => previous?.instanceId === instanceId ? null : previous); }

  function perform(action) {
    if (dispatch(action)) { setSelectedId(null); setPending([]); setNotice(''); }
  }
  function place(instanceId, zone) {
    const options = actionsForZone(getBoardPlacements(currentState.current, instanceId), zone);
    if (!options.length) { setNotice(say('Kartı vurgulanan uygun alana bırak.', 'Choose a highlighted destination.')); return; }
    // A medic's row is chosen first, its revival target is a separate explicit choice.
    if (options.some(action => action.target?.kind === 'graveyard')) { setPending(options); cancelDrag(); }
    else perform(options[0]);
  }
  function choose(instance) {
    if (suppressClick.current) { suppressClick.current = false; return; }
    if (state.phase === 'mulligan') {
      setExchange(previous => previous.includes(instance.instanceId) ? previous.filter(id => id !== instance.instanceId) : previous.length < 2 ? [...previous, instance.instanceId] : previous);
    } else if (myTurn) { setSelectedId(previous => previous === instance.instanceId ? null : instance.instanceId); setNotice(''); }
  }
  function pointerDown(event, instance) {
    if (!myTurn || (event.pointerType === 'mouse' && event.button !== 0) || !event.isPrimary) return;
    suppressClick.current = false;
    drag.current = { id: instance.instanceId, card: getGameCard(instance.definitionId), x: event.clientX, y: event.clientY, active: false, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event) {
    const moving = drag.current;
    if (!moving || moving.pointerId !== event.pointerId) return;
    if (!moving.active && Math.hypot(event.clientX - moving.x, event.clientY - moving.y) < 7) return;
    if (!moving.active) { moving.active = true; setSelectedId(moving.id); setDragCard({ card: moving.card, x: event.clientX, y: event.clientY }); }
    if (ghost.current) ghost.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop-zone]')?.getAttribute('data-drop-zone') || '';
    setOverZone(previous => previous === zone ? previous : zone);
  }
  function pointerUp(event) {
    const moving = drag.current;
    if (!moving || moving.pointerId !== event.pointerId) return;
    if (moving.active) {
      suppressClick.current = true;
      const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop-zone]')?.getAttribute('data-drop-zone') || '';
      place(moving.id, zone);
    }
    cancelDrag();
  }
  function zoneClass(zone) { return actionsForZone(placements, zone).length ? `can-drop ${overZone === zone ? 'is-over' : ''}` : ''; }
  function showDiscard(id) { setDialog(id === PLAYER ? 'discard' : 'enemyDiscard'); }
  function sidePanel(id) {
    const side = state.players[id];
    return <section className={`arena-player ${id === PLAYER ? 'is-player' : 'is-enemy'} ${scores[id].total > scores[id === PLAYER ? AI : PLAYER].total ? 'is-leading' : ''}`} aria-label={id === PLAYER ? say('Senin durumun', 'Your status') : say('Rakibin durumu', 'Opponent status')}>
      <img className="arena-avatar" src={getGameCard(id === PLAYER ? 'c001' : 'c019').art} alt="" width="88" height="88" />
      <div className="arena-player-name"><strong>{id === PLAYER ? say('Sen', 'You') : 'Nexus AI'}{side.passed && <Flag className="arena-pass-indicator" size={12} aria-label={say('Pas geçti', 'Passed')} />}</strong><span>{id === PLAYER ? deck.name : opponentDeck.name}</span></div>
      <div className="arena-total" data-testid={id + '-score'} aria-label={say('Toplam güç: ', 'Total strength: ') + scores[id].total}>{scores[id].total}</div>
      <div className="arena-gems" aria-label={say('Kalan raund taşı: ', 'Round gems left: ') + side.lives}><span>{'◆'.repeat(side.lives)}</span><span className="spent">{'◇'.repeat(2 - side.lives)}</span></div>
      <div className="arena-player-meta">{say('El', 'Hand')} <b>{side.hand.length}</b> · {say('Deste', 'Deck')} <b>{side.deck.length}</b></div>
      {side.passed && <strong className="arena-passed">{say('PAS GEÇTİ', 'PASSED')}</strong>}
      <button type="button" className="arena-discard" onClick={() => showDiscard(id)}>{say('Mezarlık', 'Discard')} <b>{side.graveyard.length}</b></button>
    </section>;
  }
  function row(id, rowId) {
    const zone = `row:${id}:${rowId}`;
    const units = state.players[id].board.filter(unit => unit.row === rowId);
    const weather = state.weather.some(w => w.row === rowId);
    const horn = state.players[id].horns.some(h => h.row === rowId);
    const sheltered = scores[id].shelteredRows.includes(rowId);
    const RowIcon = rowIcons[rowId];
    return <div key={zone} className={`arena-row ${id === AI ? 'enemy-row' : 'player-row'} ${units.length ? 'has-units' : ''} ${weather ? 'has-weather' : ''} ${zoneClass(zone)}`} data-drop-zone={zone} data-testid={zone}>
      <div className="arena-row-score"><b>{scores[id].rows[rowId]}</b><RowIcon size={15} aria-hidden="true" /></div>
      <button type="button" className="arena-row-destination" aria-label={`${id === AI ? say('Rakip', 'Enemy') : say('Senin', 'Your')} ${t(ROW_LABELS[rowId])} · ${scores[id].rows[rowId]}${zoneClass(zone) ? say(' · Kartı buraya oyna', ' · Play here') : ''}`}
        disabled={!actionsForZone(placements, zone).length} onClick={() => place(selectedId, zone)}>
        <span className="arena-row-label">{t(ROW_LABELS[rowId])}</span><span className="arena-drop-hint">{say('Buraya bırak', 'Drop here')}</span>
      </button>
      <div className="arena-horn" aria-label={`${say('Borazan', 'Horn')}: ${horn ? '×2' : '—'}`}>{horn ? '×2' : <Zap size={16} aria-hidden="true" />}<small>{weather ? '❄' : ''}{sheltered ? '☀' : ''}</small></div>
      <div className="arena-row-cards" onScroll={() => setPreviewAnchor(null)}>
        {units.map(unit => {
          const card = getGameCard(unit.definitionId);
          const targetZone = `unit:${unit.instanceId}`;
          const targetable = actionsForZone(placements, targetZone).length > 0;
          return <BoardCard key={unit.instanceId} card={card} unit={unit} strength={scores[id].strengths[unit.instanceId]} zone={targetable ? targetZone : undefined}
            targetable={targetable} selected={targetable && overZone === targetZone} describedBy={previewOpen && previewUnit.instanceId === unit.instanceId ? 'arena-board-preview' : undefined}
            onPreview={element => preview(unit, element)} onDismiss={() => dismissPreview(unit.instanceId)}
            label={`${card.name} · ${scores[id].strengths[unit.instanceId]} · ${t(card.text)}${targetable ? say(' · Yem ile geri al', ' · Return with decoy') : ''}`}
            onClick={() => { dismissPreview(unit.instanceId); if (targetable) place(selectedId, targetZone); else if (actionsForZone(placements, zone).length) place(selectedId, zone); else setInspect({ ...card, battlePower: scores[id].strengths[unit.instanceId], row: unit.row }); }} />;
        })}
      </div>
    </div>;
  }
  const lastRound = state.rounds.at(-1);
  const status = state.phase === 'mulligan' ? say('Açılış elini hazırla', 'Prepare your opening hand') : isResult ? say('Raund sonucu', 'Round result') : !myTurn ? player.passed ? player.hand.length === 0 ? say('Elin bitti · otomatik pas', 'Hand empty · automatic pass') : say('Pas geçtin · rakip oynuyor', 'You passed · opponent playing') : say('Nexus AI düşünüyor…', 'Nexus AI is thinking…') : say('Sıra sende', 'Your turn');
  const resultTitle = state.status === 'finished' ? state.winnerId === PLAYER ? say('Maçı kazandın!', 'You won the match!') : state.winnerId === AI ? say('Nexus AI kazandı', 'Nexus AI won') : say('Maç berabere', 'Match drawn') : lastRound?.winnerId === PLAYER ? say('Raundu kazandın!', 'You won the round!') : lastRound?.winnerId === AI ? say('Rakip raundu kazandı', 'The opponent won the round') : say('Beraberlik', 'Draw');
  return <main className={`nexus-arena ${state.phase === 'mulligan' ? 'is-preparing' : ''}`}>
    <header className="arena-toolbar"><Link to="/" aria-label={say('Ana sayfaya dön', 'Back to home')}><ArrowLeft size={17} /><span>NEXUS</span></Link><h1>{say('Raund', 'Round')} {state.roundNumber}<span> / 3</span></h1>
      <nav aria-label={say('Maç araçları', 'Match tools')}><button onClick={onGuide} aria-label={say('Nasıl oynanır?', 'How to play')}><BookOpen size={18} /></button><button onClick={() => setDialog('history')} aria-label={say('Hamle geçmişi', 'Action history')}><History size={18} /></button><button onClick={() => setDialog('concede')} disabled={state.status !== 'playing'} aria-label={say('Maçtan çekil', 'Concede match')}><X size={18} /></button></nav>
    </header>
    <div className="arena-status" aria-live="polite"><strong><Swords size={14} />{status}</strong><span>{error ? t(error) : notice || (state.log[0] ? logText(state.log[0]) : say('İki raund kazan; elindeki kartları dikkatli harca.', 'Win two rounds; use your hand wisely.'))}</span>{isResult && <button onClick={() => setResultVisible(true)}>{say('Sonucu aç', 'Show result')}</button>}</div>
    {state.phase === 'mulligan' ? <section className="arena-opening" aria-labelledby="arena-opening-title">
      <header className="arena-opening-header"><div><span className="arena-eyebrow">{deck.name} · {say('AÇILIŞ ELİ', 'OPENING HAND')}</span><h2 id="arena-opening-title">{say('İlk hamleni planla.', 'Plan your first move.')}</h2><p>{say('Değiştirmek için en fazla 2 kart seç. Kartın ayrıntılarını bilgi düğmesinden okuyabilirsin.', 'Choose up to 2 cards to exchange. Use the info button to read the full card details.')}</p></div><span className="arena-opening-count">{exchange.length}<span>/ 2</span></span></header>
      <div className="arena-opening-scroll"><div className="arena-opening-grid">{player.hand.map(instance => {
        const card = getGameCard(instance.definitionId);
        const exchanging = exchange.includes(instance.instanceId);
        return <article className={`arena-opening-item ${exchanging ? 'is-exchanging' : ''}`} key={instance.instanceId}>
          <div className="arena-opening-art"><ArenaCard card={card} className="opening-card" selected={exchanging} label={`${card.name} · ${card.power ?? '✦'} · ${t(card.text)}`} onClick={() => choose(instance)} />{exchanging && <span className="arena-exchange-badge"><Check size={14} />{say('Değiştir', 'Exchange')}</span>}</div>
          <div className="arena-opening-caption"><span>{card.row ? t(ROW_LABELS[card.row]) : say('Özel kart', 'Special card')}</span><button type="button" aria-label={card.name + say(' · Ayrıntıları gör', ' · View details')} onClick={() => setInspect(card)}><Info size={17} /></button></div>
          <p>{t(card.text)}</p>
        </article>;
      })}</div></div>
      <footer className="arena-opening-footer"><p>{say('Bu el tüm maç boyunca seninle. Yeni tur ve raundlarda otomatik kart çekilmez.', 'This hand lasts the whole match. No automatic draw on turns or rounds.')}</p><button className="arena-button" onClick={() => { dispatch({ type: 'MULLIGAN', playerId: PLAYER, cardInstanceIds: exchange }); setExchange([]); }}>{say('Eli onayla', 'Confirm hand')} ({exchange.length}/2)<ChevronRight size={17} /></button></footer>
    </section> : <><div className="arena-table">
      <aside className="arena-sidebar">{sidePanel(AI)}<div className="arena-rounds"><span>{say('KAZANILAN RAUND', 'ROUNDS WON')}</span><b>{player.roundsWon} : {opponent.roundsWon}</b><small>{say('İki raund = zafer', 'Two rounds = victory')}</small></div>{sidePanel(PLAYER)}</aside>
      <section className="arena-field" style={fieldStyle} aria-label={say('Savaş masası', 'Battle table')}>
        {[...ROWS].reverse().map(r => row(AI, r))}
        <div className={`arena-special ${zoneClass('special')}`} data-drop-zone="special"><button type="button" disabled={!actionsForZone(placements, 'special').length} onClick={() => place(selectedId, 'special')} aria-label={say('Özel kart alanı', 'Special card area')}>{actionsForZone(placements, 'special').length ? say('Özel kartı buraya bırak', 'Drop special card here') : state.weather.length ? '❄ ' + state.weather.map(w => t(ROW_LABELS[w.row])).join(' · ') : say('ÖZEL KARTLAR · HAVA ETKİLERİ', 'SPECIAL CARDS · WEATHER')}</button></div>
        {ROWS.map(r => row(PLAYER, r))}
      </section>
    </div>
    <footer className="arena-hand-area">
      <div className="arena-hand-top"><div><strong>{say('Elin', 'Your hand')} <span>{player.hand.length}</span>{player.hand.length <= 2 && state.status === 'playing' && <span className="arena-low-hand">{say('Sonraki raunda kart çekilmez', 'No new cards next round')}</span>}</strong><p className={definition && !placements.length && myTurn ? 'arena-unavailable' : ''}>{definition && !placements.length && myTurn ? say('Bu kart için uygun hedef yok. Başka kart seç veya pas geç.', 'No valid target for this card. Choose another card or pass.') : definition ? definition.name + ' · ' + t(definition.text) : say('Kartı sürükle veya seçip vurgulanan alana dokun.', 'Drag a card, or select it and tap a highlighted destination.')}</p></div>
        {definition && <button className="arena-info" onClick={() => setInspect(definition)} aria-label={say('Seçili kartın ayrıntıları', 'Selected card details')}><Info size={18} /></button>}
        <button className="arena-pass" disabled={!myTurn} onClick={() => setDialog('pass')}><Flag size={16} /><span>{say('Raundu pas geç', 'Pass round')}</span></button></div>
      <div className="arena-hand-strip"><button className="arena-hand-arrow" aria-label={say('Önceki kartlar', 'Previous cards')} onClick={() => hand.current?.scrollBy({ left: -240, behavior: 'auto' })}><ChevronLeft size={18} /></button>
        <div className="arena-hand-cards" ref={hand} aria-label={say('Elindeki kartlar', 'Cards in your hand')}>{player.hand.length === 0 && <div className="arena-empty-hand" role="status"><strong>{say('Elinde kart kalmadı', 'Your hand is empty')}</strong><p>{say('Yeni raundda kart çekilmez; otomatik pas geçersin. Rakip kalan kartlarıyla oynamaya devam edebilir.', 'No cards are drawn next round; you automatically pass. The opponent can keep playing their remaining cards.')}</p></div>}{player.hand.map(instance => {
          const card = getGameCard(instance.definitionId);
          return <ArenaCard key={instance.instanceId} card={card} selected={instance.instanceId === selectedId}
            disabled={!myTurn} className="hand-card" label={`${card.name} · ${card.power ?? '✦'} · ${t(card.text)}`} onClick={() => choose(instance)}
            onPointerDown={event => pointerDown(event, instance)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={cancelDrag} />;
        })}</div><button className="arena-hand-arrow" aria-label={say('Sonraki kartlar', 'Next cards')} onClick={() => hand.current?.scrollBy({ left: 240, behavior: 'auto' })}><ChevronRight size={18} /></button></div>
    </footer></>}
    {dragCard && <div className="arena-drag-ghost" ref={ghost} aria-hidden="true" style={{ transform: `translate3d(${dragCard.x}px, ${dragCard.y}px, 0)` }}><img src={dragCard.card.art} alt="" /><b>{dragCard.card.name}</b></div>}
    {!!pending.length && <ArenaDialog title={say('Geri çağrılacak kartı seç', 'Choose a card to revive')} onClose={() => setPending([])}><p>{say('Şifacı seçtiğin hatta oynanacak. Mezarlıktan bir birim seç.', 'The medic will enter your chosen row. Choose a unit from your discard pile.')}</p><div className="arena-picker">{pending.map(action => {
      const instance = player.graveyard.find(card => card.instanceId === action.target.instanceId);
      const card = getGameCard(instance.definitionId);
      return <ArenaCard key={instance.instanceId} card={card} label={card.name + ' · ' + t(card.text)} onClick={() => perform(action)} />;
    })}</div></ArenaDialog>}
    {isResult && resultVisible && !dialog && <ArenaDialog title={resultTitle} onClose={() => setResultVisible(false)}><Trophy className="arena-trophy" /><div className="arena-result-scores">{state.rounds.map(r => <div key={r.number}>{say('Raund', 'Round')} {r.number}<b>{r.scores[PLAYER]} — {r.scores[AI]}</b></div>)}</div><p>{say('Oynanan kartlar sahadan kalkar. Elindeki kartlar sonraki raunda kalır; yeni kart çekilmez.', 'Played cards leave the board. Your remaining hand carries over; no new cards are drawn.')}</p>
      {state.phase === 'roundEnd' && <div className={`arena-round-hand ${player.hand.length === 0 ? 'is-empty' : ''}`} role="status"><strong>{say('Sonraki raunda kalan kartın: ', 'Cards left for the next round: ')}{player.hand.length}</strong><p>{player.hand.length === 0 ? say('Elin boş. Sonraki raundda yeni kart verilmeyecek ve otomatik pas geçeceksin. Rakibin elinde ' + opponent.hand.length + ' kart var.', 'Your hand is empty. You will not receive new cards and will automatically pass next round. The opponent has ' + opponent.hand.length + ' cards left.') : say('Bu ' + player.hand.length + ' kart elinde kalacak. Yeni raundda desteden kart çekilmez.', 'These ' + player.hand.length + ' cards carry over. No cards are drawn from the deck next round.')}</p></div>}
      <button className="arena-button" onClick={() => state.phase === 'roundEnd' ? dispatch({ type: 'NEXT_ROUND', playerId: PLAYER }) : begin()}>{state.phase === 'roundEnd' ? say('Sonraki raund', 'Next round') : say('Tekrar oyna', 'Play again')}</button>
      {state.status === 'finished' && <details className="arena-feedback"><summary>{say('Maçı değerlendir', 'Rate this match')}</summary><PlaytestFeedbackForm key={state.matchId} matchId={state.matchId} /></details>}
    </ArenaDialog>}
    {dialog && <ArenaDialog title={dialog === 'history' ? say('Hamle geçmişi', 'Action history') : dialog.includes('Discard') || dialog === 'discard' ? say('Mezarlık', 'Discard pile') : dialog === 'pass' ? say('Bu raundu pas geç?', 'Pass this round?') : say('Maçtan çekil?', 'Concede match?')} onClose={() => setDialog(null)}>
      {dialog === 'history' ? <ol className="arena-history">{state.log.map(entry => <li key={entry.id}>{logText(entry)}</li>)}</ol> : dialog === 'discard' || dialog === 'enemyDiscard' ? <div className="arena-picker">{state.players[dialog === 'discard' ? PLAYER : AI].graveyard.map(instance => { const card = getGameCard(instance.definitionId); return <ArenaCard key={instance.instanceId} card={card} label={card.name + ' · ' + t(card.text)} onClick={() => { setDialog(null); setInspect(card); }} />; })}{!state.players[dialog === 'discard' ? PLAYER : AI].graveyard.length && <p>{say('Mezarlık henüz boş.', 'The discard pile is empty.')}</p>}</div> : <><p>{dialog === 'pass' ? say('Pas, yalnızca sıranı geçirmez: bu raundda kart oynamayı bırakırsın. Kart oynadığında sıra zaten otomatik olarak rakibe geçer. Pas verdikten sonra rakip seni geçmek için birden fazla kart oynayabilir. Raund, ikiniz de pas geçince biter; yüksek toplam güç kazanır. Elinde kalan kartlar sonraki raunda taşınır.', 'Passing ends your participation in this round, rather than just ending your turn. Playing a card already hands the turn to the opponent automatically. After you pass, the opponent may play multiple cards to beat your score. The round ends when both sides pass; the higher total wins. Your remaining hand carries over.') : say('Bu maç rakibin galibiyetiyle sona erecek.', 'This match will end with an opponent victory.')}</p>{dialog === 'pass' && <div className="arena-pass-score"><span>{say('Senin toplamın', 'Your total')}<strong>{scores[PLAYER].total}</strong></span><span>{say('Rakibin toplamı', 'Opponent total')}<strong>{scores[AI].total}</strong></span><span>{say('Rakibin elindeki kart', 'Opponent hand')}<strong>{opponent.hand.length}</strong></span></div>}<button className="arena-button" onClick={() => { if (dialog === 'pass') perform({ type: 'PASS', playerId: PLAYER }); else concede(); setDialog(null); }}>{dialog === 'pass' ? say('Bu raundu pas geç', 'Pass this round') : say('Maçtan çekil', 'Concede match')}</button></>}
    </ArenaDialog>}
    {previewOpen && <BoardCardPreview card={getGameCard(previewUnit.definitionId)} unit={previewUnit} strength={scores[previewUnit.sideId].strengths[previewUnit.instanceId]} anchor={previewAnchor} />}
    {inspect && <CardInspectModal card={inspect} onClose={() => setInspect(null)} />}
  </main>;
}

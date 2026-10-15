import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { ROW_LABELS } from '@/game/content/roundCards';

export default function BoardCard({ card, unit, strength, label, targetable, selected, zone, onClick, onPreview, onDismiss, describedBy }) {
  const { t, locale } = useLocale();
  const effect = unit.decoy ? (locale === 'tr' ? 'Yem' : 'Decoy') : card.hero ? t('Hero') : card.effect ? t(card.effect) : t(ROW_LABELS[unit.row]);
  return <button type="button" className={`arena-board-card ${card.hero ? 'is-hero' : ''} ${unit.decoy ? 'is-decoy' : ''} ${targetable ? 'is-target' : ''} ${selected ? 'is-selected' : ''}`}
    aria-label={label} aria-describedby={describedBy} aria-pressed={selected} data-card-id={card.id} data-unit-id={unit.instanceId} data-drop-zone={zone}
    onClick={onClick} onPointerEnter={event => { if (event.pointerType === 'mouse') onPreview(event.currentTarget); }} onPointerLeave={onDismiss}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) onPreview(event.currentTarget); }} onBlur={onDismiss}>
    <img src={card.art} alt="" width="512" height="512" draggable={false} decoding="async" />
    <span className="arena-board-meta"><strong>{card.name}</strong><span className="arena-board-stats"><b>{strength}</b><span>{effect}</span></span></span>
  </button>;
}

export function BoardCardPreview({ card, unit, strength, anchor }) {
  const { t } = useLocale();
  const ref = useRef(null);
  const [position, setPosition] = useState({ left: 12, top: 12 });
  const imageHeight = Math.max(72, Math.min(220, window.innerHeight - 190));
  useLayoutEffect(() => {
    const preview = ref.current;
    if (!preview) return;
    const { width, height } = preview.getBoundingClientRect();
    const margin = 12;
    const preferredLeft = anchor.right + width + margin * 2 <= window.innerWidth ? anchor.right + margin : anchor.left - width - margin;
    const left = Math.max(margin, Math.min(preferredLeft, window.innerWidth - width - margin));
    const top = Math.max(margin, Math.min(anchor.top - 60, window.innerHeight - height - margin));
    setPosition(previous => previous.left === left && previous.top === top ? previous : { left, top });
  }, [anchor, card, imageHeight]);
  return <aside ref={ref} id="arena-board-preview" role="tooltip" className={`arena-board-preview ${card.hero ? 'is-hero' : ''}`} style={position}>
    <img src={card.art} alt="" width="512" height="512" style={{ height: imageHeight }} />
    <h2>{card.name}</h2>
    <div className="arena-preview-power"><span>{t('Current strength')}<b>{strength}</b></span><span>{t('Base strength')}<b>{card.power ?? '✦'}</b></span><span>{t('Combat row')}<strong>{t(ROW_LABELS[unit.row])}</strong></span></div>
    <p>{unit.decoy ? t('decoy') + ' · 0' : t(card.text)}</p>
  </aside>;
}

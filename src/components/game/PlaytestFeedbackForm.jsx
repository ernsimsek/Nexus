import React, { useState } from 'react';
import { loadPlaytestFeedback, savePlaytestFeedback } from '@/game/session/playtestFeedback';
import { useLocale } from '@/i18n/LocaleProvider';

const ratingFields = [
  { name: 'fun', label: 'How enjoyable was this match?' },
  { name: 'pace', label: 'How did the match pace feel?' },
  { name: 'cardClarity', label: 'How clear were the cards and their effects?' },
  { name: 'aiPace', label: 'How did the AI turn pacing feel?' },
  { name: 'roundClarity', label: 'How clear were passing and round scoring?' },
];

function readSavedEntry(matchId) {
  return loadPlaytestFeedback().find(entry => entry.matchId === matchId) || null;
}

export default function PlaytestFeedbackForm({ matchId }) {
  const { t } = useLocale();
  const [savedEntry, setSavedEntry] = useState(() => readSavedEntry(matchId));
  const [saveError, setSaveError] = useState('');

  function submitFeedback(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const entry = {
      matchId,
      submittedAt: new Date().toISOString(),
      fun: Number(formData.get('fun')),
      pace: Number(formData.get('pace')),
      cardClarity: Number(formData.get('cardClarity')),
      aiPace: Number(formData.get('aiPace')),
      roundClarity: Number(formData.get('roundClarity')),
      comment: String(formData.get('comment') || '').trim().slice(0, 500),
    };
    const updated = savePlaytestFeedback(entry);
    const saved = updated.find(item => item.matchId === matchId);
    if (saved) {
      setSavedEntry(saved);
      setSaveError('');
    } else {
      setSaveError(t('Could not save this feedback. Check browser storage and try again.'));
    }
  }

  if (savedEntry) {
    return <p role="status" className="text-xs text-nexus-cyan font-body mb-6">{t("Thanks for helping test NEXUS. Your feedback is saved on this device.")}</p>;
  }

  return (
    <form onSubmit={submitFeedback} className="text-left rounded-xl border border-white/[0.08] bg-black/25 p-4 mb-6" aria-labelledby="playtest-feedback-title">
      <h2 id="playtest-feedback-title" className="text-sm font-display font-bold text-foreground mb-1">{t("Quick playtest feedback")}</h2>
      <p className="text-[11px] text-muted-foreground font-body mb-4">{t("Rate each item from 1 (low) to 5 (high). Your answers stay in this browser.")}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {ratingFields.map(({ name, label }) => (
          <label key={name} className="block text-xs text-foreground/80 font-body">
            <span className="block mb-1">{t(label)}</span>
            <select required name={name} defaultValue="" className="w-full rounded-lg border border-white/10 bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan">
              <option value="" disabled>{t("Choose a rating")}</option>
              {[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
        ))}
      </div>
      <label className="block text-xs text-foreground/80 font-body mt-3">
        <span className="block mb-1">{t("Anything confusing or especially fun? (optional)")}</span>
        <textarea name="comment" maxLength={500} rows={2} className="w-full resize-y rounded-lg border border-white/10 bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan" />
      </label>
      {saveError && <p role="alert" className="text-xs text-red-400 mt-2">{saveError}</p>}
      <button type="submit" className="mt-3 px-4 py-2 rounded-lg bg-nexus-cyan/15 text-nexus-cyan text-xs font-display font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan">{t("SAVE FEEDBACK")}</button>
    </form>
  );
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { translate } from '../src/i18n/messages.js';

test('localization interpolates translated placeholders and preserves English fallback', () => {
  assert.equal(translate('tr', 'Turn {count}', { count: 3 }), 'Turn 3');
  assert.equal(translate('en', 'Unknown message {name}', { name: 'Nexus' }), 'Unknown message Nexus');
  assert.equal(translate('tr', 'The page "{pageName}" could not be found.', { pageName: 'missing' }), '"missing" sayfası bulunamadı.');
});

test('localization translates round logs and the complete card rules', () => {
  assert.equal(translate('tr', 'Round 2: 10 — 14'), 'Raund 2: 10 — 14');
  assert.equal(translate('tr', 'Spy: joins the enemy row. Draw 2 cards from your deck.'), 'Casus: rakip hattına yerleşir. Destenden 2 kart çek.');
  assert.equal(translate('en', 'Round 2: 10 — 14'), 'Round 2: 10 — 14');
});
test('prototype keys remain literal text and cannot crash localization', () => {
  for (const locale of ['tr', 'en', '__proto__', 'constructor']) for (const message of ['__proto__', 'constructor', 'toString']) {
    assert.equal(translate(locale, message), message);
  }
});

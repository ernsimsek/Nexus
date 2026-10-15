import test from 'node:test';
import assert from 'node:assert/strict';
import { completeTutorial, hasCompletedTutorial } from '../src/game/session/tutorialStorage.js';

function createStorage() {
  let value = null;
  return {
    getItem() { return value; },
    setItem(_key, nextValue) { value = nextValue; },
  };
}

test('tutorial completion persists after the first guide dismissal', () => {
  const storage = createStorage();
  assert.equal(hasCompletedTutorial(storage), false);
  assert.equal(completeTutorial(storage), true);
  assert.equal(hasCompletedTutorial(storage), true);
});

test('tutorial storage fails safely when browser storage is unavailable', () => {
  assert.equal(hasCompletedTutorial(null), false);
  assert.equal(completeTutorial(null), false);
});

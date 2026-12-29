import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOLDEN_FULL_CHOICES, StoryManager } from '../../src/story/StoryManager';

function enterVote(story: StoryManager): void {
  for (let n = 0; n < 100 && story.phase !== 'voting'; n++) story.forceResolveNow();
  assert.equal(story.phase, 'voting');
}

test('web cards wait for a choice and apply the selected branch only once', () => {
  for (const side of ['left', 'right'] as const) {
    const story = new StoryManager({}, 'none', true);
    const firstCard = story.currentCard;
    const choice = side === 'left' ? firstCard.leftChoice : firstCard.rightChoice;
    assert.equal(story.chooseCard(side), false);
    enterVote(story);
    story.update(story.vote.voteDurationSec + 1);
    assert.equal(story.phase, 'voting');
    assert.equal(story.state.history.length, 0);
    assert.equal(story.chooseCard(side), true);
    assert.equal(story.chooseCard(side), false);
    assert.equal(story.state.stats.uang, 45 + (choice.statDelta.uang ?? 0));
    assert.deepEqual(story.state.history, [`${firstCard.id}:${side}`]);
    enterVote(story);
    assert.equal(story.state.section, 2);
  }
});

test('web choices can reach Golden Ending including both earned callbacks', () => {
  const story = new StoryManager({}, 'none', true);
  const choices: string[] = [];
  for (let n = 0; n < 1000 && story.phase !== 'ending'; n++) {
    if (story.phase === 'voting') {
      choices.push(story.currentCard.id);
      const side = GOLDEN_FULL_CHOICES[story.currentCard.id];
      assert.ok(side);
      assert.equal(story.chooseCard(side), true);
    } else {
      story.forceResolveNow();
    }
  }
  const callbackIndex = choices.indexOf('boomerang_bu_darmi_tv');
  assert.ok(callbackIndex > 0);
  assert.deepEqual(choices.slice(callbackIndex, callbackIndex + 3), [
    'boomerang_bu_darmi_tv',
    'boomerang_dika_viral_rescue',
    'act5_s27_boomerang_dika_atau_darmi',
  ]);
  assert.equal(choices.length, 38);
  assert.equal(story.activeEnding?.number, 35);
});

test('ordinary voting still uses chat points at the timer deadline', () => {
  const story = new StoryManager();
  enterVote(story);
  assert.equal(story.chooseCard('left'), false);
  assert.equal(story.registerChatVote('tester', 'tester', '2'), 'right');
  story.update(story.vote.voteDurationSec);
  assert.equal(story.lastWinningSide, 'right');
  assert.equal(story.phase, 'outcome');
});

test('web choices also resolve an early ending on a different route', () => {
  const story = new StoryManager({}, 'none', true);
  for (let n = 0; n < 1000 && story.phase !== 'ending'; n++) {
    if (story.phase === 'voting') story.chooseCard('right');
    else story.forceResolveNow();
  }
  assert.equal(story.state.flags.larasAlive, false);
  assert.equal(story.activeEnding?.number, 3);
  assert.ok(story.state.section < story.state.maxSections);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOLDEN_FULL_CHOICES, StoryManager } from '../../src/story/StoryManager';

test('the cinematic edit covers the rescue and hearing and reaches Golden Ending #35', () => {
  const story = new StoryManager({}, 'golden_short');
  const scenes = new Set<string>();
  const cutscenes = new Set<string>();

  for (let tick = 0; tick < 3600 && story.phase !== 'ending'; tick++) {
    story.update(0.25);
    scenes.add(story.currentCard.id);
    if (story.activeCutscene) cutscenes.add(story.activeCutscene.cutsceneId);
  }

  assert.equal(story.activeEnding?.number, 35);
  assert.equal(story.state.section, 36);
  assert.equal(story.state.flags.larasAlive, true);
  assert.ok(scenes.has('act1_s1_warisan_bapak'));
  assert.ok(scenes.has('act2_s11_persimpangan_karir'));
  assert.ok(scenes.has('act5_s28_tawaran_capres_atau_konglomerat'));
  assert.ok(cutscenes.has('cs07b_laras_selamat'));
  assert.ok(cutscenes.has('cs15_penyidik_kpk'));
  assert.ok(!cutscenes.has('cs07_tragedi_laras'));
});

test('a non-cinematic run starts in Solo and plays both earned callbacks before the Section 27 vote', () => {
  const story = new StoryManager();
  const visited: string[] = [];
  const choices = 'rrllllllrlllrlrrrrrllllrlllllrl';
  let choiceIndex = 0;
  assert.equal(story.currentCard.id, 'act1_s1_warisan_bapak');

  for (let tick = 0; tick < 650 && story.state.section <= 28 && story.phase !== 'ending'; tick++) {
    const id = story.currentCard.id;
    if (visited.at(-1) !== id) visited.push(id);
    if (story.phase === 'scene_intro' || story.phase === 'voting') {
      assert.ok(choices[choiceIndex]);
      story.forceResolveNow(choices[choiceIndex++] === 'r' ? 'right' : 'left');
    } else {
      story.forceResolveNow();
    }
  }

  const index = visited.indexOf('boomerang_bu_darmi_tv');
  assert.ok(index > 0);
  assert.deepEqual(visited.slice(index, index + 5), [
    'boomerang_bu_darmi_tv',
    'krisis_kas',
    'boomerang_dika_viral_rescue',
    'act5_s27_boomerang_dika_atau_darmi',
    'act5_s28_tawaran_capres_atau_konglomerat',
  ]);
});

test('the full Golden route reaches the final decision in automatic and ordinary voting modes', () => {
  const automatic = new StoryManager({}, 'golden');
  const voting = new StoryManager();

  for (let tick = 0; tick < 2800 && automatic.phase !== 'ending'; tick++) automatic.update(1);

  for (let tick = 0; tick < 1500 && voting.phase !== 'ending'; tick++) {
    if (voting.phase === 'voting') {
      const side = GOLDEN_FULL_CHOICES[voting.currentCard.id];
      assert.ok(side, `Missing Golden vote for ${voting.currentCard.id}`);
      voting.registerChatVote('golden-test', 'golden-test', side === 'left' ? '1' : '2');
    }
    voting.forceResolveNow();
  }

  for (const story of [automatic, voting]) {
    assert.equal(story.state.section, 36);
    assert.equal(story.activeEnding?.number, 35);
    assert.equal(story.state.flags.presidentInaugurated, true);
    assert.equal(story.state.flags.larasMarried, true);
    assert.equal(story.state.flags.helpedDika, true);
    assert.equal(story.state.flags.dirtyDeals, 0);
  }
  assert.deepEqual(automatic.state.stats, voting.state.stats);
});

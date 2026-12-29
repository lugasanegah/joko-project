import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StoryManager, GOLDEN_FULL_CHOICES } from '../../src/story/StoryManager';
import { ENDINGS, finalScore, resolveEnding } from '../../src/story/endings';
import { STAT_KEYS, measureImpact } from '../../src/story/impact';
import { STORY_DECK } from '../../src/story/deck';
import { BRANCH_DIALOGUES } from '../../src/story/branches';

type Side = 'left' | 'right';
type Select = (s: StoryManager) => Side;

function play(select: Select, live = false) {
  const game = new StoryManager({}, 'none', !live);
  const seen = new Set<string>();
  let closing = '';
  for (let step = 0; game.phase !== 'ending' && step < 800; ++step) {
    const { currentCard: card, state, currentDialogueBeat: beat } = game;
    assert.equal(game.activeEnding, null);
    if (state.section < 7) {
      assert.equal(game.hasIntroducedNpc('sari'), false);
      assert.doesNotMatch([beat?.line, beat?.speakerName, game.activeTransition?.narration, ...game.recapLines].join(' '), /\bSari\b/i);
    }
    if (game.phase === 'char_intro') {
      const npc = game.activeCharIntro!.id;
      assert.ok(!seen.has(npc), 'duplicate introduction ' + npc);
      seen.add(npc);
      if (npc === 'sari') {
        assert.equal(state.section, 7);
        assert.equal(card.location, 'kantor_pemda');
      }
      if (npc === 'raka') {
        assert.equal(state.section, state.history.includes('act3_s15_raka_mahasiswa:right') ? 22 : 15);
        assert.match(beat!.line, /Saya Raka/);
      }
    }
    if (!state.flags.larasAlive && state.section > 21) {
      assert.match(card.id, /^duka_/);
      assert.notEqual(beat?.speakerId, 'laras');
      assert.ok(!beat?.stage?.cast?.some(actor => actor.npcId === 'laras'));
    }
    if (game.activeCutscene?.cutsceneId === 'cs15_penyidik_kpk') {
      assert.ok(state.inventory.includes('flashdisk_bukti'));
    }
    if (game.phase === 'scene_aftermath') closing = beat!.line;
    if (game.phase !== 'voting') {
      game.forceResolveNow();
      continue;
    }
    const side = select(game);
    const before = { ...state.stats };
    if (live) {
      game.registerChatVote('u', 'Pemilih', side === 'left' ? '1' : '2');
      if (state.section === 36) game.registerGiftPoints('u', 'Pemilih', 1, 'Galaxy', 0, 1, true, 1000);
      game.forceResolveNow();
    } else {
      assert.ok(game.chooseCard(side));
      assert.equal(game.chooseCard(side), false);
    }
    const impact = game.lastImpact!;
    assert.deepEqual(impact.before, before);
    assert.deepEqual(impact.after, state.stats);
    assert.notDeepEqual(before, state.stats, card.id);
    for (const key of STAT_KEYS) {
      assert.equal(impact.delta[key], state.stats[key] - before[key]);
      assert.ok(state.stats[key] >= 0 && state.stats[key] <= 100);
    }
    if (card.minSection && card.minSection < 35) assert.equal(resolveEnding(state), null);
  }
  assert.equal(game.phase, 'ending');
  const result = game.activeEnding!;
  assert.equal(closing, result.closing);
  assert.equal(result.score, finalScore(game.state.stats));
  assert.ok(game.state.unlockedEndings.includes(result.id));
  assert.equal(game.registerLikes(50), false);
  return game;
}

function route(overrides: Record<string, Side>): Select {
  return ({ currentCard: c }) => overrides[c.minSection ?? c.id] ?? GOLDEN_FULL_CHOICES[c.id] ?? 'left';
}

test('the closing choice and prior commitments determine the ending, including LIVE', () => {
  const cases: [number, Record<string, Side>][] = [
    [1, { 12: 'right', 35: 'left' }], [2, { 35: 'left' }],
    [3, { 21: 'right', duka_laras: 'right', duka_dendam: 'right' }],
    [5, { 21: 'right', duka_laras: 'right' }],
    [6, { 21: 'right' }], [34, { 21: 'right', duka_saksi: 'right' }],
    [33, { 28: 'right' }], [13, { 28: 'right', usaha_anggota: 'right' }],
    [14, { 28: 'right', usaha_gilingan: 'right' }],
    [17, { 28: 'right', usaha_gilingan: 'right', usaha_modal: 'right' }],
    [7, { 12: 'right' }], [8, { 33: 'right', 36: 'right' }],
    [9, { 5: 'left', 36: 'right' }], [10, { 36: 'right' }],
    [22, { 7: 'left' }], [22, { 18: 'left' }], [22, { 25: 'right' }],
    [35, {}], [36, { 36: 'right' }],
  ];
  for (const [expected, choices] of cases) {
    const game = play(route(choices), expected === 36);
    assert.equal(game.activeEnding!.number, expected, JSON.stringify(choices));
    if (expected === 33) assert.equal(game.state.history.at(-1), 'usaha_anggota:left');
    if (expected === 35) assert.equal(game.activeEnding!.score, 80);
    game.resetRun();
    assert.equal(game.activeEnding, null);
    assert.equal(game.lastImpact, null);
    assert.equal(game.hasIntroducedNpc('sari'), false);
    assert.equal(game.state.history.length, 0);
  }
});

test('crises offer a way back and only close after a deliberate choice', () => {
  for (const [prefix, id, ending] of [
    ['lrrrllllrrlrrrrrrl', 'krisis_mandat', 25],
    ['rlrlrlrlllllrlrrlrrl', 'krisis_kas', 26],
  ] as const) {
    for (const choice of ['left', 'right'] as const) {
      const game = play(s => {
        const n = s.state.history.length;
        if (n < prefix.length) return prefix[n] === 'l' ? 'left' : 'right';
        if (n === prefix.length) {
          assert.equal(s.currentCard.id, id);
          assert.equal(s.state.stats[ending === 25 ? 'rakyat' : 'uang'], 0);
          return choice;
        }
        return 'left';
      });
      if (choice === 'right') assert.equal(game.activeEnding!.number, ending);
      else {
        assert.equal(game.activeEnding!.number, prefix[11] === 'l' ? 2 : 1);
        assert.equal(game.state.history.filter(h => h.startsWith(id)).length, 1);
      }
    }
  }
});

test('all card sides and all web endings can be reached from a fresh game', () => {
  let seed = 73;
  const visited = new Set<string>();
  const endings = new Set<number>();
  const random: Select = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed < 2147483648 ? 'left' : 'right';
  };
  for (let i = 0; i < 2000; i++) {
    const game = play(i ? random : route({}));
    for (const id of game.state.history) visited.add(id);
    endings.add(game.activeEnding!.number);
  }
  const cards = [...STORY_DECK.map(c => c.id), ...Object.keys(BRANCH_DIALOGUES)];
  assert.deepEqual(visited, new Set(cards.flatMap(id => [id + ':left', id + ':right'])));
  assert.deepEqual(endings, new Set(ENDINGS.map(e => e.number).filter(n => n !== 36)));
});

test('impact reflects caps, and only the final loan decision evaluates the score threshold', () => {
  const stats = { uang: 98, rakyat: 100, kuasa: 100, chaos: 1 };
  const result = measureImpact(stats, { uang: 18, chaos: -10 });
  assert.deepEqual(result.delta, { uang: 2, rakyat: 0, kuasa: 0, chaos: -1 });
  assert.deepEqual(stats, result.before);
  const s = new StoryManager().state;
  s.stats = { uang: 60, rakyat: 80, kuasa: 80, chaos: 60 };
  s.history.push('act2_s12_nikah_laras:left');
  assert.equal(resolveEnding(s), null);
  s.history.push('usaha_modal:right');
  assert.equal(resolveEnding(s)?.number, 13);
  s.stats.uang = 56;
  assert.equal(resolveEnding(s)?.number, 17);
});

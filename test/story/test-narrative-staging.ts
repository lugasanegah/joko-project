import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StoryManager } from '../../src/story/StoryManager';
import { STORY_DECK } from '../../src/story/deck';
import { CARD_DIALOGUES } from '../../src/story/dialogues';

function tracePreview() {
  const story = new StoryManager({}, 'golden_short');
  const moments = [];
  let previous = '';
  for (let tick = 0; tick < 3300 && story.phase !== 'ending'; tick++) {
    story.update(0.25);
    const beat = story.currentDialogueBeat;
    const key = `${story.state.section}:${story.phase}:${story.dialogueIndex}:${story.activeItemIntro ?? ''}`;
    if (key === previous) continue;
    previous = key;
    moments.push({
      section: story.state.section,
      phase: story.phase,
      beat,
      intro: story.activeCharIntro?.id,
      item: story.activeItemIntro,
      known: story.getRecentIntroductions(),
      elected: story.state.flags.bupatiElected === true,
      inventory: [...story.state.inventory],
      pinVisible: story.hasVisibleItem('pin_garuda'),
      inaugurated: story.state.flags.presidentInaugurated === true,
    });
  }
  return { moments, ending: story.activeEnding?.number };
}

test('the solo farm beats play before Karto and Oyen are disclosed', () => {
  const { moments } = tracePreview();
  const first = moments.filter(moment => moment.section === 1);
  const plant = first.findIndex(moment => moment.beat?.heroPose === 'plant');
  const harvest = first.findIndex(moment => moment.beat?.heroPose === 'harvest');
  const intro = first.findIndex(moment => moment.intro === 'karto');
  const cat = first.findIndex(moment => moment.beat?.stage?.cast?.some(actor => actor.spriteId === 'mpus_sneak'));
  assert.ok(plant >= 0 && plant < harvest && harvest < intro && intro < cat);
  assert.deepEqual(first[plant].known, []);
  assert.deepEqual(first[harvest].beat?.stage?.cast, []);
});

test('the first school visit repairs the old bike and the gift arrives only once', () => {
  const { moments } = tracePreview();
  const firstSchool = moments.filter(moment => moment.section === 10);
  assert.ok(firstSchool.length > 0 && firstSchool.every(moment => !moment.inventory.includes('kunci_sepeda_dika')));
  assert.ok(moments.some(moment => moment.section === 14 && moment.inventory.includes('kunci_sepeda_dika')));
  assert.ok(moments.filter(moment => moment.section === 12).every(moment => !moment.elected));
  assert.ok(moments.some(moment => moment.section === 14 && moment.elected));
});

test('Raka reveals his name after accepting dialogue with Joko', () => {
  const { moments } = tracePreview();
  const protest = moments.filter(moment => moment.section === 15);
  const anonymous = protest.findIndex(moment => moment.beat?.speakerId === 'raka' && moment.beat.hideIdentity);
  const reveal = protest.findIndex(moment => moment.intro === 'raka');
  assert.ok(anonymous >= 0 && reveal > anonymous);
  assert.ok(!protest[anonymous].known.includes('raka'));
  assert.match(protest[reveal].beat?.line ?? '', /Saya Raka/);
});

test('the emergency call separates Jakarta and Solo, then the KPK visit precedes the hearing', () => {
  const { moments, ending } = tracePreview();
  const call = moments.find(moment => moment.section === 21 && moment.beat?.speakerId === 'laras' && moment.beat.heroPose === 'phone');
  assert.deepEqual(call?.beat?.stage?.cast, []);
  assert.ok(moments.some(moment => moment.section === 21 && moment.beat?.stage?.showHero === false && moment.beat.stage.location === 'kampung_tetangga'));
  const report = moments.findIndex(moment => moment.section === 25 && moment.beat?.stage?.location === 'kantor_kpk');
  const hearing = moments.findIndex(moment => moment.section === 25 && moment.phase === 'cutscene');
  assert.ok(report >= 0 && hearing > report);
  assert.ok(moments.some(moment => moment.section === 33 && moment.beat?.stage?.location === 'posko_warga'));
  assert.equal(ending, 35);
});

test('the saved and tragic Laras branches have different artwork', () => {
  const rescue = STORY_DECK.find(card => card.id === 'act4_s21_malam_teror_laras');
  assert.equal(rescue?.leftChoice.triggerCutscene?.cutsceneId, 'cs07b_laras_selamat');
  assert.equal(rescue?.rightChoice.triggerCutscene?.cutsceneId, 'cs07_tragedi_laras');
  assert.match(CARD_DIALOGUES.act4_s21_malam_teror_laras.afterLeft.map(beat => beat.line).join(' '), /perjalanan malam/);
});

test('items are introduced once and the pin follows the presidential oath', () => {
  const { moments, ending } = tracePreview();
  const introItems = moments.flatMap(moment => moment.item ? [moment.item] : []);
  assert.equal(introItems.length, new Set(introItems).size);
  assert.deepEqual(introItems.slice(0, 3), ['buku_bapak', 'sertifikat_sawah', 'kalung_mpus']);
  const oath = moments.findIndex(moment => moment.phase === 'scene_aftermath' && moment.beat?.inauguratesPresident);
  const pin = moments.findIndex(moment => moment.item === 'pin_garuda');
  const summit = moments.findIndex(moment => moment.section === 31);
  assert.ok(oath >= 0 && pin > oath && summit > pin);
  assert.equal(moments[oath].inaugurated, false);
  assert.equal(moments[pin].pinVisible, false);
  assert.equal(moments[summit].pinVisible, true);
  assert.equal(ending, 35);
});

test('the market witness and cooperative precede the Pemda reporting sequence', () => {
  const { moments } = tracePreview();
  const witness = moments.findIndex(moment => moment.section === 4 && moment.beat?.speakerId === 'darmi' && moment.beat.line.includes('merekam'));
  const mandate = moments.findIndex(moment => moment.section === 4 && moment.beat?.line.includes('minta kamu pegang koperasi'));
  const queue = moments.findIndex(moment => moment.section === 7 && moment.beat?.line.includes('nomor di papan belum berganti'));
  const disclosure = moments.findIndex(moment => moment.beat?.line.includes('Ponsel ini merekam sejak saya masuk'));
  const sari = moments.findIndex(moment => moment.beat?.speakerId === 'sari' && moment.beat.stage?.location === 'ruang_slamet');
  assert.ok(witness >= 0 && witness < mandate && mandate < queue && queue < disclosure && disclosure < sari);
  assert.ok(moments[sari].beat?.stage?.cast?.some(actor => actor.spriteId === 'slamet_shock'));
});

test('Laras remains present through the proposal and the public comments stay outside the debate studio', () => {
  const { moments } = tracePreview();
  const proposal = moments.find(moment => moment.section === 12 && moment.beat?.line.includes('meminangmu'));
  assert.deepEqual(proposal?.beat?.stage?.cast?.map(actor => actor.npcId), ['laras']);
  const debate = moments.filter(moment => moment.section === 30 && moment.beat?.speakerId === 'joko');
  assert.ok(debate.some(moment => moment.beat?.stage?.illustration === 'cs24_debat'));
  const remote = moments.filter(moment => moment.section === 30 && ['dika', 'darmi'].includes(moment.beat?.speakerId ?? ''));
  assert.equal(remote.length, 2);
  assert.ok(remote.every(moment => moment.beat?.stage?.showHero === false && moment.beat.stage.location === 'dunia_maya'));
});

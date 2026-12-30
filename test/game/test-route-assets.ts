import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { StoryManager } from '../../src/story/StoryManager';
import { prepareCard } from '../../src/story/continuity';
import { STORY_DECK } from '../../src/story/deck';
import { backgroundFor, heroFile, portraitFor, npcFile, V5_FILES } from '../../src/game/storyAssets';

test('all V5 art exists, including transparent PNGs and JPEG backgrounds', () => {
  const dir = 'public/assets/hd-pixel/v5/';
  assert.equal(V5_FILES.length, 72);
  assert.deepEqual([...V5_FILES].sort(), readdirSync(dir).filter(n => !n.startsWith('.')).sort());
  for (const file of V5_FILES) {
    const bytes = readFileSync(dir + file);
    if (file.endsWith('.png')) {
      assert.equal(bytes.toString('ascii', 1, 4), 'PNG', file);
      assert.equal(bytes[25], 6, file);
    } else assert.equal(bytes.readUInt16BE(), 0xffd8, file);
  }
});

test('office, terrace and press room have separate stages', () => {
  assert.equal(backgroundFor('kantor_panggilan', 21, '')?.file, 'bg-kantor-panggilan.jpg');
  assert.equal(backgroundFor('kampung_tetangga', 21, '')?.file, 'bg-teras-laras-malam.jpg');
  assert.equal(backgroundFor('kampung_tetangga', 12, '')?.file, 'bg-teras-laras-senja.jpg');
  assert.equal(backgroundFor('kota_bisnis', 19, '')?.file, 'bg-redaksi-sari.jpg');
  assert.equal(backgroundFor('pasar_solo', 4, ''), undefined);
  assert.equal(backgroundFor('posko_warga', 27, 'krisis_kas'), undefined);
  assert.equal(backgroundFor('posko_warga', 27, 'act5_s27_boomerang_dika_atau_darmi')?.file, 'bg-posko-pagi.jpg');
});

test('peaceful route gets unscarred art, civilian route gets batik', () => {
  assert.equal(heroFile('pejabat','phone',21,'',false), 'joko-pejabat-phone-v4.png');
  assert.equal(heroFile('pejabat','phone',21,'',true), undefined);
  assert.equal(heroFile('pengusaha','phone',21,'',true), 'joko-pengusaha-phone.png');
  assert.equal(portraitFor('cs13_demo_mahasiswa', 'pejabat', true), undefined);
  assert.equal(portraitFor('cs13_demo_mahasiswa', 'pejabat', false), 'cs13-demo-mahasiswa.jpg');
  assert.equal(portraitFor('cs13_demo_mahasiswa', 'pengusaha', true), 'cs13b-dialog-koperasi.jpg');
  assert.equal(portraitFor('cs07b_laras_selamat', 'pengusaha', false), 'cs07c-laras-pulang.jpg');
});

test('Sura attacks only at market, Darmi shows recording only after assault', () => {
  assert.equal(npcFile('jago_attack', 4, '', []), 'npc-jago-attack.png');
  assert.equal(npcFile('jago', 8, '', []), 'npc-sura-terluka.png');
  assert.equal(npcFile('darmi', 4, '', ['act1_s4_preman_pasar:left']), 'npc-darmi-rekaman.png');
  assert.notEqual(npcFile('darmi', 4, '', ['act1_s4_preman_pasar:right']), 'npc-darmi-rekaman.png');
});

test('Sura seeks shelter with Laras present and no unrelated villager', () => {
  const card = STORY_DECK.find(c => c.id === 'act2_s8_bang_jago_terluka')!;
  assert.deepEqual(card.sceneCast?.map(a => a.npcId), ['laras', 'jago']);
});

test('the hearing switches evidence without changing the shared card', () => {
  const card = STORY_DECK.find(c => c.id === 'act5_s25_skandal_kpk_sari')!;
  const { state } = new StoryManager({}, 'none', true);
  const ledger = prepareCard(card, state).leftChoice.triggerCutscene;
  assert.equal(ledger?.cutsceneId, 'cs15b_buku_kas');
  assert.doesNotMatch(ledger!.dialogue, /rekaman|flashdisk/i);
  state.inventory.push('flashdisk_bukti');
  assert.equal(prepareCard(card, state).leftChoice.triggerCutscene?.cutsceneId, 'cs15_penyidik_kpk');
});

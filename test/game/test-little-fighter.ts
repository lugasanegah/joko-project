import { readFileSync } from 'node:fs';
import { effects, fighters, fighterFrame, Pose, props } from '../../src/little-fighter/animation';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LittleFighterBattle } from '../../src/little-fighter/combat';
import { ARENA } from '../../src/little-fighter/types';

test('Little Fighter starts with 3240px scrolling world, Gudang Beras & Gerbang Pasar bases, and immortal heroes', () => {
  const battle = new LittleFighterBattle();
  assert.equal(battle.wave, 1);
  assert.equal(ARENA.worldWidth, 3240);
  const joko = battle.getHero('joko')!;
  const sura = battle.getHero('sura')!;
  assert.ok(joko && joko.immortal && joko.hp === joko.maxHp, 'Joko must be immortal with full HP');
  assert.ok(sura && sura.immortal && sura.hp === sura.maxHp, 'Bang Sura must be immortal with full HP');
  assert.ok(battle.riceBase.hp > 0 && battle.gateBase.hp > 0);
});

test('Joko and Bang Sura HP can reach 0 -> fall downed for 30s -> revive with 100% full HP', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  const joko = battle.getHero('joko')!;
  const sura = battle.getHero('sura')!;

  joko.hp = 1;
  joko.skillCooldowns.ajiRaga = 50; // Aji Raga on CD so Joko drops to 0 HP
  sura.x = joko.x + 80;
  sura.z = joko.z;
  sura.facing = -1;
  sura.state = 'attack';
  sura.stateTimer = 0.16;
  sura.attackDidHit = false;
  battle.step(0.02);

  assert.equal(joko.state, 'downed', 'Joko enters 30s downed state at 0 HP');
  assert.equal(joko.hp, 0);
  assert.ok(joko.downedTimer > 29 && joko.downedTimer <= 30);

  // Advance past 30s downed countdown -> Joko revives at 100% HP!
  battle.fighters = [joko];
  for (let i = 0; i < 650; i++) {
    battle.fighters = [joko]; // isolate Joko so spawned thugs can't re-down him before assertion
    battle.step(0.05);
  }
  assert.notEqual(joko.state, 'downed', 'Joko revives after 30s');
  assert.equal(joko.hp, joko.maxHp, 'Joko revives with full HP');

  // 2nd knockdown in the same round stays downed longer (60s)!
  battle.applyDamage(joko, joko.maxHp);
  assert.equal(joko.state, 'downed', 'Joko enters downed state on 2nd fall');
  assert.equal(joko.downedCount, 2);
  assert.equal(joko.downedDuration, 60, '2nd fall has longer 60s downed duration');
  assert.ok(joko.downedTimer > 59 && joko.downedTimer <= 60);
});

test('New TikTok viewers spawn strictly from their own base edge (Gudang Beras or Gerbang Pasar) and trigger camera focus', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;

  const v1 = battle.handleChatComment('budi_solo', 'joko')!;
  assert.ok(v1, 'typing "joko" spawns a Pedagang Solo fighter');
  assert.equal(v1.team, 'joko');
  assert.ok(v1.x <= ARENA.riceBaseX + 150, 'Joko viewer must spawn from Gudang Beras corner');
  assert.equal(battle.cameraReason, 'spawn');

  const v2 = battle.handleChatComment('anak_pasar', 'preman')!;
  assert.ok(v2, 'typing "preman" spawns a Kubu Bang Sura fighter');
  assert.equal(v2.team, 'sura');
  assert.ok(v2.x >= ARENA.gateBaseX - 150, 'Preman viewer must spawn from Gerbang Pasar corner');

  const ignored = battle.handleChatComment('penonton_biasa', 'halo bang semangat');
  assert.equal(ignored, undefined, 'comments without "joko" or "preman" do not spawn fighters');
});

test('Manual minimap pan overrides auto-camera cleanly and base hits trigger camera focus', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;

  battle.setManualCameraCenter(400, 3.0);
  assert.equal(battle.cameraReason, 'manual');
  assert.ok(battle.cameraX < 100);

  // Release manual hold and verify Gerbang Pasar hit triggers gate_hit camera focus
  battle.manualHoldTimer = 0;
  const joko = battle.getHero('joko')!;
  // The gate becomes a valid objective once the opposing main fighter falls.
  const defender = battle.getHero('sura')!;
  defender.state = 'downed';
  defender.downedTimer = 30;
  joko.x = ARENA.gateBaseX - 100;
  joko.z = battle.gateBase.z;
  joko.facing = 1;
  joko.state = 'attack';
  joko.stateTimer = 0.16;
  joko.attackDidHit = false;
  battle.step(0.02);

  assert.equal(battle.cameraReason, 'gate_hit');
  assert.ok(battle.gateBase.hp < battle.gateBase.maxHp);
});

test('Anti-clumping AI locks targets cleanly without jittering and spreads across multiple enemies', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  for (let i = 0; i < 4; i++) {
    battle.joinViewer(`warga_${i}`, 'Serbu!', { spotlight: false });
  }
  for (let i = 0; i < 200; i++) {
    battle.step(1 / 30);
  }
  const locked = battle.fighters.filter(f => f.targetId && f.targetLockTimer > 0);
  assert.ok(locked.length >= 2, 'fighters hold stable target locks');
});

test('4-Tier Gift Rewards: Elite, Squad+Repair, Instant Hero Revive+Special, Sultan 20s invulnerability, and 2-Faction Gift War', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;

  // Tier 1 (1 coin): Elite
  battle.onGift('rose_fan', 'Rose', 1, 'joko');
  assert.ok(battle.fighters.some(f => f.ownerId === '@rose_fan' && f.isElite));

  // Tier 2 (30 coins): Squad + Base Repair
  assert.equal(battle.riceBase.maxHp, 8400, 'Base maxHp reduced by 30% to 8400 in R1');
  battle.riceBase.hp = 5000;
  battle.onGift('donut_bro', 'Donut', 30, 'joko');
  assert.equal(battle.riceBase.hp, 5900, 'Tier 2 gift repairs Gudang Beras by +900 HP');

  // Tier 3 (100 coins): Instant Hero Revive if downed + Special!
  const joko = battle.getHero('joko')!;
  joko.state = 'downed';
  joko.hp = 0;
  joko.downedTimer = 25;
  battle.onGift('corgi_hero', 'Corgi', 100, 'joko');
  assert.equal(joko.state, 'special', 'Tier 3 revives downed Joko instantly and triggers special');
  assert.equal(joko.hp, joko.maxHp);

  // Tier 4 (1000 coins): Sultan Mode (20s invulnerability) + Top Donor crown!
  battle.onGift('sultan_solo', 'Galaxy', 1000, 'joko');
  const sultan = battle.fighters.find(f => f.ownerId === '@sultan_solo')!;
  assert.ok(sultan.sultanTimer >= 19.9, 'Tier 4 grants 20s Sultan invulnerability');
  assert.equal(battle.getTopDonorId(), '@sultan_solo');

  // 2-Faction Gift War: Ice Cream supports Bang Sura
  battle.onGift('preman_boss', 'Ice Cream', 30);
  const suraElite = battle.fighters.find(f => f.ownerId === '@preman_boss');
  assert.equal(suraElite?.team, 'sura', 'villain gift spawns elite for Kubu Bang Sura');
});

test('LF2 Item System: fighters pick up held weapons with durability and hurl throwable rocks as projectiles', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  const joko = battle.getHero('joko')!;
  const sura = battle.getHero('sura')!;
  battle.fighters = [joko, sura];
  battle.items = [];

  // Place a throwable rock right at Joko's feet and put Sura at LONG range (680px away!)
  const rock = battle.spawnGroundItem('batu', joko.x, joko.z);
  rock.y = 0;
  sura.x = joko.x + 680;
  sura.z = joko.z;
  joko.attackCooldown = 0;

  battle.step(0.05); // Joko picks up batu
  assert.equal(joko.heldItem?.kind, 'batu', 'Joko picks up ground batu');

  assert.equal(joko.state, 'pickup');
  assert.equal(battle.projectiles.length, 0);
  for (let i = 0; i < 7; i++) battle.step(0.05);
  assert.equal(joko.state, 'throwing');
  assert.equal(joko.heldItem?.kind, 'batu');
  assert.equal(battle.projectiles.length, 0, 'wind-up must not deal early damage');
  for (let i = 0; i < 5; i++) battle.step(0.05);
  assert.equal(joko.heldItem, undefined, 'Batu leaves Joko hand when thrown');
  assert.equal(battle.projectiles.length, 1, 'Thrown batu spawns a long-range flying projectile');

  // Verify thrown Peti Kayu rolls across the ground and bowls through MULTIPLE enemies!
  battle.projectiles = [];
  const p1 = battle.joinViewer('preman_a', 'preman', { team: 'sura', spotlight: false });
  const p2 = battle.joinViewer('preman_b', 'preman', { team: 'sura', spotlight: false });
  p1.x = joko.x + 220;
  p1.z = joko.z;
  p2.x = joko.x + 340;
  p2.z = joko.z;
  const crate = battle.spawnGroundItem('peti', joko.x, joko.z);
  crate.y = 0;
  joko.state = 'idle';
  joko.attackCooldown = 0;
  battle.step(0.05); // pick up peti
  for (let i = 0; i < 12; i++) battle.step(0.05); // lift and release peti
  const p1StartHp = p1.hp;
  const p2StartHp = p2.hp;
  for (let i = 0; i < 25; i++) battle.step(0.04);
  assert.ok(p1.hp < p1StartHp && p2.hp < p2StartHp, 'rolling wooden crate hits multiple enemies in its path');
  battle.fighters = [joko, sura];

  // Verify melee weapon durability decreases on hit
  battle.projectiles = [];
  const club = battle.spawnGroundItem('pentungan', joko.x, joko.z);
  club.y = 0;
  sura.x = joko.x + 90;
  sura.z = joko.z;
  sura.state = 'idle';
  joko.facing = 1;
  joko.attackCooldown = 0;
  joko.state = 'idle';
  battle.step(0.05); // pick up pentungan
  assert.equal(joko.heldItem?.kind, 'pentungan');
  const startDur = joko.heldItem!.durability;
  joko.state = 'attack';
  joko.stateTimer = 0.16;
  joko.attackDidHit = false;
  battle.step(0.02);
  assert.equal(joko.heldItem!.durability, startDur - 1, 'melee hit decreases weapon durability');

  // Verify drinking Milk pauses fighter, grants invincibility from hits, and heals HP
  joko.heldItem = undefined;
  joko.hp = 200;
  joko.state = 'idle';
  const milk = battle.spawnGroundItem('susu', joko.x, joko.z);
  milk.y = 0;
  battle.step(0.05); // pick up susu -> starts drinking
  assert.equal(joko.state, 'drinking', 'Joko stops to drink Milk');
  const hpWhileDrinking = joko.hp;

  // Sura tries to hit drinking Joko -> must NOT interrupt or deal damage!
  sura.x = joko.x + 70;
  sura.z = joko.z;
  sura.facing = -1;
  sura.state = 'attack';
  sura.stateTimer = 0.16;
  sura.attackDidHit = false;
  battle.step(0.02);
  assert.equal(joko.state, 'drinking', 'drinking fighter cannot be hit or interrupted');
  assert.ok(joko.hp >= hpWhileDrinking, 'drinking fighter takes zero damage');

  // Finish 1.15s drink -> heals +160 HP and resumes combat
  sura.x = 2800;
  for (let i = 0; i < 30; i++) battle.step(0.05);
  assert.notEqual(joko.state, 'drinking');
  assert.ok(joko.hp >= 355, 'drinking Milk heals +160 HP');
});

test('Low-HP Tactical Retreat (<10% HP once): prioritizes Drink, else seeks Throwable (Batu/Peti)', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  const joko = battle.getHero('joko')!;
  const sura = battle.getHero('sura')!;
  battle.fighters = [joko, sura];
  battle.items = [];

  // Put Sura right in front of Joko, drop Joko below 10% HP, and place Milk 500px behind Joko
  joko.x = 1400;
  joko.z = 1000;
  joko.hp = Math.floor(joko.maxHp * 0.08);
  joko.skillCooldowns.ajiRaga = 50; // Aji Raga on CD so Joko triggers tactical drink retreat
  sura.x = 1520;
  sura.z = 1000;
  const milk = battle.spawnGroundItem('susu', 900, 900);
  milk.y = 0;

  battle.step(0.05);
  assert.equal(joko.retreatedOnce, true, 'triggers one-time low-HP retreat');
  assert.ok(joko.x < 1400, 'Joko retreats leftward away from Sura toward the Milk');

  // If no drink exists, low-HP fighter seeks a throwable rock instead
  const warga = battle.joinViewer('warga_low', 'Bantu!', { team: 'joko', spotlight: false });
  warga.role = 'warga';
  warga.x = 1500;
  warga.z = 1000;
  warga.hp = Math.floor(warga.maxHp * 0.08);
  battle.items = [];
  const rock = battle.spawnGroundItem('batu', 1100, 1180);
  rock.y = 0;
  battle.step(0.05);
  assert.equal(warga.retreatedOnce, true);
  assert.ok(warga.x < 1500 && warga.z > 1000, 'low-HP fighter without drink retreats toward throwable rock');
});

test('Combat Pacing: after landing 3 hits, NPC disengages (steps back), pauses, and switches to another target', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  const warga = battle.joinViewer('petarung_1', 'Gas!', { team: 'joko', spotlight: false });
  warga.role = 'warga';
  const e1 = battle.joinViewer('preman_1', 'preman', { team: 'sura', spotlight: false });
  const e2 = battle.joinViewer('preman_2', 'preman', { team: 'sura', spotlight: false });
  battle.fighters = [warga, e1, e2];
  battle.items = [];

  warga.x = 1500;
  warga.z = 1000;
  e1.x = 1580;
  e1.z = 1000;
  e1.hp = 500;
  e2.x = 1660;
  e2.z = 1020;
  warga.targetId = e1.id;
  warga.clashHits = 2; // 3rd hit should trigger disengage + breather!
  warga.facing = 1;
  warga.state = 'attack';
  warga.stateTimer = 0.16;
  warga.attackDidHit = false;
  battle.step(0.02);

  assert.ok(warga.disengageTimer > 0.5, 'fighter steps back after 3rd hit');
  assert.ok(warga.breatherTimer > 0.5, 'fighter queues brief guard pause after stepping back');
  assert.equal(warga.lastTargetId, e1.id, 'records previous target to switch to another enemy');
});

test('Hero Signature Skills V2: Joko (Aji Raga 20%, Hantaman Baja 1.5s KD, Tirta Suci max 8/+25%/-30%) and Bang Sura (Raga Abadi CC-immune, Murka Jagat 150%, Renggut Sukma 50% LS + 3% MaxHP)', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;
  const joko = battle.getHero('joko')!;
  const sura = battle.getHero('sura')!;
  assert.equal(joko.maxHp, 900);
  assert.equal(sura.maxHp, 900);
  assert.equal(joko.atk, 36);
  assert.equal(sura.atk, 36);

  // 1. Joko Aji Raga: usable anytime off CD, heals exactly 20% Max HP (180 in R1), 80s CD
  joko.hp = 500;
  assert.equal(battle.castJokoAjiRaga(), true);
  assert.equal(joko.state, 'casting');
  assert.equal(joko.skillCooldowns.ajiRaga, 80);
  assert.equal(joko.hp, 680, 'Aji Raga heals exactly 20% maxHp (180 HP in R1)');

  // 2. Joko Tirta Suci: max 8 units (Joko + 7 closest allies), +25% ATK, -30% incoming damage, 60s CD
  battle.fighters = [joko, sura];
  joko.x = 1500;
  joko.z = 1000;
  const allies = [];
  for (let i = 0; i < 9; i++) {
    const a = battle.joinViewer(`ally_${i}`, 'Bantu!', { team: 'joko', spotlight: false });
    a.x = 1500 + (i + 1) * 20; // all 9 within 260px radius, sorted by distance!
    a.z = 1000;
    allies.push(a);
  }
  assert.equal(battle.castJokoTirtaSuci(true), true);
  assert.equal(joko.skillCooldowns.tirtaSuci, 60);
  assert.equal(joko.tirtaSuciTimer, 15);
  assert.equal(battle.tirtaSuciBuffIds.size, 8, 'Tirta Suci caps at 8 units (Joko + 7 closest)');
  assert.equal(battle.isInTirtaSuci(joko), true);
  assert.equal(battle.isInTirtaSuci(allies[6]), true, '7th closest ally receives Tirta Suci');
  assert.equal(battle.isInTirtaSuci(allies[7]), false, '8th ally is excluded by 8-unit cap');
  assert.equal(battle.getEffectiveAtk(joko), 45, 'Tirta Suci grants +25% ATK (36 * 1.25 = 45)');

  // Incoming damage reduction is exactly 30% (100 -> 70)
  const preHp = allies[0].hp;
  battle.applyDamage(allies[0], 100);
  assert.equal(allies[0].hp, preHp - 70, 'Tirta Suci reduces incoming damage by 30%');

  // 3. Joko Hantaman Baja: 200% effective ATK, 1.5s knockdown, 40s CD
  joko.tirtaSuciTimer = 0;
  battle.refreshTirtaSuciTargets();
  joko.state = 'idle';
  joko.facing = 1;
  assert.equal(battle.castJokoHantamanBaja(true), true);
  assert.equal(joko.skillCooldowns.hantamanBaja, 40);
  assert.equal(battle.skillWaves.length, 1);
  assert.equal(battle.skillWaves[0].dmg, 72, 'Hantaman Baja deals 200% effective ATK (36 * 2 = 72)');

  // 4. Bang Sura Raga Abadi: 100% damage immunity + anti-CC (immune to knockdown/stun/hurt) for 15s (60s CD)!
  assert.equal(battle.castSuraRagaAbadi(true), true);
  assert.equal(sura.skillCooldowns.ragaAbadi, 60);
  assert.equal(sura.ragaAbadiTimer, 15);
  sura.state = 'idle';
  const suraBeforeRaga = sura.hp;
  const ragaHit = battle.applyDamage(sura, 250, { cc: { type: 'knockdown', duration: 1.5 } });
  assert.equal(ragaHit.finalDamage, 0, 'Raga Abadi negates 100% of damage');
  assert.equal(ragaHit.blockedByRagaAbadi, true);
  assert.equal(sura.hp, suraBeforeRaga, 'Bang Sura takes zero HP loss under Raga Abadi');
  assert.equal(sura.state, 'idle', 'Bang Sura is anti-CC (immune to knockdown/stun/hurt) under Raga Abadi');

  // 5. Bang Sura Murka Jagat: leap slam into enemies -> AoE 150% ATK (54 in R1) + 3s stun, 40s CD
  battle.items = [];
  battle.skillWaves = [];
  const w = battle.joinViewer('korban_murka', 'Bantu!', { team: 'joko', spotlight: false });
  w.maxHp = 500;
  w.hp = 500;
  w.x = 1500;
  w.z = 1000;
  w.speed = 0;
  battle.fighters = [sura, w];
  sura.x = 1750;
  sura.z = 1000;
  sura.y = 0;
  sura.vx = 0;
  sura.vy = 0;
  sura.state = 'idle';
  sura.ragaAbadiTimer = 0;
  assert.equal(battle.castSuraMurkaJagat(true), true);
  assert.equal(sura.skillCooldowns.murkaJagat, 40);
  assert.equal(sura.state, 'leap_slam');
  assert.equal(battle.activeCutin?.team, 'sura', 'Bang Sura skill triggers right-corner mini cutscene');
  assert.ok(battle.activeCutin!.dialogue.length > 10, 'Mini cutscene displays battle dialogue');
  assert.ok(battle.getTimeScale() < 0.25, 'Game enters slow-motion while mini cutscene is active');
  for (let i = 0; i < 120 && sura.state === 'leap_slam'; i++) battle.step(0.05);
  assert.equal(w.hp, 500 - 54, 'Murka Jagat deals 150% effective ATK (54 in R1)');
  assert.equal(w.state, 'stunned', 'Murka Jagat stuns nearby enemies for 3 seconds');
  assert.ok(w.stateTimer >= 2.9 && w.stateTimer <= 3.0, 'Stun duration starts at 3.0s');

  // 6. Bang Sura Renggut Sukma: 3 hits (54 dmg each = 162), 50% lifesteal (81) + 3% MaxHP/hit (27*3=81) = 162 HP heal, 1.5s KD on 3rd hit, 60s CD
  const dummy = battle.joinViewer('korban_renggut', 'Bantu!', { team: 'joko', spotlight: false });
  dummy.maxHp = 1000;
  dummy.hp = 1000;
  dummy.x = 1500;
  dummy.z = 1000;
  sura.x = 1600;
  sura.z = 1000;
  sura.hp = 500;
  sura.state = 'idle';
  battle.fighters = [sura, dummy];
  assert.equal(battle.castSuraRenggutSukma(true), true);
  const firstRenggutLine = battle.activeCutin?.dialogue;
  assert.equal(sura.skillCooldowns.renggutSukma, 60);
  assert.equal(sura.state, 'renggut_sukma');
  for (let i = 0; i < 120 && sura.state === 'renggut_sukma'; i++) battle.step(0.04);
  assert.equal(dummy.hp, 1000 - 162, 'Renggut Sukma deals 3x 54 = 162 damage in R1');
  assert.equal(sura.hp, 500 + 162, 'Renggut Sukma heals 81 lifesteal + 81 bonus (3% maxHP x 3) = 162 HP');
  assert.deepEqual(battle.texts.filter(t => t.text.startsWith('LIFESTEAL')).map(t => t.text), ['LIFESTEAL +162 HP']);

  // Verify 3% Max HP bonus healing is granted ONCE per hit (not per target) when hitting 2 enemies, and 0 when missing!
  const d1 = battle.joinViewer('multi_1', 'Bantu!', { team: 'joko', spotlight: false });
  const d2 = battle.joinViewer('multi_2', 'Bantu!', { team: 'joko', spotlight: false });
  d1.maxHp = 1000; d1.hp = 1000; d1.x = 1500; d1.z = 1000;
  d2.maxHp = 1000; d2.hp = 1000; d2.x = 1520; d2.z = 1000;
  sura.x = 1600; sura.z = 1000; sura.hp = 400; sura.state = 'idle';
  battle.fighters = [sura, d1, d2];
  assert.equal(battle.castSuraRenggutSukma(true), true);
  assert.notEqual(battle.activeCutin?.dialogue, firstRenggutLine, 'Consecutive skill casts pick a different dialogue line');
  for (let i = 0; i < 120 && sura.state === 'renggut_sukma'; i++) battle.step(0.04);
  // Per hit: 2 targets * 54 = 108 dmg -> 54 lifesteal + 27 bonus (once per hit) = 81 heal/hit -> 243 total!
  assert.equal(sura.hp, 400 + 243, 'Bonus 3% MaxHP healing triggers once per hit even on multi-target hits');
  assert.deepEqual(battle.texts.filter(t => t.text.startsWith('LIFESTEAL')).map(t => t.text), ['LIFESTEAL +243 HP']);
  assert.equal(battle.activeCutin, undefined, 'Mini cutscene clears automatically after duration');
  assert.equal(battle.getTimeScale(), 1.0, 'Time scale returns to 1.0x after mini cutscene ends');
});

test('Post-Round 2-Minute Intermission Lobby queues "joko" and "preman" viewers and spawns them in the next round', () => {
  const battle = new LittleFighterBattle();
  battle.autoCrowd = false;

  // Destroy Gerbang Pasar -> Kubu Joko wins Round 1 and enters 120s (2-minute) lobby
  battle.gateBase.hp = 0;
  battle.step(0.05);
  assert.equal(battle.jokoScore, 1);
  assert.equal(battle.lastRoundWinner, 'joko');
  assert.equal(battle.intermissionTimer, 120, 'Round end starts 120-second (2-minute) intermission queue');

  // Viewers type "joko" and "preman" during the 2-minute lobby -> queued, NOT spawned yet!
  const spawnedEarly = battle.handleChatComment('antri_joko', 'joko');
  assert.equal(spawnedEarly, undefined);
  battle.handleChatComment('antri_preman', 'preman');
  assert.equal(battle.nextRoundQueue.length, 2);
  assert.equal(battle.nextRoundQueue[0].team, 'joko');
  assert.equal(battle.nextRoundQueue[1].team, 'sura');

  // Advance timer past 120s -> Round 2 starts and BOTH queued viewers spawn on their chosen teams!
  battle.intermissionTimer = 0.04;
  battle.step(0.05);
  assert.equal(battle.wave, 2, 'Advances to Round 2 when 2-minute lobby ends');
  assert.equal(battle.intermissionTimer, 0);
  assert.equal(battle.nextRoundQueue.length, 0, 'Queue is flushed after spawning');

  const jokoQueued = battle.fighters.find(f => f.ownerId === '@antri_joko');
  const suraQueued = battle.fighters.find(f => f.ownerId === '@antri_preman');
  assert.ok(jokoQueued && jokoQueued.team === 'joko', 'Queued Joko supporter spawns in Round 2');
  assert.ok(suraQueued && suraQueued.team === 'sura', 'Queued Preman supporter spawns in Round 2');
});

test('all arena atlases ship with separate four-frame effects and complete body rows', () => {
  function checkGrid(file: string, cols: number, rows: number) {
    const data = readFileSync('public/assets/hd-pixel/' + file);
    assert.equal(data.toString('ascii', 1, 4), 'PNG', file);
    assert.equal(data.readUInt32BE(16), cols * 256, file);
    assert.equal(data.readUInt32BE(20), rows * 256, file);
    assert.equal(data[25], 6, 'RGBA ' + file);
  }
  for (const [role, file] of Object.entries(fighters)) checkGrid(file, 4, role === 'mpus' ? 2 : 6);
  checkGrid(props.items, 3, 2);
  assert.equal(new Set(Object.values(effects)).size, 10);
  for (const file of Object.values(effects)) checkGrid(file, 4, 1);
});

test('strike, impact, flight, ground rest and recovery select distinct poses', () => {
  const f = new LittleFighterBattle().getHero('joko')!;
  f.state = 'attack';
  f.attackDidHit = false;
  assert.equal(fighterFrame(f), Pose.windup);
  f.stateTimer = 0.14;
  f.attackDidHit = true;
  assert.equal(fighterFrame(f), Pose.jab);
  f.finisher = true;
  assert.equal(fighterFrame(f), Pose.kick);
  f.state = 'knockdown';
  f.stateTimer = 0.9;
  f.y = 35;
  assert.equal(fighterFrame(f), Pose.fall);
  f.y = 0;
  assert.equal(fighterFrame(f), Pose.floor);
  f.stateTimer = 0.1;
  assert.equal(fighterFrame(f), Pose.rise);
});

test('a knockdown interrupts the wind-up without launching a hidden projectile', () => {
  const b = new LittleFighterBattle();
  const hero = b.getHero('joko')!;
  b.fighters = [hero];
  b.items = [];
  hero.heldItem = { kind: 'peti', durability: 1, maxDurability: 1 };
  hero.state = 'throwing';
  hero.stateTimer = 0.3;
  b.step(0.04);
  assert.equal(fighterFrame(hero), Pose.overhead);
  hero.state = 'knockdown';
  hero.stateTimer = 0.5;
  for (let i = 0; i < 8; i++) b.step(0.05);
  assert.equal(hero.heldItem, undefined);
  assert.equal(b.projectiles.length, 0);
  assert.equal(b.items.filter(item => item.kind === 'peti').length, 1);
});

test('named supports stay unique across waves, reinforcements, gifts, viewers and timed revival', () => {
  const b = new LittleFighterBattle();
  const supports = ['darmi', 'laras', 'mpus'];
  for (const role of supports) {
    const f = b.fighters.find(a => a.role === role)!;
    assert.ok(f?.immortal && !f.isBoss && !f.isViewer);
    b.applyDamage(f, f.maxHp);
    assert.equal(f.state, 'downed');
    assert.equal(f.downedTimer, 30);
    assert.equal(f.hp, 0);
  }
  b.onGift('squad', 'Donut', 30, 'joko');
  b.onGift('cat', 'Corgi', 50, 'joko');
  b.castJokoMurkaRakyat();
  assert.equal(b.castMpusCakarKilat(true), false);
  assert.equal(b.getSiMpus()!.state, 'downed');
  b.activeCutin = undefined;
  for (let i = 0; i < 25; i++) b.joinViewer('new' + i, 'joko', { spotlight: false });
  const unique = () => {
    for (const role of supports) assert.equal(b.fighters.filter(f => f.role === role).length, 1, role);
    assert.ok(b.fighters.every(f => !f.isViewer || !supports.includes(f.role)));
  };
  unique();
  b.autoCrowd = false;
  const original = b.fighters.filter(f => supports.includes(f.role));
  b.fighters = [...original];
  for (let i = 0; i < 605; i++) {
    b.step(0.05);
    unique();
    b.fighters = [...original];
  }
  for (const f of original) {
    assert.ok(f.hp === f.maxHp && f.state !== 'downed');
    assert.deepEqual(f.skillCooldowns, {});
    b.applyDamage(f, f.maxHp);
    assert.equal(f.downedTimer, 60);
  }
  b.spawnWave(2);
  unique();
});

test('main rivals cross lanes and ignore nearby NPCs, loot and bases, then re-lock after revival', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const j = b.getHero('joko')!;
  const s = b.getHero('sura')!;
  const npc = b.fighters.find(f => f.role === 'preman')!;
  b.fighters = [j, s, npc];
  b.items = [];
  j.x = b.gateBase.x;
  j.z = ARENA.maxZ;
  s.x = b.riceBase.x;
  s.z = ARENA.minZ;
  npc.x = j.x - 80;
  npc.z = j.z;
  npc.state = 'stunned';
  npc.stateTimer = 50;
  j.targetId = npc.id;
  j.targetLockTimer = 99;
  b.spawnGroundItem('batu', j.x + 120, j.z).y = 0;
  b.step(0.05);
  assert.equal(j.targetId, s.id);
  assert.equal(s.targetId, j.id);
  assert.ok(j.x < b.gateBase.x && s.x > b.riceBase.x);
  for (let i = 0; i < 280; i++) {
    b.step(0.05);
    b.fighters = [j, s, npc];
    if (Math.abs(j.x - s.x) <= 124 && Math.abs(j.z - s.z) <= 48) break;
  }
  assert.ok(Math.abs(j.x - s.x) <= 124 && Math.abs(j.z - s.z) <= 48);
  assert.equal(npc.hp, npc.maxHp);
  assert.equal(b.gateBase.hp, b.gateBase.maxHp);
  s.ragaAbadiTimer = 0;
  b.applyDamage(s, s.maxHp);
  b.hitStop = 0;
  j.state = 'idle';
  j.skillCooldowns = { tirtaSuci: 99, hantamanBaja: 99 };
  b.step(0.05);
  assert.equal(j.targetId, npc.id);
  s.downedTimer = 0.01;
  s.y = s.vy = 0;
  b.step(0.05);
  b.step(0.05);
  assert.equal(j.targetId, s.id);
});

test('Raga Abadi blocks hits and Renggut Sukma reports only HP actually restored', () => {
  const b = new LittleFighterBattle();
  const j = b.getHero('joko')!;
  const s = b.getHero('sura')!;
  b.fighters = [s, j];
  b.castSuraRagaAbadi(true);
  b.applyDamage(s, 10);
  b.applyDamage(s, 20);
  assert.deepEqual(b.texts.map(t => t.text), ['BLOCKED']);
  s.hp -= 7;
  j.x = s.x - 95;
  b.castSuraRenggutSukma(true);
  b.activeCutin = undefined;
  b.step(0.05);
  assert.equal(s.hp, s.maxHp);
  assert.ok(b.texts.some(t => t.text === 'LIFESTEAL +7 HP'));
  assert.ok(s.healTimer > 0);
});

test('Tirta Suci gives nearby injured allies personal heal pulses, without per-frame spam', () => {
  const b = new LittleFighterBattle();
  const j = b.getHero('joko')!;
  const allies = b.fighters.filter(f => f.team === 'joko' && !f.isBoss);
  const [a, full, far, down] = allies;
  b.fighters = [j, ...allies];
  for (const f of allies) {
    f.x = j.x + 50;
    f.z = j.z;
    f.state = 'stunned';
    f.stateTimer = 5;
  }
  a.hp -= 30;
  far.x = j.x + 350;
  far.hp -= 30;
  down.state = 'downed';
  down.downedTimer = 30;
  down.hp = 0;
  b.castJokoTirtaSuci(true);
  b.activeCutin = undefined;
  for (let i = 0; i < 20; i++) b.step(0.05);
  assert.equal(a.hp, a.maxHp - 20);
  assert.ok(a.healTimer > 0);
  assert.equal(far.hp, far.maxHp - 30);
  for (const f of [j, full, far, down]) assert.equal(f.healTimer, 0);
  assert.equal(b.texts.filter(t => t.text === '+10 HP').length, 0, 'Tirta Suci heals via clean visual pulse without +10 HP text spam');
});

test('Auto-reinforcement spawns 1 Preman when Kubu Preman is outnumbered for 15 consecutive seconds', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  // Make Kubu Joko outnumber Kubu Preman (6 Joko vs 5 Sura — both above periodic minimum so only 15s outnumbered timer triggers)
  b.joinViewer('w1', 'joko', { team: 'joko', spotlight: false });
  b.joinViewer('w2', 'joko', { team: 'joko', spotlight: false });
  b.joinViewer('w3', 'joko', { team: 'joko', spotlight: false });
  b.joinViewer('p1', 'preman', { team: 'sura', spotlight: false });
  b.joinViewer('p2', 'preman', { team: 'sura', spotlight: false });
  for (const f of b.fighters) {
    f.state = 'stunned';
    f.stateTimer = 25;
  }
  const suraBefore = b.livingByTeam('sura').length;
  assert.ok(suraBefore < b.livingByTeam('joko').length, 'Preman team starts outnumbered');

  // Step 14.5 seconds -> not spawned yet
  for (let i = 0; i < 290; i++) b.step(0.05);
  assert.equal(b.livingByTeam('sura').length, suraBefore, 'Does not spawn before 15s outnumbered');

  // Step past 15.0 seconds -> 2 extra Preman spawn from Gerbang Pasar!
  for (let i = 0; i < 15; i++) b.step(0.05);
  assert.equal(b.livingByTeam('sura').length, suraBefore + 2, 'Spawns 2 Preman after 15s outnumbered');
});

test('Bang Sura Passive: every 4th strike deals guaranteed Crit (+100% ATK) with 75% Lifesteal', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const sura = b.getHero('sura')!;
  const dummy = b.joinViewer('dummy_passive', 'joko', { team: 'joko', spotlight: false });
  dummy.maxHp = 1000;
  dummy.hp = 1000;
  dummy.x = 1500;
  dummy.z = 1000;
  sura.x = 1580;
  sura.z = 1000;
  sura.facing = -1;
  sura.hp = 500;
  sura.passiveHitCount = 3; // Next hit is the 4th strike!
  b.fighters = [sura, dummy];
  b.items = [];

  sura.state = 'attack';
  sura.stateTimer = 0.16;
  sura.attackDidHit = false;
  b.step(0.02);

  // 36 ATK * 2.0 (+100% ATK) = 72 damage; 75% lifesteal = 54 HP healed!
  assert.equal(dummy.hp, 1000 - 72, '4th strike deals guaranteed +100% ATK (72 dmg in R1)');
  assert.equal(sura.hp, 500 + 54, '4th strike restores 75% of dealt damage (54 HP) as lifesteal');
  assert.equal(sura.passiveHitCount, 0, 'Passive counter resets to 0 after 4th strike');
  assert.ok(sura.disengageTimer >= 0.8, 'Fighter steps back after knocking down an enemy instead of camping wake-up');
  assert.ok(sura.breatherTimer >= 0.5, 'Fighter pauses briefly after stepping back');
});

test('Base-Defense Rally Skills: Titah Ketua triggers every 30% Gate HP loss & Murka Rakyat every 40% Rice HP loss', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  for (const f of b.fighters) {
    f.state = 'stunned';
    f.stateTimer = 20;
  }

  // 1. Gerbang Pasar drops 30% (to 70% HP) -> Bang Sura activates Titah Ketua, spawning Preman = Joko living count!
  const jokoLiving = b.livingByTeam('joko').length;
  const suraBefore = b.livingByTeam('sura').length;
  b.gateBase.hp = Math.floor(b.gateBase.maxHp * 0.7);
  b.step(0.05);
  assert.equal(b.activeCutin?.skillName, 'TITAH KETUA', 'Titah Ketua triggers right-corner cut-in at 70% Gate HP');
  assert.equal(b.activeCutin?.team, 'sura');
  assert.equal(b.livingByTeam('sura').length, suraBefore + jokoLiving, 'Titah Ketua spawns Preman equal to Kubu Joko count');

  // Staying at 65% does NOT re-trigger Titah Ketua
  b.activeCutin = undefined;
  b.gateBase.hp = Math.floor(b.gateBase.maxHp * 0.65);
  b.step(0.05);
  assert.equal(b.activeCutin, undefined, 'Does not re-trigger before next 30% threshold (40%)');

  // 2. Gudang Beras drops 40% (to 60% HP) -> Joko activates Murka Rakyat, spawning Warga/Pedagang = Sura living count!
  const suraLivingNow = b.livingByTeam('sura').length;
  const jokoBefore = b.livingByTeam('joko').length;
  b.riceBase.hp = Math.floor(b.riceBase.maxHp * 0.6);
  b.step(0.05);
  assert.equal(b.activeCutin?.skillName, 'MURKA RAKYAT', 'Murka Rakyat triggers left-corner cut-in at 60% Rice HP');
  assert.equal(b.activeCutin?.team, 'joko');
  assert.equal(b.livingByTeam('joko').length, jokoBefore + suraLivingNow, 'Murka Rakyat spawns allies equal to Kubu Preman count');
});

test('Big-Gift Guardian Mbah Karto: one-shot summon (no self-revive) with 3 signature skills including 5s AoE Root', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  assert.equal(b.getMbahKarto(), undefined, 'Mbah Karto is NOT present before a Big Gift');

  // Big Gift (>= 100 coins) summons Mbah Karto
  b.onGift('sultan_karto', 'Corgi', 100, 'joko');
  const karto = b.getMbahKarto()!;
  assert.ok(karto, 'Big Gift summons Mbah Karto');
  assert.equal(karto.immortal, false, 'Mbah Karto cannot self-revive');
  assert.equal(karto.name, 'MBAH KARTO');

  const joko = b.getHero('joko')!;
  const enemy = b.joinViewer('preman_terikat', 'preman', { team: 'sura', spotlight: false });
  karto.x = 1500;
  karto.z = 1000;
  joko.x = 1550;
  joko.z = 1000;
  joko.hp = 400;
  joko.state = 'stunned';
  joko.stateTimer = 3;
  enemy.maxHp = 500;
  enemy.hp = 500;
  enemy.x = 1650;
  enemy.z = 1000;
  b.fighters = [karto, joko, enemy];

  // Skill 1: Doa Sesepuh -> +25% HP & cleanses stun (CD 35s)
  assert.equal(b.castKartoDoaSesepuh(true), true);
  assert.equal(karto.skillCooldowns.doaSesepuh, 35);
  assert.equal(joko.state, 'idle', 'Doa Sesepuh cleanses stun from allies');
  assert.equal(joko.hp, 400 + Math.round(joko.maxHp * 0.25), 'Doa Sesepuh heals +25% maxHp');

  // Skill 2: Hentakan Tongkat -> 160% ATK AoE + 1.5s Knockdown (CD 25s)
  karto.state = 'idle';
  assert.equal(b.castKartoHentakanTongkat(true), true);
  assert.equal(karto.skillCooldowns.hentakanTongkat, 25);
  assert.equal(enemy.hp, 500 - Math.round(karto.atk * 1.6), 'Hentakan Tongkat deals 160% effective ATK');
  assert.equal(enemy.state, 'knockdown');
  assert.equal(enemy.stateTimer, 1.5);

  // Skill 3: Tanah Leluhur -> binds enemies within 280px for 5.0 seconds so they cannot walk (CD 45s)
  enemy.state = 'idle';
  enemy.y = 0;
  enemy.vy = 0;
  karto.state = 'idle';
  assert.equal(b.castKartoTanahLeluhur(true), true);
  assert.equal(karto.skillCooldowns.tanahLeluhur, 45);
  assert.equal(b.activeCutin?.skillName, 'TANAH LELUHUR');
  assert.equal(b.activeCutin?.portraitRole, 'karto');
  assert.equal(enemy.rootTimer, 5, 'Tanah Leluhur roots nearby enemies for 5 seconds');

  // Rooted enemy cannot walk away even when stepping
  b.activeCutin = undefined;
  const rootedX = enemy.x;
  karto.x = 1200; // move Karto out of melee reach so enemy wants to walk toward him
  joko.x = 1200;
  for (let i = 0; i < 10; i++) b.step(0.05);
  assert.equal(enemy.x, rootedX, 'Rooted enemy cannot move horizontally while bound');

  // When Mbah Karto HP reaches 0, he enters KO (NOT downed/revivable!)
  b.applyDamage(karto, karto.maxHp);
  assert.equal(karto.state, 'ko', 'Mbah Karto is KO on death and must be re-summoned via Big Gift');
});

test('Gift-Only Summon Si Mpus: absent from Pasar Solo start, pure cat-language dialogue, 3 skills, no self-revive', () => {
  const b = new LittleFighterBattle('gift');
  b.autoCrowd = false;
  assert.equal(b.getSiMpus(), undefined, 'Si Mpus is NOT in Pasar Solo before being summoned by Gift');

  // Gift >= 50 coins summons Si Mpus
  b.onGift('cat_lover', 'Corgi', 50, 'joko');
  const mpus = b.getSiMpus()!;
  assert.ok(mpus, 'Gift summons Si Oyen');
  assert.equal(mpus.name, 'SI OYEN');
  assert.equal(mpus.immortal, false, 'Si Oyen cannot self-revive');
  assert.equal(b.activeCutin?.portraitRole, 'mpus');
  assert.ok(/(meo|mrr|nya|hss|purr|grr)/i.test(b.activeCutin!.dialogue), 'Si Mpus speaks strictly cat language');

  const joko = b.getHero('joko')!;
  const preman = b.joinViewer('korban_cakar', 'preman', { team: 'sura', spotlight: false });
  mpus.x = 1500;
  mpus.z = 1000;
  joko.x = 1540;
  joko.z = 1000;
  joko.hp = 500;
  preman.maxHp = 500;
  preman.hp = 500;
  preman.x = 1620;
  preman.z = 1000;
  b.fighters = [mpus, joko, preman];

  // Skill 1: Cakar Kilat (180% ATK + knockdown)
  assert.equal(b.castMpusCakarKilat(true), true);
  assert.equal(mpus.skillCooldowns.cakarKilat, 20);
  assert.equal(preman.hp, 500 - Math.round(mpus.atk * 1.8));

  // Skill 2: Meong Pemikat (2.5s AoE Stun)
  preman.state = 'idle';
  mpus.state = 'idle';
  assert.equal(b.castMpusMeongPemikat(true), true);
  assert.equal(mpus.skillCooldowns.meongPemikat, 30);
  assert.equal(preman.state, 'stunned');
  assert.equal(preman.stateTimer, 2.5);

  // Skill 3: Semangat Oyen (+55% Move & Attack Speed Frenzy 10s, NO heal)
  mpus.state = 'idle';
  assert.equal(b.castMpusSemangatOyen(true), true);
  assert.equal(mpus.skillCooldowns.semangatOyen, 35);
  assert.equal(joko.oyenFrenzyTimer, 10);
  assert.equal(joko.hp, 500, 'Semangat Oyen does not heal HP (pure speed & attack speed buff)');

  // KO on death (cannot self-revive)
  b.applyDamage(mpus, mpus.maxHp);
  assert.equal(mpus.state, 'ko', 'Si Mpus enters KO on death without self-revive');
});

test('a knockdown settles even at 20 fps and the main fighter resumes the duel', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const j = b.getHero('joko')!;
  const s = b.getHero('sura')!;
  j.state = 'stunned';
  j.stateTimer = 8;
  b.items = [];
  b.fighters = [j, s];
  // A low rebound left after slow motion ends must not gain energy at 50 ms steps.
  b.applyDamage(s, 10, { knockVy: 94, cc: { type: 'knockdown', duration: 1.5 } });
  for (let i = 0; i < 70; i++) b.step(0.05);
  assert.equal(s.y, 0);
  assert.equal(s.vy, 0);
  assert.notEqual(s.state, 'knockdown');
  assert.equal(s.targetId, j.id);
});

test('additional main characters pair by roster and ordinary hits only reach their rival', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const j = b.getHero('joko')!;
  const s = b.getHero('sura')!;
  const j2 = { ...j, id: 'j2', x: 600 };
  const s2 = { ...s, id: 's2', x: 2600 };
  const npc = b.fighters.find(f => f.role === 'preman')!;
  s.x = npc.x = j.x + 100;
  npc.z = s.z = j.z;
  j.state = 'attack';
  j.stateTimer = 0.1;
  b.fighters = [j, npc, s, j2, s2];
  b.step(0.05);
  assert.deepEqual([j.targetId, s.targetId, j2.targetId, s2.targetId], [s.id, j.id, s2.id, j2.id]);
  assert.equal(npc.hp, npc.maxHp);
  assert.ok(s.hp < s.maxHp);
});

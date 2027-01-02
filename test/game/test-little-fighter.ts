import { readFileSync } from 'node:fs';
import { effects, fighters, fighterFrame, Pose, props } from '../../src/little-fighter/animation';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LittleFighterBattle } from '../../src/little-fighter/combat';
import { ARENA, ARENA_TITLE, baseDamageStage } from '../../src/little-fighter/types';

test('base damage stages use remaining HP, including exact boundaries in later rounds', () => {
  for (const maxHp of [8400, 9800]) {
    const stage = (hp: number) => baseDamageStage({ hp, maxHp });
    assert.equal(stage(maxHp), 0);
    for (const [fraction, frame] of [[0.75, 1], [0.5, 2], [0.25, 3]]) {
      assert.equal(stage(maxHp * fraction + 1), frame - 1);
      assert.equal(stage(maxHp * fraction), frame);
    }
    assert.equal(stage(0), 3);
  }
});

test('both bases collapse on damage transitions only and recover with gifts and round reset', () => {
  for (const team of ['joko', 'sura'] as const) {
    const b = new LittleFighterBattle();
    const base = team === 'joko' ? b.riceBase : b.gateBase;
    const attacker = b.joinViewer('Test', '', { team: team === 'joko' ? 'sura' : 'joko' });
    b.fighters = [attacker];
    attacker.x = base.x;
    attacker.z = base.z;
    base.hp = base.maxHp / 4 + 1;
    b['resolveStrike'](attacker, false);
    assert.equal(baseDamageStage(base), 3);
    b['resolveStrike'](attacker, false);
    assert.ok(base.collapseTimer > 0);
    assert.equal(b.soundEvents.filter(s => s === 'baseCollapse').length, 1);
    assert.ok(b.soundEvents.includes('baseHit'));
    b.onGift('Test2', 'Donut', 30, team);
    assert.equal(baseDamageStage(base), 2);
    assert.equal(base.collapseTimer, 0);
    base.hp = 0;
    b.step(0.05);
    b.startNextRoundNow();
    assert.equal(b.wave, 2);
    assert.equal(baseDamageStage(b.riceBase), 0);
    assert.equal(baseDamageStage(b.gateBase), 0);
  }
});

test('collapse settles without repeated hits and likes can restore the granary silently', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const attacker = b.joinViewer('Test', 'preman');
  b.fighters = [attacker];
  attacker.x = b.riceBase.x;
  attacker.z = b.riceBase.z;
  b.riceBase.hp = b.riceBase.maxHp * 0.75 + 1;
  b['resolveStrike'](attacker, false);
  assert.equal(baseDamageStage(b.riceBase), 1);
  assert.ok(b.riceBase.collapseTimer > 0);
  assert.equal(b.gateBase.collapseTimer, 0);
  b.fighters = [];
  for (let i = 0; i < 20; i++) b.step(0.05);
  assert.equal(b.riceBase.collapseTimer, 0);
  b.onLike('Test3', 35);
  assert.equal(baseDamageStage(b.riceBase), 0);
  assert.equal(b.soundEvents.filter(s => s === 'baseCollapse').length, 1);
});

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

test('Gotong Royong Gift Meter (60-pt cycle): symmetric 10/20/30/60 milestones, 1580 HP / 90 ATK / 4 units / 168 repair in R1, and recognition-only 99/500/1000', () => {
  for (const team of ['joko', 'sura'] as const) {
    const battle = new LittleFighterBattle();
    battle.autoCrowd = false;
    const base = team === 'joko' ? battle.riceBase : battle.gateBase;
    base.hp = base.maxHp - 500;

    battle.handleChatComment('pendukung_1', team === 'joko' ? 'joko' : 'preman');
    const afterChatIds = new Set(battle.fighters.map(f => f.id));
    battle.onGift({
      username: 'pendukung_1',
      giftName: 'Doughnut',
      diamondCount: 30,
      repeatCount: 2,
      totalDiamonds: 60,
      giftType: 1,
      repeatEnd: true,
      eventId: `cycle_${team}_60`,
    });

    // Exact R1 target per 60 pts: 4 new units, 1580 HP, 90 ATK, 168 HP base repair
    assert.equal(base.hp, base.maxHp - 500 + 168, `${team}: milestone 10 repairs exactly 2% maxHp (168 HP)`);
    const spawned = battle.fighters.filter(f => !afterChatIds.has(f.id));
    assert.equal(spawned.length, 4, `${team}: 60 pts spawns 4 units (2 squad + 2 unique summons)`);
    const totalHp = spawned.reduce((s, f) => s + f.maxHp, 0);
    const totalAtk = spawned.reduce((s, f) => s + f.atk, 0);
    assert.equal(totalHp, 1580, `${team}: total new unit HP is 1580`);
    assert.equal(totalAtk, 90, `${team}: total new unit ATK is 90`);
    assert.ok(spawned.every(f => f.team === team));
    assert.equal(battle.giftMeters[team].points, 0, 'meter resets to 0 after 60');
    assert.equal(battle.giftMeters[team].cooldownTimer, 30, 'starts 30s team cooldown after 60');
  }

  // Recognition-only high tiers (99 / 500 / 1000): no extra combat power, no hero revive, no sultanTimer invulnerability
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  const joko = b.getHero('joko')!;
  joko.state = 'downed';
  joko.hp = 0;
  joko.downedTimer = 25;
  b.handleChatComment('sup_99', 'joko');
  b.handleChatComment('spot_500', 'joko');
  b.handleChatComment('sultan_1000', 'joko');
  b.onGift('sup_99', 'Hat and Mustache', 99);
  b.onGift('spot_500', 'Money Gun', 500);
  b.onGift('sultan_1000', 'Galaxy', 1000);
  assert.equal(joko.state, 'downed', 'High-tier gifts do NOT auto-revive downed hero');
  const sultanFighter = b.fighters.find(f => f.ownerId === '@sultan_1000')!;
  assert.equal(sultanFighter.sultanTimer, 0, '1000-coin Sultan is recognition-only with zero combat invulnerability');
  assert.equal(b.getAccountRecognition('@sup_99'), 'supporter');
  assert.equal(b.getAccountRecognition('@spot_500'), 'spotlight');
  assert.equal(b.getAccountRecognition('@sultan_1000'), 'sultan');
  assert.equal(b.getTopDonorId(), '@sultan_1000');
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

test('Bandit belongs to Sura at 30 meter pts, has 3 signature skills (Tebasan Kilat, Gertak Pasar, Serbu), heals 25% if alive, and respawns after KO', () => {
  const b = new LittleFighterBattle('lobby');
  const bandits = () => b.livingByTeam('sura').filter(f => f.role === 'bandit');
  b.handleChatComment('Mira', 'sura');
  b.onGift('Mira', 'Doughnut', 30);
  assert.equal(b.fighters.length, 0, 'lobby queues contribution without spawning early');
  b.startNextRoundNow();
  assert.equal(bandits().length, 1);
  const first = bandits()[0];
  assert.equal(first.maxHp, 520);
  assert.equal(first.atk, 26);
  assert.ok(!first.immortal && !first.isBoss && !first.isViewer);

  const sura = b.getHero('sura')!;
  const joko = b.getHero('joko')!;
  first.x = 1500; first.z = 1000;
  sura.x = 1540; sura.z = 1000;
  joko.x = 1580; joko.z = 1000;
  joko.hp = 500;
  b.fighters = [first, sura, joko];

  // Skill 1: Tebasan Kilat (180% ATK + 1.0s knockdown, CD 20s)
  assert.equal(b.activeCutin?.portraitRole, 'bandit');
  assert.equal(b.activeCutin?.portraitFrame, 0);
  assert.equal(b.castBanditTebasanKilat(true), true);
  assert.equal(b.activeCutin?.portraitRole, 'bandit');
  assert.equal(b.activeCutin?.portraitFrame, 1);
  assert.equal(fighterFrame(first), 24);
  assert.ok(b.sparks.some(s => s.effect === 'slash'));
  assert.ok(b.soundEvents.includes('skillSlash'));
  assert.equal(first.skillCooldowns.tebasanKilat, 20);
  assert.equal(joko.hp, 500 - Math.round(first.atk * 1.8));
  assert.equal(joko.state, 'knockdown');

  // Skill 2: Gertak Pasar (2.5s AoE Stun, CD 30s)
  joko.state = 'idle';
  first.state = 'idle';
  assert.equal(b.castBanditGertakPasar(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 2);
  assert.equal(fighterFrame(first), 26);
  assert.ok(b.sparks.some(s => s.effect === 'roar'));
  assert.ok(b.soundEvents.includes('skillRoar'));
  assert.equal(first.skillCooldowns.gertakPasar, 30);
  assert.equal(joko.state, 'stunned');
  assert.equal(joko.stateTimer, 2.5);

  // Skill 3: Serbu (+55% speed for Sura allies only, NO bonus hit damage, CD 35s)
  first.state = 'idle';
  assert.equal(b.castBanditSerbu(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 3);
  assert.equal(fighterFrame(first), 28);
  assert.equal(first.skillCooldowns.serbu, 35);
  assert.equal(sura.oyenFrenzyTimer, 10);
  assert.equal(joko.oyenFrenzyTimer, 0, 'Serbu never buffs Joko team');
  assert.equal(b.getEffectiveAtk(sura), sura.atk, 'Serbu adds zero hit damage');

  // Re-triggering 30 while Bandit is alive queues the next summon (no duplicate, no instant heal)
  first.hp = 100;
  assert.equal(first.sponsorName, '@Mira');
  b.giftMeters.sura.points = 0;
  b.giftMeters.sura.cooldownTimer = 0;
  b.giftMeters.sura.pendingPoints = 0;
  b.onGift('SecondSponsor', 'Doughnut', 30, 'sura');
  assert.equal(bandits().length, 1);
  assert.equal(first.hp, 100, 'active Bandit is not healed when another sponsor queues a summon');
  assert.equal(b.summonQueues.bandit.length, 1);
  assert.equal(b.summonQueues.bandit[0].sponsorName, '@SecondSponsor');

  // After KO, queued sponsor's Bandit spawns automatically on next tick!
  b.applyDamage(first, first.maxHp + 1);
  assert.equal(bandits().length, 0);
  b.step(0.05);
  assert.equal(bandits().length, 1);
  assert.notEqual(bandits()[0].id, first.id);
  assert.equal(bandits()[0].sponsorName, '@SecondSponsor');
  assert.equal(b.summonQueues.bandit.length, 0);
  b.reset();
  b.startNextRoundNow();
  assert.equal(bandits().length, 0);
});

test('The market duel keeps the master story Act I across successive arena rounds', () => {
  const master = readFileSync('docs/REELS_MASTER_STORY_BIBLE.md', 'utf8');
  assert.ok(master.includes('# ' + ARENA_TITLE.series));
  assert.ok(master.includes('## ' + ARENA_TITLE.act + ' — ' + ARENA_TITLE.title));
  assert.equal(ARENA_TITLE.translation, 'Anak yang Dilupakan');
  const b = new LittleFighterBattle('lobby');
  b.startNextRoundNow();
  assert.equal(b.bannerText, 'RONDE 1  •  JOKO ⚔ SURA');
  b.gateBase.hp = 0;
  b.step(0.05);
  b.startNextRoundNow();
  assert.equal(b.bannerText, 'RONDE 2  •  JOKO ⚔ SURA');
});

test('Sura uses the short arena name and NPCs speak in turn without repeating gifts or raw chat', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  assert.equal(b.getHero('sura')?.name, 'SURA');
  b.handleChatComment('Roni', 'joko RAHASIA');
  b.onGift('Roni', 'Rose', 1);
  const npc = b.fighters.find(f => f.ownerId === '@roni')!;
  b.fighters = [npc];
  b.items = [];
  b.bannerTimer = 0;
  npc.x = 1620;
  b.setManualCameraCenter(1620, 20);
  for (let i = 0; i < 80 && !b.speech; i++) b.step(0.05);
  assert.equal(b.speech?.speaker, npc);
  const first = b.speech!.text;
  assert.doesNotMatch(first, /Rose|RAHASIA|@roni/i);
  assert.ok(first.length <= 26);
  b.triggerSkillCutin('sura', 'Raga Abadi', 'ragaAbadi', '#ff9494');
  assert.equal(b.activeCutin?.heroName, 'SURA');
  assert.equal(b.speech, undefined);
  b.activeCutin = undefined;
  b.fighters = [];
  b.setManualCameraCenter(1620, 10);
  for (let i = 0; i < 40; i++) b.step(0.05);
  assert.equal(b.speech, undefined);
  b.reset();
  assert.equal(b.speech, undefined);
});

test('Opening accepts chat and lobby gifts for five minutes, then starts round one once with symmetric gift processing', () => {
  const b = new LittleFighterBattle('lobby');
  assert.equal(b.intermissionTimer, 300);
  b.handleChatComment('Ani', 'joko');
  b.handleChatComment('@ani', 'preman');
  b.handleChatComment('Bayu', 'joko');
  b.onGift('Bayu', 'Hand Hearts', 50);
  b.onGift('Ani', 'Hand Hearts', 50);
  b.onLike('Cici', 15);
  b.step(299.75);
  assert.equal(b.wave, 0);
  assert.equal(b.elapsed, 0);
  assert.equal(b.fighters.length, 0);
  assert.equal(b.nextRoundQueue.length, 2);
  b.step(0.25);
  b.startNextRoundNow();
  assert.equal(b.wave, 1);
  assert.equal(b.fighters.find(f => f.ownerId === '@ani')?.team, 'sura');
  assert.equal(b.fighters.find(f => f.ownerId === '@bayu')?.team, 'joko');
  assert.ok(b.getSiMpus(), 'Joko 50-pt lobby gift summons Oyen when round starts');
  assert.ok(b.getBandit(), 'Sura 50-pt lobby gift summons Bandit when round starts');
  b.reset();
  assert.equal(b.intermissionTimer, 300);
  assert.equal(b.wave, 0);
  b.startNextRoundNow();
  assert.equal(b.wave, 1);
  assert.equal(b.items.length, 3);
});

test('Full teams let queued viewers enter in order as slots become available', () => {
  const b = new LittleFighterBattle('lobby');
  for (let i = 0; i < 12; i++) b.handleChatComment('user' + i, 'joko');
  b.handleChatComment('other', 'preman');
  b.startNextRoundNow();
  assert.equal(b.nextRoundQueue.length, 3);
  assert.ok(b.fighters.some(f => f.ownerId === '@other'));
  b.handleChatComment('user11', 'joko');
  b.handleChatComment('user12', 'joko');
  assert.equal(b.nextRoundQueue.length, 4);
  assert.ok(b.livingByTeam('joko').some(f => f.ownerId === '@user0'));
  b.fighters.find(f => f.ownerId === '@user0')!.state = 'ko';
  b.step(0.02);
  assert.ok(b.fighters.some(f => f.ownerId === '@user9'));
  assert.equal(b.nextRoundQueue[0].ownerId, '@user10');
});

test('Top five counts only real enemy HP lost per viewer across KO, freezes on victory and resets next round', () => {
  const b = new LittleFighterBattle();
  const joko = b.getHero('joko')!;
  const sura = b.getHero('sura')!;
  const attacker = b.joinViewer('Rina');
  sura.ragaAbadiTimer = 1;
  b.applyDamage(sura, 999, { attacker });
  sura.ragaAbadiTimer = 0;
  b.applyDamage(sura, 30, { attacker });
  b.applyDamage(sura, 100, { attacker: joko });
  b.applyDamage(sura, 100, { attacker: b.joinViewer('Bot', '', { demo: true }) });
  b.applyDamage(joko, 100, { attacker });
  attacker.state = 'ko';
  const again = b.joinViewer('@rina');
  const npc = b.fighters.find(f => f.role === 'preman')!;
  npc.hp = 11;
  b.applyDamage(npc, 1000, { attacker: again });
  for (const dmg of [15, 37, 9, 28, 20]) {
    b.applyDamage(joko, dmg, { attacker: b.joinViewer('p' + dmg, 'preman') });
  }
  b.gateBase.hp = 0;
  for (let i = 0; i < 5 && !b.intermissionTimer; i++) b.step(0.05);
  assert.deepEqual(b.lastRoundDamage.map(d => d.damage), [41, 37, 28, 20, 15]);
  assert.equal(b.lastRoundDamage[0].name, '@Rina');
  b.handleChatComment('Rina', 'preman');
  b.step(120);
  assert.equal(b.lastRoundDamage.length, 0);
  assert.equal(b.fighters.find(f => f.ownerId === '@rina')?.team, 'sura');
  b.riceBase.hp = 0;
  b.step(0.01);
  assert.deepEqual(b.lastRoundDamage, []);
});

test('Viewer base hits credit only remaining base HP', () => {
  const b = new LittleFighterBattle();
  const attacker = b.joinViewer('Adi');
  attacker.x = b.gateBase.x;
  b.fighters = [attacker];
  b.gateBase.hp = 4;
  b['resolveStrike'](attacker, false);
  b.step(0.05);
  assert.equal(b.lastRoundDamage[0].damage, 4);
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
  function checkGrid(file: string, cols: number, rows: number, cell = 256) {
    const data = readFileSync('public/assets/hd-pixel/' + file);
    assert.equal(data.toString('ascii', 1, 4), 'PNG', file);
    assert.equal(data.readUInt32BE(16), cols * cell, file);
    assert.equal(data.readUInt32BE(20), rows * cell, file);
    assert.equal(data[25], 6, 'RGBA ' + file);
  }
  for (const [role, file] of Object.entries(fighters))
    checkGrid(file, 4, role === 'mpus' ? 4 : role === 'karto' || role === 'bandit' || role === 'penjudi' ? 8 : 6);
  assert.match(readFileSync('public/assets/hd-pixel/' + props.status, 'utf8'), /viewBox="0 0 48 16"/);
  checkGrid(props.items, 3, 2);
  checkGrid(props.rice, 2, 2, 512);
  checkGrid(props.gate, 2, 2, 512);
  checkGrid(props.karto, 2, 2);
  checkGrid(props.mpus, 2, 2);
  checkGrid(props.bandit, 2, 2);
  checkGrid(props.penjudi, 2, 2);
  assert.equal(new Set(Object.values(effects)).size, 8);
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
  const supports = ['darmi', 'laras'];
  for (const role of supports) {
    const f = b.fighters.find(a => a.role === role)!;
    assert.ok(f?.immortal && !f.isBoss && !f.isViewer);
    b.applyDamage(f, f.maxHp);
    assert.equal(f.state, 'downed');
    assert.equal(f.downedTimer, 30);
    assert.equal(f.hp, 0);
  }
  b.onGift('squad', 'Perfume', 20, 'joko');

  b.castJokoMurkaRakyat();
  assert.equal(b.castMpusCakarKilat(true), false);
  assert.equal(b.getSiMpus(), undefined);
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
  assert.equal(b.activeCutin?.portraitFrame, 0);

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
  assert.equal(b.activeCutin?.portraitFrame, 1);
  assert.equal(fighterFrame(karto), 24);
  assert.equal(karto.skillCooldowns.doaSesepuh, 35);
  assert.equal(joko.state, 'idle', 'Doa Sesepuh cleanses stun from allies');
  assert.equal(joko.hp, 400 + Math.round(joko.maxHp * 0.25), 'Doa Sesepuh heals +25% maxHp');

  // Skill 2: Hentakan Tongkat -> 160% ATK AoE + 1.5s Knockdown (CD 25s)
  karto.state = 'idle';
  assert.equal(b.castKartoHentakanTongkat(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 2);
  assert.equal(fighterFrame(karto), 26);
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
  assert.equal(b.activeCutin?.portraitFrame, 3);
  assert.equal(fighterFrame(karto), 28);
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

test('only eligible Joko gifts summon Karto and Oyen, once each until KO', () => {
  const b = new LittleFighterBattle();
  b.onGift('other', 'Doughnut', 60, 'sura');
  b.onGift('low', 'Perfume', 29, 'joko');
  assert.equal(b.castKartoDoaSesepuh(true), false);
  assert.equal(b.castMpusMeongPemikat(true), false);
  assert.equal(b.getMbahKarto(), undefined);
  assert.equal(b.getSiMpus(), undefined);
  b.onGift('cat', 'Perfume', 1, 'joko');
  const cat = b.getSiMpus()!;
  assert.ok(cat);
  assert.equal(b.getMbahKarto(), undefined);
  b.onGift('elder', 'Doughnut', 30, 'joko');
  b.onGift('again', 'Doughnut', 60, 'joko');
  assert.equal(b.getSiMpus(), cat);
  assert.equal(b.fighters.filter(f => f.role === 'karto').length, 1);
  assert.equal(b.fighters.filter(f => f.role === 'mpus').length, 1);
  b.spawnWave(2);
  assert.equal(b.getMbahKarto(), undefined);
  assert.equal(b.getSiMpus(), undefined);
});

test('Doa Sesepuh marks its area and Semangat Oyen only accelerates nearby living allies', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  b.onGift('test', 'Corgi', 100, 'joko');
  const cat = b.getSiMpus()!;
  const elder = b.getMbahKarto()!;
  const j = b.getHero('joko')!;
  const s = b.getHero('sura')!;
  const far = b.fighters.find(f => f.role === 'laras')!;
  const down = b.fighters.find(f => f.role === 'darmi')!;
  b.fighters = [cat, elder, j, s, far, down];
  for (const ally of b.fighters) {
    ally.x = 1400;
    ally.z = 1050;
  }
  far.x += 281;
  b.applyDamage(down, down.maxHp);
  b.hitStop = 0; // Skip the pause caused by Darmi falling before measuring the cooldown.
  j.hp -= 80;
  b.castKartoDoaSesepuh(true);
  assert.ok(b.sparks.some(p => p.effect === 'blessing' && p.x === elder.x && p.y === elder.z));
  assert.equal(j.hp, j.maxHp);
  assert.ok(j.healTimer > 0);
  assert.equal(elder.healTimer, 0, 'full HP only sees the area effect');
  b.castMpusSemangatOyen(true);
  for (const f of [cat, elder, j]) assert.equal(f.oyenFrenzyTimer, 10);
  for (const f of [far, down, s]) assert.equal(f.oyenFrenzyTimer, 0);
  assert.equal(b.getEffectiveAtk(j), j.atk);
  b.activeCutin = undefined;
  j.attackCooldown = 1;
  b.step(0.05);
  assert.ok(Math.abs(j.attackCooldown - (1 - 0.05 * 1.55)) < 1e-6);
  j.oyenFrenzyTimer = 0.02;
  b.step(0.05);
  assert.equal(j.oyenFrenzyTimer, 0);
  b.applyDamage(elder, elder.maxHp);
  assert.equal(elder.oyenFrenzyTimer, 0);
});

test('injured Oyen ignores drinks and weapons underfoot and attacks instead', () => {
  const b = new LittleFighterBattle();
  b.onGift('cat', 'Corgi', 50, 'joko');
  const cat = b.getSiMpus()!;
  const enemy = b.getHero('sura')!;
  b.fighters = [cat, enemy];
  b.activeCutin = undefined;
  cat.hp = 10;
  cat.attackCooldown = 0;
  cat.skillCooldowns = { cakarKilat: 10, semangatOyen: 10, meongPemikat: 10 };
  enemy.x = cat.x + 72;
  enemy.z = cat.z;
  enemy.state = 'stunned';
  enemy.stateTimer = 5;
  b.items = [];
  for (const k of ['susu','jamu','batu','peti','pentungan','cangkul'] as const)
    b.spawnGroundItem(k, cat.x, cat.z).y = 0;
  for (let i = 0; i < 6; i++) b.step(0.05);
  assert.equal(b.items.length, 6);
  assert.equal(cat.heldItem, undefined);
  assert.equal(cat.drinkKind, undefined);
  assert.ok(enemy.hp < enemy.maxHp);
});

test('Gift-Only Summon Si Mpus: absent from Pasar Solo start, pure cat-language dialogue, 3 skills, no self-revive', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  assert.equal(b.getSiMpus(), undefined, 'Si Mpus is NOT in Pasar Solo before being summoned by Gift');

  // Gift >= 50 coins summons Si Mpus
  b.onGift('cat_lover', 'Corgi', 50, 'joko');
  const mpus = b.getSiMpus()!;
  assert.ok(mpus, 'Gift summons Si Oyen');
  assert.equal(mpus.name, 'SI OYEN');
  assert.equal(b.activeCutin?.portraitFrame, 0);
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
  assert.equal(b.activeCutin?.portraitFrame, 1);
  assert.equal(fighterFrame(mpus), 8);
  assert.equal(mpus.skillCooldowns.cakarKilat, 20);
  assert.equal(preman.hp, 500 - Math.round(mpus.atk * 1.8));

  // Skill 2: Meong Pemikat (2.5s AoE Stun)
  preman.state = 'idle';
  mpus.state = 'idle';
  assert.equal(b.castMpusMeongPemikat(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 2);
  assert.equal(fighterFrame(mpus), 12);
  assert.equal(mpus.skillCooldowns.meongPemikat, 30);
  assert.equal(preman.state, 'stunned');
  assert.equal(preman.stateTimer, 2.5);

  // Skill 3: Semangat Oyen (+55% Move & Attack Speed Frenzy 10s, NO heal)
  mpus.state = 'idle';
  assert.equal(b.castMpusSemangatOyen(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 3);
  assert.equal(fighterFrame(mpus), 14);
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

test('Gift accounting: streak 1,2,3,3(final) counts 3 pts only, deduplicates eventId, and rejects invalid nominals', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  b.handleChatComment('streak_user', 'joko');

  // Intermediate streak updates (giftType=1, repeatEnd=false) are ignored
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 1, totalDiamonds: 1, repeatEnd: false }), false);
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 2, totalDiamonds: 2, repeatEnd: false }), false);
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 3, totalDiamonds: 3, repeatEnd: false }), false);
  assert.equal(b.giftMeters.joko.points, 0);

  // Final streak event counts exactly 3 points
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 3, totalDiamonds: 3, repeatEnd: true, eventId: 'tx_streak_1' }), true);
  assert.equal(b.giftMeters.joko.points, 3);
  assert.equal(b.donors.get('@streak_user')?.totalCoins, 3);

  // Duplicate eventId is ignored
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 3, totalDiamonds: 3, repeatEnd: true, eventId: 'tx_streak_1' }), false);
  assert.equal(b.giftMeters.joko.points, 3);
  assert.equal(b.donors.get('@streak_user')?.totalCoins, 3);

  // Invalid / zero / mismatched totalDiamonds give 0 points
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', diamondCount: 0, repeatCount: 5, totalDiamonds: 0 }), false);
  assert.equal(b.onGift({ username: 'streak_user', giftName: 'Rose', diamondCount: 10, repeatCount: 2, totalDiamonds: 999 }), false);
  assert.equal(b.onGift('streak_user', 'Rose', -5), false);
  assert.equal(b.giftMeters.joko.points, 3);
});

test('Gotong Royong 60-pt cycle equivalence: 60x1, 6x10, 2x30, 59+1, and 1x60 all produce exact 4 units (1580 HP, 90 ATK) and 168 repair', () => {
  const patterns: Array<{ label: string; coins: number[] }> = [
    { label: '60x1', coins: Array(60).fill(1) },
    { label: '6x10', coins: Array(6).fill(10) },
    { label: '2x30', coins: [30, 30] },
    { label: '59+1', coins: [59, 1] },
    { label: '1x60', coins: [60] },
  ];

  for (const { label, coins } of patterns) {
    for (const team of ['joko', 'sura'] as const) {
      const b = new LittleFighterBattle();
      b.autoCrowd = false;
      const base = team === 'joko' ? b.riceBase : b.gateBase;
      base.hp = base.maxHp - 500;
      const initialIds = new Set(b.fighters.map(f => f.id));

      coins.forEach((c, idx) => {
        b.onGift(`donor_${idx}`, 'Doughnut', c, team);
      });

      const added = b.fighters.filter(f => !initialIds.has(f.id));
      assert.equal(added.length, 4, `${label} (${team}): spawns exactly 4 units`);
      assert.equal(added.reduce((s, f) => s + f.maxHp, 0), 1580, `${label} (${team}): total HP 1580`);
      assert.equal(added.reduce((s, f) => s + f.atk, 0), 90, `${label} (${team}): total ATK 90`);
      assert.equal(base.hp, base.maxHp - 500 + 168, `${label} (${team}): repairs 168 HP once`);
      assert.equal(b.giftMeters[team].points, 0);
      assert.equal(b.giftMeters[team].cooldownTimer, 30);
    }
  }
});

test('Per-gift signature effects (ID LIVE tray): Rose troops, Heart Me base/hero heal, Nusantara Coin item drop, and Rosa 10-coin squad+repair', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  b.items = [];
  const joko = b.getHero('joko')!;
  joko.hp = 500;
  b.riceBase.hp = 7000;

  // 1x Rose -> +1 regular troop
  const beforeRose = b.livingByTeam('joko').length;
  b.onGift({ username: 'r1', giftName: 'Rose', diamondCount: 1, repeatCount: 1, totalDiamonds: 1, giftType: 1, repeatEnd: true, teamOverride: 'joko' });
  assert.equal(b.livingByTeam('joko').length, beforeRose + 1, '1x Rose spawns +1 regular troop');

  // 1x Heart Me -> +80 base HP & +35 hero HP
  b.onGift({ username: 'h1', giftName: 'Heart Me', diamondCount: 1, repeatCount: 1, totalDiamonds: 1, giftType: 1, repeatEnd: true, teamOverride: 'joko' });
  assert.equal(b.riceBase.hp, 7080, '1x Heart Me repairs base +80 HP');
  assert.equal(joko.hp, 535, '1x Heart Me heals hero +35 HP');

  // 1x Nusantara Coin -> drops 1 LF2 item
  b.onGift({ username: 'n1', giftName: 'Nusantara Coin', diamondCount: 1, repeatCount: 1, totalDiamonds: 1, giftType: 0, repeatEnd: true, teamOverride: 'joko' });
  assert.equal(b.items.length, 1, '1x Nusantara Coin drops 1 LF2 item');

  // 10x Heart Me -> +450 base HP (+168 from milestone 10 too!) & heals allies
  const before10Heart = b.riceBase.hp;
  const heroBefore10 = joko.hp;
  b.onGift({ username: 'h10', giftName: 'Heart Me', diamondCount: 1, repeatCount: 10, totalDiamonds: 10, giftType: 1, repeatEnd: true, teamOverride: 'joko' });
  assert.ok(b.riceBase.hp >= before10Heart + 450, '10x Heart Me repairs base >= +450 HP');
  assert.equal(joko.hp, heroBefore10 + 60, '10x Heart Me heals living allies +60 HP');
});

test('Unassigned gifts wait 30s without defaulting to Joko; chat resolves them, timeout records donor credit with zero combat effect', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;

  // Unassigned user A sends 30 coins -> does NOT go to Joko or Sura yet!
  b.onGift('stranger_a', 'Doughnut', 30);
  assert.equal(b.giftMeters.joko.points, 0);
  assert.equal(b.giftMeters.sura.points, 0);
  assert.equal(b.unassignedGifts.length, 1);

  // User A types "sura" within 30s -> resolves to Sura and summons Bandit!
  b.handleChatComment('stranger_a', 'sura');
  assert.equal(b.unassignedGifts.length, 0);
  assert.equal(b.giftMeters.sura.points, 30);
  assert.ok(b.getBandit(), 'Unassigned gift resolved by typing "sura" summons Bandit');

  // Unassigned user B sends 10 coins and never chooses a team -> expires after 30s with donor credit only
  b.onGift('stranger_b', 'Rosa', 10);
  assert.equal(b.donors.get('@stranger_b')?.totalCoins, 10);
  for (let i = 0; i < 650; i++) {
    b.activeCutin = undefined;
    b.step(0.05);
  }
  assert.equal(b.unassignedGifts.length, 0);
  assert.equal(b.giftMeters.joko.points, 0, 'Expired unassigned gift never defaults to Joko');
  assert.equal(b.giftMeters.sura.points, 30, 'Expired unassigned gift adds zero combat points');
});

test('Account team lock persists across KO until round ends, and cooldown buffers pending points up to 60', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;

  // Viewer joins Sura, contributes 60 -> locked to Sura even after KO
  const v = b.handleChatComment('loyal_sura', 'preman')!;
  b.onGift('loyal_sura', 'Doughnut', 60);
  assert.equal(b.giftMeters.sura.cooldownTimer, 30);
  v.state = 'ko';

  // Even if they type "joko" after KO in the same round, subsequent gift stays locked to Sura & buffers in pendingPoints (cap 60)
  b.handleChatComment('loyal_sura', 'joko');
  b.onGift('loyal_sura', 'Doughnut', 40);
  b.onGift('loyal_sura', 'Doughnut', 50); // 40 + 50 = 90 -> capped at 60 pending
  assert.equal(b.giftMeters.joko.points, 0, 'Locked Sura contributor cannot switch gift team mid-round');
  assert.equal(b.giftMeters.sura.pendingPoints, 60, 'Pending points capped at 60 during 30s cooldown');

  // After 30s cooldown expires, buffered 60 pending points flush automatically
  b.fighters = [b.getHero('joko')!, b.getHero('sura')!];
  for (let i = 0; i < 610; i++) {
    b.activeCutin = undefined;
    b.step(0.05);
  }
  assert.equal(b.giftMeters.sura.cyclesCompleted, 2, 'Buffered pending points execute once 30s cooldown ends');

  // Round reset clears meters, cooldowns, pending points, and team lock
  b.spawnWave(2);
  assert.equal(b.giftMeters.sura.points, 0);
  assert.equal(b.giftMeters.sura.pendingPoints, 0);
  assert.equal(b.giftMeters.sura.cooldownTimer, 0);
  b.handleChatComment('loyal_sura', 'joko');
  b.onGift('loyal_sura', 'Rosa', 10);
  assert.equal(b.giftMeters.joko.points, 10, 'New round unlocks account to choose a new team');
});

test('Full team (12 living) queues meter spawns up to 10s, prioritizes unique summons over squad, and never evicts viewers', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  // Fill Kubu Joko to exactly 12 living fighters (with viewer fighters!)
  const viewers: string[] = [];
  for (let i = 0; b.livingByTeam('joko').length < 12; i++) {
    const f = b.joinViewer(`viewer_${i}`, 'joko', { team: 'joko', spotlight: false });
    viewers.push(f.id);
  }
  assert.equal(b.livingByTeam('joko').length, 12);

  // Trigger 100 pts while full -> all 4 spawns wait in pendingMeterSpawns, ZERO viewers evicted!
  b.onGift('full_donor', 'Hand Hearts', 100, 'joko');
  assert.equal(b.livingByTeam('joko').length, 12);
  assert.ok(viewers.every(id => b.fighters.some(f => f.id === id && f.state !== 'ko')), 'never evicts viewer fighters');
  assert.equal(b.pendingMeterSpawns.length, 4);

  // Free 1 slot -> unique summon (Oyen or Karto, priority 2) enters BEFORE regular squad!
  const nonViewer = b.fighters.find(f => f.team === 'joko' && !f.isViewer && !f.immortal)!;
  nonViewer.state = 'ko';
  b.step(0.05);
  assert.ok(b.getSiMpus() || b.getMbahKarto(), 'unique summon takes freed slot ahead of regular squad');

  // Remaining pending spawns cancel cleanly after 10s wait if slots stay full
  for (let i = 0; i < 210; i++) {
    b.activeCutin = undefined;
    b.step(0.05);
  }
  assert.equal(b.pendingMeterSpawns.length, 0, 'unspawned pending meter units cancel after 10s');
});

test('Penjudi (Sura 60-pt guardian) mirrors Mbah Karto symmetrically: heals/cleanses Sura allies and damages/roots Joko enemies only', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;
  assert.equal(b.getPenjudi(), undefined);

  b.onGift('sura_60', 'Doughnut', 60, 'sura');
  const penjudi = b.getPenjudi()!;
  assert.ok(penjudi, '60 pts for Sura summons Penjudi');
  assert.equal(penjudi.name, 'PENJUDI');
  assert.equal(penjudi.maxHp, 750);
  assert.equal(penjudi.atk, 32);
  assert.equal(penjudi.immortal, false);

  const sura = b.getHero('sura')!;
  const joko = b.getHero('joko')!;
  penjudi.x = 1500; penjudi.z = 1000;
  sura.x = 1550; sura.z = 1000;
  sura.hp = 400; sura.state = 'stunned'; sura.stateTimer = 3; sura.rootTimer = 4;
  joko.x = 1600; joko.z = 1000;
  joko.hp = 500; joko.state = 'stunned'; joko.stateTimer = 3;
  b.fighters = [penjudi, sura, joko];

  // Skill 1: Taruhan Nyawa -> heals Sura +25% & cleanses stun/root; does NOT heal or cleanse Joko!
  assert.equal(b.activeCutin?.portraitRole, 'penjudi');
  assert.equal(b.activeCutin?.portraitFrame, 0);
  assert.equal(b.castPenjudiTaruhan(true), true);
  assert.equal(b.activeCutin?.portraitRole, 'penjudi');
  assert.equal(b.activeCutin?.portraitFrame, 1);
  assert.equal(fighterFrame(penjudi), 24);
  assert.equal(penjudi.skillCooldowns.taruhanNyawa, 35);
  assert.equal(sura.state, 'idle');
  assert.equal(sura.rootTimer, 0);
  assert.equal(sura.hp, 400 + Math.round(sura.maxHp * 0.25));
  assert.equal(joko.hp, 500, 'Penjudi Taruhan Nyawa never heals Joko');
  assert.equal(joko.state, 'stunned', 'Penjudi Taruhan Nyawa never cleanses Joko');

  // Skill 2: Dadu Kematian -> 160% ATK AoE + 1.5s knockdown on Joko only
  joko.state = 'idle';
  penjudi.state = 'idle';
  const suraHpBefore = sura.hp;
  assert.equal(b.castPenjudiDaduMaut(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 2);
  assert.equal(fighterFrame(penjudi), 26);
  assert.ok(b.sparks.some(s => s.effect === 'dice'));
  assert.ok(b.soundEvents.includes('skillDice'));
  assert.equal(penjudi.skillCooldowns.daduMaut, 25);
  assert.equal(joko.hp, 500 - Math.round(penjudi.atk * 1.6));
  assert.equal(joko.state, 'knockdown');
  assert.equal(joko.stateTimer, 1.5);
  assert.equal(sura.hp, suraHpBefore, 'Penjudi Dadu Kematian never damages Sura');

  // Skill 3: Jerat Hutang -> 5s root on Joko only (with chain rootStyle)
  joko.state = 'idle'; joko.y = 0; joko.vy = 0;
  penjudi.state = 'idle';
  assert.equal(b.castPenjudiJeratHutang(true), true);
  assert.equal(b.activeCutin?.portraitFrame, 3);
  assert.equal(fighterFrame(penjudi), 28);
  assert.ok(b.sparks.some(s => s.effect === 'chain'));
  assert.ok(b.soundEvents.includes('skillChain'));
  assert.equal(penjudi.skillCooldowns.jeratHutang, 45);
  assert.equal(joko.rootTimer, 5);
  assert.equal(joko.rootStyle, 'chain');
  assert.equal(sura.rootTimer, 0, 'Penjudi Jerat Hutang never roots Sura');

  // KO on death (no self-revive)
  b.applyDamage(penjudi, penjudi.maxHp);
  assert.equal(penjudi.state, 'ko');
});

test('Chat comment summons help ONLY once per round (extra help requires gift), and concurrent unique summons queue until KO with sponsorName', () => {
  const b = new LittleFighterBattle();
  b.autoCrowd = false;

  // 1. Viewer can summon via chat ONCE per round
  const first = b.handleChatComment('budi_once', 'joko');
  assert.ok(first, 'first chat comment in round spawns viewer fighter');
  first.state = 'ko';

  // Second chat comment in the same round is blocked even after KO
  const second = b.handleChatComment('budi_once', 'joko');
  assert.equal(second, undefined, 'viewer cannot summon again via chat in the same round');

  // Gift still works for extra help in the same round!
  const beforeGift = b.livingByTeam('joko').length;
  b.onGift('budi_once', 'Rose', 1);
  assert.equal(b.livingByTeam('joko').length, beforeGift + 1, 'viewer can still summon extra help via gift');

  // Next round unlocks the 1x chat summon again
  b.spawnWave(2);
  const nextRoundFighter = b.handleChatComment('budi_once', 'joko');
  assert.ok(nextRoundFighter, 'new round resets 1x chat summon allowance');

  // 2. Concurrent Oyen gift summons queue behind the living Oyen and auto-spawn on KO with each sponsorName
  b.onGift('sponsor_satu', 'Doughnut', 30, 'joko');
  const oyen1 = b.getSiMpus()!;
  assert.equal(oyen1.sponsorName, '@sponsor_satu');

  b.giftMeters.joko.points = 0;
  b.giftMeters.joko.cooldownTimer = 0;
  b.onGift('sponsor_dua', 'Doughnut', 30, 'joko');
  assert.equal(b.fighters.filter(f => f.role === 'mpus' && f.state !== 'ko').length, 1, 'only 1 Oyen active at a time');
  assert.equal(b.summonQueues.mpus.length, 1);
  assert.equal(b.summonQueues.mpus[0].sponsorName, '@sponsor_dua');

  // When oyen1 dies (KO), oyen2 spawns automatically with @sponsor_dua!
  b.applyDamage(oyen1, oyen1.maxHp + 1);
  b.step(0.05);
  const oyen2 = b.getSiMpus()!;
  assert.ok(oyen2 && oyen2.id !== oyen1.id);
  assert.equal(oyen2.sponsorName, '@sponsor_dua');
  assert.equal(b.summonQueues.mpus.length, 0);
});

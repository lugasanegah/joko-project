import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GameEngine } from '../../src/game/GameEngine';

test('normal mode starts at the first story beat with audio and the saved ending collection', (t) => {
  const savedImage = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  const savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  t.after(() => {
    if (savedImage) Object.defineProperty(globalThis, 'Image', savedImage);
    else Reflect.deleteProperty(globalThis, 'Image');
    if (savedWindow) Object.defineProperty(globalThis, 'window', savedWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  });
  Object.defineProperty(globalThis, 'Image', { configurable: true, value: class FakeImage {} });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => '["end_35_true_golden"]' } },
  });
  const canvas = { getContext: () => ({}) } as unknown as HTMLCanvasElement;
  const engine = new GameEngine(canvas);

  engine.story.forceResolveNow();
  assert.equal(engine.story.phase, 'scene_intro');
  assert.equal(engine.story.state.section, 1);
  assert.deepEqual(engine.story.state.unlockedEndings, ['end_35_true_golden']);
  assert.deepEqual(engine.audioEvents.filter(event => event.type === 'bgm').map(event => event.value), ['desa_senja']);
});

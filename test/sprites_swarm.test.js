const test = require('node:test');
const assert = require('node:assert/strict');
const { PULL_STRENGTH, stepSprite, prefersReducedMotion } = require('../sprites_swarm.js');

test('PULL_STRENGTH is positive so spring force attracts toward center', () => {
  assert.ok(PULL_STRENGTH > 0, `Expected positive PULL_STRENGTH, got ${PULL_STRENGTH}`);
});

test('stepSprite accelerates sprites toward swarm center from all directions', () => {
  const cx = 500;
  const cy = 650;
  const noWander = () => 0.5; // (0.5 - 0.5) * WANDER === 0

  const offsets = [
    [300, 0],
    [-300, 0],
    [0, 300],
    [0, -300],
    [200, -250],
  ];

  for (const [ox, oy] of offsets) {
    const sprite = { x: cx + ox, y: cy + oy, vx: 0, vy: 0 };
    const initialDist = Math.hypot(sprite.x - cx, sprite.y - cy);

    stepSprite(sprite, cx, cy, noWander);

    const nextDist = Math.hypot(sprite.x - cx, sprite.y - cy);
    assert.ok(
      nextDist < initialDist,
      `Sprite at (${ox}, ${oy}) moved away from center: ${initialDist} -> ${nextDist}`
    );

    // Dot product of velocity with vector toward center must be strictly positive
    const towardDot = sprite.vx * (-ox) + sprite.vy * (-oy);
    assert.ok(towardDot > 0, `Expected inward velocity for offset (${ox}, ${oy})`);
  }
});

test('sprites remain bounded near center over 500 frames', () => {
  const cx = 500;
  const cy = 650;
  const sprite = { x: cx + 350, y: cy - 200, vx: 0, vy: 0 };
  const initialDist = Math.hypot(sprite.x - cx, sprite.y - cy);

  for (let i = 0; i < 500; i++) {
    stepSprite(sprite, cx, cy, () => 0.5);
  }

  const finalDist = Math.hypot(sprite.x - cx, sprite.y - cy);
  assert.ok(finalDist < initialDist * 0.85, `Expected sprite to converge inward: ${initialDist} -> ${finalDist}`);
});

test('prefersReducedMotion detects reduced-motion media query', () => {
  assert.equal(prefersReducedMotion({ matchMedia: () => ({ matches: true }) }), true);
  assert.equal(prefersReducedMotion({ matchMedia: () => ({ matches: false }) }), false);
  assert.equal(prefersReducedMotion({}), false);
});

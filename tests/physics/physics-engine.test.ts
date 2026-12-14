import { describe, expect, it } from 'vitest';
import type { BallState, PhysicsState, ShotInput, Vec2 } from '@shared';
import { PhysicsEngine, createDefaultTable, resolveCollision } from '../../src/physics';

const engine = new PhysicsEngine();

function ball(id: number, x: number, z: number): BallState {
  return {
    id,
    pos: { x, z },
    v: { x: 0, z: 0 },
    r: { x: 0, z: 0 },
    sw: 0,
    potted: false,
  };
}

function state(balls: BallState[], table = createDefaultTable()): PhysicsState {
  return { tick: 0, balls, table, engineVersion: '0.1.0' };
}

function shot(angle: number, power = 0.5, spin = { x: 0, y: 0 }): ShotInput {
  return { angle, power, spin };
}

function distance(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

describe('PhysicsEngine', () => {
  it('creates a deterministic rack with valid ball spacing', () => {
    const first = engine.createRack('same-seed', 'run');
    const second = engine.createRack('same-seed', 'run');
    expect(first).toEqual(second);
    expect(first.balls).toHaveLength(16);
    expect(first.balls.find((item) => item.id === 8)).toBeDefined();
    for (let i = 0; i < first.balls.length; i++) {
      for (let j = i + 1; j < first.balls.length; j++) {
        expect(distance(first.balls[i]!.pos, first.balls[j]!.pos)).toBeGreaterThanOrEqual(
          first.table.ballRadius * 2,
        );
      }
    }
  });

  it('returns the same full shot and leaves its input state untouched', () => {
    const before = state([ball(0, -0.3, 0), ball(1, 0.3, 0)]);
    const beforeCopy = structuredClone(before);
    const shotInput = shot(0, 0.65, { x: 0.15, y: -0.2 });
    const first = engine.simulateShot(before, shotInput);
    const second = engine.simulateShot(before, shotInput);
    expect(first).toEqual(second);
    expect(before).toEqual(beforeCopy);
    expect(first.events.at(-1)?.type).toBe('shot_ended');
  });

  it('separates overlapping and initially coincident balls deterministically', () => {
    const result = resolveCollision(ball(1, 0, 0), ball(2, 0, 0));
    expect(distance(result.a.pos, result.b.pos)).toBeGreaterThanOrEqual(0.028575 * 2);
    expect(result.speed).toBe(0);
    expect(result.a.pos).not.toEqual(result.b.pos);
  });

  it('transfers impact momentum and records the collision', () => {
    const result = engine.simulate(state([ball(0, -0.3, 0), ball(1, 0.3, 0)]), shot(0, 0.7));
    expect(
      result.events.some(
        (event) => event.type === 'ball_collision' && event.a === 0 && event.b === 1,
      ),
    ).toBe(true);
    const target = result.finalState.balls.find((item) => item.id === 1)!;
    expect(target.pos.x).toBeGreaterThan(0.3);
  });

  it('produces recognizable draw and follow after an object-ball hit', () => {
    const initial = state([ball(0, -0.25, 0), ball(1, 0.25, 0)]);
    const draw = engine.simulate(initial, shot(0, 0.55, { x: 0, y: -1 })).finalState.balls[0]!;
    const follow = engine.simulate(initial, shot(0, 0.55, { x: 0, y: 1 })).finalState.balls[0]!;
    expect(draw.pos.x).toBeLessThan(follow.pos.x);
  });

  it('applies opposite side spin on a cushion rebound', () => {
    const table = createDefaultTable();
    const initial = state([ball(0, 0.3, 0.48)], table);
    const positive = engine.simulate(initial, shot(Math.PI / 2, 0.55, { x: 1, y: 0 }));
    const negative = engine.simulate(initial, shot(Math.PI / 2, 0.55, { x: -1, y: 0 }));
    const hasRailHit = positive.events.some((event) => event.type === 'cushion_hit');
    expect(hasRailHit).toBe(true);
    expect(positive.finalState.balls[0]!.pos.x).not.toBeCloseTo(
      negative.finalState.balls[0]!.pos.x,
      3,
    );
  });

  it('pots a ball through a pocket and records which pocket it entered', () => {
    const table = createDefaultTable();
    const pocket = table.pockets[1]!;
    const cue = ball(0, -0.4, pocket.center.z + 0.04);
    const result = engine.simulate(state([cue], table), shot(0, 0.8));
    expect(result.finalState.balls[0]!.potted).toBe(true);
    expect(result.events).toContainEqual({
      tick: expect.any(Number),
      type: 'ball_potted',
      ball: 0,
      pocket: 1,
    });
  });

  it('keeps a close miss on the table and reports a pocket rattle', () => {
    const table = createDefaultTable();
    const initial = state([ball(0, 0.07, -0.3)], table);
    const result = engine.simulate(initial, shot(-Math.PI / 2, 0.8));
    const cue = result.finalState.balls[0]!;
    expect(cue.potted).toBe(false);
    expect(Math.abs(cue.pos.z)).toBeLessThanOrEqual(table.height / 2);
    expect(result.events.some((event) => event.type === 'pocket_rattle')).toBe(true);
  });

  it('resolves touching rack balls without leaving overlaps', () => {
    const radius = createDefaultTable().ballRadius;
    const initial = state([
      ball(0, -0.25, 0),
      ball(1, -0.25 + radius * 2, 0),
      ball(2, -0.25 + radius * 4, 0),
      ball(3, -0.25 + radius * 6, 0),
    ]);
    const result = engine.simulate(initial, shot(0, 0.7));
    for (let i = 0; i < result.finalState.balls.length; i++) {
      for (let j = i + 1; j < result.finalState.balls.length; j++) {
        expect(
          distance(result.finalState.balls[i]!.pos, result.finalState.balls[j]!.pos),
        ).toBeGreaterThanOrEqual(radius * 2 - 1e-6);
      }
    }
  });

  it('keeps fast randomized shots finite, stopped and inside the table', () => {
    const random = seededRandom('ten-thousand-shots');
    const table = createDefaultTable();
    for (let index = 0; index < 10_000; index++) {
      const cue = ball(0, 0, 0);
      const result = engine.simulate(state([cue], table), {
        angle: random() * Math.PI * 2,
        power: random(),
        spin: { x: random() * 2 - 1, y: random() * 2 - 1 },
      });
      const finalBall = result.finalState.balls[0]!;
      expect(result.events.at(-1)?.type).toBe('shot_ended');
      expect(Number.isFinite(finalBall.pos.x) && Number.isFinite(finalBall.pos.z)).toBe(true);
      expect(Math.abs(finalBall.pos.x)).toBeLessThanOrEqual(table.width / 2);
      expect(Math.abs(finalBall.pos.z)).toBeLessThanOrEqual(table.height / 2);
      expect(Math.sqrt(finalBall.v.x ** 2 + finalBall.v.z ** 2)).toBe(0);
    }
  }, 120_000);
});

function seededRandom(seed: string): () => number {
  let value = 0x811c9dc5;
  for (let index = 0; index < seed.length; index++) {
    value = Math.imul(value ^ seed.charCodeAt(index), 0x01000193);
  }
  let state = value >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let next = state;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

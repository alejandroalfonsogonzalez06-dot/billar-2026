import { ENGINE_VERSION, PHYSICS_TICK_RATE } from '@shared';
import type {
  BallState,
  GameMode,
  PhysicsEvent,
  PhysicsState,
  Pocket,
  ShotInput,
  ShotResult,
  TableGeometry,
  Vec2,
} from '@shared';
import type { PhysicsPort } from '../engine/ports';

const FIXED_DT = 1 / PHYSICS_TICK_RATE;
const STOP_SPEED = 0.012;
const STOP_SPIN = 0.04;
const COLLISION_EPSILON = 1e-8;
const POSITION_SLOP = 1e-7;
const BALL_RESTITUTION = 0.96;
const MAX_LINEAR_SPEED = 12;
const MAX_ROLLING_SPEED = 18;

export interface PhysicsOptions {
  clothFriction: number;
  gravity: number;
  rollingDeceleration: number;
  rollingDrag: number;
  cushionRestitution: number;
  cushionFriction: number;
  sideSpinDecay: number;
  sideSpinCurve: number;
  maxShotSpeed: number;
  maxSimulationTicks: number;
  maxSubsteps: number;
  maxTravelPerSubstepInRadii: number;
}

export const DEFAULT_PHYSICS_OPTIONS: Readonly<PhysicsOptions> = Object.freeze({
  clothFriction: 0.22,
  gravity: 9.81,
  rollingDeceleration: 0.75,
  rollingDrag: 0.035,
  cushionRestitution: 0.78,
  cushionFriction: 0.32,
  sideSpinDecay: 6,
  sideSpinCurve: 0.012,
  maxShotSpeed: 6.5,
  maxSimulationTicks: PHYSICS_TICK_RATE * 120,
  maxSubsteps: 64,
  maxTravelPerSubstepInRadii: 0.15,
});

export interface PhysicsStepResult {
  state: PhysicsState;
  events: PhysicsEvent[];
}

export interface CollisionResolution {
  a: BallState;
  b: BallState;
  /** Incoming relative speed along the collision normal, or zero without an impact. */
  speed: number;
}

/**
 * Pure, graphics-free pool physics. It uses a fixed 1/120 s tick and adaptive internal
 * substeps, so the same state and shot always produce the same event log and final state.
 */
export class PhysicsEngine implements PhysicsPort {
  private readonly options: PhysicsOptions;

  constructor(options: Partial<PhysicsOptions> = {}) {
    this.options = { ...DEFAULT_PHYSICS_OPTIONS, ...options };
  }

  createRack(seed: string, mode: GameMode): PhysicsState {
    const table = createDefaultTable();
    const radius = table.ballRadius;
    const random = seededRandom(seed);
    const rackX = table.width * 0.22;
    const spacing = radius * 2 * 1.0005;
    const balls: BallState[] = [createBall(0, -table.width * 0.25, 0)];

    if (mode === 'duel') {
      const remaining = shuffle([2, 3, 4, 5, 6, 7, 8], random);
      const layout = [
        [1],
        [remaining[0], remaining[1]],
        [remaining[2], 9, remaining[3]],
        [remaining[4], remaining[5]],
        [remaining[6]],
      ];
      for (let column = 0; column < layout.length; column++) {
        const ids = layout[column] ?? [];
        for (let row = 0; row < ids.length; row++) {
          const id = ids[row];
          if (id === undefined) continue;
          const z = (row - (ids.length - 1) / 2) * spacing;
          balls.push(createBall(id, rackX + column * spacing * (Math.sqrt(3) / 2), z));
        }
      }
    } else {
      const remaining = shuffle(
        Array.from({ length: 15 }, (_, index) => index + 1).filter(
          (id) => id !== 1 && id !== 8 && id !== 15,
        ),
        random,
      );
      for (let row = 0; row < 5; row++) {
        for (let position = 0; position <= row; position++) {
          let id: number;
          if (row === 0) id = 1;
          else if (row === 2 && position === 1) id = 8;
          else if (row === 4 && position === 4) id = 15;
          else id = remaining.shift() ?? 1;
          const z = (position - row / 2) * spacing;
          balls.push(createBall(id, rackX + row * spacing * (Math.sqrt(3) / 2), z));
        }
      }
    }

    return { tick: 0, balls, table, engineVersion: ENGINE_VERSION };
  }

  /** Simulates a shot to rest without mutating the caller's state or shot. */
  simulate(state: PhysicsState, shot: ShotInput): ShotResult {
    return this.simulateShot(state, shot);
  }

  /** Alias with a descriptive name for callers that prefer the task's suggested API. */
  simulateShot(state: PhysicsState, shot: ShotInput): ShotResult {
    validateState(state);
    validateShot(shot);
    const next = clonePhysicsState(state);
    const cue = next.balls.find((ball) => ball.id === 0);
    if (!cue) throw new Error('Physics state is missing the cue ball (id 0).');
    if (cue.potted) throw new Error('Cannot shoot with a potted cue ball.');

    const power = clamp(shot.power, 0, 1);
    if (power > 0) {
      const speed = this.options.maxShotSpeed * power ** 1.3;
      const direction = { x: Math.cos(shot.angle), z: Math.sin(shot.angle) };
      const side = clamp(shot.spin.x, -1, 1);
      const vertical = clamp(shot.spin.y, -1, 1);
      cue.v = scale(direction, speed);
      // r is the horizontal speed the ball would have if its current spin rolled cleanly.
      // A low hit makes r oppose v (draw); a high hit makes it exceed v (follow).
      cue.r = scale(direction, speed * (1 + vertical * 1.8));
      cue.sw = side * 42 * Math.sqrt(power);
    }

    const events: PhysicsEvent[] = [];
    let simulatedTicks = 0;
    do {
      const tick = next.tick + 1;
      advanceFixedTick(next, tick, this.options, events);
      next.tick = tick;
      simulatedTicks++;
    } while (
      simulatedTicks < this.options.maxSimulationTicks &&
      !isSettled(next.balls, next.table.ballRadius)
    );

    // The hard ceiling protects batch callers from malformed/extreme states. All bodies
    // have already been constrained to the table; settling also makes every shot finite.
    if (!isSettled(next.balls, next.table.ballRadius))
      settleBalls(next.balls, next.table.ballRadius);
    events.push({ tick: next.tick, type: 'shot_ended' });
    return { events, finalState: next };
  }

  /** Advances one fixed tick and returns a detached state plus any events from that tick. */
  step(state: PhysicsState): PhysicsStepResult {
    validateState(state);
    const next = clonePhysicsState(state);
    const events: PhysicsEvent[] = [];
    const tick = next.tick + 1;
    advanceFixedTick(next, tick, this.options, events);
    next.tick = tick;
    return { state: next, events };
  }

  /** Exposes the same deterministic equal-mass resolver used by the simulation. */
  resolveCollision(a: BallState, b: BallState): CollisionResolution {
    const nextA = cloneBall(a);
    const nextB = cloneBall(b);
    const speed = resolveBallPair(nextA, nextB, BALL_RESTITUTION);
    return { a: nextA, b: nextB, speed };
  }
}

/** Table dimensions and six standard pocket openings, in metres. */
export function createDefaultTable(): TableGeometry {
  const width = 2.54;
  const height = 1.27;
  const ballRadius = 0.028575;
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const cornerPocketRadius = 0.073;
  const sidePocketRadius = 0.067;
  const cornerGap = cornerPocketRadius + ballRadius * 0.65;
  const sideGap = sidePocketRadius + ballRadius * 1.2;
  const top = -halfHeight;
  const bottom = halfHeight;
  const left = -halfWidth;
  const right = halfWidth;

  return {
    width,
    height,
    ballRadius,
    cushions: [
      [
        { x: left + cornerGap, z: top },
        { x: -sideGap, z: top },
      ],
      [
        { x: sideGap, z: top },
        { x: right - cornerGap, z: top },
      ],
      [
        { x: left + cornerGap, z: bottom },
        { x: -sideGap, z: bottom },
      ],
      [
        { x: sideGap, z: bottom },
        { x: right - cornerGap, z: bottom },
      ],
      [
        { x: left, z: top + cornerGap },
        { x: left, z: bottom - cornerGap },
      ],
      [
        { x: right, z: top + cornerGap },
        { x: right, z: bottom - cornerGap },
      ],
    ],
    pockets: [
      { center: { x: left, z: top }, radius: cornerPocketRadius },
      { center: { x: 0, z: top }, radius: sidePocketRadius },
      { center: { x: right, z: top }, radius: cornerPocketRadius },
      { center: { x: left, z: bottom }, radius: cornerPocketRadius },
      { center: { x: 0, z: bottom }, radius: sidePocketRadius },
      { center: { x: right, z: bottom }, radius: cornerPocketRadius },
    ],
  };
}

/**
 * Resolves one equal-mass ball collision without mutating either argument.
 * Overlap is separated even when the balls begin coincident or are already moving apart.
 */
export function resolveCollision(
  a: BallState,
  b: BallState,
  restitution = BALL_RESTITUTION,
): CollisionResolution {
  const nextA = cloneBall(a);
  const nextB = cloneBall(b);
  const speed = resolveBallPair(nextA, nextB, clamp(restitution, 0, 1));
  return { a: nextA, b: nextB, speed };
}

function advanceFixedTick(
  state: PhysicsState,
  tick: number,
  options: PhysicsOptions,
  events: PhysicsEvent[],
): void {
  const balls = state.balls;
  const table = state.table;
  const radius = table.ballRadius;
  const dt = FIXED_DT;
  const ballContacts = new Set<string>();
  const cushionContacts = new Set<number>();
  const railSegments = flattenCushions(table.cushions);

  let maxSpeed = 0;
  for (const ball of balls) {
    if (ball.potted) continue;
    const speed = length(ball.v);
    if (speed > maxSpeed) maxSpeed = speed;
  }
  const maxDistance = radius * options.maxTravelPerSubstepInRadii;
  const substeps = clampInt(
    Math.max(4, Math.ceil((maxSpeed * dt) / maxDistance)),
    1,
    options.maxSubsteps,
  );
  const substepDt = dt / substeps;

  for (let substep = 0; substep < substeps; substep++) {
    for (const ball of balls) {
      if (ball.potted || !hasMotion(ball)) continue;
      advanceBall(ball, substepDt, radius, options);
      ball.pos.x += ball.v.x * substepDt;
      ball.pos.z += ball.v.z * substepDt;
      clampBallSpeed(ball);
    }

    // Capture is checked before rail response so a ball entering a pocket mouth is potted.
    for (const ball of balls) {
      if (ball.potted) continue;
      const pocketIndex = findPocket(ball.pos, table.pockets);
      if (pocketIndex < 0) continue;
      ball.potted = true;
      ball.v = { x: 0, z: 0 };
      ball.r = { x: 0, z: 0 };
      ball.sw = 0;
      events.push({ tick, type: 'ball_potted', ball: ball.id, pocket: pocketIndex });
    }

    // Rail segments are capsules: projecting to the closest point rounds their ends.
    for (const ball of balls) {
      if (ball.potted) continue;
      for (const segment of railSegments) {
        const speed = resolveSegmentCollision(ball, segment.a, segment.b, radius, table, options);
        if (speed <= COLLISION_EPSILON || cushionContacts.has(ball.id)) continue;
        cushionContacts.add(ball.id);
        events.push({ tick, type: 'cushion_hit', ball: ball.id, speed });
      }
      resolveTableBounds(ball, table, options, events, tick, cushionContacts);
    }

    // Stable ball order and repeated positional/impulse passes handle rack contacts and
    // simultaneous impacts without relying on frame duration or randomized tie breaking.
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (!a || a.potted) continue;
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          if (!b || b.potted) continue;
          if (!hasMotion(a) && !hasMotion(b)) {
            const dx = b.pos.x - a.pos.x;
            const dz = b.pos.z - a.pos.z;
            const diameter = radius * 2;
            if (dx * dx + dz * dz >= diameter * diameter) continue;
          }
          const speed = resolveBallPair(a, b, BALL_RESTITUTION, radius);
          if (speed <= 0) continue;
          const low = Math.min(a.id, b.id);
          const high = Math.max(a.id, b.id);
          const key = `${low}:${high}`;
          if (ballContacts.has(key)) continue;
          ballContacts.add(key);
          events.push({ tick, type: 'ball_collision', a: low, b: high, speed });
        }
      }
    }
  }
}

function advanceBall(ball: BallState, dt: number, radius: number, options: PhysicsOptions): void {
  const slip = { x: ball.v.x - ball.r.x, z: ball.v.z - ball.r.z };
  const slipSpeed = length(slip);
  const frictionStep = options.clothFriction * options.gravity * dt;

  if (slipSpeed > COLLISION_EPSILON) {
    const transitionSpeed = frictionStep * 3.5;
    if (slipSpeed <= transitionSpeed) {
      // Solid-sphere contact impulse: this is the no-slip velocity after sliding ends.
      const rolling = {
        x: (5 * ball.v.x + 2 * ball.r.x) / 7,
        z: (5 * ball.v.z + 2 * ball.r.z) / 7,
      };
      ball.v = rolling;
      ball.r = { ...rolling };
    } else {
      const direction = scale(slip, 1 / slipSpeed);
      ball.v.x -= direction.x * frictionStep;
      ball.v.z -= direction.z * frictionStep;
      ball.r.x += direction.x * frictionStep * 2.5;
      ball.r.z += direction.z * frictionStep * 2.5;
    }
  } else {
    const speed = length(ball.v);
    if (speed > 0) {
      const deceleration = options.rollingDeceleration + options.rollingDrag * speed;
      const nextSpeed = Math.max(0, speed - deceleration * dt);
      const factor = nextSpeed / speed;
      ball.v.x *= factor;
      ball.v.z *= factor;
      ball.r = { ...ball.v };
    }
  }

  if (Math.abs(ball.sw) > STOP_SPIN) {
    const speed = length(ball.v);
    if (speed > STOP_SPEED) {
      const curve = ball.sw * radius * options.sideSpinCurve * dt;
      const directionX = ball.v.x / speed;
      const directionZ = ball.v.z / speed;
      ball.v.x += -directionZ * curve;
      ball.v.z += directionX * curve;
    }
    const decay = options.sideSpinDecay * dt;
    ball.sw = Math.sign(ball.sw) * Math.max(0, Math.abs(ball.sw) - decay);
  } else {
    ball.sw = 0;
  }

  if (length(ball.v) < STOP_SPEED && length(ball.r) < STOP_SPEED) {
    ball.v = { x: 0, z: 0 };
    ball.r = { x: 0, z: 0 };
    ball.sw = 0;
  }
}

function resolveBallPair(
  a: BallState,
  b: BallState,
  restitution: number,
  radius = 0.028575,
): number {
  const dx = b.pos.x - a.pos.x;
  const dz = b.pos.z - a.pos.z;
  const distanceSquared = dx * dx + dz * dz;
  const diameter = radius * 2;
  if (distanceSquared >= diameter * diameter) return 0;

  const distance = Math.sqrt(distanceSquared);
  const normal =
    distance > COLLISION_EPSILON ? { x: dx / distance, z: dz / distance } : { x: 1, z: 0 };
  const penetration = diameter - distance + POSITION_SLOP;
  a.pos.x -= normal.x * penetration * 0.5;
  a.pos.z -= normal.z * penetration * 0.5;
  b.pos.x += normal.x * penetration * 0.5;
  b.pos.z += normal.z * penetration * 0.5;

  const relativeSpeed = (b.v.x - a.v.x) * normal.x + (b.v.z - a.v.z) * normal.z;
  if (relativeSpeed >= -0.02) return 0;
  const impactSpeed = -relativeSpeed;
  const impulse = ((1 + restitution) * impactSpeed) / 2;
  a.v.x -= normal.x * impulse;
  a.v.z -= normal.z * impulse;
  b.v.x += normal.x * impulse;
  b.v.z += normal.z * impulse;
  clampBallSpeed(a);
  clampBallSpeed(b);
  return impactSpeed;
}

function resolveSegmentCollision(
  ball: BallState,
  start: Vec2,
  end: Vec2,
  radius: number,
  table: TableGeometry,
  options: PhysicsOptions,
): number {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const segmentLengthSquared = dx * dx + dz * dz;
  const projection =
    segmentLengthSquared > 0
      ? clamp(
          ((ball.pos.x - start.x) * dx + (ball.pos.z - start.z) * dz) / segmentLengthSquared,
          0,
          1,
        )
      : 0;
  const closest = { x: start.x + projection * dx, z: start.z + projection * dz };
  const delta = { x: ball.pos.x - closest.x, z: ball.pos.z - closest.z };
  const distanceSquared = delta.x * delta.x + delta.z * delta.z;
  if (distanceSquared >= radius * radius) return 0;

  const distance = Math.sqrt(distanceSquared);
  let normal: Vec2;
  if (distance > COLLISION_EPSILON) normal = { x: delta.x / distance, z: delta.z / distance };
  else {
    normal = normalize({ x: table.width / 2 - closest.x, z: table.height / 2 - closest.z });
    if (length(normal) <= COLLISION_EPSILON) normal = normalize({ x: -dz, z: dx });
  }
  const penetration = radius - distance + POSITION_SLOP;
  ball.pos.x += normal.x * penetration;
  ball.pos.z += normal.z * penetration;
  const speed = resolveSurfaceVelocity(
    ball,
    normal,
    options.cushionRestitution,
    options.cushionFriction,
    radius,
  );
  clampBallSpeed(ball);
  return speed;
}

function resolveTableBounds(
  ball: BallState,
  table: TableGeometry,
  options: PhysicsOptions,
  events: PhysicsEvent[],
  tick: number,
  cushionContacts: Set<number>,
): number {
  const halfWidth = table.width / 2;
  const halfHeight = table.height / 2;
  const radius = table.ballRadius;
  let maxSpeed = 0;

  const faces: { axis: 'x' | 'z'; sign: -1 | 1; extent: number }[] = [
    { axis: 'x', sign: -1, extent: halfWidth },
    { axis: 'x', sign: 1, extent: halfWidth },
    { axis: 'z', sign: -1, extent: halfHeight },
    { axis: 'z', sign: 1, extent: halfHeight },
  ];

  for (const face of faces) {
    const coordinate = ball.pos[face.axis] * face.sign;
    const contactLimit = face.extent - radius;
    if (coordinate <= contactLimit) continue;

    const pocket = openingAtFace(
      ball.pos,
      face.axis,
      face.sign,
      face.extent,
      radius,
      table.pockets,
    );
    const rattle = pocket !== null;
    ball.pos[face.axis] = face.sign * contactLimit;
    const normal = face.axis === 'x' ? { x: -face.sign, z: 0 } : { x: 0, z: -face.sign };
    const speed = resolveSurfaceVelocity(
      ball,
      normal,
      rattle ? 0.38 : options.cushionRestitution,
      options.cushionFriction,
      radius,
    );
    if (speed <= COLLISION_EPSILON) continue;
    maxSpeed = Math.max(maxSpeed, speed);
    if (rattle && pocket) {
      events.push({ tick, type: 'pocket_rattle', ball: ball.id, pocket: pocket.index });
    }
    if (!cushionContacts.has(ball.id)) {
      cushionContacts.add(ball.id);
      events.push({ tick, type: 'cushion_hit', ball: ball.id, speed });
    }
  }
  return maxSpeed;
}

function resolveSurfaceVelocity(
  ball: BallState,
  normal: Vec2,
  restitution: number,
  friction: number,
  radius: number,
): number {
  const incoming = ball.v.x * normal.x + ball.v.z * normal.z;
  if (incoming >= -0.02) return 0;
  const impactSpeed = -incoming;
  const normalImpulse = (1 + restitution) * impactSpeed;
  ball.v.x += normal.x * normalImpulse;
  ball.v.z += normal.z * normalImpulse;

  const tangent = { x: -normal.z, z: normal.x };
  const tangentialSlip = ball.v.x * tangent.x + ball.v.z * tangent.z + ball.sw * radius;
  const tangentialImpulse = clamp(
    -tangentialSlip,
    -friction * normalImpulse,
    friction * normalImpulse,
  );
  ball.v.x += tangent.x * tangentialImpulse;
  ball.v.z += tangent.z * tangentialImpulse;
  ball.sw -= (tangentialImpulse / radius) * 0.35;

  const rollingNormal = ball.r.x * normal.x + ball.r.z * normal.z;
  if (rollingNormal < 0) {
    const reflectedRolling = (1 + 0.65) * rollingNormal;
    ball.r.x -= normal.x * reflectedRolling;
    ball.r.z -= normal.z * reflectedRolling;
  }
  return impactSpeed;
}

function openingAtFace(
  position: Vec2,
  axis: 'x' | 'z',
  sign: -1 | 1,
  extent: number,
  radius: number,
  pockets: Pocket[],
): { index: number } | null {
  for (let index = 0; index < pockets.length; index++) {
    const pocket = pockets[index];
    if (!pocket) continue;
    const edgeCoordinate = pocket.center[axis] * sign;
    const alongAxis = axis === 'x' ? position.z : position.x;
    const pocketAlongAxis = axis === 'x' ? pocket.center.z : pocket.center.x;
    if (
      Math.abs(edgeCoordinate - extent) <= 1e-6 &&
      Math.abs(alongAxis - pocketAlongAxis) <= pocket.radius + radius * 1.25
    ) {
      return { index };
    }
  }
  return null;
}

function findPocket(position: Vec2, pockets: Pocket[]): number {
  for (let index = 0; index < pockets.length; index++) {
    const pocket = pockets[index];
    if (!pocket) continue;
    const dx = position.x - pocket.center.x;
    const dz = position.z - pocket.center.z;
    if (dx * dx + dz * dz <= pocket.radius * pocket.radius) return index;
  }
  return -1;
}

function flattenCushions(cushions: TableGeometry['cushions']): { a: Vec2; b: Vec2 }[] {
  const segments: { a: Vec2; b: Vec2 }[] = [];
  for (const line of cushions) {
    for (let index = 0; index + 1 < line.length; index++) {
      const a = line[index];
      const b = line[index + 1];
      if (a && b) segments.push({ a, b });
    }
  }
  return segments;
}

function isSettled(balls: BallState[], radius: number): boolean {
  if (
    !balls.every(
      (ball) => ball.potted || (length(ball.v) <= STOP_SPEED && length(ball.r) <= STOP_SPEED),
    )
  ) {
    return false;
  }
  const diameterSquared = (radius * 2) ** 2;
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    if (!a || a.potted) continue;
    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j];
      if (!b || b.potted) continue;
      const dx = b.pos.x - a.pos.x;
      const dz = b.pos.z - a.pos.z;
      if (dx * dx + dz * dz < diameterSquared - COLLISION_EPSILON) return false;
    }
  }
  return true;
}

function settleBalls(balls: BallState[], radius: number): void {
  for (let pass = 0; pass < 32; pass++) {
    let foundOverlap = false;
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (!a || a.potted) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (!b || b.potted) continue;
        if (resolveBallPair(a, b, BALL_RESTITUTION, radius) === 0) {
          const dx = b.pos.x - a.pos.x;
          const dz = b.pos.z - a.pos.z;
          if (dx * dx + dz * dz < radius * radius * 4 - COLLISION_EPSILON) foundOverlap = true;
        } else {
          foundOverlap = true;
        }
      }
    }
    if (!foundOverlap) break;
  }
  for (const ball of balls) {
    ball.v = { x: 0, z: 0 };
    ball.r = { x: 0, z: 0 };
    ball.sw = 0;
  }
}

function hasMotion(ball: BallState): boolean {
  return length(ball.v) > 0 || length(ball.r) > 0 || Math.abs(ball.sw) > STOP_SPIN;
}

function clampBallSpeed(ball: BallState): void {
  ball.v = limitMagnitude(ball.v, MAX_LINEAR_SPEED);
  ball.r = limitMagnitude(ball.r, MAX_ROLLING_SPEED);
}

function validateState(state: PhysicsState): void {
  if (!Number.isFinite(state.tick) || state.tick < 0)
    throw new Error('Physics tick must be finite and non-negative.');
  if (
    !Number.isFinite(state.table.width) ||
    state.table.width <= 0 ||
    !Number.isFinite(state.table.height) ||
    state.table.height <= 0 ||
    !Number.isFinite(state.table.ballRadius) ||
    state.table.ballRadius <= 0
  ) {
    throw new Error('Physics table dimensions must be finite and positive.');
  }
  for (const line of state.table.cushions) {
    for (const point of line) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.z)) {
        throw new Error('Cushion coordinates must be finite.');
      }
    }
  }
  for (const pocket of state.table.pockets) {
    if (
      !Number.isFinite(pocket.center.x) ||
      !Number.isFinite(pocket.center.z) ||
      !Number.isFinite(pocket.radius) ||
      pocket.radius <= 0
    ) {
      throw new Error('Pocket geometry must be finite and have a positive radius.');
    }
  }
  for (const ball of state.balls) {
    if (
      !Number.isFinite(ball.pos.x) ||
      !Number.isFinite(ball.pos.z) ||
      !Number.isFinite(ball.v.x) ||
      !Number.isFinite(ball.v.z) ||
      !Number.isFinite(ball.r.x) ||
      !Number.isFinite(ball.r.z) ||
      !Number.isFinite(ball.sw)
    ) {
      throw new Error(`Ball ${ball.id} contains a non-finite physics value.`);
    }
  }
}

function validateShot(shot: ShotInput): void {
  if (!Number.isFinite(shot.angle)) throw new Error('Shot angle must be finite.');
  if (!Number.isFinite(shot.power)) throw new Error('Shot power must be finite.');
  if (!Number.isFinite(shot.spin.x) || !Number.isFinite(shot.spin.y)) {
    throw new Error('Shot spin must be finite.');
  }
}

function clonePhysicsState(state: PhysicsState): PhysicsState {
  return {
    ...state,
    balls: state.balls.map(cloneBall),
    table: {
      ...state.table,
      cushions: state.table.cushions.map((line) => line.map((point) => ({ ...point }))),
      pockets: state.table.pockets.map((pocket) => ({ ...pocket, center: { ...pocket.center } })),
    },
  };
}

function cloneBall(ball: BallState): BallState {
  return { ...ball, pos: { ...ball.pos }, v: { ...ball.v }, r: { ...ball.r } };
}

function createBall(id: number, x: number, z: number): BallState {
  return {
    id,
    pos: { x, z },
    v: { x: 0, z: 0 },
    r: { x: 0, z: 0 },
    sw: 0,
    potted: false,
  };
}

function seededRandom(seed: string): () => number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(values: T[], random: () => number): T[] {
  for (let index = values.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    const value = values[index];
    values[index] = values[swapIndex] as T;
    values[swapIndex] = value as T;
  }
  return values;
}

function limitMagnitude(value: Vec2, limit: number): Vec2 {
  const magnitude = length(value);
  if (magnitude <= limit || magnitude === 0) return value;
  return scale(value, limit / magnitude);
}

function normalize(value: Vec2): Vec2 {
  const magnitude = length(value);
  return magnitude > 0 ? scale(value, 1 / magnitude) : { x: 0, z: 0 };
}

function scale(value: Vec2, factor: number): Vec2 {
  return { x: value.x * factor, z: value.z * factor };
}

function length(value: Vec2): number {
  return Math.sqrt(value.x * value.x + value.z * value.z);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

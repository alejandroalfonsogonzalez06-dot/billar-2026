/**
 * 2D layer drawn over the 3D canvas: pocket flashes, sparks, floating labels and confetti.
 *
 * It never touches the Three.js scene or the simulation. Particles live in fixed-size
 * typed arrays (no allocation per frame). Labels always appear, even with effects off,
 * because they carry information; particles follow the effect level.
 */
import type { Feedback } from './shot-tracker';
import { FEEDBACK_TEXTS as T } from './strings';
import { VoiceLimiter, comboTier } from '../audio/feedback-math';

export type EffectLevel = 'off' | 'low' | 'full';
export type Projector = (pocket: number) => { x: number; y: number } | null;

const CAP = 600;
const COLORS = ['#ffc94d', '#7fe3ff', '#ff8a70', '#6fdc8c', '#f8f6f1'];
type Label = {
  text: string;
  x: number;
  y: number;
  age: number;
  life: number;
  color: string;
  size: number;
};
type Flash = { x: number; y: number; age: number };

export class FeedbackOverlay {
  readonly canvas = document.createElement('canvas');
  private readonly g = this.canvas.getContext('2d')!;
  // Particle pool: position, velocity, age, life, size, colour index, gravity.
  private readonly px = new Float32Array(CAP);
  private readonly py = new Float32Array(CAP);
  private readonly vx = new Float32Array(CAP);
  private readonly vy = new Float32Array(CAP);
  private readonly age = new Float32Array(CAP);
  private readonly life = new Float32Array(CAP);
  private readonly size = new Float32Array(CAP);
  private readonly hue = new Uint8Array(CAP);
  private readonly fall = new Float32Array(CAP);
  private next = 0;
  private readonly labels: Label[] = [];
  private readonly flashes: Flash[] = [];
  /** No more than three flashes per second (photosensitivity). */
  private readonly flashLimit = new VoiceLimiter(3, 1);
  private clock = 0;

  constructor(
    host: HTMLElement,
    private readonly project: Projector,
    private readonly level: () => EffectLevel,
  ) {
    Object.assign(this.canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100dvh',
      pointerEvents: 'none',
    });
    this.canvas.setAttribute('aria-hidden', 'true');
    host.append(this.canvas);
  }

  show(f: Feedback): void {
    const level = this.level();
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    const at = 'pocket' in f ? this.project(f.pocket) : null;
    switch (f.type) {
      case 'potted':
        if (!at) return;
        this.label(
          f.step ? `${T.ball(f.ball)} ${T.streak(f.step + 1)}` : T.ball(f.ball),
          at,
          '#ffc94d',
          30,
        );
        if (level !== 'off' && this.flashLimit.allow(this.clock))
          this.flashes.push({ ...at, age: 0 });
        this.burst(at.x, at.y, level === 'full' ? 22 + 8 * f.step : 8, 1.2, 0);
        break;
      case 'almost':
        if (at) this.label(T.almost, at, '#7fe3ff', 28);
        break;
      case 'scratch':
        if (at) this.label(T.scratch, at, '#ff8a70', 26);
        break;
      case 'combo': {
        const tier = comboTier(f.n);
        this.label(T.combo(f.n), { x: w / 2, y: h * 0.32 }, '#ffc94d', 30 + 6 * tier);
        this.burst(w / 2, h * 0.32, level === 'full' ? 40 * tier : 12, 1.6, 0);
        break;
      }
      case 'cleared':
        this.label(T.cleared, { x: w / 2, y: h * 0.42 }, '#6fdc8c', 40);
        this.confetti(level === 'full' ? 260 : 60, w);
        break;
      case 'shot':
        break;
    }
  }

  /**
   * Advances and draws everything; `dt` in real seconds. A slow frame advances at most
   * 50 ms, so labels stay readable on machines that drop frames.
   */
  update(elapsed: number): void {
    const dt = Math.min(Math.max(elapsed, 0), 0.05);
    this.clock += dt;
    const c = this.canvas,
      g = this.g,
      ratio = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(c.clientWidth * ratio),
      h = Math.round(c.clientHeight * ratio);
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, c.clientWidth, c.clientHeight);
    this.drawFlashes(dt);
    this.drawParticles(dt);
    this.drawLabels(dt);
  }

  clear(): void {
    this.labels.length = 0;
    this.flashes.length = 0;
    this.life.fill(0);
  }

  private label(text: string, at: { x: number; y: number }, color: string, size: number) {
    this.labels.push({ text, x: at.x, y: at.y, age: 0, life: 1.8, color, size });
    if (this.labels.length > 12) this.labels.shift();
  }

  private burst(x: number, y: number, count: number, speed: number, gravity: number) {
    if (this.level() === 'off') return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2,
        v = (60 + Math.random() * 220) * speed;
      this.spawn(
        x,
        y,
        Math.cos(a) * v,
        Math.sin(a) * v,
        0.5 + Math.random() * 0.4,
        2 + Math.random() * 2,
        gravity,
      );
    }
  }

  private confetti(count: number, width: number) {
    if (this.level() === 'off') return;
    for (let i = 0; i < count; i++)
      this.spawn(
        Math.random() * width,
        -20 - Math.random() * 200,
        (Math.random() - 0.5) * 80,
        60 + Math.random() * 120,
        3 + Math.random() * 1.5,
        4 + Math.random() * 4,
        90,
      );
  }

  private spawn(
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    fall: number,
  ) {
    const i = this.next;
    this.next = (this.next + 1) % CAP;
    this.px[i] = x;
    this.py[i] = y;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.age[i] = 0;
    this.life[i] = life;
    this.size[i] = size;
    this.fall[i] = fall;
    this.hue[i] = Math.floor(Math.random() * COLORS.length);
  }

  private drawParticles(dt: number) {
    const g = this.g;
    for (let i = 0; i < CAP; i++) {
      if (this.life[i]! <= 0) continue;
      this.age[i]! += dt;
      if (this.age[i]! >= this.life[i]!) {
        this.life[i] = 0;
        continue;
      }
      const drag = this.fall[i]! > 0 ? 0.2 : 3;
      this.vx[i]! *= Math.exp(-drag * dt);
      this.vy[i] = (this.vy[i]! + this.fall[i]! * dt) * Math.exp(-drag * dt);
      this.px[i]! += this.vx[i]! * dt;
      this.py[i]! += this.vy[i]! * dt;
      g.globalAlpha = 1 - this.age[i]! / this.life[i]!;
      g.fillStyle = COLORS[this.hue[i]!]!;
      const s = this.size[i]!;
      g.fillRect(this.px[i]! - s / 2, this.py[i]! - s / 2, s, this.fall[i]! > 0 ? s * 0.5 : s);
    }
    g.globalAlpha = 1;
  }

  private drawFlashes(dt: number) {
    const g = this.g;
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]!;
      f.age += dt;
      const t = f.age / 0.35;
      if (t >= 1) {
        this.flashes.splice(i, 1);
        continue;
      }
      const r = 18 + 50 * t;
      const grad = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      grad.addColorStop(0, `rgba(255, 220, 140, ${0.55 * (1 - t)})`);
      grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
      g.fillStyle = grad;
      g.fillRect(f.x - r, f.y - r, r * 2, r * 2);
    }
  }

  private drawLabels(dt: number) {
    const g = this.g;
    const width = this.canvas.clientWidth;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i]!;
      l.age += dt;
      if (l.age >= l.life) {
        this.labels.splice(i, 1);
        continue;
      }
      const t = l.age / l.life;
      // Pop in slightly, hold still and readable, then drift up and fade.
      const pop = t < 0.08 ? 0.8 + 2.5 * t : 1;
      g.font = `800 ${Math.round(l.size * pop)}px 'Helvetica Neue', Arial, sans-serif`;
      const textWidth = g.measureText(l.text).width;
      const padX = l.size * 0.45,
        boxH = l.size * 1.35;
      const half = textWidth / 2 + padX;
      const x = Math.min(width - half - 8, Math.max(half + 8, l.x));
      const y = Math.max(boxH, l.y - 34 - 22 * Math.max(0, t - 0.6));
      g.globalAlpha = t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
      g.fillStyle = 'rgba(11, 26, 18, 0.82)';
      g.beginPath();
      g.roundRect(x - half, y - boxH / 2, half * 2, boxH, boxH / 2);
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = l.color;
      g.stroke();
      g.fillStyle = l.color;
      g.fillText(l.text, x, y + 1);
    }
    g.globalAlpha = 1;
  }
}

/**
 * Turns raw sandbox contacts into player-facing feedback moments.
 *
 * Pure TypeScript: it only reads plain contact records, so it can be tested in Node and
 * later fed from the game bus as well. It never changes the simulation.
 */

export type ContactKind = 'cue' | 'ball' | 'rail' | 'lip' | 'net' | 'drop' | 'floor' | 'bed';

export interface Contact {
  kind: ContactKind;
  /** Ball that produced the contact (0 = cue ball). */
  id: number;
  pocket?: number;
  /** Simulation time in seconds. */
  time: number;
}

export type Feedback =
  | { type: 'shot'; power: number }
  /** `step` counts the object balls potted so far in this shot, starting at 0. */
  | { type: 'potted'; ball: number; pocket: number; step: number }
  | { type: 'scratch'; pocket: number }
  | { type: 'almost'; ball: number; pocket: number }
  | { type: 'combo'; n: number }
  | { type: 'cleared' };

/** A lip touch counts as "almost" if the ball has not dropped this long after it. */
export const ALMOST_WINDOW = 0.6;

export class ShotTracker {
  private active = false;
  private pottedThisShot = 0;
  private readonly dropped = new Set<number>();
  private readonly lips = new Map<number, { pocket: number; time: number }>();

  /** Feed one contact; returns the feedback it causes right now. */
  contact(c: Contact, cuePower = 1): Feedback[] {
    const out: Feedback[] = [];
    if (c.kind === 'cue' && !this.active) {
      this.active = true;
      this.pottedThisShot = 0;
      this.dropped.clear();
      this.lips.clear();
      out.push({ type: 'shot', power: cuePower });
    } else if (c.kind === 'drop' && c.pocket !== undefined && !this.dropped.has(c.id)) {
      this.dropped.add(c.id);
      this.lips.delete(c.id);
      if (c.id === 0) out.push({ type: 'scratch', pocket: c.pocket });
      else out.push({ type: 'potted', ball: c.id, pocket: c.pocket, step: this.pottedThisShot++ });
    } else if (c.kind === 'lip' && c.pocket !== undefined && !this.dropped.has(c.id)) {
      if (!this.lips.has(c.id)) this.lips.set(c.id, { pocket: c.pocket, time: c.time });
    }
    return out;
  }

  /**
   * Call once per frame. `resting` is true when the table is ready for the next shot and
   * `ballsLeft` counts object balls still on the table.
   */
  update(time: number, resting: boolean, ballsLeft: number): Feedback[] {
    const out: Feedback[] = [];
    for (const [ball, lip] of this.lips) {
      if (time - lip.time >= ALMOST_WINDOW || resting) {
        this.lips.delete(ball);
        out.push({ type: 'almost', ball, pocket: lip.pocket });
      }
    }
    if (this.active && resting) {
      this.active = false;
      if (this.pottedThisShot >= 2) out.push({ type: 'combo', n: this.pottedThisShot });
      if (this.pottedThisShot > 0 && ballsLeft === 0) out.push({ type: 'cleared' });
    }
    return out;
  }

  /** Forget the current shot (scenario reload, replay). */
  reset(): void {
    this.active = false;
    this.pottedThisShot = 0;
    this.dropped.clear();
    this.lips.clear();
  }
}

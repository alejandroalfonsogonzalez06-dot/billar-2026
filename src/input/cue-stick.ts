/**
 * The visible cue. It points along the aim, pulls back while charging and makes a short
 * forward stroke when the shot is released. Purely visual: it never touches the balls.
 *
 * Drawn as a flat image (assets/cue.webp, cue lying along +x with the tip on the right)
 * on top of the balls, since the game is seen from above.
 */
import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Object3D,
} from 'three';
import cueImageUrl from '../assets/cue.webp';
import { damp } from '../render/math';

const LENGTH = 1.45;
const GAP = 0.012; // tip distance from the ball at rest
const MAX_PULL = 0.24; // pull back at full power
const ELEVATION = 0.07; // radians, butt raised as in real play
const STROKE_SECONDS = 0.09;
/** Size of cue.webp in pixels: its height over its width gives the drawn thickness. */
const IMAGE = { width: 2049, height: 132 } as const;

export class CueStick {
  readonly object = new Group();
  private readonly pivot = new Group();
  private pull = 0;
  private stroke = -1;
  private shown = false;
  private opacity = 0;
  private readonly material: MeshBasicMaterial;

  constructor(parent: Object3D) {
    const map = new TextureLoader().load(cueImageUrl);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    // Always drawn over the balls: from above, the cue passes over them.
    this.material = new MeshBasicMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    // Built along +x with the tip at x = 0, so rotating the pivot aims it.
    const thickness = (LENGTH * IMAGE.height) / IMAGE.width;
    const cue = new Mesh(new PlaneGeometry(LENGTH, thickness).rotateX(-Math.PI / 2), this.material);
    cue.position.x = -LENGTH / 2;
    cue.renderOrder = 5;
    this.pivot.add(cue);
    this.object.add(this.pivot);
    this.object.name = 'cue-stick';
    this.object.visible = false;
    parent.add(this.object);
  }

  /** Shows the cue at the cue ball, aiming at `angle`, pulled back by `power` (0..1). */
  aim(
    x: number,
    z: number,
    radius: number,
    angle: number,
    power: number,
    spin: { x: number; y: number },
  ): void {
    this.shown = true;
    this.stroke = -1;
    this.object.position.set(x, radius, z);
    this.object.rotation.set(0, -angle, 0);
    this.pullTarget = power * MAX_PULL;
    // Tip offset on the ball face matches the chosen spin.
    this.pivot.position.set(0, spin.y * radius * 0.6, spin.x * radius * 0.6);
    this.radius = radius;
  }

  /** Release: quick forward stroke, then hide. */
  strike(): void {
    if (this.shown) this.stroke = 0;
    this.shown = false;
  }

  hide(): void {
    this.shown = false;
    this.stroke = -1;
  }

  update(dt: number): void {
    if (this.stroke >= 0) {
      this.stroke += dt;
      const k = Math.min(1, this.stroke / STROKE_SECONDS);
      this.pull = this.pullTarget * (1 - k) - 0.01 * k;
      if (k >= 1) this.stroke = -1;
    } else {
      this.pull = damp(this.pull, this.pullTarget, 25, dt);
    }
    const visible = this.shown || this.stroke >= 0;
    this.opacity = damp(this.opacity, visible ? 1 : 0, visible ? 30 : 10, dt);
    this.object.visible = this.opacity > 0.02;
    this.material.opacity = this.opacity;
    const back = this.radius + GAP + this.pull;
    this.pivot.rotation.z = -ELEVATION;
    this.pivot.position.x = -back * Math.cos(ELEVATION);
  }

  dispose(): void {
    this.object.traverse((node) => {
      const mesh = node as Mesh;
      mesh.geometry?.dispose();
    });
    this.material.map?.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }

  private pullTarget = 0;
  private radius = 0.028575;
}

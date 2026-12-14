/**
 * TableRenderer: the table seen from above (one image: felt, cushions, pockets, rails)
 * and the 16 balls. Top view (2D) only: one orthographic camera looks straight down.
 *
 * It owns Three.js objects only. Every frame `update()` copies the positions of a
 * `TableFrame` onto the meshes; it never writes to the game or physics state.
 * The geometry of the playing area comes from physics (`TableGeometry`), the look from
 * assets/table.webp and table-theme.ts, the level of detail from the quality preset.
 */
import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Material,
  type Object3D,
  type Scene,
  type Texture,
} from 'three';
import tableImageUrl from '../assets/table.webp';
import type { BallId, TableGeometry } from '@shared';
import { BallLabels, type LabelSizing } from './ball-labels';
import { BallSync } from './ball-sync';
import { createBallTextures, createCanvas, type BallTextureSource } from './ball-textures';
import type { DeepReadonly, TableFrame } from './contracts';
import { disposeObject } from './dispose';
import type { QualitySettings } from './quality';
import { TABLE_THEME } from './table-theme';

const BALL_IDS: readonly BallId[] = Array.from({ length: 16 }, (_, i) => i);
/** Where the key light comes from, on the table plane (top-left of the screen). */
const LIGHT_DIR = { x: -0.45, z: -0.6 } as const;

export type BallTextureFactory = (size: number) => BallTextureSource;

export class TableRenderer {
  readonly root = new Group();
  private readonly tableGroup = new Group();
  private readonly ballGroup = new Group();
  private readonly labelGroup = new Group();
  private readonly lights = new Group();
  private sync: BallSync | null = null;
  private labels: BallLabels | null = null;
  private textures: BallTextureSource;
  private tableKey = '';
  /** Geometry the table was built from, kept to rebuild it when the quality changes. */
  private lastTable: DeepReadonly<TableGeometry> | null = null;
  private radius = 0.028575;
  private labelsVisible = true;
  private readonly tableTexture = loadTableTexture();

  constructor(
    scene: Scene,
    private quality: QualitySettings,
    private readonly textureFactory: BallTextureFactory = (size) => createBallTextures({ size }),
  ) {
    this.root.name = 'table-renderer';
    this.root.add(this.tableGroup, this.ballGroup, this.labelGroup, this.lights);
    scene.add(this.root);
    this.textures = textureFactory(quality.ballTextureSize);

    this.lights.add(new HemisphereLight(TABLE_THEME.hemiSky, TABLE_THEME.hemiGround, 0.9));
    this.lights.add(new AmbientLight('#ffffff', 0.15));
    // Light from the top-left so the highlight on every ball sits away from its number.
    const key = new DirectionalLight(TABLE_THEME.lamp, 2.2);
    key.position.set(LIGHT_DIR.x, 1, LIGHT_DIR.z);
    key.target.position.set(0, 0, 0);
    this.lights.add(key, key.target);
  }

  get ballRadius(): number {
    return this.radius;
  }

  /** Builds (or rebuilds) the table when its geometry changes. Cheap to call every frame. */
  ensureTable(table: DeepReadonly<TableGeometry>): void {
    const key = JSON.stringify([table.width, table.height, table.ballRadius, table.pockets]);
    if (key === this.tableKey) return;
    this.tableKey = key;
    this.lastTable = table;
    this.radius = table.ballRadius;
    this.clearTable();
    buildTable(this.tableGroup, table, this.tableTexture);
    this.buildBalls();
  }

  update(frame: TableFrame, sizing: LabelSizing, dt: number): void {
    this.ensureTable(frame.table);
    this.sync?.apply(frame, dt);
    this.labels?.update(frame, sizing);
  }

  setLabelsVisible(visible: boolean): void {
    this.labelsVisible = visible;
    this.labels?.setVisible(visible);
  }

  /** Applies a new quality preset (rebuilds balls and table materials). */
  applyQuality(quality: QualitySettings): void {
    const textureChanged = quality.ballTextureSize !== this.quality.ballTextureSize;
    this.quality = quality;
    if (textureChanged) {
      this.textures.dispose();
      this.textures = this.textureFactory(quality.ballTextureSize);
    }
    const table = this.lastTable;
    this.tableKey = '';
    if (table) this.ensureTable(table);
  }

  /** Position of a ball mesh (for cameras and effects). */
  ballObject(id: BallId): Object3D | undefined {
    return this.sync?.object(id);
  }

  dispose(): void {
    this.clearTable();
    this.textures.dispose();
    this.tableTexture.dispose();
    disposeObject(this.lights);
    this.root.removeFromParent();
  }

  // ------------------------------------------------------------------ internals

  private clearTable(): void {
    const keep = new Set<Texture>(BALL_IDS.map((id) => this.textures.get(id)));
    keep.add(this.tableTexture);
    for (const group of [this.tableGroup, this.ballGroup]) {
      for (const child of [...group.children]) disposeObject(child, { keepTextures: keep });
    }
    this.labels?.dispose();
    this.labels = null;
    this.sync?.clear();
    this.sync = null;
  }

  private buildBalls(): void {
    const r = this.radius;
    const [ws, hs] = this.quality.sphereSegments;
    const sphere = new SphereGeometry(r, ws, hs);
    const blobGeometry = new PlaneGeometry(r * 2.7, r * 2.7).rotateX(-Math.PI / 2);
    const blobMaterial = new MeshBasicMaterial({
      map: blobTexture(),
      transparent: true,
      depthWrite: false,
      color: '#000000',
      opacity: 0.55,
    });
    this.sync = new BallSync(r, { x: -LIGHT_DIR.x * r * 0.35, z: -LIGHT_DIR.z * r * 0.35 });
    for (const id of BALL_IDS) {
      const ball = new Mesh(sphere, ballMaterial(this.quality, this.textures, id));
      ball.name = `ball-${id}`;
      ball.visible = false;
      // Same random-looking start orientation for every game, numbers facing up-ish.
      ball.rotation.set(-Math.PI / 2 + id * 0.37, id * 1.3, 0);
      this.ballGroup.add(ball);
      let blob: Mesh | undefined;
      if (this.quality.ballShadows) {
        blob = new Mesh(blobGeometry, blobMaterial);
        blob.position.y = 0.0012;
        blob.renderOrder = 1;
        blob.visible = false;
        this.ballGroup.add(blob);
      }
      this.sync.register(id, ball, blob);
    }
    this.labels = new BallLabels(this.labelGroup, r);
    this.labels.setVisible(this.labelsVisible);
  }
}

// -------------------------------------------------------------------- materials

function ballMaterial(quality: QualitySettings, textures: BallTextureSource, id: BallId): Material {
  const map = textures.get(id);
  switch (quality.materials) {
    case 'lambert':
      return new MeshLambertMaterial({ map });
    case 'phong':
      return new MeshPhongMaterial({ map, shininess: 90, specular: new Color('#666666') });
  }
}

// -------------------------------------------------------------------- table

/**
 * Where the playing area (the cushion noses) sits inside table.webp, in pixels.
 * The image is stretched so this rectangle matches the physics table exactly,
 * which puts the drawn pockets over the real ones.
 */
const TABLE_IMAGE = { width: 1760, height: 1060, left: 96, right: 1662, top: 110, bottom: 962 };

function loadTableTexture(): Texture {
  const texture = new TextureLoader().load(tableImageUrl);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function buildTable(group: Group, table: DeepReadonly<TableGeometry>, texture: Texture): void {
  const img = TABLE_IMAGE;
  const metresPerPxX = table.width / (img.right - img.left);
  const metresPerPxZ = table.height / (img.bottom - img.top);
  const mesh = new Mesh(
    new PlaneGeometry(img.width * metresPerPxX, img.height * metresPerPxZ).rotateX(-Math.PI / 2),
    // Unlit: the art already carries its own light and shading.
    new MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.05 }),
  );
  mesh.name = 'table';
  // Centre of the image minus centre of the playing area, in metres.
  mesh.position.set(
    (img.width / 2 - (img.left + img.right) / 2) * metresPerPxX,
    0,
    (img.height / 2 - (img.top + img.bottom) / 2) * metresPerPxZ,
  );
  group.add(mesh);
}

function blobTexture(): CanvasTexture {
  const canvas = createCanvas(64, 64);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  // Used as alpha through the colour: white = opaque, black material colour on top.
  const texture = new CanvasTexture(canvas);
  return texture;
}

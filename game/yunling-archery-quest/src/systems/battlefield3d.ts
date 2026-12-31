import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ELEMENTS, ENEMY_ARCHETYPES, TROOP_ARCHETYPES } from '../data/content';
import { EnemyState, FloatingDamage, GemColor, TroopSquadState, TroopType } from '../types';

export const LANE_X = [-2.35, -1.18, 0, 1.18, 2.35];
export const HERO_POS = new THREE.Vector3(0, 0, 2.55);

const TROOP_FORMATIONS: Record<TroopType, { x: number; z: number }[][]> = {
  shield: [
    [{ x: 0, z: 0.98 }],
    [{ x: -0.62, z: 0.98 }, { x: 0.62, z: 0.98 }],
    [{ x: -0.95, z: 0.98 }, { x: 0, z: 0.94 }, { x: 0.95, z: 0.98 }],
  ],
  spearman: [
    [{ x: -1.32, z: 1.34 }],
    [{ x: -1.32, z: 1.34 }, { x: 1.32, z: 1.34 }],
    [{ x: -1.65, z: 1.34 }, { x: 0, z: 1.48 }, { x: 1.65, z: 1.34 }],
  ],
  crossbow: [
    [{ x: 1.92, z: 1.78 }],
    [{ x: -1.92, z: 1.78 }, { x: 1.92, z: 1.78 }],
    [{ x: -2.18, z: 1.82 }, { x: 0, z: 1.95 }, { x: 2.18, z: 1.82 }],
  ],
};

export function getTroopAnchorPos(type: TroopType): THREE.Vector3 {
  const f = TROOP_FORMATIONS[type][0][0];
  return new THREE.Vector3(f.x, 0, f.z);
}

interface Projectile3D {
  mesh: THREE.Group;
  color: GemColor | 'gold';
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  speed: number;
  piercing: boolean;
  onArrive?: () => void;
}

interface Burst3D {
  mesh: THREE.Object3D;
  life: number;
  maxLife: number;
  scaleRate: number;
}

interface RingWave3D {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface LightningArc {
  line: THREE.Line;
  life: number;
  maxLife: number;
}

interface EnemyVisual {
  root: THREE.Group;
  model: THREE.Object3D;
  iceShell: THREE.Mesh;
  shieldDome: THREE.Mesh;
  burnRing: THREE.Mesh;
  hitSphere: THREE.Mesh;
  walkPhase: number;
}

interface TroopVisualGroup {
  type: TroopType;
  units: THREE.Group[];
  auraRings: THREE.Mesh[];
  tagEl: HTMLDivElement;
  builtCount: number;
}

export class Battlefield3D {
  private canvas: HTMLCanvasElement;
  private overlay: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;

  private loader = new GLTFLoader();
  private texLoader = new THREE.TextureLoader();
  private modelTemplates = new Map<string, THREE.Object3D>();
  private heroGroup = new THREE.Group();
  private heroModel: THREE.Object3D | null = null;
  private heroUltRing: THREE.Mesh;
  private heroBowPull = 0;
  private heroHurtTimer = 0;

  private focusRing: THREE.Mesh;
  private enemyVisuals = new Map<number, EnemyVisual>();
  private enemyDomMap = new Map<number, HTMLDivElement>();
  private troopVisuals = new Map<TroopType, TroopVisualGroup>();
  private projectiles: Projectile3D[] = [];
  private bursts: Burst3D[] = [];
  private ringWaves: RingWave3D[] = [];
  private arcs: LightningArc[] = [];
  private petals: THREE.Points;

  private shakeTimer = 0;
  private shakeIntensity = 0;
  private baseCamPos = new THREE.Vector3(0, 2.85, 7.15);
  private camLookAt = new THREE.Vector3(0, 0.55, 0.25);

  private raycaster = new THREE.Raycaster();
  private onSelectEnemy: (enemyId: number) => void;
  private time = 0;
  private contextLost = false;

  constructor(canvas: HTMLCanvasElement, overlay: HTMLElement, onSelectEnemy: (enemyId: number) => void) {
    this.canvas = canvas;
    this.overlay = overlay;
    this.onSelectEnemy = onSelectEnemy;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    }
    this.renderer = renderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#7db4d6');
    this.scene.fog = new THREE.Fog('#9ac5dc', 18, 38);

    this.camera = new THREE.PerspectiveCamera(54, 1.4, 0.2, 60);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.camLookAt);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(512, 360), 0.24, 0.35, 0.85);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.setupLights();
    this.buildEnvironment();

    // Hero holder + Ultimate ring
    this.heroGroup.position.copy(HERO_POS);
    this.heroGroup.rotation.y = Math.PI; // face -Z toward enemies
    this.scene.add(this.heroGroup);

    const ultGeo = new THREE.RingGeometry(0.72, 0.96, 24);
    ultGeo.rotateX(-Math.PI / 2);
    const ultMat = new THREE.MeshBasicMaterial({
      color: '#d87eff',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    this.heroUltRing = new THREE.Mesh(ultGeo, ultMat);
    this.heroUltRing.position.set(0, 0.05, 0);
    this.heroGroup.add(this.heroUltRing);

    // Focus target reticle
    const focusGeo = new THREE.RingGeometry(0.55, 0.72, 20);
    focusGeo.rotateX(-Math.PI / 2);
    this.focusRing = new THREE.Mesh(
      focusGeo,
      new THREE.MeshBasicMaterial({ color: '#ffd94a', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.focusRing.visible = false;
    this.scene.add(this.focusRing);

    this.petals = this.createPetals();
    this.scene.add(this.petals);

    this.bindEvents();
    this.resize();
    void this.preloadAssets();
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight('#fff3de', '#4a5c44', 1.75);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight('#fff2d4', 2.75);
    dir.position.set(5.5, 11.5, 7.0);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 30;
    const d = 9.0;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.001;
    this.scene.add(dir);
  }

  private loadTex(url: string, isSRGB: boolean, repeatX: number, repeatY: number): THREE.Texture {
    const tex = this.texLoader.load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildEnvironment(): void {
    const grassColor = this.loadTex('assets/textures/mountain_grass.png', true, 6, 6);
    const grassNorm = this.loadTex('assets/textures/mountain_grass_normal.png', false, 6, 6);
    const grassRough = this.loadTex('assets/textures/mountain_grass_roughness.png', false, 6, 6);
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassColor,
      normalMap: grassNorm,
      roughnessMap: grassRough,
      roughness: 0.9,
      metalness: 0.0,
    });
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), grassMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.02, -3);
    terrain.receiveShadow = true;
    this.scene.add(terrain);

    const stoneColor = this.loadTex('assets/textures/stone_path.png', true, 2, 6);
    const stoneNorm = this.loadTex('assets/textures/stone_path_normal.png', false, 2, 6);
    const stoneRough = this.loadTex('assets/textures/stone_path_roughness.png', false, 2, 6);
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneColor,
      normalMap: stoneNorm,
      roughnessMap: stoneRough,
      roughness: 0.85,
      metalness: 0.05,
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 22.0), stoneMat);
    road.position.set(0, 0.0, 1.2);
    road.receiveShadow = true;
    this.scene.add(road);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4128', roughness: 0.8 });
    const stoneCurbMat = new THREE.MeshStandardMaterial({ color: '#8a8275', roughness: 0.85 });

    for (const side of [-3.52, 3.52]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 22.0), stoneCurbMat);
      curb.position.set(side, 0.12, 1.2);
      curb.castShadow = true;
      curb.receiveShadow = true;
      this.scene.add(curb);

      for (let z = -7.5; z <= 7.5; z += 2.2) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.65, 6), woodMat);
        post.position.set(side * 1.12, 0.32, z);
        post.castShadow = true;
        this.scene.add(post);
      }
    }

    // Outpost Garrison Defense Threshold Line at z = 0.72
    const lineGeo = new THREE.PlaneGeometry(6.4, 0.12);
    lineGeo.rotateX(-Math.PI / 2);
    const lineMat = new THREE.MeshBasicMaterial({ color: '#f2b84b', transparent: true, opacity: 0.58 });
    const defenseLine = new THREE.Mesh(lineGeo, lineMat);
    defenseLine.position.set(0, 0.055, 0.72);
    this.scene.add(defenseLine);

    // Distant stylized mountains silhouette
    const mtnMat = new THREE.MeshStandardMaterial({ color: '#4d6f82', roughness: 0.95, flatShading: true });
    const peaks = [
      [-10, 4.5, -18, 7],
      [-3.5, 5.2, -20, 8],
      [4.5, 4.8, -19, 7.5],
      [11, 4.2, -17, 6.8],
    ];
    for (const [x, h, z, r] of peaks) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h * 2, 6), mtnMat);
      cone.position.set(x, h * 0.6, z);
      this.scene.add(cone);
    }
  }

  private createPetals(): THREE.Points {
    const count = 48;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = 0.5 + Math.random() * 5;
      pos[i * 3 + 2] = -8 + Math.random() * 12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: '#ffacc3', size: 0.16, transparent: true, opacity: 0.85 });
    return new THREE.Points(geo, mat);
  }

  private async preloadAssets(): Promise<void> {
    const entries: [string, string][] = [
      ['hero', 'assets/models/hero_shixian.glb'],
      ['spearman', TROOP_ARCHETYPES.spearman.modelPath],
      ['crossbow', TROOP_ARCHETYPES.crossbow.modelPath],
      ['shield', TROOP_ARCHETYPES.shield.modelPath],
      ['bandit', ENEMY_ARCHETYPES.bandit.modelPath],
      ['archer', ENEMY_ARCHETYPES.archer.modelPath],
      ['wolf', ENEMY_ARCHETYPES.wolf.modelPath],
      ['heavy', ENEMY_ARCHETYPES.heavy.modelPath],
      ['boss', ENEMY_ARCHETYPES.boss.modelPath],
      ['outpost', 'assets/models/outpost_gate.glb'],
      ['gate', 'assets/models/env_gate.glb'],
      ['sakura', 'assets/models/env_sakura.glb'],
      ['bamboo', 'assets/models/env_bamboo.glb'],
    ];

    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const gltf = await this.loader.loadAsync(url);
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          root.position.y -= box.min.y;
          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          this.modelTemplates.set(key, root);
        } catch (err) {
          console.warn('Failed to load model', url, err);
        }
      })
    );

    // Mount Hero Shixian
    const heroTpl = this.modelTemplates.get('hero');
    if (heroTpl) {
      this.heroModel = heroTpl.clone(true);
      this.heroModel.scale.setScalar(1.06);
      this.heroGroup.add(this.heroModel);
    }

    // Mount Yunling Home Outpost Gate Posts (flanking the road at z = 1.6)
    const outpostTpl = this.modelTemplates.get('outpost');
    if (outpostTpl) {
      const outpost = outpostTpl.clone(true);
      outpost.position.set(0, 0, 1.55);
      this.scene.add(outpost);
    }

    // Mount Enemy Pass Gate + Flanking Trees
    const gateTpl = this.modelTemplates.get('gate');
    if (gateTpl) {
      const gate = gateTpl.clone(true);
      gate.position.set(0, 0, -9.2);
      gate.scale.setScalar(0.95);
      this.scene.add(gate);
    }

    const sakuraTpl = this.modelTemplates.get('sakura');
    if (sakuraTpl) {
      for (const [x, z, s, ry] of [
        [-4.9, -5.6, 1.05, 0.4],
        [5.0, -4.8, 1.1, -0.8],
        [-5.3, -1.6, 0.95, 1.2],
        [5.3, -1.4, 0.95, 2.1],
      ]) {
        const t = sakuraTpl.clone(true);
        t.position.set(x, 0, z);
        t.scale.setScalar(s);
        t.rotation.y = ry;
        this.scene.add(t);
      }
    }

    const bambooTpl = this.modelTemplates.get('bamboo');
    if (bambooTpl) {
      for (const [x, z, s, ry] of [
        [-4.3, -3.2, 1.0, 0.3],
        [4.3, -2.9, 1.0, 1.5],
        [-4.4, -7.2, 1.1, 0.9],
        [4.4, -7.0, 1.1, 2.4],
      ]) {
        const b = bambooTpl.clone(true);
        b.position.set(x, 0, z);
        b.scale.setScalar(s);
        b.rotation.y = ry;
        this.scene.add(b);
      }
    }
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitTargets: THREE.Object3D[] = [];
      for (const vis of this.enemyVisuals.values()) {
        hitTargets.push(vis.hitSphere);
      }
      const hits = this.raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const eid = hits[0].object.userData.enemyId as number | undefined;
        if (eid !== undefined) {
          this.onSelectEnemy(eid);
        }
      }
    });

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
    });
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(240, parent.clientWidth);
    const h = Math.max(180, parent.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;

    // Closer, lower-angle heroic camera on landscape/desktop; adapt FOV & Z smoothly on portrait phones
    if (aspect < 1.0) {
      const t = Math.max(0, Math.min(1, (1.0 - aspect) / 0.55));
      this.camera.fov = 58 + t * 10;
      this.baseCamPos.set(0, 3.15 + t * 0.55, 7.8 + t * 1.65);
      this.camLookAt.set(0, 0.45, 0.2);
    } else {
      this.camera.fov = 58;
      this.baseCamPos.set(0, 2.95, 7.45);
      this.camLookAt.set(0, 0.45, 0.25);
    }

    // Shift frustum vertically so Shixian, garrison, and enemy approach sit in upper ~50-55% above the translucent board
    const offsetFrac = aspect < 1.0 ? 0.185 : 0.20;
    this.camera.setViewOffset(w, h, 0, Math.round(h * offsetFrac), w, h);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.camLookAt);
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(128, Math.floor(w * 0.5)), Math.max(128, Math.floor(h * 0.5)));
  }

  public getHeroScreenPos(): { x: number; y: number } {
    const p = this.projectToOverlay(new THREE.Vector3(HERO_POS.x, 1.05, HERO_POS.z));
    return { x: p.x, y: p.y };
  }

  public triggerHeroChargePulse(color: GemColor): void {
    const hex = ELEMENTS[color].glowHex;
    const ringGeo = new THREE.RingGeometry(0.28, 0.44, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: hex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(HERO_POS.x, 0.12, HERO_POS.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.34, maxLife: 0.34, maxScale: 2.3 });
  }

  public triggerHeroShoot(
    targetPos: THREE.Vector3,
    color: GemColor | 'gold',
    piercing = false,
    onArrive?: () => void
  ): void {
    this.heroBowPull = 1.0;
    const dx = targetPos.x - HERO_POS.x;
    const dz = targetPos.z - HERO_POS.z;
    this.heroGroup.rotation.y = Math.atan2(dx, dz);

    const arrowGrp = new THREE.Group();
    const elemHex = color === 'gold' ? '#ffe082' : ELEMENTS[color].glowHex;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6),
      new THREE.MeshBasicMaterial({ color: elemHex })
    );
    shaft.rotation.x = Math.PI / 2;
    arrowGrp.add(shaft);

    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.24, 5),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.4;
    arrowGrp.add(head);

    const start = new THREE.Vector3(HERO_POS.x, 1.05, HERO_POS.z - 0.3);
    const end = targetPos.clone();
    end.y = 0.9;
    arrowGrp.position.copy(start);
    arrowGrp.lookAt(end);
    this.scene.add(arrowGrp);

    this.projectiles.push({
      mesh: arrowGrp,
      color,
      start,
      end,
      progress: 0,
      speed: piercing ? 4.6 : 5.6,
      piercing,
      onArrive,
    });
  }

  public triggerTroopBolt(startPos: THREE.Vector3, targetPos: THREE.Vector3, onArrive?: () => void): void {
    const boltGrp = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.48, 5),
      new THREE.MeshBasicMaterial({ color: '#ffd56e' })
    );
    shaft.rotation.x = Math.PI / 2;
    boltGrp.add(shaft);

    const start = new THREE.Vector3(startPos.x, 0.95, startPos.z - 0.25);
    const end = targetPos.clone();
    end.y = 0.85;
    boltGrp.position.copy(start);
    boltGrp.lookAt(end);
    this.scene.add(boltGrp);

    this.projectiles.push({
      mesh: boltGrp,
      color: 'gold',
      start,
      end,
      progress: 0,
      speed: 6.2,
      piercing: false,
      onArrive,
    });
  }

  public triggerSkillVFX(skillId: GemColor, targetPos: THREE.Vector3): void {
    const hex = ELEMENTS[skillId].glowHex;
    const ringGeo = new THREE.RingGeometry(0.35, 0.58, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(targetPos.x, 0.12, targetPos.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.48, maxLife: 0.48, maxScale: skillId === 'frost' ? 4.6 : 3.8 });

    if (skillId === 'frost' || skillId === 'fire' || skillId === 'spirit') {
      const colGeo = new THREE.CylinderGeometry(0.35, 0.75, 2.8, 8, 1, true);
      const colMat = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(targetPos.x, 1.4, targetPos.z);
      this.scene.add(col);
      this.bursts.push({ mesh: col, life: 0.4, maxLife: 0.4, scaleRate: 1.8 });
    }
  }

  public triggerTroopUpgradeVFX(type: TroopType): void {
    const pos = getTroopAnchorPos(type);
    const ringGeo = new THREE.RingGeometry(0.4, 0.65, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: '#ffd95e', side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    ring.position.set(pos.x, 0.1, pos.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxScale: 3.0 });
  }

  public triggerHitBurst(pos: THREE.Vector3, color: GemColor | 'gold', scale = 1.0): void {
    const hex = color === 'gold' ? '#ffe082' : ELEMENTS[color].glowHex;
    const geo = new THREE.IcosahedronGeometry(0.32 * scale, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.9,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, 0.85, pos.z);
    this.scene.add(mesh);
    this.bursts.push({ mesh, life: 0.24, maxLife: 0.24, scaleRate: 3.6 * scale });
  }

  public triggerLightningChain(points: THREE.Vector3[]): void {
    if (points.length < 2) return;
    const verts: THREE.Vector3[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i].clone().setY(0.95);
      const b = points[i + 1].clone().setY(0.95);
      const mid = a.clone().lerp(b, 0.5);
      mid.x += (Math.random() - 0.5) * 0.45;
      mid.y += 0.45 + Math.random() * 0.4;
      verts.push(a, mid, b);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(verts);
    const mat = new THREE.LineBasicMaterial({ color: '#ffe966', transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.arcs.push({ line, life: 0.28, maxLife: 0.28 });
  }

  public triggerShake(intensity = 0.16, duration = 0.22): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  public triggerHeroHurt(): void {
    this.heroHurtTimer = 0.3;
    this.triggerShake(0.24, 0.28);
  }

  private floatSeq = 0;

  public spawnFloatingText(worldPos: THREE.Vector3, text: string, color: string, scale = 1.0): void {
    const el = document.createElement('div');
    el.className = 'float-dmg';
    el.textContent = text;
    el.style.color = color;
    el.style.fontSize = `${Math.round(14 * scale)}px`;
    this.overlay.appendChild(el);

    const slot = this.floatSeq++ % 4;
    const xOffsets = [-0.55, 0.55, -0.35, 0.35];
    const yOffsets = [0.55, 0.78, 0.42, 0.92];

    const fd: FloatingDamage = {
      id: Math.random(),
      worldX: worldPos.x + xOffsets[slot],
      worldY: yOffsets[slot],
      worldZ: worldPos.z,
      text,
      color,
      scale,
      life: 0.75,
      maxLife: 0.75,
    };

    const start = performance.now();
    const tickFloat = () => {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= fd.maxLife || !el.isConnected) {
        el.remove();
        return;
      }
      const p = new THREE.Vector3(fd.worldX, fd.worldY + elapsed * 0.45, fd.worldZ);
      const proj = this.projectToOverlay(p);
      el.style.left = `${proj.x}px`;
      el.style.top = `${proj.y}px`;
      el.style.opacity = `${Math.max(0, 1 - Math.pow(elapsed / fd.maxLife, 1.8))}`;
      requestAnimationFrame(tickFloat);
    };
    requestAnimationFrame(tickFloat);
  }

  private projectToOverlay(worldPos: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const v = worldPos.clone().project(this.camera);
    const w = this.overlay.clientWidth;
    const h = this.overlay.clientHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z < 1,
    };
  }

  private ensureTroopVisual(troop: TroopSquadState): TroopVisualGroup {
    let grp = this.troopVisuals.get(troop.type);
    const tpl = this.modelTemplates.get(troop.type);
    const desiredCount = troop.squadSize;

    if (!grp) {
      const tagEl = document.createElement('div');
      tagEl.className = 'troop-tag';
      tagEl.innerHTML = `
        <div class="troop-name-row"></div>
        <div class="troop-hp-track"><div class="troop-hp-fill"></div></div>
      `;
      this.overlay.appendChild(tagEl);
      grp = {
        type: troop.type,
        units: [],
        auraRings: [],
        tagEl,
        builtCount: 0,
      };
      this.troopVisuals.set(troop.type, grp);
    }

    if (grp.builtCount !== desiredCount && tpl) {
      // Rebuild unit models for current squad size once template is loaded
      for (const u of grp.units) this.scene.remove(u);
      grp.units = [];
      grp.auraRings = [];

      const arch = TROOP_ARCHETYPES[troop.type];
      const formation = TROOP_FORMATIONS[troop.type][Math.min(2, Math.max(0, desiredCount - 1))];
      for (const slot of formation) {
        const uRoot = new THREE.Group();
        uRoot.position.set(slot.x, 0, slot.z);
        uRoot.rotation.y = Math.PI; // face -Z toward incoming monsters!

        const model = tpl.clone(true);
        model.scale.setScalar(arch.scale);
        uRoot.add(model);

        const ringGeo = new THREE.RingGeometry(0.36, 0.48, 16);
        ringGeo.rotateX(-Math.PI / 2);
        const aura = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ color: '#ffd566', side: THREE.DoubleSide, transparent: true, opacity: 0.3 })
        );
        aura.position.y = 0.04;
        uRoot.add(aura);

        this.scene.add(uRoot);
        grp.units.push(uRoot);
        grp.auraRings.push(aura);
      }
      grp.builtCount = desiredCount;
    }

    return grp;
  }

  public syncTroops(troops: TroopSquadState[], dt: number): void {
    for (const t of troops) {
      const grp = this.ensureTroopVisual(t);
      const isDown = t.hp <= 0;
      const formation = TROOP_FORMATIONS[t.type][Math.min(2, Math.max(0, grp.units.length - 1))];

      grp.units.forEach((u, idx) => {
        const slot = formation[idx] ?? formation[0];
        if (isDown) {
          u.position.set(slot.x, 0.04, slot.z + 0.15);
          u.rotation.x = 0.7;
          u.scale.setScalar(0.75);
        } else {
          const lunge = t.attackAnim > 0 ? Math.sin(t.attackAnim * Math.PI) * 0.32 : 0;
          const idleBob = Math.sin(this.time * 3.4 + idx * 1.3) * 0.02;
          u.position.set(slot.x, idleBob, slot.z - lunge);
          u.rotation.x = t.hitFlash > 0 ? -0.18 : 0;
          u.scale.setScalar(1.0 + Math.min(0.14, (t.level - 1) * 0.02));
        }

        const aura = grp.auraRings[idx];
        if (aura) {
          const mat = aura.material as THREE.MeshBasicMaterial;
          if (isDown) {
            mat.opacity = 0;
          } else {
            mat.color.set(t.level >= 5 ? '#ffdf6b' : t.level >= 3 ? '#7af5b8' : '#73c6ff');
            mat.opacity = Math.min(0.78, 0.22 + (t.level - 1) * 0.09);
          }
        }
      });

      // Project compact troop status badge
      const anchor = formation[0];
      const proj = this.projectToOverlay(new THREE.Vector3(anchor.x, 1.55, anchor.z));
      grp.tagEl.style.display = proj.visible ? 'flex' : 'none';
      grp.tagEl.style.left = `${proj.x}px`;
      grp.tagEl.style.top = `${proj.y}px`;

      const nameRow = grp.tagEl.querySelector('.troop-name-row') as HTMLElement;
      const hpFill = grp.tagEl.querySelector('.troop-hp-fill') as HTMLElement;
      if (isDown) {
        nameRow.textContent = `${t.name} 休整${Math.ceil(t.respawnTimer)}s`;
        nameRow.style.color = '#ffb09e';
        hpFill.style.width = '0%';
      } else {
        nameRow.textContent = `${t.name} Lv.${t.level}${t.squadSize > 1 ? ` ×${t.squadSize}` : ''}`;
        nameRow.style.color = t.level >= 3 ? '#ffe885' : '#aef7d1';
        hpFill.style.width = `${Math.max(0, (t.hp / t.maxHp) * 100)}%`;
      }
    }
    void dt;
  }

  private createEnemyVisual(enemy: EnemyState): EnemyVisual {
    const root = new THREE.Group();
    const tpl = this.modelTemplates.get(enemy.type);
    const arch = ENEMY_ARCHETYPES[enemy.type];
    const model = tpl
      ? tpl.clone(true)
      : new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.6), new THREE.MeshStandardMaterial({ color: '#c44' }));
    const s = arch.scale * (enemy.isElite ? 1.18 : 1.0);
    model.scale.setScalar(s);
    root.add(model);

    const iceShell = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62 * s, 0),
      new THREE.MeshStandardMaterial({ color: '#78e3ff', transparent: true, opacity: 0.52, roughness: 0.2 })
    );
    iceShell.position.y = 0.7 * s;
    iceShell.visible = false;
    root.add(iceShell);

    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.75 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
      new THREE.MeshBasicMaterial({ color: '#64c2ff', transparent: true, opacity: 0.35, wireframe: true })
    );
    shieldDome.position.y = 0.25;
    shieldDome.visible = false;
    root.add(shieldDome);

    const burnGeo = new THREE.RingGeometry(0.38 * s, 0.52 * s, 12);
    burnGeo.rotateX(-Math.PI / 2);
    const burnRing = new THREE.Mesh(
      burnGeo,
      new THREE.MeshBasicMaterial({ color: '#ff6a2b', side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    burnRing.position.y = 0.06;
    burnRing.visible = false;
    root.add(burnRing);

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.85 * s, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.y = 0.75 * s;
    hitSphere.userData.enemyId = enemy.id;
    root.add(hitSphere);

    this.scene.add(root);
    return { root, model, iceShell, shieldDome, burnRing, hitSphere, walkPhase: Math.random() * 6 };
  }

  public syncEnemies(
    enemies: EnemyState[],
    troops: TroopSquadState[],
    focusEnemyId: number | null,
    ultActiveTimer: number,
    dt: number
  ): void {
    this.time += dt;
    const aliveIds = new Set<number>();

    if (this.heroBowPull > 0) this.heroBowPull = Math.max(0, this.heroBowPull - dt * 5.0);
    if (this.heroHurtTimer > 0) this.heroHurtTimer = Math.max(0, this.heroHurtTimer - dt);
    if (this.heroModel) {
      const breath = Math.sin(this.time * 3.2) * 0.025;
      this.heroModel.position.y = breath;
      this.heroModel.rotation.x = -this.heroBowPull * 0.14 + (this.heroHurtTimer > 0 ? 0.22 : 0);
    }
    const ultMat = this.heroUltRing.material as THREE.MeshBasicMaterial;
    if (ultActiveTimer > 0) {
      ultMat.opacity = 0.55 + 0.3 * Math.sin(this.time * 8);
      this.heroUltRing.rotation.y += dt * 3;
    } else {
      ultMat.opacity = 0;
    }

    this.syncTroops(troops, dt);

    // Floating petals
    const pArr = this.petals.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pArr.count; i++) {
      let x = pArr.getX(i) + Math.sin(this.time + i) * dt * 0.35;
      let y = pArr.getY(i) - dt * 0.45;
      let z = pArr.getZ(i) + dt * 0.2;
      if (y < 0.05) {
        y = 5.0;
        x = (Math.random() - 0.5) * 14;
        z = -8 + Math.random() * 12;
      }
      pArr.setXYZ(i, x, y, z);
    }
    pArr.needsUpdate = true;

    let focusPos: THREE.Vector3 | null = null;

    for (const e of enemies) {
      aliveIds.add(e.id);
      let vis = this.enemyVisuals.get(e.id);
      if (!vis) {
        vis = this.createEnemyVisual(e);
        this.enemyVisuals.set(e.id, vis);
      }

      vis.root.position.set(e.x, 0, e.z);
      if (e.freezeTimer <= 0) {
        vis.walkPhase += dt * (e.type === 'wolf' ? 9 : 6);
        vis.model.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.09;
        vis.model.rotation.z = Math.sin(vis.walkPhase) * 0.05;
      }
      const lunge = e.breachAnim > 0 ? Math.sin(e.breachAnim * Math.PI) * 0.45 : 0;
      vis.model.position.z = lunge;

      vis.iceShell.visible = e.freezeTimer > 0;
      vis.shieldDome.visible = e.shield > 0 || e.bossCharging > 0;
      vis.burnRing.visible = e.burnStacks > 0;
      if (e.burnStacks > 0) vis.burnRing.rotation.z += dt * 4;

      if (e.id === focusEnemyId) {
        focusPos = vis.root.position;
      }

      let tag = this.enemyDomMap.get(e.id);
      if (!tag) {
        tag = document.createElement('div');
        tag.className = 'enemy-tag';
        tag.innerHTML = `
          <div class="enemy-name-row"></div>
          <div class="enemy-hp-track">
            <div class="enemy-hp-fill"></div>
            <div class="enemy-shield-fill"></div>
          </div>
          <div class="enemy-telegraph"><div class="enemy-telegraph-fill"></div></div>
          <div class="enemy-statuses"></div>
        `;
        this.overlay.appendChild(tag);
        this.enemyDomMap.set(e.id, tag);
      }

      const headWorld = new THREE.Vector3(e.x, e.isBoss ? 2.45 : e.isElite ? 1.85 : 1.55, e.z);
      const proj = this.projectToOverlay(headWorld);
      tag.style.display = proj.visible ? 'flex' : 'none';
      tag.style.left = `${proj.x}px`;
      tag.style.top = `${proj.y}px`;

      const nameRow = tag.querySelector('.enemy-name-row') as HTMLElement;
      const focusBadge = e.id === focusEnemyId ? '🎯' : '';
      const prefix = e.isBoss ? '👑' : e.isElite ? '★' : '';
      nameRow.textContent = `${focusBadge}${prefix}${e.name}`;
      nameRow.style.color = e.id === focusEnemyId ? '#ffe566' : e.isBoss ? '#ff9d7a' : '#fff8ea';

      const hpFill = tag.querySelector('.enemy-hp-fill') as HTMLElement;
      hpFill.style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;

      const shieldFill = tag.querySelector('.enemy-shield-fill') as HTMLElement;
      if (e.shield > 0 && e.maxShield > 0) {
        shieldFill.style.display = 'block';
        shieldFill.style.width = `${Math.min(100, (e.shield / e.maxShield) * 100)}%`;
      } else {
        shieldFill.style.display = 'none';
      }

      const teleRow = tag.querySelector('.enemy-telegraph') as HTMLElement;
      const teleFill = tag.querySelector('.enemy-telegraph-fill') as HTMLElement;
      const ratio =
        e.isBoss && e.bossCharging > 0
          ? 1 - e.bossCharging / e.bossMaxCharge
          : e.maxTelegraph > 0
            ? 1 - e.attackTelegraph / e.maxTelegraph
            : 0;
      teleRow.style.display = ratio > 0.02 ? 'block' : 'none';
      teleFill.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
      teleFill.style.background = e.isBoss && e.bossCharging > 0 ? '#ff3d2e' : '#f3b23a';

      const statusRow = tag.querySelector('.enemy-statuses') as HTMLElement;
      const chips: string[] = [];
      if (e.burnStacks > 0) chips.push(`<span class="status-chip" style="background:#d9481e;">灼烧×${e.burnStacks}</span>`);
      if (e.freezeTimer > 0) chips.push(`<span class="status-chip" style="background:#1c8ad9;">冻结</span>`);
      if (e.shockTimer > 0) chips.push(`<span class="status-chip" style="background:#b8860b;">感电</span>`);
      if (e.armorBreakTimer > 0) chips.push(`<span class="status-chip" style="background:#7a44a8;">破甲</span>`);
      statusRow.innerHTML = chips.join('');
    }

    for (const [id, vis] of this.enemyVisuals.entries()) {
      if (!aliveIds.has(id)) {
        this.scene.remove(vis.root);
        this.enemyVisuals.delete(id);
      }
    }
    for (const [id, dom] of this.enemyDomMap.entries()) {
      if (!aliveIds.has(id)) {
        dom.remove();
        this.enemyDomMap.delete(id);
      }
    }

    if (focusPos) {
      this.focusRing.visible = true;
      this.focusRing.position.set(focusPos.x, 0.06, focusPos.z);
      this.focusRing.rotation.z += dt * 2.4;
      const s = 1 + 0.08 * Math.sin(this.time * 6);
      this.focusRing.scale.set(s, s, 1);
    } else {
      this.focusRing.visible = false;
    }

    // Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.progress += dt * p.speed;
      if (p.progress >= 1) {
        this.scene.remove(p.mesh);
        this.triggerHitBurst(p.end, p.color, p.piercing ? 1.2 : 0.85);
        if (p.onArrive) p.onArrive();
        this.projectiles.splice(i, 1);
      } else {
        p.mesh.position.lerpVectors(p.start, p.end, p.progress);
      }
    }

    // Bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.bursts.splice(i, 1);
      } else {
        const t = 1 - b.life / b.maxLife;
        b.mesh.scale.setScalar(1 + t * b.scaleRate);
        const m = (b.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = 1 - t;
      }
    }

    // Expanding Ring Waves
    for (let i = this.ringWaves.length - 1; i >= 0; i--) {
      const rw = this.ringWaves[i];
      rw.life -= dt;
      if (rw.life <= 0) {
        this.scene.remove(rw.mesh);
        rw.mesh.geometry.dispose();
        this.ringWaves.splice(i, 1);
      } else {
        const t = 1 - rw.life / rw.maxLife;
        rw.mesh.scale.setScalar(1 + t * rw.maxScale);
        (rw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
      }
    }

    // Lightning arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const a = this.arcs[i];
      a.life -= dt;
      if (a.life <= 0) {
        this.scene.remove(a.line);
        a.line.geometry.dispose();
        this.arcs.splice(i, 1);
      } else {
        (a.line.material as THREE.LineBasicMaterial).opacity = a.life / a.maxLife;
      }
    }

    // Camera shake
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.set(this.baseCamPos.x + sx, this.baseCamPos.y + sy, this.baseCamPos.z);
    } else {
      this.shakeIntensity = 0;
      this.camera.position.copy(this.baseCamPos);
    }
    this.camera.lookAt(this.camLookAt);
  }

  public render(): void {
    if (this.contextLost) return;
    this.composer.render();
  }
}

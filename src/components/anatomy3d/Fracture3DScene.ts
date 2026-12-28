import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildBoneAssembly, type BoneAssembly } from './boneGeometry';
import {
  buildRealBoneAssembly,
  formatVesselLabel,
  loadAnatomicalArchetype,
} from './anatomicalMeshLoader';
import { buildFixationHardware } from './hardwareGeometry';
import { createAnatomyMaterials, type AnatomyMaterials } from './materials';
import type {
  AnatomyLabelAnchor,
  BoneArchetype,
  CameraPreset,
  RenderMode,
  Subtype3DProfile,
  Topic3DConfig,
  Vec3,
} from './types';

/**
 * Standard wrist & forearm radiographs place the hand/carpals superiorly (+Y)
 * and the proximal forearm inferiorly (-Y), opposite to standing BodyParts3D.
 */
const RADIOGRAPH_FLIP_Z_ARCHETYPES: ReadonlySet<BoneArchetype> = new Set([
  'distal-radius',
  'scaphoid',
  'forearm',
]);

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface Fracture3DSceneOptions {
  isDark: boolean;
  onProjectedLabels?: (labels: ProjectedLabel[]) => void;
  onLabelsChange?: (labels: AnatomyLabelAnchor[]) => void;
  onWebGLContextLost?: () => void;
  onAnatomySourceChange?: (source: 'real' | 'procedural') => void;
}

const DEFAULT_CAMERA_VIEWS: Record<CameraPreset, { pos: Vec3; target: Vec3 }> = {
  orbit: { pos: [2.4, 1.15, 4.35], target: [0, 0, 0] },
  ap: { pos: [0, 0.1, 4.85], target: [0, 0, 0] },
  lateral: { pos: [4.85, 0.1, 0.05], target: [0, 0, 0] },
  oblique: { pos: [3.2, 0.9, 3.3], target: [0, 0, 0] },
};

export class Fracture3DScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private materials: AnatomyMaterials;
  private rootGroup: THREE.Group;
  private orientationGroup: THREE.Group;
  private boneAssembly: BoneAssembly | null = null;
  private neurovascularGroup: THREE.Group;
  private forceArrowsGroup: THREE.Group;
  private hardwareGroup: THREE.Group | null = null;
  private resizeObserver: ResizeObserver;
  private rafId: number | null = null;
  private disposed = false;

  private isDark: boolean;
  private currentTopic: Topic3DConfig | null = null;
  private currentProfile: Subtype3DProfile | null = null;
  private renderMode: RenderMode = 'anatomical';
  private showFixation = false;
  private playing = true;
  private targetDisplacement = 1.0;
  private currentDisplacement = 1.0;
  private animPhase = 0;
  private lastTime = 0;

  private camTargetPos: THREE.Vector3 | null = null;
  private camTargetLook: THREE.Vector3 | null = null;
  private arteryMeshes: THREE.Mesh[] = [];
  private labelAnchors: AnatomyLabelAnchor[] = [];
  private onProjectedLabels?: (labels: ProjectedLabel[]) => void;
  private onLabelsChange?: (labels: AnatomyLabelAnchor[]) => void;
  private onAnatomySourceChange?: (source: 'real' | 'procedural') => void;
  private loadToken = 0;
  private projVec = new THREE.Vector3();

  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;

  constructor(container: HTMLElement, options: Fracture3DSceneOptions) {
    this.container = container;
    this.isDark = options.isDark;
    this.onProjectedLabels = options.onProjectedLabels;
    this.onLabelsChange = options.onLabelsChange;
    this.onAnatomySourceChange = options.onAnatomySourceChange;

    this.scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    this.camera.position.set(...DEFAULT_CAMERA_VIEWS.orbit.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = isDarkExposure(this.isDark);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      options.onWebGLContextLost?.();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 8.5;
    this.controls.addEventListener('start', () => {
      // Cancel preset lerp if user grabs camera
      this.camTargetPos = null;
      this.camTargetLook = null;
    });

    this.materials = createAnatomyMaterials(this.isDark);

    // 3-point clinical studio lighting
    this.ambientLight = new THREE.AmbientLight(0xffffff, this.isDark ? 0.42 : 0.65);
    this.hemiLight = new THREE.HemisphereLight(
      this.isDark ? 0x9ec6e0 : 0xffffff,
      this.isDark ? 0x1a222c : 0xd8d0c4,
      this.isDark ? 0.55 : 0.7,
    );
    this.keyLight = new THREE.DirectionalLight(0xfffaf2, this.isDark ? 1.5 : 1.45);
    this.keyLight.position.set(4.5, 5.5, 5.0);
    this.rimLight = new THREE.DirectionalLight(this.isDark ? 0x69b8d6 : 0xbddbf0, 0.85);
    this.rimLight.position.set(-4.5, 2.5, -4.5);
    this.fillLight = new THREE.DirectionalLight(0xf6ede0, 0.55);
    this.fillLight.position.set(-3.0, -2.0, 4.0);

    this.scene.add(
      this.ambientLight,
      this.hemiLight,
      this.keyLight,
      this.rimLight,
      this.fillLight,
    );

    this.rootGroup = new THREE.Group();
    this.orientationGroup = new THREE.Group();
    this.neurovascularGroup = new THREE.Group();
    this.forceArrowsGroup = new THREE.Group();
    this.orientationGroup.add(this.neurovascularGroup, this.forceArrowsGroup);
    this.rootGroup.add(this.orientationGroup);
    this.scene.add(this.rootGroup);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private clearGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
    }
  }

  public setTheme(isDark: boolean): void {
    if (this.isDark === isDark) return;
    this.isDark = isDark;
    this.renderer.toneMappingExposure = isDarkExposure(isDark);
    this.ambientLight.intensity = isDark ? 0.42 : 0.65;
    this.hemiLight.color.setHex(isDark ? 0x9ec6e0 : 0xffffff);
    this.hemiLight.groundColor.setHex(isDark ? 0x1a222c : 0xd8d0c4);
    this.hemiLight.intensity = isDark ? 0.55 : 0.7;
    this.rimLight.color.setHex(isDark ? 0x69b8d6 : 0xbddbf0);

    const oldMats = this.materials;
    this.materials = createAnatomyMaterials(isDark);
    if (this.currentTopic && this.currentProfile) {
      this.setFracture(this.currentTopic, this.currentProfile);
    }
    oldMats.dispose();
  }

  private rebuildProceduralNeurovascular(
    topic: Topic3DConfig,
    skipArteries = false,
  ): void {
    for (const nv of topic.neurovascular) {
      if (skipArteries && nv.kind === 'artery') continue;
      const curve = new THREE.CatmullRomCurve3(
        nv.points.map((p) => new THREE.Vector3(...p)),
      );
      const geo = new THREE.TubeGeometry(curve, 28, nv.radius, 10, false);
      const mat =
        nv.kind === 'artery'
          ? this.materials.artery
          : nv.kind === 'nerve'
            ? this.materials.nerve
            : this.materials.ligament;
      const mesh = new THREE.Mesh(geo, mat);
      this.neurovascularGroup.add(mesh);
      if (nv.kind === 'artery') this.arteryMeshes.push(mesh);
    }
  }

  private updateActiveLabels(
    topic: Topic3DConfig,
    realArteries: THREE.Mesh[] = [],
    realNerves: THREE.Mesh[] = [],
  ): void {
    const labels: AnatomyLabelAnchor[] = [];
    const seenNormalized = new Set<string>();
    const norm = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/\b(artery|nerve|a|n|branch|br)\b/g, '')
        .trim();

    // 1. Real BodyParts3D arterial meshes (anchored at actual 3D mesh center)
    for (let i = 0; i < realArteries.length; i++) {
      const m = realArteries[i];
      m.geometry.computeBoundingBox();
      const box = m.geometry.boundingBox;
      if (!box) continue;
      const center = new THREE.Vector3();
      box.getCenter(center);
      // Slight lateral/vertical stagger when multiple arteries are close
      const xOffset = center.x >= 0 ? 0.22 : -0.22;
      const yOffset = (i % 2 === 0 ? 0.14 : -0.14);
      const text = formatVesselLabel(m.name);
      labels.push({
        id: `nv-art-${m.name}`,
        text,
        position: [center.x + xOffset, center.y + yOffset, center.z],
        tone: 'artery',
      });
      seenNormalized.add(norm(text));
    }

    // 2. Real BodyParts3D nerve meshes (if present)
    for (const m of realNerves) {
      m.geometry.computeBoundingBox();
      const box = m.geometry.boundingBox;
      if (!box) continue;
      const center = new THREE.Vector3();
      box.getCenter(center);
      const text = formatVesselLabel(m.name);
      labels.push({
        id: `nv-nrv-${m.name}`,
        text,
        position: [center.x + (center.x >= 0 ? 0.2 : -0.2), center.y, center.z],
        tone: 'nerve',
      });
      seenNormalized.add(norm(text));
    }

    // 3. Procedural neurovascular structures (all nerves + fallback arteries)
    const skipProcArteries = realArteries.length > 0;
    for (let i = 0; i < topic.neurovascular.length; i++) {
      const nv = topic.neurovascular[i];
      if (skipProcArteries && nv.kind === 'artery') continue;
      if (nv.kind === 'ligament') continue;
      const mid = nv.points[Math.floor(nv.points.length / 2)] ?? nv.points[0];
      if (!mid) continue;
      const shortText = nv.label.replace(/\s*\([^)]*\)/g, '').trim();
      const key = norm(shortText);
      if (seenNormalized.has(key)) continue;
      seenNormalized.add(key);
      labels.push({
        id: `nv-proc-${i}`,
        text: shortText,
        position: [mid[0] + (mid[0] >= 0 ? 0.2 : -0.2), mid[1], mid[2]],
        tone: nv.kind === 'artery' ? 'artery' : 'nerve',
      });
    }

    // 4. Keep non-duplicate anatomical / fracture / physis labels from topic config
    for (const lbl of topic.labels) {
      const key = norm(lbl.text);
      if (lbl.tone === 'risk' && seenNormalized.has(key)) continue;
      labels.push(lbl);
    }

    this.labelAnchors = labels;
    this.onLabelsChange?.(labels);
  }

  public setFracture(topic: Topic3DConfig, profile: Subtype3DProfile): void {
    this.currentTopic = topic;
    this.currentProfile = profile;
    const token = ++this.loadToken;

    // Align 3D model orientation with clinical radiograph convention
    this.orientationGroup.rotation.set(
      0,
      0,
      RADIOGRAPH_FLIP_Z_ARCHETYPES.has(topic.archetype) ? Math.PI : 0,
    );

    // Clear previous bone assembly & overlays
    if (this.boneAssembly) {
      this.orientationGroup.remove(this.boneAssembly.root);
      this.boneAssembly.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
      });
      this.boneAssembly = null;
    }
    if (this.hardwareGroup) {
      this.orientationGroup.remove(this.hardwareGroup);
      this.hardwareGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
      });
      this.hardwareGroup = null;
    }
    this.clearGroup(this.neurovascularGroup);
    this.clearGroup(this.forceArrowsGroup);
    this.arteryMeshes = [];

    // Build instant procedural bone assembly (seamless fallback & zero blank frame)
    this.boneAssembly = buildBoneAssembly(
      topic.archetype,
      profile,
      Boolean(topic.isPediatric),
      this.materials,
    );
    this.boneAssembly.applyRenderMode(this.renderMode, this.materials);
    this.orientationGroup.add(this.boneAssembly.root);
    this.onAnatomySourceChange?.('procedural');

    // Build fixation hardware
    this.hardwareGroup = buildFixationHardware(
      profile.fixation,
      topic.archetype,
      profile.fracturePlaneY,
      this.materials,
    );
    this.hardwareGroup.visible = this.showFixation && profile.fixation !== 'none';
    this.orientationGroup.add(this.hardwareGroup);

    // Build procedural neurovascular structures at risk
    this.rebuildProceduralNeurovascular(topic, false);
    this.updateActiveLabels(topic);

    // Asynchronously upgrade to real BodyParts3D GLB anatomy when available
    void loadAnatomicalArchetype(topic.archetype).then((loaded) => {
      if (this.disposed || token !== this.loadToken || !loaded) return;

      const built = buildRealBoneAssembly(
        loaded,
        topic.archetype,
        profile,
        Boolean(topic.isPediatric),
        this.materials,
      );

      if (this.boneAssembly) {
        this.orientationGroup.remove(this.boneAssembly.root);
        this.boneAssembly.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
        });
      }

      this.boneAssembly = built.assembly;
      this.boneAssembly.applyRenderMode(this.renderMode, this.materials);
      this.orientationGroup.add(this.boneAssembly.root);

      // Replace procedural arteries with real BodyParts3D arterial meshes while keeping
      // clinically critical peripheral nerve paths (median, ulnar, radial, peroneal)
      if (built.arteryMeshes.length > 0 || built.nerveMeshes.length > 0) {
        this.clearGroup(this.neurovascularGroup);
        this.arteryMeshes = [];
        for (const a of built.arteryMeshes) {
          this.neurovascularGroup.add(a);
          this.arteryMeshes.push(a);
        }
        for (const n of built.nerveMeshes) {
          this.neurovascularGroup.add(n);
        }
        this.rebuildProceduralNeurovascular(topic, built.arteryMeshes.length > 0);
        this.neurovascularGroup.visible = this.renderMode !== 'xray';
        this.updateActiveLabels(topic, built.arteryMeshes, built.nerveMeshes);
      }

      this.applyDisplacement(this.showFixation ? 0 : this.currentDisplacement);
      this.onAnatomySourceChange?.('real');
    });

    // Build deforming force arrows
    const forces = profile.deformingForces ?? topic.defaultDeformingForces;
    for (const f of forces) {
      const dir = new THREE.Vector3(...f.direction).normalize();
      const len = Math.max(0.45, new THREE.Vector3(...f.direction).length());
      const arrowGroup = new THREE.Group();
      arrowGroup.position.set(...f.origin);

      const shaftLen = len * 0.72;
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, shaftLen, 10),
        this.materials.forceArrow,
      );
      shaft.position.y = shaftLen / 2;

      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.075, len * 0.28, 12),
        this.materials.forceArrow,
      );
      head.position.y = shaftLen + len * 0.14;

      arrowGroup.add(shaft, head);
      arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      this.forceArrowsGroup.add(arrowGroup);
    }

    this.applyDisplacement(this.showFixation ? 0 : this.targetDisplacement);
  }

  public setRenderMode(mode: RenderMode): void {
    this.renderMode = mode;
    this.boneAssembly?.applyRenderMode(mode, this.materials);
    this.neurovascularGroup.visible = mode !== 'xray';
  }

  public setDisplacement(value: number): void {
    this.targetDisplacement = Math.max(0, Math.min(1, value));
  }

  public setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  public setShowFixation(show: boolean): void {
    this.showFixation = show;
    if (this.hardwareGroup && this.currentProfile) {
      this.hardwareGroup.visible = show && this.currentProfile.fixation !== 'none';
    }
    this.forceArrowsGroup.visible = !show;
  }

  public setCameraPreset(preset: CameraPreset): void {
    const custom = this.currentTopic?.cameraViews?.[preset];
    const fallback = DEFAULT_CAMERA_VIEWS[preset];
    const pos = custom?.pos ?? fallback.pos;
    const target = custom?.target ?? fallback.target;
    this.camTargetPos = new THREE.Vector3(...pos);
    this.camTargetLook = new THREE.Vector3(...target);
  }

  private applyDisplacement(t: number): void {
    if (!this.boneAssembly || !this.currentProfile) return;
    const [dx, dy, dz] = this.currentProfile.displacement;
    const [rx, ry, rz] = this.currentProfile.rotation;

    this.boneAssembly.distalGroup.position.set(dx * t, dy * t, dz * t);
    this.boneAssembly.distalGroup.rotation.set(rx * t, ry * t, rz * t);

    // Subtle scatter on comminution fragments
    this.boneAssembly.comminutionGroup.scale.setScalar(0.92 + 0.16 * t);
    this.boneAssembly.comminutionGroup.position.set(dx * t * 0.45, dy * t * 0.45, dz * t * 0.45);
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.animPhase += dt;

    // Gentle living physiological idle sway
    const swayY = Math.sin(this.animPhase * 0.42) * 0.045;
    const swayX = Math.cos(this.animPhase * 0.31) * 0.018;
    this.rootGroup.rotation.y = swayY;
    this.rootGroup.position.y = swayX;

    // Deforming-force living animation (gentle breathing between target and slightly reduced)
    const desired = this.showFixation
      ? 0
      : this.playing
        ? this.targetDisplacement * (0.68 + 0.32 * (0.5 + 0.5 * Math.sin(this.animPhase * 1.45)))
        : this.targetDisplacement;

    this.currentDisplacement += (desired - this.currentDisplacement) * Math.min(1, dt * 6.5);
    this.applyDisplacement(this.currentDisplacement);

    // Pulse deforming force arrows opacity
    this.materials.forceArrow.opacity = 0.65 + 0.3 * (0.5 + 0.5 * Math.sin(this.animPhase * 3.2));

    // Smooth camera preset transition
    if (this.camTargetPos && this.camTargetLook) {
      const alpha = Math.min(1, dt * 6.0);
      this.camera.position.lerp(this.camTargetPos, alpha);
      this.controls.target.lerp(this.camTargetLook, alpha);
      if (this.camera.position.distanceTo(this.camTargetPos) < 0.03) {
        this.camTargetPos = null;
        this.camTargetLook = null;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    // Project 3D label anchors to screen coordinates (DOM ref updated directly by React wrapper)
    if (this.onProjectedLabels && this.labelAnchors.length > 0) {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      const projected: ProjectedLabel[] = [];
      for (const anchor of this.labelAnchors) {
        this.projVec.set(...anchor.position);
        this.projVec.applyMatrix4(this.orientationGroup.matrixWorld);
        this.projVec.project(this.camera);
        const visible = this.projVec.z >= -1 && this.projVec.z <= 1;
        projected.push({
          id: anchor.id,
          x: (this.projVec.x * 0.5 + 0.5) * w,
          y: (-this.projVec.y * 0.5 + 0.5) * h,
          visible,
        });
      }
      this.onProjectedLabels(projected);
    }
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    if (this.boneAssembly) {
      this.boneAssembly.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
      });
    }
    if (this.hardwareGroup) {
      this.hardwareGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
      });
    }
    this.clearGroup(this.neurovascularGroup);
    this.clearGroup(this.forceArrowsGroup);
    this.materials.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

function isDarkExposure(isDark: boolean): number {
  return isDark ? 1.12 : 1.04;
}

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildBoneAssembly, type BoneAssembly } from './boneGeometry';
import {
  buildRealBoneAssembly,
  formatVesselLabel,
  loadAnatomicalArchetype,
} from './anatomicalMeshLoader';
import { buildForceArrowAnchor, type BuiltForceArrowAnchor } from './forceArrowGeometry';
import { buildFixationHardware } from './hardwareGeometry';
import { createAnatomyMaterials, type AnatomyMaterials } from './materials';
import {
  clampDisplacementScale,
  clampFractureGap,
  computeFragmentOffset,
  computeJointDislocationTransform,
  computeRotationScale,
} from '../../utils/fractureDisplacement';
import type {
  AnatomyLabelAnchor,
  BoneArchetype,
  CameraPreset,
  ForceVectorKind,
  RenderMode,
  Subtype3DProfile,
  Topic3DConfig,
  Vec3,
} from './types';

/** Detect software WebGL (SwiftShader/llvmpipe/WARP) strictly for rendering cost pacing. */
function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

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

export interface ForceArrowMeta {
  id: string;
  kind: ForceVectorKind;
  labelText: string;
}

export interface ProjectedForceArrow {
  id: string;
  kind: ForceVectorKind;
  contactX: number;
  contactY: number;
  tailX: number;
  tailY: number;
  tipX: number;
  tipY: number;
  visible: boolean;
}

export interface Fracture3DSceneOptions {
  isDark: boolean;
  onProjectedLabels?: (labels: ProjectedLabel[]) => void;
  onLabelsChange?: (labels: AnatomyLabelAnchor[]) => void;
  onForcesChange?: (forces: ForceArrowMeta[]) => void;
  onProjectedForces?: (forces: ProjectedForceArrow[]) => void;
  onWebGLContextLost?: () => void;
  onWebGLContextRestored?: () => void;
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
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private envTexture: THREE.Texture | null = null;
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
  private swTimerId: number | null = null;
  private isSoftwareGl: boolean;
  private disposed = false;
  private paused = false;

  private isDark: boolean;
  private currentTopic: Topic3DConfig | null = null;
  private currentProfile: Subtype3DProfile | null = null;
  private currentPreset: CameraPreset = 'orbit';
  private renderMode: RenderMode = 'anatomical';
  private showFixation = false;
  private showForces = true;
  private targetDisplacement = 0.6;
  private currentDisplacement = 0.6;
  private targetGap = 0.6;
  private currentGap = 0.6;
  private lastTime = 0;

  private camTargetPos: THREE.Vector3 | null = null;
  private camTargetLook: THREE.Vector3 | null = null;
  private arteryMeshes: THREE.Mesh[] = [];
  private realArteryMeshes: THREE.Mesh[] = [];
  private realNerveMeshes: THREE.Mesh[] = [];
  private builtForceArrows: BuiltForceArrowAnchor[] = [];
  private labelAnchors: AnatomyLabelAnchor[] = [];
  private labelObjectMap = new Map<string, THREE.Object3D>();
  private onProjectedLabels?: (labels: ProjectedLabel[]) => void;
  private onLabelsChange?: (labels: AnatomyLabelAnchor[]) => void;
  private onForcesChange?: (forces: ForceArrowMeta[]) => void;
  private onProjectedForces?: (forces: ProjectedForceArrow[]) => void;
  private onContextLost: (e: Event) => void;
  private onContextRestored: () => void;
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
    this.isSoftwareGl = detectSoftwareWebGL();
    this.onProjectedLabels = options.onProjectedLabels;
    this.onLabelsChange = options.onLabelsChange;
    this.onForcesChange = options.onForcesChange;
    this.onProjectedForces = options.onProjectedForces;
    this.onAnatomySourceChange = options.onAnatomySourceChange;

    this.scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    this.camera.position.set(...DEFAULT_CAMERA_VIEWS.orbit.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = isDarkExposure(this.isDark);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Studio PBR environment map for crisp metallic implant & cortical reflections
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      this.envTexture = this.envRenderTarget.texture;
      this.scene.environment = this.envTexture;
      this.scene.environmentIntensity = this.isDark ? 0.55 : 0.26;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      // Non-fatal fallback if PMREM fails on constrained drivers
    }

    this.onContextLost = (e: Event) => {
      e.preventDefault();
      options.onWebGLContextLost?.();
    };
    this.onContextRestored = () => {
      options.onWebGLContextRestored?.();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored, false);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 8.5;
    this.controls.addEventListener('start', () => {
      // Cancel preset lerp if user grabs camera
      this.camTargetPos = null;
      this.camTargetLook = null;
    });

    this.materials = createAnatomyMaterials(this.isDark);

    // 3-point clinical studio lighting sculpted for strong cortical figure-ground contrast
    this.ambientLight = new THREE.AmbientLight(0xffffff, this.isDark ? 0.42 : 0.36);
    this.hemiLight = new THREE.HemisphereLight(
      this.isDark ? 0x9ec6e0 : 0xf8fbff,
      this.isDark ? 0x1a222c : 0x8d9aa8,
      this.isDark ? 0.55 : 0.48,
    );
    this.keyLight = new THREE.DirectionalLight(0xfffaf0, this.isDark ? 1.5 : 1.65);
    this.keyLight.position.set(4.5, 5.5, 5.0);
    this.rimLight = new THREE.DirectionalLight(this.isDark ? 0x69b8d6 : 0x9ec2dc, 0.72);
    this.rimLight.position.set(-4.5, 2.5, -4.5);
    this.fillLight = new THREE.DirectionalLight(0xf2e8da, this.isDark ? 0.55 : 0.38);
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
    this.scheduleNextFrame();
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

  private clearForceArrows(): void {
    for (const arrow of this.builtForceArrows) {
      arrow.root.parent?.remove(arrow.root);
    }
    this.builtForceArrows = [];
    this.clearGroup(this.forceArrowsGroup);
  }

  private emitForceMeta(): void {
    const visible = this.showForces && !this.showFixation;
    this.onForcesChange?.(
      visible
        ? this.builtForceArrows.map((a) => ({
            id: a.id,
            kind: a.kind,
            labelText: a.labelText,
          }))
        : [],
    );
  }

  private syncForceVisibility(): void {
    const visible = this.showForces && !this.showFixation;
    this.forceArrowsGroup.visible = visible;
    for (const arrow of this.builtForceArrows) {
      arrow.root.visible = visible;
    }
    this.emitForceMeta();
  }

  private rebuildForceArrows(topic: Topic3DConfig, profile: Subtype3DProfile): void {
    this.clearForceArrows();
    const forces = profile.deformingForces ?? topic.defaultDeformingForces;
    const assembly = this.boneAssembly;

    for (let i = 0; i < forces.length; i++) {
      const force = forces[i];
      const desiredAttach = force.attachTo ?? (force.kind === 'impact' ? 'world' : 'distal');

      let parentGroup: THREE.Group = this.forceArrowsGroup;
      let pivot: THREE.Vector3 | null = null;

      if (assembly) {
        if (desiredAttach === 'distal' && assembly.distalGroup.children.length > 0) {
          parentGroup = assembly.distalGroup;
          pivot = assembly.distalPivot ?? null;
        } else if (desiredAttach === 'proximal' || desiredAttach === 'distal') {
          parentGroup = assembly.proximalGroup;
          pivot = assembly.proximalPivot ?? null;
        }
      }

      const built = buildForceArrowAnchor(force, i, pivot);
      parentGroup.add(built.root);
      this.builtForceArrows.push(built);
    }

    this.syncForceVisibility();
  }

  public setTheme(isDark: boolean): void {
    if (this.isDark === isDark) return;
    this.isDark = isDark;
    this.renderer.toneMappingExposure = isDarkExposure(isDark);
    this.scene.environmentIntensity = isDark ? 0.55 : 0.26;
    this.ambientLight.intensity = isDark ? 0.42 : 0.36;
    this.hemiLight.color.setHex(isDark ? 0x9ec6e0 : 0xf8fbff);
    this.hemiLight.groundColor.setHex(isDark ? 0x1a222c : 0x8d9aa8);
    this.hemiLight.intensity = isDark ? 0.55 : 0.48;
    this.keyLight.intensity = isDark ? 1.5 : 1.65;
    this.rimLight.color.setHex(isDark ? 0x69b8d6 : 0x9ec2dc);
    this.fillLight.intensity = isDark ? 0.55 : 0.38;

    const oldMats = this.materials;
    this.materials = createAnatomyMaterials(isDark);
    if (this.currentTopic && this.currentProfile) {
      this.setFracture(this.currentTopic, this.currentProfile, true);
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
    this.labelObjectMap.clear();
    const seenNormalized = new Set<string>();
    const norm = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/\b(artery|nerve|a|n|branch|br)\b/g, '')
        .trim();

    // 1. Live deforming force vector callouts (track moving fragments dynamically)
    if (this.showForces && !this.showFixation) {
      for (const arrow of this.builtForceArrows) {
        labels.push({
          id: arrow.id,
          text: arrow.labelText,
          position: [0, 0, 0],
          tone: 'force',
        });
        this.labelObjectMap.set(arrow.id, arrow.labelAnchor);
        seenNormalized.add(norm(arrow.labelText));
      }
    }

    // 1b. Live joint dislocation callouts (track dislocated articulating bones dynamically)
    if (!this.showFixation && this.boneAssembly) {
      if (this.boneAssembly.primaryDislocationLabel && this.boneAssembly.primaryDislocationAnchor) {
        const id = 'joint-disloc-primary';
        seenNormalized.add(norm(this.boneAssembly.primaryDislocationLabel));
        this.labelObjectMap.set(id, this.boneAssembly.primaryDislocationAnchor);
        labels.push({
          id,
          text: this.boneAssembly.primaryDislocationLabel,
          position: [0, 0, 0],
          tone: 'fracture',
        });
      }
      for (let i = 0; i < (this.boneAssembly.dislocatedCompanions?.length ?? 0); i++) {
        const rig = this.boneAssembly.dislocatedCompanions![i];
        if (!rig.jointLabel) continue;
        const id = `joint-disloc-${i}`;
        seenNormalized.add(norm(rig.jointLabel));
        this.labelObjectMap.set(id, rig.group);
        labels.push({
          id,
          text: rig.jointLabel,
          position: [0, 0, 0],
          tone: 'fracture',
        });
      }
      for (let i = 0; i < (this.boneAssembly.extraFragments?.length ?? 0); i++) {
        const frag = this.boneAssembly.extraFragments![i];
        if (!frag.label) continue;
        const id = `extra-frag-${i}`;
        seenNormalized.add(norm(frag.label));
        this.labelObjectMap.set(id, frag.group);
        labels.push({
          id,
          text: frag.label,
          position: [0, 0, 0],
          tone: 'fracture',
        });
      }
    }

    // 2. Real BodyParts3D arterial meshes (anchored at actual 3D mesh center)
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

    // 3. Real BodyParts3D nerve meshes (if present)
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

    // 4. Procedural neurovascular structures (all nerves + fallback arteries)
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

    // 5. Keep non-duplicate anatomical / fracture / physis labels from topic config
    for (const lbl of topic.labels) {
      const key = norm(lbl.text);
      if (seenNormalized.has(key)) continue;
      seenNormalized.add(key);
      labels.push(lbl);
    }

    this.labelAnchors = labels;
    this.onLabelsChange?.(labels);
  }

  public setFracture(
    topic: Topic3DConfig,
    profile: Subtype3DProfile,
    preserveCamera = false,
  ): void {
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
    this.clearForceArrows();
    this.arteryMeshes = [];
    this.realArteryMeshes = [];
    this.realNerveMeshes = [];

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
      profile.fracturePlaneX ?? profile.primaryCutOrigin?.[0],
    );
    this.hardwareGroup.visible = this.showFixation && profile.fixation !== 'none';
    this.orientationGroup.add(this.hardwareGroup);

    // Build procedural neurovascular structures at risk & initial force vectors
    this.rebuildProceduralNeurovascular(topic, false);
    this.rebuildForceArrows(topic, profile);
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

      this.clearForceArrows();
      if (this.boneAssembly) {
        this.orientationGroup.remove(this.boneAssembly.root);
        this.boneAssembly.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
        });
      }

      this.boneAssembly = built.assembly;
      this.boneAssembly.applyRenderMode(this.renderMode, this.materials);
      this.orientationGroup.add(this.boneAssembly.root);

      // Re-anchor force vectors onto the real BodyParts3D fragment groups (with exact distalPivot)
      this.rebuildForceArrows(topic, profile);

      // Replace procedural arteries with real BodyParts3D arterial meshes while keeping
      // clinically critical peripheral nerve paths (median, ulnar, radial, peroneal)
      if (built.arteryMeshes.length > 0 || built.nerveMeshes.length > 0) {
        this.clearGroup(this.neurovascularGroup);
        this.arteryMeshes = [];
        this.realArteryMeshes = built.arteryMeshes;
        this.realNerveMeshes = built.nerveMeshes;
        for (const a of built.arteryMeshes) {
          this.neurovascularGroup.add(a);
          this.arteryMeshes.push(a);
        }
        for (const n of built.nerveMeshes) {
          this.neurovascularGroup.add(n);
        }
        this.rebuildProceduralNeurovascular(topic, built.arteryMeshes.length > 0);
        this.neurovascularGroup.visible = this.renderMode !== 'xray';
      }
      this.updateActiveLabels(topic, this.realArteryMeshes, this.realNerveMeshes);

      this.applyDisplacement(
        this.showFixation ? 0 : this.currentDisplacement,
        this.showFixation ? 0 : this.currentGap,
      );
      this.onAnatomySourceChange?.('real');
    });

    this.currentDisplacement = this.showFixation ? 0 : this.targetDisplacement;
    this.currentGap = this.showFixation ? 0 : this.targetGap;
    this.applyDisplacement(this.currentDisplacement, this.currentGap);
    if (!preserveCamera) {
      this.setCameraPreset(this.currentPreset);
    }
  }

  public setRenderMode(mode: RenderMode): void {
    this.renderMode = mode;
    this.boneAssembly?.applyRenderMode(mode, this.materials);
    this.neurovascularGroup.visible = mode !== 'xray';
  }

  public setDisplacement(value: number): void {
    this.targetDisplacement = clampDisplacementScale(value);
  }

  public setFractureGap(value: number): void {
    this.targetGap = clampFractureGap(value);
  }

  public setShowFixation(show: boolean): void {
    this.showFixation = show;
    if (this.hardwareGroup && this.currentProfile) {
      this.hardwareGroup.visible = show && this.currentProfile.fixation !== 'none';
    }
    this.syncForceVisibility();
    if (this.currentTopic) {
      this.updateActiveLabels(this.currentTopic, this.realArteryMeshes, this.realNerveMeshes);
    }
  }

  public setShowForces(show: boolean): void {
    if (this.showForces === show) return;
    this.showForces = show;
    this.syncForceVisibility();
    if (this.currentTopic) {
      this.updateActiveLabels(this.currentTopic, this.realArteryMeshes, this.realNerveMeshes);
    }
  }

  public setCameraPreset(preset: CameraPreset, immediate = false): void {
    this.currentPreset = preset;
    const custom = this.currentTopic?.cameraViews?.[preset];
    const fallback = DEFAULT_CAMERA_VIEWS[preset];
    const basePos = custom?.pos ?? fallback.pos;
    const baseTarget = custom?.target ?? fallback.target;

    // Auto-frame the camera around the world-space fracture plane so peripheral
    // fractures (e.g., distal radius wrist, ankle mortise, femoral neck) sit centered.
    let focusX = baseTarget[0];
    let focusY = baseTarget[1];
    let distanceScale = 1.0;

    if (!custom && this.currentTopic && this.currentProfile) {
      const isFlipped = RADIOGRAPH_FLIP_Z_ARCHETYPES.has(this.currentTopic.archetype);
      const sign = isFlipped ? -1 : 1;
      const planeY = this.currentProfile.primaryCutOrigin?.[1] ?? this.currentProfile.fracturePlaneY;
      const planeX = this.currentProfile.primaryCutOrigin?.[0] ?? this.currentProfile.fracturePlaneX ?? 0;

      focusY = Math.max(-0.85, Math.min(0.85, sign * planeY * 0.74));
      focusX = Math.max(-0.45, Math.min(0.45, sign * planeX * 0.45));

      // Tighter clinical framing on distal wrist, ankle mortise, and clavicle
      if (
        this.currentTopic.archetype === 'distal-radius' ||
        this.currentTopic.archetype === 'ankle' ||
        this.currentTopic.archetype === 'clavicle'
      ) {
        distanceScale = 0.84;
      } else if (
        this.currentTopic.archetype === 'forearm' &&
        (this.currentProfile.primaryIntactDislocation ||
          (this.currentProfile.jointDislocations?.length ?? 0) > 0)
      ) {
        distanceScale = 1.15;
      }
    }

    const dx = focusX - baseTarget[0];
    const dy = focusY - baseTarget[1];
    const nextLook = new THREE.Vector3(focusX, focusY, baseTarget[2]);
    const nextPos = new THREE.Vector3(
      focusX + (basePos[0] - baseTarget[0]) * distanceScale + dx * 0.15,
      focusY + (basePos[1] - baseTarget[1]) * distanceScale + dy * 0.15,
      baseTarget[2] + (basePos[2] - baseTarget[2]) * distanceScale,
    );

    if (immediate) {
      this.camera.position.copy(nextPos);
      this.controls.target.copy(nextLook);
      this.controls.update();
      this.camTargetPos = null;
      this.camTargetLook = null;
    } else {
      this.camTargetLook = nextLook;
      this.camTargetPos = nextPos;
    }
  }

  private applyDisplacement(dispScale: number, gapAmount: number): void {
    if (!this.boneAssembly || !this.currentProfile) return;
    const rotScale = computeRotationScale(dispScale);

    // Intact primary bone dislocation (e.g. Monteggia radial head) uses pure joint dislocation transform without artificial gap
    let ox: number;
    let oy: number;
    let oz: number;
    let rx: number;
    let ry: number;
    let rz: number;
    if (this.boneAssembly.primaryIntactDislocation) {
      const t = computeJointDislocationTransform(
        this.currentProfile.displacement,
        this.currentProfile.rotation,
        dispScale,
      );
      [ox, oy, oz] = t.offset;
      [rx, ry, rz] = t.rotation;
    } else if (this.boneAssembly.primaryCutNormal) {
      const [nx, ny, nz] = this.boneAssembly.primaryCutNormal;
      const gapStep = gapAmount * 0.28;
      ox = this.currentProfile.displacement[0] * dispScale - nx * gapStep;
      oy = this.currentProfile.displacement[1] * dispScale - ny * gapStep;
      oz = this.currentProfile.displacement[2] * dispScale - nz * gapStep;
      rx = this.currentProfile.rotation[0] * rotScale;
      ry = this.currentProfile.rotation[1] * rotScale;
      rz = this.currentProfile.rotation[2] * rotScale;
    } else {
      [ox, oy, oz] = computeFragmentOffset(
        this.currentProfile.displacement,
        this.currentProfile.fractureAngleZ ?? 0,
        dispScale,
        gapAmount,
      );
      [rx, ry, rz] = [
        this.currentProfile.rotation[0] * rotScale,
        this.currentProfile.rotation[1] * rotScale,
        this.currentProfile.rotation[2] * rotScale,
      ];
    }

    const pivot = this.boneAssembly.distalPivot;
    if (pivot) {
      this.boneAssembly.distalGroup.position.set(pivot.x + ox, pivot.y + oy, pivot.z + oz);
    } else {
      this.boneAssembly.distalGroup.position.set(ox, oy, oz);
    }
    this.boneAssembly.distalGroup.rotation.set(rx, ry, rz);

    // Proximal fragment dislocation (e.g. anterior humeral head dislocation, open-book / vertical shear hemipelvis)
    if (
      this.boneAssembly.proximalPivot &&
      (this.currentProfile.proximalDisplacement || this.currentProfile.proximalRotation)
    ) {
      const pt = computeJointDislocationTransform(
        this.currentProfile.proximalDisplacement ?? [0, 0, 0],
        this.currentProfile.proximalRotation ?? [0, 0, 0],
        dispScale,
      );
      const pp = this.boneAssembly.proximalPivot;
      this.boneAssembly.proximalGroup.position.set(
        pp.x + pt.offset[0],
        pp.y + pt.offset[1],
        pp.z + pt.offset[2],
      );
      this.boneAssembly.proximalGroup.rotation.set(
        pt.rotation[0],
        pt.rotation[1],
        pt.rotation[2],
      );
    }

    // Secondary intra-articular split fragment (steps off & opens cleanly with gap)
    if (
      this.boneAssembly.articularSplitGroup &&
      this.boneAssembly.articularSplitPivot &&
      this.boneAssembly.articularSplitOffset
    ) {
      const ap = this.boneAssembly.articularSplitPivot;
      const [ax, ay, az] = this.boneAssembly.articularSplitOffset;
      const [arx, ary, arz] = this.boneAssembly.articularSplitRotation ?? [0, 0, 0];
      const artGapX = (ax >= 0 ? 1 : -1) * gapAmount * 0.22;
      const artGapY = -gapAmount * 0.14;
      this.boneAssembly.articularSplitGroup.position.set(
        ap.x + ax * dispScale + artGapX,
        ap.y + ay * dispScale + artGapY,
        ap.z + az * dispScale,
      );
      this.boneAssembly.articularSplitGroup.rotation.set(
        arx * rotScale,
        ary * rotScale,
        arz * rotScale,
      );
    }

    // Companion bone secondary fracture (e.g., medial malleolus, ulna, fibula)
    if (
      this.boneAssembly.companionDisplacedGroup &&
      this.boneAssembly.companionPivot &&
      this.boneAssembly.companionDisplacement
    ) {
      const cp = this.boneAssembly.companionPivot;
      const compAngle = this.currentProfile.companionFracture?.fractureAngleZ ?? 0;
      const [cx, cy, cz] = computeFragmentOffset(
        this.boneAssembly.companionDisplacement,
        compAngle,
        dispScale,
        gapAmount,
        0.28,
      );
      const [crx, cry, crz] = this.boneAssembly.companionRotation ?? [0, 0, 0];
      this.boneAssembly.companionDisplacedGroup.position.set(
        cp.x + cx,
        cp.y + cy,
        cp.z + cz,
      );
      this.boneAssembly.companionDisplacedGroup.rotation.set(
        crx * rotScale,
        cry * rotScale,
        crz * rotScale,
      );
    }

    // Multi-fragment anatomical bone pieces carved from proximal/distal bone
    if (this.boneAssembly.extraFragments) {
      for (const frag of this.boneAssembly.extraFragments) {
        const fragGap = gapAmount * 0.22;
        frag.group.position.set(
          frag.pivot.x + frag.displacement[0] * dispScale + frag.normal[0] * fragGap,
          frag.pivot.y + frag.displacement[1] * dispScale + frag.normal[1] * fragGap,
          frag.pivot.z + frag.displacement[2] * dispScale + frag.normal[2] * fragGap,
        );
        frag.group.rotation.set(
          frag.rotation[0] * rotScale,
          frag.rotation[1] * rotScale,
          frag.rotation[2] * rotScale,
        );
      }
    }

    // Articulating companion bone joint dislocations / subluxations (hip, elbow, DRUJ, radiocarpal, ankle, spine)
    if (this.boneAssembly.dislocatedCompanions) {
      for (const rig of this.boneAssembly.dislocatedCompanions) {
        const jt = computeJointDislocationTransform(rig.displacement, rig.rotation, dispScale);
        rig.group.position.set(
          rig.pivot.x + jt.offset[0],
          rig.pivot.y + jt.offset[1],
          rig.pivot.z + jt.offset[2],
        );
        rig.group.rotation.set(jt.rotation[0], jt.rotation[1], jt.rotation[2]);
      }
    }

    // Scatter comminution cortical wedges gently as fracture separates
    const visualFactor = Math.min(1.6, dispScale + gapAmount * 0.65);
    this.boneAssembly.comminutionGroup.scale.setScalar(0.95 + 0.08 * visualFactor);
    this.boneAssembly.comminutionGroup.position.set(ox * 0.45, oy * 0.45, oz * 0.45);
  }

  public setPaused(paused: boolean): void {
    if (this.disposed || this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.swTimerId !== null) {
        clearTimeout(this.swTimerId);
        this.swTimerId = null;
      }
      return;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.swTimerId !== null) {
      clearTimeout(this.swTimerId);
      this.swTimerId = null;
    }
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private scheduleNextFrame(): void {
    if (this.disposed || this.paused) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function'
        ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        : null;
      gl.flush();
      const poll = () => {
        if (this.disposed || this.paused) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          this.swTimerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.swTimerId = window.setTimeout(() => {
            this.swTimerId = null;
            this.loop(performance.now());
          }, 80);
        }
      };
      this.swTimerId = window.setTimeout(poll, 5);
    } else {
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  private loop = (now: number): void => {
    this.rafId = null;
    if (this.disposed || this.paused) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    // Keep the anatomy completely stationary at rest (no idle sway or oscillation).
    // Smoothly interpolate only when the user adjusts Deform, Gap, or Reduce & Fix.
    const desiredDisp = this.showFixation ? 0 : this.targetDisplacement;
    const desiredGap = this.showFixation ? 0 : this.targetGap;
    const step = this.isSoftwareGl ? 0.65 : Math.min(1, dt * 10.0);

    const dispDiff = desiredDisp - this.currentDisplacement;
    const gapDiff = desiredGap - this.currentGap;
    if (Math.abs(dispDiff) > 0.0005 || Math.abs(gapDiff) > 0.0005) {
      this.currentDisplacement =
        Math.abs(dispDiff) < 0.002 ? desiredDisp : this.currentDisplacement + dispDiff * step;
      this.currentGap =
        Math.abs(gapDiff) < 0.002 ? desiredGap : this.currentGap + gapDiff * step;
      this.applyDisplacement(this.currentDisplacement, this.currentGap);
    }

    // Smooth camera preset transition
    if (this.camTargetPos && this.camTargetLook) {
      const alpha = this.isSoftwareGl ? 0.55 : Math.min(1, dt * 6.0);
      this.camera.position.lerp(this.camTargetPos, alpha);
      this.controls.target.lerp(this.camTargetLook, alpha);
      if (this.camera.position.distanceTo(this.camTargetPos) < 0.03) {
        this.camera.position.copy(this.camTargetPos);
        this.controls.target.copy(this.camTargetLook);
        this.camTargetPos = null;
        this.camTargetLook = null;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const needsProjection =
      (Boolean(this.onProjectedLabels) && this.labelAnchors.length > 0) ||
      (Boolean(this.onProjectedForces) && this.builtForceArrows.length > 0);

    if (needsProjection && w > 0 && h > 0) {
      this.orientationGroup.updateMatrixWorld(true);

      // Project 3D label anchors to screen coordinates (DOM ref updated directly by React wrapper)
      if (this.onProjectedLabels && this.labelAnchors.length > 0) {
        const projected: ProjectedLabel[] = [];
        for (const anchor of this.labelAnchors) {
          const dynamicObj = this.labelObjectMap.get(anchor.id);
          if (dynamicObj) {
            dynamicObj.getWorldPosition(this.projVec);
          } else {
            this.projVec.set(...anchor.position);
            this.projVec.applyMatrix4(this.orientationGroup.matrixWorld);
          }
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

      // Project 3D fragment-locked force vector anchors for crisp 2D SVG rendering
      if (this.onProjectedForces && this.builtForceArrows.length > 0) {
        const forcesVisible = this.showForces && !this.showFixation;
        const projectedForces: ProjectedForceArrow[] = [];
        for (const arrow of this.builtForceArrows) {
          if (!forcesVisible) {
            projectedForces.push({
              id: arrow.id,
              kind: arrow.kind,
              contactX: 0,
              contactY: 0,
              tailX: 0,
              tailY: 0,
              tipX: 0,
              tipY: 0,
              visible: false,
            });
            continue;
          }

          arrow.contactAnchor.getWorldPosition(this.projVec);
          this.projVec.project(this.camera);
          const cZ = this.projVec.z;
          const contactX = (this.projVec.x * 0.5 + 0.5) * w;
          const contactY = (-this.projVec.y * 0.5 + 0.5) * h;

          arrow.tailAnchor.getWorldPosition(this.projVec);
          this.projVec.project(this.camera);
          const tZ = this.projVec.z;
          const tailX = (this.projVec.x * 0.5 + 0.5) * w;
          const tailY = (-this.projVec.y * 0.5 + 0.5) * h;

          arrow.tipAnchor.getWorldPosition(this.projVec);
          this.projVec.project(this.camera);
          const pZ = this.projVec.z;
          const tipX = (this.projVec.x * 0.5 + 0.5) * w;
          const tipY = (-this.projVec.y * 0.5 + 0.5) * h;

          const visible =
            cZ >= -1 && cZ <= 1 && tZ >= -1 && tZ <= 1 && pZ >= -1 && pZ <= 1;

          projectedForces.push({
            id: arrow.id,
            kind: arrow.kind,
            contactX,
            contactY,
            tailX,
            tailY,
            tipX,
            tipY,
            visible,
          });
        }
        this.onProjectedForces(projectedForces);
      }
    }

    this.scheduleNextFrame();
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.swTimerId !== null) clearTimeout(this.swTimerId);
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost, false);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored, false);
    this.controls.dispose();
    this.clearForceArrows();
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
    this.envRenderTarget?.dispose();
    this.envRenderTarget = null;
    this.envTexture?.dispose();
    this.envTexture = null;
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

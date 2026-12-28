import * as THREE from 'three';

interface CachedTextures {
  corticalMap: THREE.CanvasTexture;
  corticalBump: THREE.CanvasTexture;
  trabecularMap: THREE.CanvasTexture;
}

let cachedTextures: CachedTextures | null = null;

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function getBoneTextures(): CachedTextures {
  if (cachedTextures) return cachedTextures;

  const rand = createSeededRandom(4219);

  // Cortical bone ivory albedo with subtle longitudinal Haversian grain
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 256;
  cCanvas.height = 256;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.fillStyle = '#e7dfd0';
  cCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 18 + rand() * 72;
    const shade = Math.floor(205 + rand() * 38);
    const warm = Math.floor(shade - 10 - rand() * 8);
    const blue = Math.floor(warm - 16 - rand() * 10);
    cCtx.strokeStyle = `rgba(${shade}, ${warm}, ${blue}, ${0.18 + rand() * 0.22})`;
    cCtx.lineWidth = 0.7 + rand() * 1.4;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + (rand() - 0.5) * 4, y + len);
    cCtx.stroke();
  }

  for (let i = 0; i < 240; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 3.5;
    cCtx.fillStyle = `rgba(195, 180, 155, ${0.06 + rand() * 0.1})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const corticalMap = new THREE.CanvasTexture(cCanvas);
  corticalMap.wrapS = THREE.RepeatWrapping;
  corticalMap.wrapT = THREE.RepeatWrapping;
  corticalMap.colorSpace = THREE.SRGBColorSpace;

  // Cortical bump map
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 500; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 14 + rand() * 54;
    const v = Math.floor(96 + rand() * 64);
    bCtx.strokeStyle = `rgba(${v}, ${v}, ${v}, 0.35)`;
    bCtx.lineWidth = 0.8 + rand() * 1.2;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + (rand() - 0.5) * 3, y + len);
    bCtx.stroke();
  }

  const corticalBump = new THREE.CanvasTexture(bCanvas);
  corticalBump.wrapS = THREE.RepeatWrapping;
  corticalBump.wrapT = THREE.RepeatWrapping;

  // Trabecular / cancellous spongy bone interior
  const tCanvas = document.createElement('canvas');
  tCanvas.width = 256;
  tCanvas.height = 256;
  const tCtx = tCanvas.getContext('2d')!;
  tCtx.fillStyle = '#9c4c3e';
  tCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 950; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.6 + rand() * 4.4;
    const isPore = rand() > 0.38;
    tCtx.fillStyle = isPore
      ? `rgba(${90 + Math.floor(rand() * 35)}, ${34 + Math.floor(rand() * 22)}, ${28 + Math.floor(rand() * 20)}, 0.72)`
      : `rgba(${216 + Math.floor(rand() * 28)}, ${174 + Math.floor(rand() * 26)}, ${128 + Math.floor(rand() * 22)}, 0.65)`;
    tCtx.beginPath();
    tCtx.arc(x, y, r, 0, Math.PI * 2);
    tCtx.fill();
  }

  const trabecularMap = new THREE.CanvasTexture(tCanvas);
  trabecularMap.wrapS = THREE.RepeatWrapping;
  trabecularMap.wrapT = THREE.RepeatWrapping;
  trabecularMap.colorSpace = THREE.SRGBColorSpace;

  cachedTextures = { corticalMap, corticalBump, trabecularMap };
  return cachedTextures;
}

export interface AnatomyMaterials {
  cortical: THREE.MeshStandardMaterial;
  corticalCutaway: THREE.MeshStandardMaterial;
  cartilage: THREE.MeshPhysicalMaterial;
  trabecular: THREE.MeshStandardMaterial;
  /** Exposed spongy cancellous bone cross-section on fracture end-caps */
  fractureCore: THREE.MeshStandardMaterial;
  physis: THREE.MeshPhysicalMaterial;
  fractureEdge: THREE.MeshStandardMaterial;
  xray: THREE.ShaderMaterial;
  xrayEdge: THREE.ShaderMaterial;
  /** Translucent silhouette contour outline for unfractured companion bones */
  intactGhost: THREE.ShaderMaterial;
  artery: THREE.MeshStandardMaterial;
  nerve: THREE.MeshStandardMaterial;
  ligament: THREE.MeshStandardMaterial;
  hardware: THREE.MeshStandardMaterial;
  hardwareAccent: THREE.MeshStandardMaterial;
  forceArrow: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createAnatomyMaterials(isDark: boolean): AnatomyMaterials {
  const tex = getBoneTextures();

  const cortical = new THREE.MeshStandardMaterial({
    map: tex.corticalMap,
    bumpMap: tex.corticalBump,
    bumpScale: 0.032,
    color: isDark ? 0xeae1d0 : 0xe6d7be,
    roughness: 0.56,
    metalness: 0.03,
    envMapIntensity: 0.35,
  });

  const corticalCutaway = new THREE.MeshStandardMaterial({
    map: tex.corticalMap,
    bumpMap: tex.corticalBump,
    bumpScale: 0.02,
    color: isDark ? 0xe5dccb : 0xe3d4bc,
    roughness: 0.64,
    metalness: 0.03,
    envMapIntensity: 0.3,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const cartilage = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0xc8dce8 : 0xcde0ec,
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
  });

  const trabecular = new THREE.MeshStandardMaterial({
    map: tex.trabecularMap,
    bumpMap: tex.trabecularMap,
    bumpScale: 0.045,
    color: 0xd99b82,
    roughness: 0.9,
    metalness: 0.02,
    emissive: new THREE.Color(0x4a1912),
    emissiveIntensity: 0.18,
  });

  const fractureCore = new THREE.MeshStandardMaterial({
    map: tex.trabecularMap,
    bumpMap: tex.trabecularMap,
    bumpScale: 0.06,
    color: isDark ? 0xc86b54 : 0xb54b38,
    roughness: 0.92,
    metalness: 0.01,
    emissive: new THREE.Color(0x521510),
    emissiveIntensity: 0.28,
    side: THREE.DoubleSide,
  });

  const physis = new THREE.MeshPhysicalMaterial({
    color: 0x2aa8a1,
    emissive: new THREE.Color(0x136f6a),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });

  // Crisp, anatomically believable dark-crimson cortical fracture rim (no thick neon glow)
  const fractureEdge = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: new THREE.Color(0x88131a),
    emissiveIntensity: 0.55,
    roughness: 0.6,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const xray = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(isDark ? 0xeaf2fa : 0xd4e4f2) },
      uIntensity: { value: isDark ? 1.18 : 1.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
        // High cortical rim opacity mimicking radiographic tangential cortical attenuation
        float cortex = pow(1.0 - ndotv, 1.95);
        float medulla = 0.14;
        float alpha = clamp((medulla + cortex * 0.84) * uIntensity, 0.10, 0.95);
        vec3 col = uColor * (0.42 + cortex * 1.05);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
  });

  const xrayEdge = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xff4f58) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 0.8);
        gl_FragColor = vec4(uColor, clamp(0.7 + fresnel * 0.3, 0.7, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Translucent silhouette-line shader for intact adjacent bones so fractured bone(s) pop clearly
  const intactGhost = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(isDark ? 0x94b8d8 : 0x334155) },
      uRimOpacity: { value: isDark ? 0.72 : 0.66 },
      uFillOpacity: { value: isDark ? 0.04 : 0.03 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uRimOpacity;
      uniform float uFillOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
        float edge = 1.0 - ndotv;
        float silhouette = smoothstep(0.42, 0.88, edge);
        float fineRim = pow(edge, 2.8);
        float alpha = clamp(
          uFillOpacity + silhouette * uRimOpacity * 0.65 + fineRim * uRimOpacity * 0.55,
          0.0,
          0.82
        );
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
  });

  const artery = new THREE.MeshStandardMaterial({
    color: 0xd63638,
    emissive: new THREE.Color(0x7a1216),
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.05,
  });

  const nerve = new THREE.MeshStandardMaterial({
    color: 0xe6b82e,
    emissive: new THREE.Color(0x6e5108),
    emissiveIntensity: 0.25,
    roughness: 0.48,
    metalness: 0.02,
  });

  const ligament = new THREE.MeshStandardMaterial({
    color: isDark ? 0xd9cbb8 : 0xc9b79c,
    roughness: 0.72,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });

  const hardware = new THREE.MeshStandardMaterial({
    color: 0xc2ccd6,
    metalness: 0.86,
    roughness: 0.22,
    envMapIntensity: 1.0,
  });

  const hardwareAccent = new THREE.MeshStandardMaterial({
    color: 0x3b82a6,
    metalness: 0.78,
    roughness: 0.28,
  });

  const forceArrow = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xb45309),
    emissiveIntensity: 0.4,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });

  const allMaterials: THREE.Material[] = [
    cortical,
    corticalCutaway,
    cartilage,
    trabecular,
    fractureCore,
    physis,
    fractureEdge,
    xray,
    xrayEdge,
    intactGhost,
    artery,
    nerve,
    ligament,
    hardware,
    hardwareAccent,
    forceArrow,
  ];

  return {
    cortical,
    corticalCutaway,
    cartilage,
    trabecular,
    fractureCore,
    physis,
    fractureEdge,
    xray,
    xrayEdge,
    intactGhost,
    artery,
    nerve,
    ligament,
    hardware,
    hardwareAccent,
    forceArrow,
    dispose: () => {
      for (const m of allMaterials) m.dispose();
    },
  };
}

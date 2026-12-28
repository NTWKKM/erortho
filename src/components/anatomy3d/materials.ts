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
  physis: THREE.MeshPhysicalMaterial;
  fractureEdge: THREE.MeshStandardMaterial;
  xray: THREE.ShaderMaterial;
  xrayEdge: THREE.ShaderMaterial;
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
    bumpScale: 0.025,
    color: isDark ? 0xebe3d5 : 0xf4eee2,
    roughness: 0.62,
    metalness: 0.03,
  });

  const corticalCutaway = new THREE.MeshStandardMaterial({
    map: tex.corticalMap,
    bumpMap: tex.corticalBump,
    bumpScale: 0.02,
    color: isDark ? 0xe5dccb : 0xf0e8da,
    roughness: 0.64,
    metalness: 0.03,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const cartilage = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0xc8dce8 : 0xdbeaf2,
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

  const physis = new THREE.MeshPhysicalMaterial({
    color: 0x2aa8a1,
    emissive: new THREE.Color(0x136f6a),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });

  const fractureEdge = new THREE.MeshStandardMaterial({
    color: 0xd9383a,
    emissive: new THREE.Color(0x9e1c20),
    emissiveIntensity: 0.72,
    roughness: 0.5,
    metalness: 0.05,
  });

  const xray = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(isDark ? 0xdbeeff : 0xb8dcf5) },
      uIntensity: { value: isDark ? 1.15 : 0.95 },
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
        float fresnel = pow(1.0 - ndotv, 1.65);
        float alpha = clamp((0.12 + fresnel * 0.78) * uIntensity, 0.08, 0.92);
        vec3 col = uColor * (0.45 + fresnel * 0.95);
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
      uColor: { value: new THREE.Color(0xff5e62) },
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
        gl_FragColor = vec4(uColor, clamp(0.65 + fresnel * 0.35, 0.65, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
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
    physis,
    fractureEdge,
    xray,
    xrayEdge,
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
    physis,
    fractureEdge,
    xray,
    xrayEdge,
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

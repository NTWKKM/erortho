export const MAX_DISPLACEMENT_SCALE = 2.0;
export const MAX_FRACTURE_GAP_WORLD = 0.42;

export function clampDisplacementScale(value: number): number {
  if (!Number.isFinite(value)) return 1.0;
  return Math.max(0, Math.min(MAX_DISPLACEMENT_SCALE, value));
}

export function clampFractureGap(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Scales rotation smoothly so amplifying displacement beyond 100% (up to 200%)
 * emphasizes angulation without flipping fragments unnaturally upside down.
 */
export function computeRotationScale(displacementScale: number): number {
  const s = clampDisplacementScale(displacementScale);
  return s <= 1 ? s : 1 + (s - 1) * 0.55;
}

/**
 * Computes the total local-space translation for a distal/secondary fracture fragment:
 * - Scales its clinical displacement vector by `displacementScale` (0..2.0)
 * - Adds clean separation strictly along the fracture plane's distal normal
 *   `(sin(angleZ), -cos(angleZ), 0)` when `gapAmount` (0..1) > 0, so even
 *   nondisplaced fractures can be pulled apart to inspect the jagged break line.
 */
export function computeFragmentOffset(
  baseDisplacement: readonly [number, number, number],
  angleZ: number,
  displacementScale: number,
  gapAmount: number,
  maxGapWorld = MAX_FRACTURE_GAP_WORLD,
): [number, number, number] {
  const s = clampDisplacementScale(displacementScale);
  const g = clampFractureGap(gapAmount);

  // Mesh splitter defines proximal plane normal as (-sin(angleZ), cos(angleZ), 0),
  // so pulling the distal fragment cleanly away moves along (sin(angleZ), -cos(angleZ), 0).
  const sepDist = g * maxGapWorld;
  const sepX = Math.sin(angleZ) * sepDist;
  const sepY = -Math.cos(angleZ) * sepDist;

  return [
    (baseDisplacement[0] * s + sepX) || 0,
    (baseDisplacement[1] * s + sepY) || 0,
    (baseDisplacement[2] * s) || 0,
  ];
}

/**
 * Scales joint dislocation translation smoothly with the displacement slider (0..2.0),
 * damping beyond 100% so dislocated articulating bones stay clearly framed in the viewport.
 */
export function computeJointDislocationScale(displacementScale: number): number {
  const s = clampDisplacementScale(displacementScale);
  return s <= 1 ? s : 1 + (s - 1) * 0.45;
}

export function computeJointDislocationTransform(
  baseDisplacement: readonly [number, number, number],
  baseRotation: readonly [number, number, number] = [0, 0, 0],
  displacementScale = 1.0,
): { offset: [number, number, number]; rotation: [number, number, number] } {
  const tScale = computeJointDislocationScale(displacementScale);
  const rScale = computeRotationScale(displacementScale);
  return {
    offset: [
      (baseDisplacement[0] * tScale) || 0,
      (baseDisplacement[1] * tScale) || 0,
      (baseDisplacement[2] * tScale) || 0,
    ],
    rotation: [
      (baseRotation[0] * rScale) || 0,
      (baseRotation[1] * rScale) || 0,
      (baseRotation[2] * rScale) || 0,
    ],
  };
}


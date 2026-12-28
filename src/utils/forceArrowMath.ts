import type { DeformingForce, ForceAttachTarget, ForceVectorKind, Vec3 } from '../components/anatomy3d/types';

export const MIN_ARROW_LENGTH = 0.48;
export const MAX_ARROW_LENGTH = 0.92;
export const CORTEX_SURFACE_OFFSET = 0.025;

export interface ForceArrowLayout {
  kind: ForceVectorKind;
  attachTo: ForceAttachTarget;
  /** Normalized unit direction vector */
  unitDirection: Vec3;
  /** Clamped visual length of shaft + head */
  length: number;
  /** Anatomical contact point on the bone cortex (where anchor ring sits) */
  contactPoint: Vec3;
  /** World/local start point of the arrow shaft tail */
  tailPosition: Vec3;
  /** Apex of the conical arrowhead */
  tipPosition: Vec3;
  /** Ideal 3D point for attaching a floating callout label */
  labelPosition: Vec3;
  /** Compact display label */
  shortLabel: string;
}

export function normalizeVec3(v: readonly [number, number, number]): {
  unit: Vec3;
  magnitude: number;
} {
  const mag = Math.hypot(v[0], v[1], v[2]);
  if (!Number.isFinite(mag) || mag < 1e-6) {
    return { unit: [0, 1, 0], magnitude: 0 };
  }
  return {
    unit: [v[0] / mag, v[1] / mag, v[2] / mag],
    magnitude: mag,
  };
}

export function getForceShortLabel(force: Pick<DeformingForce, 'label' | 'shortLabel'>): string {
  if (force.shortLabel && force.shortLabel.trim().length > 0) {
    return force.shortLabel.trim();
  }
  const stripped = force.label.replace(/\s*\([^)]*\)/g, '').trim();
  return stripped.length > 0 ? stripped : force.label.trim();
}

/**
 * Computes exact 3D placement for a biomechanical force vector:
 * - 'pull': tail anchors on cortex (`origin`) and extends outward along `direction`
 *   so muscle/tendon traction visibly pulls the fragment away along its line of action.
 * - 'impact': arrowhead tip kisses the cortex (`origin`) while the shaft extends
 *   backward outside the bone (`origin - direction`) so compressive loads never bury
 *   inside the cortical mesh.
 */
export function computeForceArrowLayout(force: DeformingForce): ForceArrowLayout {
  const kind: ForceVectorKind = force.kind ?? 'pull';
  const attachTo: ForceAttachTarget = force.attachTo ?? (kind === 'impact' ? 'world' : 'distal');
  const { unit, magnitude } = normalizeVec3(force.direction);
  const length = Math.max(MIN_ARROW_LENGTH, Math.min(MAX_ARROW_LENGTH, magnitude || 0.65));

  const [ox, oy, oz] = force.origin;
  const [dx, dy, dz] = unit;

  const contactPoint: Vec3 = [ox, oy, oz];

  let tailPosition: Vec3;
  let tipPosition: Vec3;
  let labelPosition: Vec3;

  if (kind === 'impact') {
    // Tip lands just outside the cortex at `origin`; shaft extends backward along `-dir`
    tipPosition = [
      ox - dx * CORTEX_SURFACE_OFFSET,
      oy - dy * CORTEX_SURFACE_OFFSET,
      oz - dz * CORTEX_SURFACE_OFFSET,
    ];
    tailPosition = [
      tipPosition[0] - dx * length,
      tipPosition[1] - dy * length,
      tipPosition[2] - dz * length,
    ];
    labelPosition = [
      tailPosition[0] + dx * (length * 0.25),
      tailPosition[1] + dy * (length * 0.25),
      tailPosition[2] + dz * (length * 0.25),
    ];
  } else {
    // Pull: tail starts just outside the cortex at `origin`; arrow extends outward along `+dir`
    tailPosition = [
      ox + dx * CORTEX_SURFACE_OFFSET,
      oy + dy * CORTEX_SURFACE_OFFSET,
      oz + dz * CORTEX_SURFACE_OFFSET,
    ];
    tipPosition = [
      tailPosition[0] + dx * length,
      tailPosition[1] + dy * length,
      tailPosition[2] + dz * length,
    ];
    labelPosition = [
      tailPosition[0] + dx * (length * 0.85),
      tailPosition[1] + dy * (length * 0.85),
      tailPosition[2] + dz * (length * 0.85),
    ];
  }

  return {
    kind,
    attachTo,
    unitDirection: unit,
    length,
    contactPoint,
    tailPosition,
    tipPosition,
    labelPosition,
    shortLabel: getForceShortLabel(force),
  };
}

/**
 * Offsets a bone-local 3D point into a pivoted fragment group's local coordinate space
 * (e.g., `distalGroup`, whose vertices are shifted by `-distalPivot`).
 */
export function toFragmentLocalPoint(
  point: Vec3,
  pivot?: readonly [number, number, number] | null,
): Vec3 {
  if (!pivot) return [point[0], point[1], point[2]];
  return [point[0] - pivot[0], point[1] - pivot[1], point[2] - pivot[2]];
}

/**
 * Computes minimum Euclidean distance from a 3D point to an axis-aligned bounding box
 * (0 when the point is inside or on the surface of the box).
 */
export function distancePointToBox(
  point: readonly [number, number, number],
  boxMin: readonly [number, number, number],
  boxMax: readonly [number, number, number],
): number {
  const dx = Math.max(boxMin[0] - point[0], 0, point[0] - boxMax[0]);
  const dy = Math.max(boxMin[1] - point[1], 0, point[1] - boxMax[1]);
  const dz = Math.max(boxMin[2] - point[2], 0, point[2] - boxMax[2]);
  return Math.hypot(dx, dy, dz);
}

export interface Arrow2DSvgGeometry {
  /** Whether the 2D shaft + arrowhead should be drawn */
  drawable: boolean;
  /** True when the 3D vector points almost directly toward/away from camera */
  foreshortened: boolean;
  /** Projected pixel length of the arrow */
  pixelLength: number;
  shaftX1: number;
  shaftY1: number;
  shaftX2: number;
  shaftY2: number;
  /** SVG polygon points string ("x1,y1 x2,y2 x3,y3") for a slim 2D triangular arrowhead */
  headPoints: string;
}

/**
 * Computes crisp, slim 2D SVG geometry (shaft + pointed triangular head) from
 * screen-projected tail and tip coordinates.
 */
export function compute2DArrowSvgGeometry(
  tailX: number,
  tailY: number,
  tipX: number,
  tipY: number,
  options?: { headLength?: number; headHalfWidth?: number; minDrawablePx?: number },
): Arrow2DSvgGeometry {
  const minPx = options?.minDrawablePx ?? 9;
  const dx = tipX - tailX;
  const dy = tipY - tailY;
  const dist = Math.hypot(dx, dy);

  if (!Number.isFinite(dist) || dist < minPx) {
    return {
      drawable: false,
      foreshortened: true,
      pixelLength: Number.isFinite(dist) ? dist : 0,
      shaftX1: tailX,
      shaftY1: tailY,
      shaftX2: tipX,
      shaftY2: tipY,
      headPoints: '',
    };
  }

  const ux = dx / dist;
  const uy = dy / dist;
  // Perpendicular unit vector
  const px = -uy;
  const py = ux;

  const headLen = Math.min(options?.headLength ?? 8.5, dist * 0.42);
  const headHalfW = options?.headHalfWidth ?? headLen * 0.36;

  // Stop shaft slightly inside the arrowhead base so thin strokes never poke out of the apex
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const shaftEndX = tipX - ux * (headLen * 0.78);
  const shaftEndY = tipY - uy * (headLen * 0.78);

  const leftX = baseX + px * headHalfW;
  const leftY = baseY + py * headHalfW;
  const rightX = baseX - px * headHalfW;
  const rightY = baseY - py * headHalfW;

  const headPoints = `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`;

  return {
    drawable: true,
    foreshortened: false,
    pixelLength: dist,
    shaftX1: tailX,
    shaftY1: tailY,
    shaftX2: shaftEndX,
    shaftY2: shaftEndY,
    headPoints,
  };
}


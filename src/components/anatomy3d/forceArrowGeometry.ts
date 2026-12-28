import * as THREE from 'three';
import { computeForceArrowLayout, toFragmentLocalPoint } from '../../utils/forceArrowMath';
import type { DeformingForce, ForceAttachTarget, ForceVectorKind } from './types';

export interface BuiltForceArrowAnchor {
  id: string;
  root: THREE.Group;
  contactAnchor: THREE.Object3D;
  tailAnchor: THREE.Object3D;
  tipAnchor: THREE.Object3D;
  labelAnchor: THREE.Object3D;
  labelText: string;
  kind: ForceVectorKind;
  attachTo: ForceAttachTarget;
}

/**
 * Builds a lightweight 3D anchor rig (no 3D geometry) that mounts directly onto a
 * moving bone fragment (`proximalGroup` / `distalGroup` / `world`) so the viewer can
 * project razor-thin, crisp 2D SVG force arrows locked to real 3D bone landmarks.
 */
export function buildForceArrowAnchor(
  force: DeformingForce,
  index: number,
  pivot?: THREE.Vector3 | null,
): BuiltForceArrowAnchor {
  const layout = computeForceArrowLayout(force);
  const pivotTuple: [number, number, number] | null = pivot
    ? [pivot.x, pivot.y, pivot.z]
    : null;

  const contact = toFragmentLocalPoint(layout.contactPoint, pivotTuple);
  const tail = toFragmentLocalPoint(layout.tailPosition, pivotTuple);
  const tip = toFragmentLocalPoint(layout.tipPosition, pivotTuple);
  const labelPos = toFragmentLocalPoint(layout.labelPosition, pivotTuple);

  const root = new THREE.Group();
  root.name = `force_anchor_${index}`;

  const contactAnchor = new THREE.Object3D();
  contactAnchor.position.set(contact[0], contact[1], contact[2]);

  const tailAnchor = new THREE.Object3D();
  tailAnchor.position.set(tail[0], tail[1], tail[2]);

  const tipAnchor = new THREE.Object3D();
  tipAnchor.position.set(tip[0], tip[1], tip[2]);

  const labelAnchor = new THREE.Object3D();
  labelAnchor.position.set(labelPos[0], labelPos[1], labelPos[2]);

  root.add(contactAnchor, tailAnchor, tipAnchor, labelAnchor);

  return {
    id: `force-${index}`,
    root,
    contactAnchor,
    tailAnchor,
    tipAnchor,
    labelAnchor,
    labelText: layout.shortLabel,
    kind: layout.kind,
    attachTo: layout.attachTo,
  };
}

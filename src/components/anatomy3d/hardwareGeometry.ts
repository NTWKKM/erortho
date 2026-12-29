import * as THREE from 'three';
import type { AnatomyMaterials } from './materials';
import type { BoneArchetype, FixationType } from './types';

function addScrew(
  group: THREE.Group,
  pos: [number, number, number],
  rot: [number, number, number],
  length: number,
  mat: THREE.Material,
  headMat: THREE.Material,
): void {
  const screwGroup = new THREE.Group();
  screwGroup.position.set(...pos);
  screwGroup.rotation.set(...rot);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.032, length, 10),
    mat,
  );
  shaft.position.y = -length / 2;
  screwGroup.add(shaft);

  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.072, 0.06, 12),
    headMat,
  );
  head.position.y = 0.02;
  screwGroup.add(head);

  group.add(screwGroup);
}

export function buildFixationHardware(
  type: FixationType,
  archetype: BoneArchetype,
  fracturePlaneY: number,
  materials: AnatomyMaterials,
  fracturePlaneX?: number,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `hardware-${type}`;
  if (type === 'none') return group;

  const metal = materials.hardware;
  const accent = materials.hardwareAccent;
  const y = fracturePlaneY;

  const isHorizontal = archetype === 'clavicle' || archetype === 'calcaneus';

  switch (type) {
    case 'plate-screws': {
      const plateLen = isHorizontal ? 1.55 : 1.75;
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, plateLen, 0.3),
        metal,
      );
      if (isHorizontal) {
        const plateCenterX = archetype === 'clavicle' ? (fracturePlaneX ?? y) : 0;
        const plateCenterY = archetype === 'clavicle' ? 0.25 : y + 0.25;
        plate.rotation.z = Math.PI / 2;
        plate.position.set(plateCenterX, plateCenterY, 0);
        group.add(plate);
        for (const ox of [-0.58, -0.28, 0.28, 0.58]) {
          addScrew(group, [plateCenterX + ox, plateCenterY + 0.06, 0], [0, 0, 0], 0.52, metal, accent);
        }
      } else {
        const offsetX = archetype === 'distal-radius' ? 0 : 0.29;
        const offsetZ = archetype === 'distal-radius' ? 0.28 : 0;
        plate.position.set(offsetX, y, offsetZ);
        if (archetype === 'distal-radius') {
          plate.rotation.y = Math.PI / 2;
        }
        group.add(plate);
        for (const oy of [-0.62, -0.32, 0.32, 0.62]) {
          if (archetype === 'distal-radius') {
            addScrew(group, [0, y + oy, offsetZ + 0.04], [Math.PI / 2, 0, 0], 0.56, metal, accent);
          } else {
            addScrew(group, [offsetX + 0.04, y + oy, 0], [0, 0, -Math.PI / 2], 0.58, metal, accent);
          }
        }
      }
      break;
    }

    case 'im-nail': {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.095, 2.75, 16),
        metal,
      );
      rod.position.y = 0;
      group.add(rod);

      // Proximal & distal interlocking screws
      addScrew(group, [0.34, 1.05, 0], [0, 0, -Math.PI / 2], 0.68, metal, accent);
      addScrew(group, [0.34, -0.98, 0], [0, 0, -Math.PI / 2], 0.68, metal, accent);
      addScrew(group, [0.34, -1.16, 0], [0, 0, -Math.PI / 2], 0.68, metal, accent);
      break;
    }

    case 'k-wires': {
      const wireLen = 1.65;
      const wireGeo = new THREE.CylinderGeometry(0.024, 0.018, wireLen, 8);
      const w1 = new THREE.Mesh(wireGeo, metal);
      w1.position.set(-0.24, y - 0.15, 0.06);
      w1.rotation.z = -0.46;
      group.add(w1);

      const w2 = new THREE.Mesh(wireGeo, metal);
      w2.position.set(0.24, y - 0.15, -0.06);
      w2.rotation.z = 0.46;
      group.add(w2);

      // Optional pin caps
      const capGeo = new THREE.SphereGeometry(0.055, 10, 10);
      const c1 = new THREE.Mesh(capGeo, accent);
      c1.position.set(-0.6, y - 0.87, 0.06);
      const c2 = new THREE.Mesh(capGeo, accent);
      c2.position.set(0.6, y - 0.87, -0.06);
      group.add(c1, c2);
      break;
    }

    case 'cannulated-screws': {
      if (archetype === 'proximal-femur') {
        const offsets: [number, number][] = [
          [0, 0.14],
          [-0.14, -0.08],
          [0.14, -0.08],
        ];
        for (const [oz, oy] of offsets) {
          addScrew(
            group,
            [-0.45, 0.45 + oy, oz],
            [0, 0, Math.PI - 0.95],
            1.35,
            metal,
            accent,
          );
        }
      } else if (archetype === 'radial-head' || archetype === 'scaphoid') {
        const offsets = archetype === 'scaphoid' ? [0] : [-0.08, 0.08];
        for (const ox of offsets) {
          addScrew(group, [ox, y + 0.36, 0], [0, 0, 0], 0.72, metal, accent);
        }
      } else {
        for (const oz of [-0.14, 0.14]) {
          addScrew(group, [0.36, y + 0.04, oz], [0, 0, -Math.PI / 2], 0.72, metal, accent);
        }
      }
      break;
    }

    case 'tension-band': {
      const zSign = archetype === 'olecranon' ? -1 : 1;
      const wireGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8);
      const kw1 = new THREE.Mesh(wireGeo, metal);
      kw1.position.set(-0.12, y + 0.15, zSign * 0.14);
      const kw2 = new THREE.Mesh(wireGeo, metal);
      kw2.position.set(0.12, y + 0.15, zSign * 0.14);
      group.add(kw1, kw2);

      const loopPoints = [
        new THREE.Vector3(-0.12, y + 0.55, zSign * 0.24),
        new THREE.Vector3(0.12, y - 0.35, zSign * 0.24),
        new THREE.Vector3(-0.12, y - 0.35, zSign * 0.24),
        new THREE.Vector3(0.12, y + 0.55, zSign * 0.24),
        new THREE.Vector3(-0.12, y + 0.55, zSign * 0.24),
      ];
      const curve = new THREE.CatmullRomCurve3(loopPoints, true);
      const tbw = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.018, 6, true),
        accent,
      );
      group.add(tbw);
      break;
    }

    case 'ex-fix': {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.35, 12),
        accent,
      );
      bar.position.set(0.92, y, 0);
      group.add(bar);

      for (const py of [y + 0.85, y + 0.5, y - 0.5, y - 0.85]) {
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.028, 1.15, 8),
          metal,
        );
        pin.rotation.z = Math.PI / 2;
        pin.position.set(0.42, py, 0);
        group.add(pin);

        const clamp = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.14, 0.16),
          metal,
        );
        clamp.position.set(0.92, py, 0);
        group.add(clamp);
      }
      break;
    }

    case 'arthroplasty': {
      if (archetype === 'radial-head') {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.07, 0.9, 14),
          metal,
        );
        stem.position.set(0, y - 0.48, 0);
        group.add(stem);

        const collar = new THREE.Mesh(
          new THREE.TorusGeometry(0.15, 0.028, 10, 20),
          accent,
        );
        collar.position.set(0, y - 0.02, 0);
        collar.rotation.x = Math.PI / 2;
        group.add(collar);

        const head = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.34, 0.24, 24),
          metal,
        );
        head.position.set(0, y + 0.12, 0);
        group.add(head);
        break;
      }

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.075, 1.75, 16),
        metal,
      );
      stem.position.set(0, -0.35, 0);
      group.add(stem);

      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 0.72, 14),
        metal,
      );
      neck.position.set(0.28, 0.68, 0);
      neck.rotation.z = -0.78;
      group.add(neck);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 20),
        metal,
      );
      head.position.set(0.62, 0.96, 0);
      group.add(head);

      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.032, 10, 20),
        accent,
      );
      collar.position.set(0.14, 0.48, 0);
      collar.rotation.x = Math.PI / 2;
      group.add(collar);
      break;
    }
  }

  return group;
}

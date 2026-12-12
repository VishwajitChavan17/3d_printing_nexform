import * as THREE from 'three';

export interface GeometryMetrics {
  dims: { x: number; y: number; z: number };
  volumeCm3: number;
  areaCm2: number;
  supportVolumeCm3: number;
  triangleCount: number;
  isWatertight: boolean;
}

export function parseSTL(buffer: ArrayBuffer): THREE.BufferGeometry {
  const view = new DataView(buffer);
  let isBinary = false;

  if (buffer.byteLength > 84) {
    const triCount = view.getUint32(80, true);
    const headerText = new TextDecoder().decode(new Uint8Array(buffer, 0, 80)).toLowerCase();
    const looksAscii = headerText.includes('solid') && headerText.includes('facet');
    if (!looksAscii && triCount > 0 && buffer.byteLength >= 84 + triCount * 50) {
      isBinary = true;
    }
  }

  let positionArray: Float32Array;

  if (isBinary) {
    const triCount = view.getUint32(80, true);
    positionArray = new Float32Array(triCount * 9);
    let offset = 84;
    let p = 0;
    for (let i = 0; i < triCount; i++) {
      offset += 12; // skip normal
      for (let v = 0; v < 3; v++) {
        const x = view.getFloat32(offset, true);
        const y = view.getFloat32(offset + 4, true);
        const z = view.getFloat32(offset + 8, true);
        positionArray[p++] = Number.isFinite(x) ? x : 0;
        positionArray[p++] = Number.isFinite(y) ? y : 0;
        positionArray[p++] = Number.isFinite(z) ? z : 0;
        offset += 12;
      }
      offset += 2;
    }
  } else {
    const text = new TextDecoder().decode(buffer);
    const positions: number[] = [];
    const regex =
      /vertex\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const x = parseFloat(match[1]);
      const y = parseFloat(match[2]);
      const z = parseFloat(match[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        positions.push(x, y, z);
      }
    }
    positionArray = new Float32Array(positions);
  }

  if (positionArray.length < 9) {
    throw new Error('STL file contains no valid triangles');
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positionArray, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function parseOBJ(text: string): THREE.BufferGeometry {
  const verts: [number, number, number][] = [];
  const positions: number[] = [];

  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('v ')) {
      const p = line.split(/\s+/);
      const x = parseFloat(p[1]);
      const y = parseFloat(p[2]);
      const z = parseFloat(p[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        verts.push([x, y, z]);
      }
    } else if (line.startsWith('f ')) {
      const indices = line
        .split(/\s+/)
        .slice(1)
        .map((tok) => {
          const idx = parseInt(tok.split('/')[0], 10);
          if (!Number.isInteger(idx)) return -1;
          return idx < 0 ? verts.length + idx : idx - 1;
        })
        .filter((idx) => idx >= 0 && idx < verts.length);

      for (let i = 1; i < indices.length - 1; i++) {
        const a = verts[indices[0]];
        const b = verts[indices[i]];
        const c = verts[indices[i + 1]];
        if (a && b && c) positions.push(...a, ...b, ...c);
      }
    }
  }

  if (positions.length < 9) {
    throw new Error('OBJ file contains no valid faces');
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function computeGeometryMetrics(
  geometry: THREE.BufferGeometry,
  upAxis: 'z' | 'y' = 'z'
): GeometryMetrics {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox ?? new THREE.Box3();
  const size = new THREE.Vector3();
  box.getSize(size);
  const minUp = upAxis === 'z' ? box.min.z : box.min.y;

  const pos = geometry.attributes.position;
  let signedVol = 0;
  let area = 0;
  let supportVolMm3 = 0;

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const normal = new THREE.Vector3();

  // Overhang threshold: 45 degrees from vertical (-0.7071)
  const overhangThreshold = -Math.SQRT1_2;
  const supportDensity = 0.18;

  for (let i = 0; i < pos.count; i += 3) {
    v0.fromBufferAttribute(pos, i);
    v1.fromBufferAttribute(pos, i + 1);
    v2.fromBufferAttribute(pos, i + 2);

    signedVol += v0.dot(cross.crossVectors(v1, v2)) / 6.0;
    ab.subVectors(v1, v0);
    ac.subVectors(v2, v0);
    normal.crossVectors(ab, ac);
    const triArea = normal.length() * 0.5;
    area += triArea;

    if (triArea > 1e-6) {
      normal.normalize();
      const normalUp = upAxis === 'z' ? normal.z : normal.y;
      const centroidUp = upAxis === 'z' ? (v0.z + v1.z + v2.z) / 3 : (v0.y + v1.y + v2.y) / 3;
      if (normalUp < overhangThreshold && centroidUp > minUp + 0.5) {
        const heightAboveBed = centroidUp - minUp;
        supportVolMm3 += triArea * Math.abs(normalUp) * heightAboveBed * supportDensity;
      }
    }
  }

  const areaCm2 = Math.max(0.01, area / 100);
  const rawVolumeCm3 = Math.abs(signedVol) / 1000;
  const isWatertight = rawVolumeCm3 >= areaCm2 * 0.001;
  const volumeCm3 = isWatertight ? rawVolumeCm3 : Math.max(0.1, areaCm2 * 0.12);

  return {
    dims: {
      x: Math.max(0.1, size.x),
      y: Math.max(0.1, size.y),
      z: Math.max(0.1, size.z),
    },
    volumeCm3,
    areaCm2,
    supportVolumeCm3: Math.max(0, supportVolMm3 / 1000),
    triangleCount: Math.floor(pos.count / 3),
    isWatertight,
  };
}

export async function parseSTEP(
  buffer: ArrayBuffer,
  isIges = false
): Promise<THREE.BufferGeometry> {
  const occtFactory = (await import('occt-import-js')).default;
  const occt = await occtFactory({
    locateFile: () => '/wasm/occt-import-js.wasm',
  });

  const fileBytes = new Uint8Array(buffer);
  const result = isIges
    ? occt.ReadIgesFile(fileBytes, null)
    : occt.ReadStepFile(fileBytes, null);

  if (!result.success || !result.meshes?.length) {
    throw new Error('Could not triangulate STEP/IGES CAD file');
  }

  const positions: number[] = [];
  for (const mesh of result.meshes) {
    const pos = mesh.attributes?.position?.array;
    if (!pos) continue;
    if (mesh.index?.array) {
      const idx = mesh.index.array;
      for (let i = 0; i < idx.length; i++) {
        const vi = idx[i] * 3;
        positions.push(pos[vi], pos[vi + 1], pos[vi + 2]);
      }
    } else {
      for (let i = 0; i < pos.length; i++) {
        positions.push(pos[i]);
      }
    }
  }

  if (positions.length < 9) {
    throw new Error('STEP/IGES file contains no valid mesh geometry');
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

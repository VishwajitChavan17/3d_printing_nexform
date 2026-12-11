import * as THREE from 'three';

export interface GeometryMetrics {
  dims: { x: number; y: number; z: number };
  volumeCm3: number;
  areaCm2: number;
}

export function parseSTL(buffer: ArrayBuffer): THREE.BufferGeometry {
  const view = new DataView(buffer);
  let isBinary = false;

  if (buffer.byteLength > 84) {
    const triCount = view.getUint32(80, true);
    if (84 + triCount * 50 === buffer.byteLength) {
      isBinary = true;
    }
  }

  const positions: number[] = [];

  if (isBinary) {
    const triCount = view.getUint32(80, true);
    let offset = 84;
    for (let i = 0; i < triCount; i++) {
      offset += 12; // skip normal
      for (let v = 0; v < 3; v++) {
        positions.push(
          view.getFloat32(offset, true),
          view.getFloat32(offset + 4, true),
          view.getFloat32(offset + 8, true)
        );
        offset += 12;
      }
      offset += 2;
    }
  } else {
    const text = new TextDecoder().decode(buffer);
    const regex =
      /vertex\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      positions.push(parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3]));
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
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
      verts.push([parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])]);
    } else if (line.startsWith('f ')) {
      const indices = line
        .split(/\s+/)
        .slice(1)
        .map((tok) => {
          const idx = parseInt(tok.split('/')[0], 10);
          return idx < 0 ? verts.length + idx : idx - 1;
        });
      for (let i = 1; i < indices.length - 1; i++) {
        const a = verts[indices[0]];
        const b = verts[indices[i]];
        const c = verts[indices[i + 1]];
        if (a && b && c) positions.push(...a, ...b, ...c);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function computeGeometryMetrics(geometry: THREE.BufferGeometry): GeometryMetrics {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox ?? new THREE.Box3();
  const size = new THREE.Vector3();
  box.getSize(size);

  const pos = geometry.attributes.position;
  let vol = 0;
  let area = 0;

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 3) {
    v0.fromBufferAttribute(pos, i);
    v1.fromBufferAttribute(pos, i + 1);
    v2.fromBufferAttribute(pos, i + 2);
    vol += v0.dot(cross.crossVectors(v1, v2)) / 6.0;
    ab.subVectors(v1, v0);
    ac.subVectors(v2, v0);
    area += ab.cross(ac).length() * 0.5;
  }

  return {
    dims: { x: Math.max(1, size.x), y: Math.max(1, size.y), z: Math.max(1, size.z) },
    volumeCm3: Math.max(1.2, Math.abs(vol) / 1000),
    areaCm2: Math.max(4.5, area / 100),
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
    const pos = mesh.attributes.position.array;
    const idx = mesh.index.array;
    for (let i = 0; i < idx.length; i++) {
      const vi = idx[i] * 3;
      positions.push(pos[vi], pos[vi + 1], pos[vi + 2]);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}
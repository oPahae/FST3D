import * as THREE from 'three';
/** Ground type under a point ('grass' | 'hard'), by casting a ray against the light ground meshes (hedges, fences... are skipped). Cached per cell. */
export function makeSurface(root) {
  const list = [];
  root.traverse((o) => { if (o.isMesh && o.material && o.material.name !== undefined) { const g = o.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3; if (tris < 9000) list.push(o); } });
  const rc = new THREE.Raycaster(), up = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0), cache = new Map(); rc.firstHitOnly = true;
  return (x, y, z) => {
    const key = Math.round(x / 1.5) * 4096 + Math.round(z / 1.5); let v = cache.get(key);
    if (v) return v;
    rc.set(up.set(x, y + 1.2, z), dn); const h = rc.intersectObjects(list, false);
    v = h.length && (h[0].object.material.name === 'grass' || h[0].object.material.name === 'ground') ? 'grass' : 'hard'; cache.set(key, v); return v;
  };
}

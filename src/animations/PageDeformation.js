import { BoxGeometry, DynamicDrawUsage } from 'three';

// Keep BoxGeometry face groups and UVs, including the two textured faces.
export function createPageGeometry(width, thickness, depth, segments=32) {
  const geometry = new BoxGeometry(width, thickness, depth, segments, 1, 1);
  geometry.translate(width/2, 0, 0);
  geometry.attributes.position.setUsage(DynamicDrawUsage);
  geometry.userData.rest = geometry.attributes.position.array.slice();
  geometry.userData.width = width;
  return geometry;
}

// Circular arc in local XY; the binding edge stays fixed.
// Arc length is preserved at the neutral surface, with thickness along its normal.
export function bendPage(geometry, progress) {
  const p = Math.max(0, Math.min(1, progress));
  const angle = p === 0 || p === 1 ? 0 : -0.42 * Math.sin(Math.PI*p);
  const rest = geometry.userData.rest;
  const pos = geometry.attributes.position;
  const k = angle / geometry.userData.width;
  for (let i=0; i<pos.count; i++) {
    const x=rest[i*3], y=rest[i*3+1], z=rest[i*3+2];
    if (Math.abs(k)<1e-7) { pos.setXYZ(i,x,y,z); continue; }
    const a=k*x;
    pos.setXYZ(i,Math.sin(a)/k-y*Math.sin(a),(1-Math.cos(a))/k+y*Math.cos(a),z);
  }
  pos.needsUpdate=true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

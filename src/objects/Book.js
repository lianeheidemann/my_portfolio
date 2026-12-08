import * as THREE from 'three';
import { dimensions, layout } from '../config/dimensions.js';

// Procedural album (fallback when the GLB is unavailable). Names and pivots
// follow docs/3d-contract.md so AlbumLoader can swap components in place.
export function createBook() {
  const d = dimensions;
  const root = new THREE.Group();
  root.name = 'BookRoot';
  const linen = new THREE.MeshStandardMaterial({color: '#b9a487', roughness: 0.85});
  const paper = new THREE.MeshStandardMaterial({color: '#f5efdf', roughness: 0.95});
  const metal = new THREE.MeshStandardMaterial({color: '#a8a49c', metalness: 0.35, roughness: 0.5});
  function box(parent, name, w, h, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const t = d.coverThickness;
  const top = layout.stackTop;
  const stripX = -d.coverWidth / 2 + d.bindingWidth / 2;
  box(root, 'BackCover', d.coverWidth, t, d.coverDepth, 0, t / 2, 0, linen);
  box(root, 'PageStack', d.pageWidth, d.pageStackHeight, d.pageDepth, 0, t + d.pageStackHeight / 2, 0, paper);
  box(root, 'BindingStrip', d.bindingWidth, t, d.coverDepth, stripX, top + t / 2, 0, linen);
  const pivot = new THREE.Group();
  pivot.name = 'CoverPivot';
  pivot.position.set(layout.hingeX, top, 0);
  root.add(pivot);
  const mobileWidth = d.coverWidth - d.bindingWidth;
  box(pivot, 'FrontCover', mobileWidth, t, d.coverDepth, mobileWidth / 2, t / 2, 0, linen);
  d.screwZ.forEach((z, i) => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(d.screwDiameter / 2, d.screwDiameter / 2, 0.001, 24), metal);
    head.name = 'Screw_0' + (i + 1);
    head.position.set(stripX, top + t + 0.0005, z);
    root.add(head);
  });
  return root;
}

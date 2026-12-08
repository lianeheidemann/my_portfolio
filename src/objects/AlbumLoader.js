import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Quaternion, Vector3 } from 'three';

const rigidParts = ['BackCover', 'BindingStrip', 'Screw_01', 'Screw_02', 'Screw_03'];
const epsilon = 1e-6;
const isUnitScale = obj => obj.scale.distanceTo(new Vector3(1, 1, 1)) < epsilon;
const isIdentityRotation = obj => obj.quaternion.angleTo(new Quaternion()) < epsilon;

export function albumUrl() {
  return import.meta.env.BASE_URL + 'models/album.glb';
}

// Replaces only the rigid procedural parts with the Blender meshes. The animated
// CoverPivot and every page object stay in place. Nothing changes unless the
// whole GLB passes validation.
export async function integrateAlbum(book, url = albumUrl()) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const pairs = matchAlbumParts(book, gltf.scene);
  for (const [old, model, parent] of pairs) {
    parent.remove(old);
    parent.add(model);
    old.geometry.dispose();
  }
  book.userData.modelSource = 'glb';
}

export function matchAlbumParts(book, glbScene) {
  const root = glbScene.getObjectByName('BookRoot');
  const pivot = root?.getObjectByName('CoverPivot');
  const existingPivot = book.getObjectByName('CoverPivot');
  if (!root || !pivot || !existingPivot || !isUnitScale(root) || !isUnitScale(pivot) ||
      pivot.parent !== root || pivot.position.distanceTo(existingPivot.position) > epsilon ||
      root.position.length() > epsilon || !isIdentityRotation(root) || !isIdentityRotation(pivot)) {
    throw new Error('Invalid album contract');
  }
  const pairs = rigidParts.map(name => [book.getObjectByName(name), root.getObjectByName(name), book, root]);
  pairs.push([existingPivot.getObjectByName('FrontCover'), pivot.getObjectByName('FrontCover'), existingPivot, pivot]);
  if (pairs.some(([old, model, parent, source]) =>
    !old || !model?.isMesh || model.parent !== source || old.parent !== parent || !isUnitScale(model))) {
    throw new Error('Missing album components');
  }
  return pairs;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
import { createBookMaterials, materialTypeForName } from '../src/objects/Materials.js';

test('maps book component names to the three material roles', () => {
  assert.equal(materialTypeForName('BackCover'), 'linen');
  assert.equal(materialTypeForName('FrontCover'), 'linen');
  assert.equal(materialTypeForName('BindingStrip'), 'linen');
  assert.equal(materialTypeForName('PageStack'), 'paper');
  assert.equal(materialTypeForName('Screw_01'), 'metal');
  assert.equal(materialTypeForName('PagePivot_01'), null);
});

test('applies shared PBR materials by object name and preserves page materials', () => {
  const root = new Group();
  const previous = new MeshBasicMaterial();
  let previousDisposed = false;
  previous.addEventListener('dispose', () => { previousDisposed = true; });
  const cover = new Mesh(new BoxGeometry(), previous);
  cover.name = 'FrontCover';
  const pages = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
  pages.name = 'PagePivot_01';
  root.add(cover, pages);

  const bundle = createBookMaterials();
  bundle.applyTo(root);

  assert.equal(cover.material, bundle.materials.linen);
  assert.equal(cover.material.color.getHexString(), 'b9a487');
  assert.equal(previousDisposed, true);
  assert.notEqual(pages.material, bundle.materials.paper);
  bundle.dispose();
  cover.geometry.dispose();
  pages.geometry.dispose();
  pages.material.dispose();
});

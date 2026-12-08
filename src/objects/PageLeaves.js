import { Group, Mesh, MeshStandardMaterial } from 'three';
import { dimensions, layout } from '../config/dimensions.js';
import { createPageGeometry, bendPage } from '../animations/PageDeformation.js';
import { createPageTexture } from './PageTexture.js';

const FRONT_FACE = 2; // BoxGeometry +Y
const BACK_FACE = 3;  // BoxGeometry -Y
const EDGE_COLOR = '#e5ddcb';

// Builds one PagePivot per leaf on top of the PageStack, which shrinks so the
// total block height stays constant. Leaf 0 is the top of the block.
export function createPageLeaves(book, content, {maxAnisotropy = 1, onTextureUpdate = () => {}} = {}) {
  const {pages} = content;
  const t = layout.leafThickness;
  const n = dimensions.referenceLeafCount;
  const stack = book.getObjectByName('PageStack');
  const remaining = (n - pages.length) / n;
  if (remaining > 0) {
    stack.scale.y = remaining;
    stack.position.y -= pages.length * t / 2;
  } else {
    // Avoid a zero (singular) scale when every reference leaf is real content.
    stack.visible = false;
  }
  const textures = [];
  const leaves = pages.map((page, i) => {
    const group = new Group();
    group.name = 'PagePivot_' + (n - 1 - i);
    group.position.set(layout.hingeX, layout.stackTop - (i + 0.5) * t, 0);
    const materials = Array.from({length: 6}, () => new MeshStandardMaterial({color: EDGE_COLOR, roughness: 0.95}));
    for (const [face, side] of [[FRONT_FACE, page.front], [BACK_FACE, page.back]]) {
      const resource = createPageTexture(side, content.resolve(side), {
        back: face === BACK_FACE, maxAnisotropy, onUpdate: onTextureUpdate
      });
      textures.push(resource);
      materials[face].color.set('#ffffff');
      materials[face].map = resource.texture;
    }
    const geometry = createPageGeometry(dimensions.leafWidth, t, dimensions.pageDepth);
    group.add(new Mesh(geometry, materials));
    Object.assign(group.userData, {geometry, pageId: page.id, front: page.front, back: page.back});
    book.add(group);
    return group;
  });
  return {
    leaves,
    // Flat, unturned leaves (used after a lost WebGL context).
    reset() {
      for (const leaf of leaves) {
        leaf.rotation.z = 0;
        bendPage(leaf.userData.geometry, 0);
      }
    },
    disposeTextures() {
      textures.forEach(resource => resource.dispose());
    }
  };
}

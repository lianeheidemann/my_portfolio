import {
  ClampToEdgeWrapping,
  MeshStandardMaterial,
  SRGBColorSpace,
  TextureLoader
} from 'three';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';
const MAX_ANISOTROPY = 4;

const definitions = {
  linen: {
    color: '#b9a487',
    roughness: 0.85,
    maps: {
      map: 'Fabric001_1K-JPG/Fabric001_1K-JPG_Color.jpg',
      normalMap: 'Fabric001_1K-JPG/Fabric001_1K-JPG_NormalGL.jpg',
      roughnessMap: 'Fabric001_1K-JPG/Fabric001_1K-JPG_Roughness.jpg'
    }
  },
  paper: {
    color: '#f5efdf',
    roughness: 0.95,
    maps: {
      map: 'Paper001_1K-JPG/Paper001_1K-JPG_Color.jpg',
      normalMap: 'Paper001_1K-JPG/Paper001_1K-JPG_NormalGL.jpg',
      roughnessMap: 'Paper001_1K-JPG/Paper001_1K-JPG_Roughness.jpg'
    }
  },
  metal: {
    color: '#a8a49c',
    metalness: 0.35,
    roughness: 0.5,
    maps: {
      map: 'Metal009_1K-JPG/Metal009_1K-JPG_Color.jpg',
      normalMap: 'Metal009_1K-JPG/Metal009_1K-JPG_NormalGL.jpg',
      roughnessMap: 'Metal009_1K-JPG/Metal009_1K-JPG_Roughness.jpg',
      metalnessMap: 'Metal009_1K-JPG/Metal009_1K-JPG_Metalness.jpg'
    }
  }
};

export function materialTypeForName(name) {
  if (name === 'BackCover' || name === 'FrontCover' || name === 'BindingStrip') return 'linen';
  if (name === 'PageStack') return 'paper';
  if (name.startsWith('Screw_')) return 'metal';
  return null;
}

export function createBookMaterials({maxAnisotropy = 1, onUpdate = () => {}} = {}) {
  const materials = Object.fromEntries(Object.entries(definitions).map(([name, definition]) => [
    name,
    new MeshStandardMaterial({
      color: definition.color,
      metalness: definition.metalness ?? 0,
      roughness: definition.roughness
    })
  ]));
  const loader = new TextureLoader();
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, MAX_ANISOTROPY));

  function applyTo(root) {
    root.traverse(object => {
      if (!object.isMesh) return;
      const type = materialTypeForName(object.name);
      if (!type) return;
      const previous = Array.isArray(object.material) ? object.material : [object.material];
      object.material = materials[type];
      previous.forEach(material => {
        if (material && !Object.values(materials).includes(material)) material.dispose();
      });
    });
  }

  function loadMaps() {
    const requests = [];
    for (const [type, definition] of Object.entries(definitions)) {
      const material = materials[type];
      for (const [slot, path] of Object.entries(definition.maps)) {
        requests.push(new Promise(resolve => {
          loader.load(BASE_URL + 'textures/' + path, texture => {
            texture.wrapS = ClampToEdgeWrapping;
            texture.wrapT = ClampToEdgeWrapping;
            texture.anisotropy = anisotropy;
            if (slot === 'map') texture.colorSpace = SRGBColorSpace;
            material[slot] = texture;
            if (slot === 'map') material.color.set('#ffffff');
            material.needsUpdate = true;
            onUpdate();
            resolve(true);
          }, undefined, error => {
            console.warn('Book texture unavailable; fallback color retained:', path, error);
            resolve(false);
          });
        }));
      }
    }
    return Promise.all(requests);
  }

  function dispose() {
    Object.values(materials).forEach(material => {
      for (const value of Object.values(material)) {
        if (value?.isTexture) value.dispose();
      }
      material.dispose();
    });
  }

  return {materials, applyTo, loadMaps, dispose};
}

import * as THREE from 'three';
import { createBook } from '../objects/Book.js';

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e9dcc8');
  scene.add(new THREE.HemisphereLight(0xfff7eb, 0xb8a58e, 2));
  const key = new THREE.DirectionalLight(0xfff4e4, 2.2);
  key.position.set(-3, 6, 4);
  scene.add(key);
  scene.add(createBook());
  return scene;
}

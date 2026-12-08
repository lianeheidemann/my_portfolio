import { PerspectiveCamera } from 'three';

export function createCamera() {
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(3, 5, 6);
  camera.lookAt(0, 0, 0);
  return camera;
}

export function resizeCamera(camera, width, height) {
  camera.aspect = width / height;
  // Preserve horizontal framing on narrow screens.
  const vertical = 40 * Math.PI / 180;
  camera.fov = 2 * Math.atan(Math.tan(vertical / 2) / Math.min(1, camera.aspect)) * 180 / Math.PI;
  camera.updateProjectionMatrix();
}

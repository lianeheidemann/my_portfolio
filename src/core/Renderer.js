import { WebGLRenderer, SRGBColorSpace } from 'three';

export function createRenderer(container) {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);
  return renderer;
}

// DPR is capped at 2 to bound the fill-rate cost on phones.
export function pixelRatio() {
  return Math.min(window.devicePixelRatio || 1, 2);
}

export function resizeRenderer(renderer, width, height, ratio = pixelRatio()) {
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height, false);
}

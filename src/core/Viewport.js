import { resizeCamera } from './Camera.js';
import { resizeRenderer, pixelRatio } from './Renderer.js';

// On-demand rendering. The drawing buffer is resized only when the container
// size or the device pixel ratio changes (resizing reallocates the buffer).
export function createViewport({container, scene, camera, renderer}) {
  let enabled = true;
  let pending = 0;
  let last = {width: 0, height: 0, ratio: 0};

  function render() {
    if (!enabled) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const ratio = pixelRatio();
    if (width !== last.width || height !== last.height || ratio !== last.ratio) {
      resizeCamera(camera, width, height);
      resizeRenderer(renderer, width, height, ratio);
      last = {width, height, ratio};
    }
    renderer.render(scene, camera);
  }

  // Coalesces resize notifications into one render per frame.
  function requestRender() {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      render();
    });
  }

  const observer = new ResizeObserver(requestRender);
  observer.observe(container);
  // Also catches pixel-ratio changes (zoom, moving between screens).
  window.addEventListener('resize', requestRender);

  return {
    render,
    requestRender,
    setEnabled(value) {
      enabled = value;
      // Force a resize after the context comes back.
      if (value) last = {width: 0, height: 0, ratio: 0};
    },
    dispose() {
      observer.disconnect();
      window.removeEventListener('resize', requestRender);
      if (pending) cancelAnimationFrame(pending);
    }
  };
}

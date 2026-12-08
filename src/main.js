import { createScene } from './core/Scene.js';
import { createCamera, resizeCamera } from './core/Camera.js';
import { createRenderer, resizeRenderer } from './core/Renderer.js';
import './styles/main.css';

const app = document.querySelector('#app');
const status = app.querySelector('[role="status"]');

try {
  const scene = createScene();
  const camera = createCamera();
  const renderer = createRenderer(app);
  function render() {
    const width = Math.max(1, app.clientWidth);
    const height = Math.max(1, app.clientHeight);
    resizeCamera(camera, width, height);
    resizeRenderer(renderer, width, height);
    renderer.render(scene, camera);
  }
  render();
  status.hidden = true;
  const observer = new ResizeObserver(render);
  observer.observe(app);
  window.addEventListener('resize', render);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    status.textContent = 'Visualização 3D temporariamente indisponível.';
    status.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    render();
    status.hidden = true;
  });
} catch (error) {
  status.textContent = 'Visualização 3D indisponível neste navegador.';
  status.hidden = false;
  console.error(error);
}

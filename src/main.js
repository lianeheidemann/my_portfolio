import { createScene } from './core/Scene.js';
import { createCamera, resizeCamera } from './core/Camera.js';
import { createRenderer, resizeRenderer } from './core/Renderer.js';
import { Raycaster, Vector2 } from 'three';
import './styles/main.css';

const app = document.querySelector('#app');
const status = app.querySelector('[role="status"]');

try {
  const scene = createScene();
  const camera = createCamera();
  const renderer = createRenderer(app);
  const book = scene.getObjectByName('BookRoot');
  const pivot = book.getObjectByName('CoverPivot');
  const states = Object.freeze({closed:'closed', opening:'opening', open:'open', turning:'turning', closing:'closing'});
  let state = states.closed;
  let frame = 0;
  const closedAngle = 0;
  // Leave clearance above the fixed binding strip.
  const openAngle = Math.PI * 0.82;
  const control = document.createElement('button');
  control.type = 'button';
  Object.assign(control.style, {position:'absolute', bottom:'24px', left:'50%', transform:'translateX(-50%)', zIndex:'2', padding:'10px 18px', border:'1px solid #9b896e', borderRadius:'6px', background:'#f5efdf', color:'#40382d'});
  app.appendChild(control);
  function syncControl() {
    control.textContent = state === states.closed ? 'Abrir portfólio' : state === states.open ? 'Fechar portfólio' : 'Aguarde…';
    control.disabled = state !== states.closed && state !== states.open;
    control.setAttribute('aria-expanded', String(state === states.open));
  }
  function toggle() {
    if (state !== states.closed && state !== states.open) return;
    const opening = state === states.closed;
    state = opening ? states.opening : states.closing;
    syncControl();
    const from = pivot.rotation.z;
    const to = opening ? openAngle : closedAngle;
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 850;
    function tick(now) {
      const t = duration ? Math.min(1, Math.max(0,(now-start)/duration)) : 1;
      const ease = t*t*(3-2*t);
      pivot.rotation.z = from + (to-from)*ease;
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        pivot.rotation.z = to;
        state = opening ? states.open : states.closed;
        syncControl();
        control.focus({preventScroll:true});
      }
    }
    frame = requestAnimationFrame(tick);
  }
  control.addEventListener('click', toggle);
  const raycaster = new Raycaster();
  renderer.domElement.addEventListener('click', event => {
    if (state !== states.closed) return;
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1), camera);
    if (raycaster.intersectObject(book,true).length) toggle();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state === states.open) toggle();
  });
  syncControl();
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
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pivot.rotation.z = closedAngle;
    state = states.closed;
    syncControl();
    control.disabled = true;
    status.textContent = 'Visualização 3D temporariamente indisponível.';
    status.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    render();
    syncControl();
    status.hidden = true;
  });
} catch (error) {
  status.textContent = 'Visualização 3D indisponível neste navegador.';
  status.hidden = false;
  console.error(error);
}

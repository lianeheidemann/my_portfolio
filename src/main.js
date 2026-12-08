import { integrateAlbum } from './objects/Book.js';
import { createPageGeometry, bendPage } from './animations/PageDeformation.js';
import { createPageTexture } from './objects/PageTexture.js';
import artworks from './data/artworks.json';
import poems from './data/poems.json';
import pages from './data/pages.json';
import { createScene } from './core/Scene.js';
import { createCamera, resizeCamera } from './core/Camera.js';
import { createRenderer, resizeRenderer } from './core/Renderer.js';
import { Raycaster, Vector2, Group, Mesh, MeshStandardMaterial } from 'three';
import './styles/main.css';

const app = document.querySelector('#app');
const status = app.querySelector('[role="status"]');

try {
  const scene = createScene();
  const camera = createCamera();
  const renderer = createRenderer(app);
  const book = scene.getObjectByName('BookRoot');
  const pivot = book.getObjectByName('CoverPivot');
  // Data-driven flat test leaves; content textures arrive in step 08.
  const catalog = {artwork: new Map(artworks.map(item => [item.id,item])), poem: new Map(poems.map(item => [item.id,item]))};
  for (const page of pages) for (const side of [page.front,page.back]) {
    if (side.type !== 'blank' && !catalog[side.type]?.has(side.contentId)) throw new Error('Invalid page reference: '+page.id);
  }
  if (pages.length > 30) throw new Error('Page count exceeds reference stack');
  const stack = book.getObjectByName('PageStack');
  const leafThickness = 0.015 / 30;
  stack.scale.y = (30-pages.length) / 30;
  stack.position.y -= pages.length*leafThickness/2;
  const pageTextures = [];
  let readyToRender = false;
  const leaves = pages.map((page, i) => {
    const group = new Group();
    group.name = 'PagePivot_' + (29-i);
    group.position.set(-0.095, 0.018-(i+0.5)*leafThickness, 0);
    const materials = Array.from({length:6}, (_, face) => new MeshStandardMaterial({
      color: face === 2 ? page.front.color : face === 3 ? page.back.color : '#e5ddcb',
      roughness: 0.95
    }));
    for (const [face, side] of [[2,page.front],[3,page.back]]) {
      const resource = createPageTexture(side,catalog[side.type]?.get(side.contentId),{
        back:face===3,maxAnisotropy:renderer.capabilities.getMaxAnisotropy(),
        onUpdate:()=>{if(readyToRender) render();}
      });
      pageTextures.push(resource);
      materials[face].color.set('#ffffff');
      materials[face].map=resource.texture;
    }
    const leaf = new Mesh(createPageGeometry(0.200, leafThickness, 0.297), materials);
    group.userData.geometry = leaf.geometry;
    group.userData.pageId = page.id;
    group.userData.front = page.front;
    group.userData.back = page.back;
    group.add(leaf);
    book.add(group);
    return group;
  });
  let pageIndex = 0;
  let contextAvailable = true;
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
  const nav = document.createElement('div');
  Object.assign(nav.style,{position:'absolute',bottom:'76px',left:'50%',transform:'translateX(-50%)',display:'flex',gap:'8px',alignItems:'center',whiteSpace:'nowrap',zIndex:'2'});
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const counter = document.createElement('span');
  previous.textContent = 'Voltar';
  next.textContent = 'Avançar';
  counter.setAttribute('aria-live','polite');
  nav.append(previous,counter,next);
  app.appendChild(nav);
  function turn(direction) {
    if (!contextAvailable || state !== states.open) return;
    const target = pageIndex + direction;
    if (target < 0 || target > leaves.length) return;
    const leaf = leaves[direction > 0 ? pageIndex : target];
    state = states.turning;
    syncControl();
    const from = leaf.rotation.z;
    const to = direction > 0 ? Math.PI * (0.70 + target * 0.025) : 0;
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
    function tick(now) {
      const t = duration ? Math.min(1,Math.max(0,(now-start)/duration)) : 1;
      leaf.rotation.z = from+(to-from)*t*t*(3-2*t);
      // Reverse the same deformation timeline, preserving the leaf and its UVs.
      bendPage(leaf.userData.geometry, direction > 0 ? t : 1-t);
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        leaf.rotation.z = to;
        pageIndex = target;
        state = states.open;
        syncControl();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  previous.addEventListener('click',()=>turn(-1));
  next.addEventListener('click',()=>turn(1));
  function syncControl() {
    control.textContent = state === states.closed ? 'Abrir portfólio' : state === states.open ? 'Fechar portfólio' : 'Aguarde…';
    control.disabled = !contextAvailable || (state !== states.closed && (state !== states.open || pageIndex !== 0));
    nav.style.display = state === states.open || state === states.turning ? 'flex' : 'none';
    previous.disabled = !contextAvailable || state !== states.open || pageIndex === 0;
    next.disabled = !contextAvailable || state !== states.open || pageIndex === leaves.length;
    counter.textContent = pageIndex + ' / ' + leaves.length;
    control.setAttribute('aria-expanded', String(state === states.open));
  }
  function toggle() {
    if (!contextAvailable || (state !== states.closed && state !== states.open) || pageIndex !== 0) return;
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
    if (state !== states.closed && state !== states.open) return;
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1), camera);
    if (raycaster.intersectObject(book,true).length) { if (state === states.closed) toggle(); else turn(1); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') turn(1);
    if (event.key === 'ArrowLeft') turn(-1);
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
  readyToRender = true;
  render();
  status.hidden = true;
  integrateAlbum(book).then(()=>{if(contextAvailable) render();}).catch(error=>{console.warn('Album GLB unavailable; procedural fallback retained.',error);});
  window.addEventListener('pagehide', event=>{if(!event.persisted){readyToRender=false;pageTextures.forEach(resource=>resource.dispose());}}, {once:true});
  const observer = new ResizeObserver(render);
  observer.observe(app);
  window.addEventListener('resize', render);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextAvailable = false;
    pageIndex = 0;
    leaves.forEach(leaf => { leaf.rotation.z = 0; bendPage(leaf.userData.geometry,0); });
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
    contextAvailable = true;
    render();
    syncControl();
    status.hidden = true;
  });
} catch (error) {
  status.textContent = 'Visualização 3D indisponível neste navegador.';
  status.hidden = false;
  console.error(error);
}

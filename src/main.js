import { loadHand } from './objects/HandLoader.js';
import artworks from './data/artworks.json';
import poems from './data/poems.json';
import pages from './data/pages.json';
import { dimensions } from './config/dimensions.js';
import { createCatalog } from './data/portfolio.js';
import { createScene } from './core/Scene.js';
import { createCamera } from './core/Camera.js';
import { createRenderer } from './core/Renderer.js';
import { createViewport } from './core/Viewport.js';
import { createPageLeaves } from './objects/PageLeaves.js';
import { createHand } from './objects/Hand.js';
import { integrateAlbum } from './objects/AlbumLoader.js';
import { createBookMaterials } from './objects/Materials.js';
import { createBookState, states } from './state/BookStateMachine.js';
import { createBookController } from './controllers/BookController.js';
import { createHandController } from './controllers/HandController.js';
import { createControls } from './ui/Controls.js';
import { bindInput } from './interaction/Input.js';
import './styles/main.css';

const app = document.querySelector('#app');
const status = app.querySelector('[role="status"]');

function showStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

try {
  const content = createCatalog({artworks, poems, pages}, {maxLeaves: dimensions.referenceLeafCount});
  const scene = createScene();
  const hand = createHand();
  scene.add(hand);
  const camera = createCamera();
  const renderer = createRenderer(app);
  const viewport = createViewport({container: app, scene, camera, renderer});
  const book = scene.getObjectByName('BookRoot');
  const bookMaterials = createBookMaterials({
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    onUpdate: () => viewport.requestRender()
  });
  bookMaterials.applyTo(book);
  bookMaterials.loadMaps();

  const pageLeaves = createPageLeaves(book, content, {
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    // Async image loads redraw a texture after the first render.
    onTextureUpdate: () => viewport.requestRender()
  });

  let controls = null;
  const state = createBookState(pageLeaves.leaves.length, {onChange: snapshot => controls?.sync(snapshot)});
  const handController = createHandController({
    hand,
    coverPivot: book.getObjectByName('CoverPivot'),
    render: viewport.render
  });
  const controller = createBookController({
    state,
    coverPivot: book.getObjectByName('CoverPivot'),
    leaves: pageLeaves.leaves,
    handController,
    render: viewport.render,
    onToggled: () => controls.focusToggle()
  });
  // Explicit local test opt-in: never request the restricted asset by default.
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('realHand') === '1') {
    loadHand(hand, import.meta.env.BASE_URL + 'models/hand.glb').then(model => handController.attach(model)).catch(error => console.warn('Hand GLB unavailable; proxy retained.', error));
  }
  controls = createControls(app, {
    onToggle: controller.toggle,
    onPrevious: () => controller.turn(-1),
    onNext: () => controller.turn(1)
  });
  controls.sync(state.snapshot());

  bindInput({
    canvas: renderer.domElement,
    camera,
    target: book,
    onActivate() {
      if (state.state === states.closed) controller.toggle();
      else if (state.state === states.open) controller.turn(1);
    },
    onKey(key) {
      if (key === 'ArrowRight') controller.turn(1);
      else if (key === 'ArrowLeft') controller.turn(-1);
      // Closing requires returning to the first spread (pageIndex 0).
      else if (key === 'Escape' && state.state === states.open) controller.toggle();
    }
  });

  viewport.render();
  showStatus('');

  integrateAlbum(book)
    .then(() => {
      bookMaterials.applyTo(book);
      viewport.requestRender();
    })
    .catch(error => console.warn('Album GLB unavailable; procedural fallback retained.', error));

  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    viewport.setEnabled(false);
    controller.reset();
    state.setAvailable(false);
    showStatus('Visualização 3D temporariamente indisponível.');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    viewport.setEnabled(true);
    state.setAvailable(true);
    viewport.render();
    showStatus('');
  });
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    viewport.setEnabled(false);
    viewport.dispose();
    pageLeaves.disposeTextures();
    bookMaterials.dispose();
    handController.dispose();
  }, {once: true});
} catch (error) {
  showStatus('Visualização 3D indisponível neste navegador.');
  console.error(error);
}

import { Raycaster, Vector2 } from 'three';

// Pointer clicks on the album and keyboard shortcuts.
export function bindInput({canvas, camera, target, onActivate, onKey}) {
  const raycaster = new Raycaster();
  const pointer = new Vector2();

  function handleClick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(target, true).length) onActivate();
  }

  function handleKey(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    onKey(event.key);
  }

  canvas.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKey);
  return () => {
    canvas.removeEventListener('click', handleClick);
    document.removeEventListener('keydown', handleKey);
  };
}

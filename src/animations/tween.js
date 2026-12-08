export const smoothstep = t => t * t * (3 - 2 * t);

export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Runs onUpdate(eased, linear) every frame until t = 1, then onComplete().
// duration 0 completes on the first frame (reduced motion).
export function tween({
  duration,
  onUpdate,
  onComplete = () => {},
  now = () => performance.now(),
  requestFrame = callback => requestAnimationFrame(callback),
  cancelFrame = id => cancelAnimationFrame(id)
}) {
  const start = now();
  let frame = 0;
  function tick(time) {
    const t = duration > 0 ? Math.min(1, Math.max(0, (time - start) / duration)) : 1;
    onUpdate(smoothstep(t), t);
    if (t < 1) frame = requestFrame(tick);
    else {
      frame = 0;
      onComplete();
    }
  }
  frame = requestFrame(tick);
  return {
    cancel() {
      if (frame) cancelFrame(frame);
      frame = 0;
    },
    get running() { return frame !== 0; }
  };
}

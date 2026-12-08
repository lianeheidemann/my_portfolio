import { Quaternion, Vector3 } from 'three';
import { contacts, motion } from '../config/dimensions.js';
import { tween, prefersReducedMotion, smoothstep } from '../animations/tween.js';

export function interpolateHandOffset(from, to, progress) {
  const t = Math.min(1, Math.max(0, progress));
  return from + (to - from) * smoothstep(t);
}

export function contactWorldPosition(
  coverPivot,
  localPoint = contacts.coverGrip,
  yOffset = 0,
  target = new Vector3()
) {
  coverPivot.updateWorldMatrix(true, false);
  target.set(localPoint[0], localPoint[1], localPoint[2]);
  coverPivot.localToWorld(target);
  target.y += yOffset;
  return target;
}

export function createHandController({
  hand,
  coverPivot,
  render = () => {},
  now,
  requestFrame,
  cancelFrame
}) {
  let active = null;
  let real = null;
  let pivot = coverPivot, grip = contacts.coverGrip;
  let pageProgress = 0;
  function attach(model) { if (hand.visible) { model.dispose(); return; } real?.dispose(); real = model; }
  function selectPage(leaf) { pivot = leaf; grip = contacts.pageGrip; pageProgress = 0; }
  function selectCover() { pivot = coverPivot; grip = contacts.coverGrip; }
  let resolveActive = null;
  const worldRotation = new Quaternion();
  const worldContact = new Vector3();
  hand.visible = false;

  function placeAt(offset) {
    pivot.updateWorldMatrix(true, false);
    let point = grip;
    if (pivot !== coverPivot) {
      const k = -0.42 * Math.sin(Math.PI * pageProgress) / pivot.userData.geometry.userData.width;
      if (Math.abs(k)>1e-7) point = [Math.sin(k*grip[0])/k,(1-Math.cos(k*grip[0]))/k,grip[2]];
    }
    // Keep the palm above the moving surface, not inside the paper.
    const clearance = real ? 0.012 : 0;
    const normal = new Vector3(0,1,0).applyQuaternion(pivot.getWorldQuaternion(new Quaternion()));
    hand.position.copy(contactWorldPosition(pivot, point, offset, worldContact)).addScaledVector(normal, clearance);
    pivot.getWorldQuaternion(worldRotation);
    hand.quaternion.copy(worldRotation);
    if (real && pivot !== coverPivot) {
      const tangent = -0.42 * Math.sin(Math.PI * pageProgress) * grip[0] / pivot.userData.geometry.userData.width;
      hand.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1), tangent));
    }
    hand.updateMatrixWorld(true);
    render();
  }

  function cancelMove() {
    active?.cancel();
    active = null;
    const resolve = resolveActive;
    resolveActive = null;
    resolve?.(false);
  }

  function move(from, to, duration, clip) {
    cancelMove();
    return new Promise(resolve => {
      resolveActive = resolve;
      active = tween({
        duration: prefersReducedMotion() ? 0 : duration,
        onUpdate(_eased, t) {
          real?.sample(clip, t);
          placeAt(interpolateHandOffset(from, to, t));
        },
        onComplete() {
          active = null;
          const finish = resolveActive;
          resolveActive = null;
          finish?.(true);
        },
        ...(now ? {now} : {}),
        ...(requestFrame ? {requestFrame} : {}),
        ...(cancelFrame ? {cancelFrame} : {})
      });
    });
  }

  async function enterCover() {
    if (prefersReducedMotion()) return false;
    hand.visible = true;
    real?.sample('Hand_Enter', 0);
    placeAt(contacts.approach + contacts.retreat);
    return move(contacts.approach + contacts.retreat, contacts.approach, motion.handEnterDuration, 'Hand_Enter');
  }

  function touchCover() {
    return move(contacts.approach, 0, motion.handTouchDuration, 'Hand_GripCover');
  }

  function followCover() {
    if (hand.visible) placeAt(0);
  }

  async function exitCover() {
    if (prefersReducedMotion() || !hand.visible) {
      hand.visible = false;
      return true;
    }
    const completed = await move(0, contacts.retreat, motion.handExitDuration, 'Hand_Exit');
    if (completed) { hand.visible = false; render(); }
    return completed;
  }

  function followPage(t, direction) { pageProgress = direction > 0 ? t : 1-t; real?.sample('Hand_TurnPage', pageProgress); followCover(); }
  function reset() {
    cancelMove();
    hand.visible = false;
  }

  function dispose() {
    reset();
    real?.dispose(); real = null;
    hand.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      object.material.dispose();
    });
  }

  return {attach, selectPage, selectCover, followPage, enterCover, touchCover, followCover, exitCover, reset, dispose};
}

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
  let resolveActive = null;
  const worldRotation = new Quaternion();
  const worldContact = new Vector3();
  hand.visible = false;

  function placeAt(offset) {
    coverPivot.updateWorldMatrix(true, false);
    hand.position.copy(contactWorldPosition(coverPivot, contacts.coverGrip, offset, worldContact));
    coverPivot.getWorldQuaternion(worldRotation);
    hand.quaternion.copy(worldRotation);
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

  function move(from, to, duration) {
    cancelMove();
    return new Promise(resolve => {
      resolveActive = resolve;
      active = tween({
        duration: prefersReducedMotion() ? 0 : duration,
        onUpdate(_eased, t) {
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
    placeAt(contacts.approach + contacts.retreat);
    return move(contacts.approach + contacts.retreat, contacts.approach, motion.handEnterDuration);
  }

  function touchCover() {
    return move(contacts.approach, 0, motion.handTouchDuration);
  }

  function followCover() {
    if (hand.visible) placeAt(0);
  }

  async function exitCover() {
    if (prefersReducedMotion() || !hand.visible) {
      hand.visible = false;
      return true;
    }
    const completed = await move(0, contacts.retreat, motion.handExitDuration);
    if (completed) hand.visible = false;
    return completed;
  }

  function reset() {
    cancelMove();
    hand.visible = false;
  }

  function dispose() {
    reset();
    hand.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      object.material.dispose();
    });
  }

  return {enterCover, touchCover, followCover, exitCover, reset, dispose};
}

import { motion } from '../config/dimensions.js';
import { tween, prefersReducedMotion } from '../animations/tween.js';
import { bendPage } from '../animations/PageDeformation.js';
import { turnedLeafAngle } from '../animations/leafLayout.js';

// Drives cover and leaf animations from the state machine. The state machine
// decides whether an action is allowed; this module only animates it.
export function createBookController({
  state,
  coverPivot,
  leaves,
  render,
  handController = null,
  onToggled = () => {},
  now,
  requestFrame,
  cancelFrame
}) {
  let active = null;
  let sequence = 0;
  let resolveCover = null;

  const frameOptions = {
    ...(now ? {now} : {}),
    ...(requestFrame ? {requestFrame} : {}),
    ...(cancelFrame ? {cancelFrame} : {})
  };

  function animateCover(to, run, followHand) {
    return new Promise(resolve => {
      resolveCover = resolve;
      const from = coverPivot.rotation.z;
      active = tween({
        duration: prefersReducedMotion() ? 0 : motion.coverDuration,
        onUpdate(eased) {
          coverPivot.rotation.z = from + (to - from) * eased;
          if (followHand) handController.followCover();
          render();
        },
        onComplete() {
          active = null;
          coverPivot.rotation.z = to;
          const finish = resolveCover;
          resolveCover = null;
          finish?.(run === sequence);
        },
        ...frameOptions
      });
    });
  }

  async function toggle() {
    const transition = state.beginToggle();
    if (!transition) return false;
    const run = ++sequence;
    const to = transition.opening ? motion.coverOpenAngle : motion.coverClosedAngle;
    const useHand = Boolean(handController) && !prefersReducedMotion();
    if (useHand) {
      await handController.enterCover();
      if (run !== sequence) return false;
      await handController.touchCover();
      if (run !== sequence) return false;
    }
    const coverFinished = await animateCover(to, run, useHand);
    if (!coverFinished || run !== sequence) return false;
    if (useHand) {
      handController.followCover();
      await handController.exitCover();
      if (run !== sequence) return false;
    }
    state.finishToggle();
    onToggled();
    return true;
  }

  function turn(direction) {
    const transition = state.beginTurn(direction);
    if (!transition) return false;
    const {target, leafIndex} = transition;
    const leaf = leaves[leafIndex];
    const from = leaf.rotation.z;
    const to = direction > 0 ? turnedLeafAngle(leafIndex, leaves.length) : 0;
    active = tween({
      duration: prefersReducedMotion() ? 0 : motion.turnDuration,
      onUpdate(eased, t) {
        leaf.rotation.z = from + (to - from) * eased;
        // Reverse the same deformation timeline, preserving the leaf and its UVs.
        bendPage(leaf.userData.geometry, direction > 0 ? t : 1 - t);
        render();
      },
      onComplete() {
        active = null;
        leaf.rotation.z = to;
        state.finishTurn(target);
      },
      ...frameOptions
    });
    return true;
  }

  // Cancels any running animation and returns the album to the closed pose.
  function reset() {
    sequence++;
    active?.cancel();
    active = null;
    const finishCover = resolveCover;
    resolveCover = null;
    finishCover?.(false);
    handController?.reset();
    for (const leaf of leaves) {
      leaf.rotation.z = 0;
      bendPage(leaf.userData.geometry, 0);
    }
    coverPivot.rotation.z = motion.coverClosedAngle;
    state.reset();
  }

  return {toggle, turn, reset};
}

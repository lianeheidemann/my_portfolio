import { motion } from '../config/dimensions.js';

// Resting angle of the k-th turned leaf (k = 0 for the first leaf turned).
// Each newer leaf rests slightly steeper than the previous one, so it lies on
// top of the older leaves and never sweeps through them or through the cover.
export function turnedLeafAngle(k, leafCount, {
  coverAngle = motion.coverOpenAngle,
  minAngle = motion.leafMinAngle,
  maxStep = motion.leafMaxStep
} = {}) {
  const step = Math.min(maxStep, (coverAngle - minAngle) / Math.max(1, leafCount));
  return coverAngle - step * (k + 1);
}

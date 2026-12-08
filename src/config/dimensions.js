// Single source of truth for the album geometry (see docs/3d-contract.md).
// Units: metres. Three.js axes: X right, Y up, Z toward the lower edge.
export const dimensions = Object.freeze({
  coverWidth: 0.24,
  coverDepth: 0.32,
  coverThickness: 0.003,
  pageWidth: 0.21,
  pageDepth: 0.297,
  pageStackHeight: 0.015,
  // Movable part of each leaf; the remaining 0.010 m is the clamped strip.
  leafWidth: 0.200,
  bindingWidth: 0.025,
  screwDiameter: 0.008,
  screwZ: Object.freeze([-0.12, 0, 0.12]),
  referenceLeafCount: 30
});

const d = dimensions;

export const layout = Object.freeze({
  // Hinge line shared by CoverPivot and every PagePivot (X).
  hingeX: -d.coverWidth / 2 + d.bindingWidth,
  // Top of the page block / bottom of the front cover (Y).
  stackTop: d.coverThickness + d.pageStackHeight,
  // Reference thickness of a single leaf.
  leafThickness: d.pageStackHeight / d.referenceLeafCount
});

// Grip points are local to CoverPivot and PagePivot respectively, in metres.
export const contacts = Object.freeze({
  coverGrip: Object.freeze([0.205, 0.003, 0.09]),
  pageGrip: Object.freeze([0.195, 0, 0.12]),
  approach: 0.06,
  retreat: 0.08
});

// Proportions of the temporary proxy, expressed relative to coverWidth.
export const handProxy = Object.freeze({
  palmScale: Object.freeze([0.19, 0.055, 0.14]),
  palmX: 0.29,
  fingerRadius: 0.022,
  fingerLength: 0.17,
  fingerCenterX: 0.10,
  fingerSpread: Object.freeze([-0.09, -0.03, 0.03, 0.09]),
  fingerRotationZ: Math.PI / 2,
  thumbRadius: 1.12,
  thumbLength: 0.74,
  thumbRotation: Object.freeze([0.25, 0, Math.PI * 0.66]),
  thumbPosition: Object.freeze([0.16, 0, 0.20])
});

export const motion = Object.freeze({
  coverClosedAngle: 0,
  // Leaves clearance above the fixed binding strip.
  coverOpenAngle: Math.PI * 0.82,
  coverDuration: 850,
  turnDuration: 650,
  handEnterDuration: 360,
  handTouchDuration: 220,
  handExitDuration: 320,
  // Turned leaves fan out below the cover; never steeper than this.
  leafMinAngle: Math.PI * 0.6,
  leafMaxStep: Math.PI * 0.02
});

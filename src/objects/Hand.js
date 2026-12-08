import {
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry
} from 'three';
import { dimensions, handProxy } from '../config/dimensions.js';

// A lightweight, separate proxy. Its origin represents the fingertips; the
// palm extends along local +X so the controller can place it at a grip point.
export function createHand() {
  const hand = new Group();
  hand.name = 'HandProxy';
  hand.visible = false;

  const skin = new MeshStandardMaterial({color: '#bd8868', roughness: 0.86});
  const width = dimensions.coverWidth;
  const palm = new Mesh(new SphereGeometry(1, 16, 12), skin);
  palm.name = 'HandPalm';
  palm.scale.set(...handProxy.palmScale.map(ratio => width * ratio));
  palm.position.set(width * handProxy.palmX, 0, 0);
  hand.add(palm);

  const fingerRadius = width * handProxy.fingerRadius;
  const fingerLength = width * handProxy.fingerLength;
  handProxy.fingerSpread.forEach((spread, index) => {
    const finger = new Mesh(new CapsuleGeometry(fingerRadius, fingerLength, 3, 8), skin);
    finger.name = 'HandFinger_' + (index + 1);
    finger.rotation.z = handProxy.fingerRotationZ;
    finger.position.set(width * handProxy.fingerCenterX, 0, width * spread);
    hand.add(finger);
  });

  const thumb = new Mesh(new CapsuleGeometry(
    fingerRadius * handProxy.thumbRadius, fingerLength * handProxy.thumbLength, 3, 8
  ), skin);
  thumb.name = 'HandThumb';
  thumb.rotation.set(...handProxy.thumbRotation);
  thumb.position.set(...handProxy.thumbPosition.map(ratio => width * ratio));
  hand.add(thumb);

  return hand;
}

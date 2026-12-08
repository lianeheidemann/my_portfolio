import { AnimationMixer, Group, LoopOnce, Matrix4, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadHand(proxy, url) {
  const {scene, animations} = await new GLTFLoader().loadAsync(url);
  const names = ['Hand_Enter','Hand_GripCover','Hand_TurnPage','Hand_Exit'];
  if (!names.every(n => animations.some(a => a.name === n))) throw new Error('Missing hand clips');
  const wrist = scene.getObjectByName('Wrist');
  const tip = scene.getObjectByName('Index_03');
  if (!wrist || !tip) throw new Error('Missing hand joints');
  const group = new Group();
  group.add(scene);
  scene.updateMatrixWorld(true);
  // Visual review showed the scan's anatomical direction is reversed
  // relative to the heuristic rig. Correct both heading and palm roll.
  const x = tip.getWorldPosition(new Vector3()).sub(wrist.getWorldPosition(new Vector3())).normalize();
  const thumb = scene.getObjectByName('Thumb_01');
  const pinky = scene.getObjectByName('Pinky_01');
  if (!thumb || !pinky) throw new Error('Missing lateral hand joints');
  const z = pinky.getWorldPosition(new Vector3()).sub(thumb.getWorldPosition(new Vector3()));
  z.addScaledVector(x,-z.dot(x)).normalize();
  const y = z.clone().cross(x).normalize();
  group.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x,y,z).transpose());
  // Anchor the visible finger end of the scan, rather than the estimated
  // Index_03 joint (which is on the wrong end of this particular scan).
  const anchor = new Vector3();
  let minX = Infinity;
  const points = [];
  scene.traverse(o => {
    if (!o.isMesh) return;
    const positions = o.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      const v = new Vector3().fromBufferAttribute(positions,i);
      o.localToWorld(v);
      v.applyQuaternion(group.quaternion);
      points.push(v);
      if(v.x<minX) minX=v.x;
    }
  });
  // Use the centroid of the finger-end region rather than a single outlier.
  const end = points.filter(v=>v.x<minX+0.012);
  for(const v of end) anchor.add(v);
  anchor.divideScalar(end.length);
  // The visible fingers must be at the contact, with the wrist outside.
  group.position.copy(anchor).negate();
  proxy.add(group);
  const mixer = new AnimationMixer(scene);
  const actions = new Map(animations.map(clip => [clip.name, mixer.clipAction(clip)]));
  let current;
  function sample(name, t) {
    const action = actions.get(name);
    if (current !== action) {
      mixer.stopAllAction();
      action.reset().setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      current = action;
    }
    action.paused = true;
    action.time = action.getClip().duration * Math.max(0,Math.min(1,t));
    mixer.update(0);
    // Keep the scan contact anchor stable; the controller owns translation.
    group.position.copy(anchor).negate();
  }
  sample('Hand_Enter',0);
  for (const child of proxy.children) if (child !== group) child.visible = false;
  return {sample, dispose() {
    mixer.stopAllAction(); mixer.uncacheRoot(scene);
    group.removeFromParent();
    scene.traverse(o => {if(o.isMesh){o.geometry.dispose(); for(const m of [].concat(o.material)){for(const v of Object.values(m)) if(v?.isTexture)v.dispose();m.dispose();}}});
    for(const child of proxy.children) child.visible=true;
  }};
}

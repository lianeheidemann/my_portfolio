import { AnimationMixer, Group, LoopOnce, Quaternion, Vector3 } from 'three';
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
  const direction = wrist.getWorldPosition(new Vector3()).sub(tip.getWorldPosition(new Vector3())).normalize();
  group.quaternion.copy(new Quaternion().setFromUnitVectors(direction, new Vector3(1,0,0)));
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
    group.position.set(0,0,0);
    group.updateWorldMatrix(true,true);
    group.position.copy(proxy.worldToLocal(tip.getWorldPosition(new Vector3())).negate());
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

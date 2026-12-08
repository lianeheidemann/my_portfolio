import * as THREE from 'three';

export const dimensions = Object.freeze({
  coverWidth: 0.24, coverDepth: 0.32, coverThickness: 0.003,
  pageWidth: 0.21, pageDepth: 0.297, pageStackHeight: 0.015,
  bindingWidth: 0.025, screwDiameter: 0.008,
  screwZ: [-0.12, 0, 0.12], referenceLeafCount: 30
});

export function createBook() {
  const d = dimensions;
  const root = new THREE.Group();
  root.name = 'BookRoot';
  const linen = new THREE.MeshStandardMaterial({color: '#b9a487', roughness: 0.85});
  const paper = new THREE.MeshStandardMaterial({color: '#f5efdf', roughness: 0.95});
  const metal = new THREE.MeshStandardMaterial({color: '#a8a49c', metalness: 0.35, roughness: 0.5});
  function box(parent, name, w, h, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,depth), material);
    mesh.name = name;
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const t = d.coverThickness;
  const top = t + d.pageStackHeight;
  const hingeX = -d.coverWidth/2 + d.bindingWidth;
  box(root,'BackCover',d.coverWidth,t,d.coverDepth,0,t/2,0,linen);
  box(root,'PageStack',d.pageWidth,d.pageStackHeight,d.pageDepth,0,t+d.pageStackHeight/2,0,paper);
  box(root,'BindingStrip',d.bindingWidth,t,d.coverDepth,-d.coverWidth/2+d.bindingWidth/2,top+t/2,0,linen);
  const pivot = new THREE.Group();
  pivot.name = 'CoverPivot';
  pivot.position.set(hingeX,top,0);
  root.add(pivot);
  const mobileWidth = d.coverWidth-d.bindingWidth;
  box(pivot,'FrontCover',mobileWidth,t,d.coverDepth,mobileWidth/2,t/2,0,linen);
  d.screwZ.forEach((z,i)=>{
    const head = new THREE.Mesh(new THREE.CylinderGeometry(d.screwDiameter/2,d.screwDiameter/2,0.001,24),metal);
    head.name = 'Screw_0'+(i+1);
    head.position.set(-d.coverWidth/2+d.bindingWidth/2,top+t+0.0005,z);
    root.add(head);
  });
  return root;
}

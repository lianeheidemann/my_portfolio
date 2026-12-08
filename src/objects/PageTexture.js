import { CanvasTexture, SRGBColorSpace } from 'three';
import { dimensions } from '../config/dimensions.js';

// BoxGeometry +Y and -Y faces have opposite V directions.
// Rotate the back artwork 180 degrees in UV space so the turned leaf reads upright.
export function createPageTexture(side, item, {back=false, width=768, maxAnisotropy=1, onUpdate=()=>{}}={}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(width * dimensions.pageDepth / dimensions.leafWidth);
  const ctx = canvas.getContext('2d');
  const h = canvas.height;
  const margin = width * 0.09;
  const available = width - 2*margin;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(4,maxAnisotropy);
  // The turned bottom face reverses both reading axes relative to the front.
  if (back) { texture.center.set(0.5, 0.5); texture.rotation = Math.PI; }
  let disposed = false;
  let image = null;
  function lines(text, y, size, limit) {
    ctx.font = size + 'px Georgia, serif';
    const step = size*1.4;
    for (const paragraph of String(text || '').split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? line+' '+word : word;
        if (line && ctx.measureText(candidate).width > available) {
          if (y+step > limit) return y;
          ctx.fillText(line,margin,y,available); y+=step; line=word;
        } else line=candidate;
      }
      if (y+step > limit) return y;
      ctx.fillText(line,margin,y,available); y+=step;
    }
    return y;
  }
  function draw() {
    if (disposed) return;
    ctx.fillStyle = side.color || '#f5efdf';
    ctx.fillRect(0,0,width,h);
    ctx.fillStyle = '#40382d';
    ctx.textBaseline = 'top';
    if (side.type !== 'blank' && item) {
      let y = lines(item.title,margin,width*0.062,h-margin);
      y += width*0.045;
      if (item.fictional) y=lines('CONTEÚDO FICTÍCIO DE TESTE',y,width*0.032,h-margin)+width*0.04;
      if (side.type === 'artwork') {
        const area = h*0.48;
        if (image?.naturalWidth) {
          const scale=Math.min(available/image.naturalWidth,area/image.naturalHeight);
          const w=image.naturalWidth*scale, ih=image.naturalHeight*scale;
          ctx.drawImage(image,margin+(available-w)/2,y,w,ih);
        } else {
          ctx.strokeStyle='#a99b85'; ctx.strokeRect(margin,y,available,area);
          lines('Imagem não cadastrada ou indisponível',y+margin,width*0.04,y+area);
        }
        y+=area+width*0.04;
        y=lines([item.technique,item.year,item.dimensions].filter(Boolean).join(' · '),y,width*0.037,h-margin);
      } else if (item.text) {
        y=lines(item.text,y,width*0.043,h-margin);
      }
      lines(item.description,y+width*0.025,width*0.037,h-margin);
    }
    texture.needsUpdate=true;
    onUpdate();
  }
  draw();
  if (side.type==='artwork' && item?.imagePath) {
    const path=item.imagePath;
    if (!/^(?:[a-z]+:|\/\/)/i.test(path) && !path.split('/').includes('..')) {
      image=new Image();
      image.onload=draw;
      image.onerror=()=>{image=null;draw();};
      image.src=import.meta.env.BASE_URL+path.replace(/^\/+/, '');
    }
  }
  return {texture, dispose(){disposed=true;if(image){image.onload=null;image.onerror=null;}texture.dispose();}};
}

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('screenshots',{recursive:true});
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
 for(const [width,height] of [[900,700],[390,844]]) {
  const page=await browser.newPage({viewport:{width,height},recordVideo:{dir:'screenshots',size:{width,height}}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('GLB unavailable'))errors.push(m.text());});
  const url='http://127.0.0.1:5173/my_portfolio/?realHand=1';
  for(let i=0;i<30;i++){try{await page.goto(url);break;}catch(e){if(i===29)throw e;await new Promise(r=>setTimeout(r,1000));}}
  await page.waitForLoadState('networkidle');
  const shot=n=>page.screenshot({path:'screenshots/'+width+'-'+n+'.png'});
  const toggle=page.locator('.portfolio-control');
  const next=page.getByRole('button',{name:'Avançar'});
  const back=page.getByRole('button',{name:'Voltar'});
  await shot('closed');
  await toggle.click();
  await page.waitForTimeout(500);
  await shot('hand-cover');
  await next.waitFor({state:'visible'});
  await shot('open');
  await next.click();
  await page.waitForTimeout(750);
  await shot('hand-page');
  await back.click();
  await next.click();
  await back.click();
  await page.waitForFunction(()=>document.querySelector('.portfolio-control')?.disabled===false);
  await shot('back');
  await next.click();
  await page.waitForFunction(()=>document.querySelector('.portfolio-nav__counter')?.textContent.startsWith('1 /')&&!document.querySelector('.portfolio-nav__button').disabled);
  await shot('forward');
  assert.deepEqual(errors,[]);
  const video = page.video();
  await page.close();
  await video.saveAs('screenshots/'+width+'-animation.webm');
  await video.delete();
 }
}finally{await browser.close();}

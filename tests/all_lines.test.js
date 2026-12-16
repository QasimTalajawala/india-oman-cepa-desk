const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await pg.goto(URL);await pg.waitForTimeout(500);
 await pg.evaluate(()=>{location.hash='products'});await pg.waitForTimeout(200);const codes=await pg.evaluate(()=>[...document.querySelectorAll('#prods a.hs')].map(a=>a.getAttribute('href').slice(4)));
 console.log('results',codes.length);
 const bad=[];
 for(const dir of ['IO','OI']){
  await pg.click('#d-'+dir);
  for(const h of codes){
   await pg.evaluate(h=>{location.hash='hs-'+h},h);await pg.waitForTimeout(15);
   const t=await pg.evaluate(()=>document.querySelector('#detail').innerText);
   if(/undefined|NaN|\[object|null%/.test(t))bad.push(dir+' '+h+' '+(t.match(/.{30}(undefined|NaN|\[object|null%).{30}/)||[''])[0]);
   // click every national line
   const n=await pg.evaluate(()=>document.querySelectorAll('#nlt tr[data-nl]').length);
   for(let i=0;i<n;i++){await pg.evaluate(i=>document.querySelector(`#nlt tr[data-nl="${i}"]`).click(),i);const t2=await pg.evaluate(()=>document.querySelector('#detail').innerText);if(/undefined|NaN|\[object|null%/.test(t2))bad.push(dir+' '+h+' nl'+i+' '+(t2.match(/.{40}(undefined|NaN|\[object|null%).{20}/)||[''])[0])}
  }
 }
 console.log('bad',bad.length,bad.slice(0,15));
 // origin for each
 await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(100);
 const ob=[],dup=[];
 const verdicts={};
 for(const h of codes){await pg.evaluate(h=>{location.hash='hs-'+h},h);await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(10);
  // answer every question this product asks, list one imported material, and read the answer with the legal detail open
  // no question may appear twice, at any step
  const dupCheck=async st=>{const d=await pg.evaluate(()=>{const t=[...document.querySelectorAll('#ocard .oq')].map(x=>x.textContent.trim());return t.filter((x,i)=>t.indexOf(x)!==i)});if(d.length)dup.push(h+' after '+st+': '+d[0])};
  await dupCheck('opening');
  for(const [q,v] of [['wo','n'],['ops','y'],['mp','y'],['gdb','y'],['imp','y']])if(await pg.$(`[data-q=${q}][data-v=${v}]`)){await pg.click(`[data-q=${q}][data-v=${v}]`);await pg.waitForTimeout(5);await dupCheck(q+'='+v)}
  if(await pg.$('[data-q=wo][data-v=y]')){await pg.click('[data-q=wo][data-v=y]');await pg.waitForTimeout(5);await dupCheck('wo=y');await pg.click('[data-q=wo][data-v=n]');await pg.waitForTimeout(5)}
  if(await pg.$('#ofob')){await pg.fill('#ofob','10000');await pg.dispatchEvent('#ofob','change');await pg.fill('#mt tr[data-i="0"] [data-k="n"]','Test input');await pg.dispatchEvent('#mt tr[data-i="0"] [data-k="n"]','change');await pg.fill('#mt tr[data-i="0"] [data-k="h"]','999999');await pg.dispatchEvent('#mt tr[data-i="0"] [data-k="h"]','change');await pg.fill('#mt tr[data-i="0"] [data-k="v"]','3000');await pg.dispatchEvent('#mt tr[data-i="0"] [data-k="v"]','change')}
  await pg.evaluate(()=>{for(const d of document.querySelectorAll('#ocard details'))d.open=true});
  const t=await pg.evaluate(()=>document.querySelector('#ocard').innerText);if(/undefined|NaN|\[object|null/.test(t))ob.push(h);
  const v=await pg.evaluate(()=>document.querySelector('#ores').dataset.v);verdicts[v]=(verdicts[v]||0)+1;
  await pg.click('#oex');await pg.waitForTimeout(5)}
 console.log('origin verdicts with 30% imported content',JSON.stringify(verdicts));
 console.log('origin bad',ob);
 console.log('repeated questions',dup.length,dup.slice(0,10));
 await pg.evaluate(()=>{location.hash='hs-760429'});await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(50);await pg.click('#oex');await pg.waitForTimeout(50);
 console.log('EXAMPLE:',(await pg.evaluate(()=>document.querySelector('#ores').innerText)).replace(/\s+/g,' '));
 for(const v of ['documents','data']){await pg.evaluate(v=>{location.hash=v},v);await pg.waitForTimeout(100);const t=await pg.evaluate(v=>document.querySelector('#v-'+v).innerText,v);if(/undefined|NaN|\[object/.test(t))console.log('BAD in',v)}
 console.log('errors',errs);
 await b.close();
})();

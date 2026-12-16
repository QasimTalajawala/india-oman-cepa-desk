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
 const ob=[];
 for(const h of codes){await pg.evaluate(h=>{location.hash='hs-'+h},h);await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(10);const t=await pg.evaluate(()=>document.querySelector('#ocard').innerText);if(/undefined|NaN|\[object/.test(t))ob.push(h)}
 console.log('origin bad',ob);
 await pg.evaluate(()=>{location.hash='hs-760429'});await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(50);await pg.click('#oex');await pg.waitForTimeout(50);
 console.log('EXAMPLE:',(await pg.evaluate(()=>document.querySelector('.verdict').innerText+' | '+[...document.querySelectorAll('#ocard table')].pop().innerText)).replace(/\s+/g,' '));
 for(const v of ['documents','data']){await pg.evaluate(v=>{location.hash=v},v);await pg.waitForTimeout(100);const t=await pg.evaluate(v=>document.querySelector('#v-'+v).innerText,v);if(/undefined|NaN|\[object/.test(t))console.log('BAD in',v)}
 console.log('errors',errs);
 await b.close();
})();

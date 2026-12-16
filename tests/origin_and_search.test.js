const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(URL+'#origin');await pg.waitForTimeout(300);
console.log('no product yet ::',(await pg.evaluate(()=>document.querySelector('#ocard').innerText)).slice(0,90));
const pick=async h=>{await pg.evaluate(h=>{location.hash='hs-'+h},h);await pg.waitForTimeout(80);await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(80)};
await pg.click('#oexload');await pg.waitForTimeout(100);
const show=async lbl=>console.log(lbl,'::',(await pg.evaluate(()=>document.querySelector('.verdict').innerText+' | '+([...document.querySelectorAll('#ocard table')].pop()||{innerText:''}).innerText)).replace(/\s+/g,' ').slice(0,400));
await pg.click('#oex');await show('example');
// biscuits with chapter 11 flour non-originating
await pick('190590');await pg.waitForTimeout(50);
await pg.evaluate(()=>{});
const setRow=async(i,vals)=>{for(const [k,v] of Object.entries(vals)){const sel=`#mt tr[data-i="${i}"] [data-k="${k}"]`;if(k==='o')await pg.selectOption(sel,v);else{await pg.fill(sel,String(v));await pg.dispatchEvent(sel,'change')}await pg.waitForTimeout(30)}};
await setRow(0,{n:'Wheat flour',h:'110100',v:3000,o:'N'});await show('biscuits flour 30%');
await setRow(0,{v:500});await show('biscuits flour 5%');
await pick('721049');await pg.waitForTimeout(50);await show('GI empty');
await pg.check('#omp');await pg.waitForTimeout(50);await show('GI mp');
await pick('711319');await pg.waitForTimeout(50);await setRow(0,{n:'Gold bar',h:'710812',v:9500,o:'N'});await show('jewel 5% VA');
await pg.selectOption('#ojew','2');await pg.waitForTimeout(50);await show('jewel diamonds 7%');
await pick('080410');await pg.waitForTimeout(50);await show('dates empty');
await pg.selectOption('#ometh','up').catch(()=>console.log('no method select for WO (ok)'));
await pick('300490');await pg.waitForTimeout(50);await setRow(0,{n:'API',h:'294190',v:7000,o:'N'});await pg.selectOption('#ometh','up');await pg.waitForTimeout(50);
await pg.fill('#olab','2000');await pg.dispatchEvent('#olab','change');await pg.waitForTimeout(50);await show('pharma buildup');
// entries are kept per product
await pick('190590');console.log('biscuits kept ::',await pg.evaluate(()=>document.querySelector('#mt [data-k="n"]').value));
// 8-digit search
await pg.evaluate(()=>{location.hash='lookup'});await pg.click('#d-OI');await pg.fill('#q','3004.90.55');await pg.press('#q','Enter');await pg.waitForTimeout(200);
console.log('8digit ::',(await pg.evaluate(()=>document.querySelector('#detail .answer').innerText)).replace(/\s+/g,' '));
console.log('errors',errs);await b.close()})();

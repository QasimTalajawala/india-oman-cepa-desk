const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const show=async lbl=>console.log(lbl,'::',(await pg.evaluate(()=>document.querySelector('#ores').innerText)).replace(/\s+/g,' ').replace(/ This is only a self-check.*/,'').slice(0,330));
const pick=async h=>{await pg.evaluate(h=>{location.hash='hs-'+h},h);await pg.waitForTimeout(80);await pg.evaluate(()=>{location.hash='origin'});await pg.waitForTimeout(80)};
const yes=async(q,v='y')=>{await pg.click(`[data-q=${q}][data-v=${v}]`);await pg.waitForTimeout(40)};
const setRow=async(i,vals)=>{for(const [k,v] of Object.entries(vals)){const sel=`#mt tr[data-i="${i}"] [data-k="${k}"]`;await pg.fill(sel,String(v));await pg.dispatchEvent(sel,'change');await pg.waitForTimeout(30)}};
const fob=async v=>{await pg.fill('#ofob',String(v));await pg.dispatchEvent('#ofob','change');await pg.waitForTimeout(40)};
await pg.goto(URL+'#origin');await pg.waitForTimeout(300);
console.log('no product yet ::',(await pg.evaluate(()=>document.querySelector('#ocard').innerText)).slice(0,90));
await pg.click('#oexload');await pg.waitForTimeout(100);await show('worked example');
// bakers' wares: CC except chapter 11, or CTH + VA 40%
await pick('190590');await show('biscuits unanswered');
await yes('ops');await yes('imp');await fob(10000);await setRow(0,{n:'Wheat flour',h:'110100',v:3000});await show('biscuits flour 30%');
await setRow(0,{v:500});await show('biscuits flour 5%');
await yes('ops','n');await show('biscuits only packed');
// galvanised steel: melt and pour
await pick('721049');await yes('ops');await show('GI unanswered');await yes('mp');await show('GI melt+pour yes');await yes('mp','n');await show('GI melt+pour no');
// jewellery: CTSH + VA by type
await pick('711319');await yes('ops');await yes('imp');await fob(10000);await setRow(0,{n:'Gold bar',h:'710812',v:9500});await show('jewel 5% VA');
await pg.selectOption('#ojew','2');await pg.waitForTimeout(50);await show('jewel diamonds 7%');
// dates: wholly obtained
await pick('080410');await show('dates unanswered');await yes('wo');await show('dates WO');
await yes('wo','n');await yes('imp');await fob(1000);await setRow(0,{n:'Imported dates',h:'080410',v:300});await show('dates 30% imported');
await setRow(0,{v:80});await show('dates 8% imported');
// medicaments: build-up method
await pick('300490');await yes('ops');await yes('imp');await fob(10000);await setRow(0,{n:'API',h:'294190',v:7000});await show('pharma build-down');
await pg.click('details[data-k=obu] summary');await pg.selectOption('#ometh','up');await pg.waitForTimeout(50);
await pg.fill('#olab','2000');await pg.dispatchEvent('#olab','change');await pg.waitForTimeout(50);await show('pharma build-up');
// textiles: the 10% tolerance can be met by weight (Art. 3.5.1(b)); the question appears only when needed
await pick('610910');await yes('ops');await yes('imp');await fob(1000);await setRow(0,{n:'Knitted panels',h:'6109.10',v:50});
console.log('tee weight question hidden at 5% ::',await pg.evaluate(()=>document.querySelector('#owt').hidden));await show('tee panels 5% (8-digit style code)');
await setRow(0,{v:200});console.log('tee weight question shown at 20% ::',!(await pg.evaluate(()=>document.querySelector('#owt').hidden)));await show('tee panels 20%, weight unanswered');
await yes('wt');await show('tee panels 20%, light');await yes('wt','n');await show('tee panels 20%, heavy');
// a material listed without its cost must not count as free
await pick('841370');await yes('ops');await yes('imp');await fob(1000);await setRow(0,{n:'Motor',h:'850152'});await show('pump, motor cost missing');
await setRow(0,{v:610});await show('pump, motor 61% (VA 39%)');
// answers are kept per product
await pick('190590');console.log('biscuits kept ::',await pg.evaluate(()=>document.querySelector('#mt [data-k="n"]').value));
// searching from the tab keeps the tab
await pg.fill('#q','tankers');await pg.press('#q','Enter');await pg.waitForTimeout(200);console.log('search on tab ::',await pg.evaluate(()=>location.hash+' '+document.querySelector('.otitle').textContent));
// 8-digit search
await pg.evaluate(()=>{location.hash='lookup'});await pg.click('#d-OI');await pg.fill('#q','3004.90.55');await pg.press('#q','Enter');await pg.waitForTimeout(200);
console.log('8digit ::',(await pg.evaluate(()=>document.querySelector('#detail .answer').innerText)).replace(/\s+/g,' ').slice(0,160));
console.log('errors',errs);await b.close()})();

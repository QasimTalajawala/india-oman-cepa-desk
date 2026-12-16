// On a phone, "See why" must take you to the result, also straight after typing an amount.
// (Regression: leaving a field used to rebuild the form and swallow the tap.)
const {chromium,devices}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
 const b=await chromium.launch(), c=await b.newContext({...devices['iPhone 13']}), p=await c.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL+'#hs-190590'); await p.waitForTimeout(300);
 await p.goto(URL+'#origin'); await p.waitForTimeout(300);
 const inView=()=>p.evaluate(()=>{const r=document.querySelector('#ores').getBoundingClientRect();return r.top>=0&&r.top<innerHeight});
 const fails=[];
 const check=async(name,before)=>{await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);await before();
  if(!await p.isVisible('#obar'))fails.push(name+': bar hidden');
  await p.tap('#obar');await p.waitForTimeout(900);if(!await inView())fails.push(name+': result not in view')};
 await p.tap('[data-q=ops][data-v=y]'); await p.tap('[data-q=imp][data-v=y]');
 await check('plain tap',async()=>{});
 await check('after typing the price',async()=>{await p.tap('#ofob');await p.keyboard.type('10000')});
 await check('after typing a cost',async()=>{await p.tap('#mt tr[data-i="0"] [data-k=v]');await p.keyboard.type('3000')});
 await check('after typing an HS code',async()=>{await p.tap('#mt tr[data-i="0"] [data-k=h]');await p.keyboard.type('110100')});
 const v=await p.textContent('#obar b');
 if(!/Likely qualifies/.test(v))fails.push('bar did not update while typing: '+v);
 if(errs.length)fails.push('errors: '+errs.join('; '));
 console.log(fails.length?'FAIL\n'+fails.join('\n'):'OK see why ('+v.trim()+')');
 await b.close(); process.exit(fails.length?1:0);
})();

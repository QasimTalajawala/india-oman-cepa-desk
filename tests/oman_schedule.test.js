// Oman's full schedule: codes and words outside the detailed products show the duty in Oman, and only for India to Oman
const {chromium}=require('playwright');const path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m)};
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForTimeout(300);
const go=async(d,q)=>{await p.click('#brand');await p.click('#d-'+d);await p.fill('#q',q);await p.press('#q','Enter');await p.waitForTimeout(120);return p.evaluate(()=>[location.hash,document.querySelector('#res').innerText.replace(/\s+/g,' '),document.documentElement.scrollWidth-innerWidth])};
const T=[['IO','8471.30',/8471\.30\.00.*0%, as before.*rule of origin/],['IO','02021000',/0202\.10\.00.*5%.*0% Verified/],['IO','2021000',/0202\.10\.00/],['IO','69060000',/6906\.00\.00.*4%, reducing to 0% by CEPA year 5 Projected/],['IO','040510',/HS 0405\.10 is (as below|not a code)|0405\.10/],
['IO','02031100',/100%.*No CEPA rate, so the normal duty applies/],['IO','01031000',/Import prohibited/],['IO','24022000',/100% with a minimum charge.*No CEPA rate/],['IO','bicycles',/normally classified under HS 8712.*8712\.00\.10/],['IO','gaskets',/in Oman's schedule match.*gasket/i],['IO','999999',/not a code in Oman's schedule/],
['OI','8471.30',/cannot show its duty in India.*Annex 2A.*Switch direction to see the duty in Oman/]];
for(const [d,q,w] of T){const [h,t,o]=await go(d,q);ok(w.test(t)&&h==='',d+' '+q+' -> '+h+' '+t.slice(0,260));ok(o<=0,q+' overflows')}
await p.click('#mnsw');await p.waitForTimeout(100);ok(/8471\.30\.00/.test(await p.innerText('#res')),'switch direction did not show the duty');
const [h]=await go('IO','ceramic tiles');ok(/^#hs-69/.test(h),'a covered product still opens: '+h);
const n=await p.evaluate(()=>document.querySelector('.tagf').textContent);ok(/7,872 lines/.test(n)&&!/__/.test(n),n);
console.log(bad.length||errs.length?'FAIL oman':'OK oman schedule',bad,errs);await b.close();process.exit(bad.length||errs.length?1:0)})();

// Findings of the 26 December 2026 review: codes outside the sample, excluded lines, stale AI, the example in the PDF, later CEPA years.
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
 const b=await chromium.launch(),errs=[],fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const page=async(o={})=>{const c=await b.newContext({viewport:{width:o.w||1280,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(o.at)await p.clock.setFixedTime(new Date(o.at));if(o.ai)await p.addInitScript(r=>{window.claude={use:async()=>async(i,op)=>{(window.__p=window.__p||[]).push([i,op.modelTier]);if(op.onText)op.onText({text:'note'});return {text:r}}}},o.ai);await p.goto(URL+(o.h||''));await p.waitForTimeout(250);
  p.txt=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\s+/g,' ')).join(' || '),s);
  p.go=async q=>{await p.fill('#q',q);await p.press('#q','Enter');await p.waitForTimeout(150);return {hash:await p.evaluate(()=>location.hash),title:await p.txt('.title'),miss:await p.txt('.miss'),note:await p.txt('#res .mnote')}};return p};

 const search=async()=>{const p=await page();
  // a code outside the sample must never open another product
  for(const q of ['847130','8471.30.10','730840','85171300','8471','999999']){const r=await p.go(q);ok(r.hash===''&&!r.title&&/is not one of the 157 products covered|is not a code in Oman's schedule/.test(r.miss),q+' opened '+r.hash+' '+r.title);
   if(q==='847130')ok(/CTH \+ VA 40%/.test(r.miss),'rule for 8471.30: '+r.miss)}
  // codes that lost a leading zero, and codes India has renumbered
  for(const [q,h] of [['30389','030389'],['80410','080410'],['804','0804'],['8041010','080410'],['31021010','310210'],['0804.10','080410'],['7604','7604'],['27','27']]){const r=await p.go(q);ok(r.hash.startsWith('#hs-'+h),q+' -> '+r.hash)}
  // exact words before partial ones
  for(const [q,h] of [['fish','030389'],['crude','270900'],['rice','100630'],['urea','310210'],['dates','080410'],['ceramic tiles','6907'],['LLDPE film grade','390110'],['basmati rice','100630'],['aluminium profiles','760429'],['long grain aromatic rice, milled, 25 kg bags','100630'],['marble','251512'],['diesel','271019'],['steel pipes','73'],['gold jewellery','711319'],['frozen shrimp','030617']]){const r=await p.go(q);ok(r.hash.startsWith('#hs-'+h)&&!r.note,q+' -> '+r.hash+' '+r.note)}
  for(const q of ['laptop','turmeric','cotton yarn','copper cathode']){const r=await p.go(q);ok(/This is the closest match/.test(r.note)||r.miss,q+' has no caution: '+r.hash)}
  await p.evaluate(()=>document.querySelector('#d-IO').click());let r=await p.go('39011020');ok(/Switch direction/.test(r.note),'line of the other schedule: '+r.note);await p.click('#mnsw');await p.waitForTimeout(150);ok(/3901\.10\.20/.test(await p.txt('.facts'))&&!(await p.txt('#res .mnote')),'switch from the note');
  r=await p.go('0804.10.99');ok(/is not a line in either/.test(r.note),'unknown 8-digit line: '+r.note)};

 const excluded=async()=>{const p=await page({h:'#hs-870323'});await p.click('#d-OI');await p.waitForTimeout(150);
  ok(/125% MFN duty on 1 April 2022, as there is no CEPA rate/.test(await p.txt('.hero')),'excluded headline: '+await p.txt('.hero'));
  ok(/Please check India's current tariff/.test(await p.txt('.notes')),'excluded note');
  await p.evaluate(()=>{location.hash='origin'});await p.waitForTimeout(150);await p.click('[data-q=ops][data-v=y]');await p.click('[data-q=imp][data-v=n]');await p.waitForTimeout(100);
  const o=await p.txt('#ores');ok(/Meets the rule, but there is no CEPA rate/.test(o)&&/has not given a CEPA rate on tariff line [\d.]+, so the normal \(MFN\) duty still applies/.test(o)&&!/can claim the CEPA rate/.test(o),'origin on an excluded line: '+o.slice(0,200));
  await p.click('#d-IO');await p.waitForTimeout(150);await p.click('[data-q=ops][data-v=y]').catch(()=>{});ok(/can claim the CEPA rate in Oman/.test(await p.txt('#ores')),'origin on a covered line: '+(await p.txt('#ores')).slice(0,160))};

 const ai=async()=>{const good=JSON.stringify({hs6:'100630',in_sample:true,confidence:'high',reasoning:'r',alternatives:[{hs6:'190531',why:'x'}],questions:[]});
  const p=await page({ai:good});await p.fill('#q','basmati');await p.waitForTimeout(150);await p.click('#sugg [data-act=ai]');await p.waitForTimeout(250);ok(/AI suggestion/.test(await p.txt('#aiout')),'AI box shown');
  await p.click('#aiout [data-h="190531"]');await p.waitForTimeout(150);ok(/AI suggestion/.test(await p.txt('#aiout')),'AI box stays for an alternative');
  await p.fill('#q','urea');await p.waitForTimeout(150);await p.click('#sugg [data-h="310210"]');await p.waitForTimeout(150);ok(!(await p.txt('#aiout')),'stale AI box over another product');
  await p.click('#d-OI');await p.evaluate(()=>{location.hash='hs-251512'});await p.waitForTimeout(150);await p.evaluate(()=>{document.querySelector('details[data-k=brief]').open=true});await p.click('#ainote');await p.waitForTimeout(150);
  const [pr,tier]=await p.evaluate(()=>window.__p.at(-1));ok(tier==='default'&&/quota of 100,000 tonnes/.test(pr),'client note carries the quota: '+tier);
  for(const [n,r,want] of [['cut off','{"hs6":"100630",',/could not decide on a six-digit code/],['strings for lists',JSON.stringify({hs6:'100630',questions:'Is it basmati?',alternatives:'none'}),/To confirm the code, please check: Is it basmati\?/],['no code',JSON.stringify({hs6:''}),/could not decide on a six-digit code/],['outside',JSON.stringify({hs6:'847130',confidence:'high',reasoning:'laptop'}),/8471\.30.*not one of the 157 products covered.*CTH \+ VA 40%/]]){const x=await page({ai:r,h:'#hs-841370'});await x.fill('#q','thing');await x.press('#q','Escape');ok(await x.inputValue('#q')==='thing','Escape cleared the search');await x.click('#aibtn').catch(()=>{});await x.waitForTimeout(250);const t=await x.txt('#aiout');ok(want.test(t)&&!/is not a function|undefined|JSON/.test(t),n+': '+t.slice(0,160));if(n==='outside')ok(!(await x.txt('.title')),'AI code outside the sample left another product on screen')}};

 const example=async()=>{const p=await page({h:'#hs-760429'});await p.click('#d-IO');await p.evaluate(()=>{window.print=()=>dispatchEvent(new Event('beforeprint'))});
  const rep=async()=>{await p.click('#pdftop');await p.waitForTimeout(80);return p.evaluate(()=>document.querySelector('#report').textContent)};
  let t=await rep();ok(/This is a worked example\. The answers and costs below are made up figures/.test(t)&&!/Export the full report/.test(t),'example not labelled in the PDF');
  await p.evaluate(()=>{location.hash='origin'});await p.waitForTimeout(150);ok(await p.isVisible('#oexn'),'example banner');
  await p.fill('#ofob','12000');ok(!(await p.isVisible('#oexn')),'banner should go once edited');
  await p.click('#oclr');await p.waitForTimeout(100);ok(/0 of 2 answered/.test(await p.txt('#oprog')),'clear answers: '+await p.txt('#oprog'));
  await p.evaluate(()=>{location.hash='hs-760429'});await p.waitForTimeout(150);t=await rep();ok(/has not been answered yet/.test(t)&&!/made up/.test(t),'blank form in the PDF');
  await p.evaluate(()=>{location.hash='origin'});await p.waitForTimeout(150);await p.click('#oex');await p.waitForTimeout(100);ok(await p.isVisible('#oexn'),'example reloads')};

 const later=async()=>{const p=await page({at:'2027-07-15T09:00:00',h:'#hs-390110'});await p.click('#d-OI');await p.waitForTimeout(150);const n=await p.txt('.notes');
  ok(/In CEPA year 1 \(2026-27\) the CEPA rate applied only to a quota of 75,000/.test(n)&&/Please check the notification for the current year/.test(n)&&!/This year the CEPA rate/.test(n),'year 2 quota wording: '+n.slice(0,220));
  const q=await page({at:'2027-05-31T09:00:00',h:'#hs-390110'});await q.click('#d-OI');await q.waitForTimeout(150);ok(/This year the CEPA rate applies/.test(await q.txt('.notes')),'last day of year 1')};

 const n48=async()=>{const p=await page({h:'#hs-760429'}),N=/48\/2026-Customs \(N\.T\.\)/,all=async()=>{await p.evaluate(()=>{window.__c='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__c=t;return Promise.resolve()}}});document.querySelector('details[data-k=brief]').open=true;document.querySelector('#copybrief').click()});await p.waitForTimeout(80);return p.evaluate(()=>[document.querySelector('#detail').textContent,window.__c])};
  await p.click('#d-OI');await p.waitForTimeout(150);let [d,b]=await all();ok(N.test(d)&&/Annexure-B of Notification 48\/2026/.test(b),'imports into India cite Notification 48/2026');
  await p.evaluate(()=>{location.hash='documents'});await p.waitForTimeout(150);const t=await p.evaluate(()=>document.querySelector('#docs').textContent);ok(/Rule 21\(1\) of Notification 48/.test(t)&&/period set by Indian law \(Rule 21\(3\)\)/.test(t),'documents cite the notified rules');
  await p.evaluate(()=>{location.hash='hs-760429'});await p.waitForTimeout(150);await p.click('#d-IO');await p.waitForTimeout(150);[d,b]=await all();ok(/Rule of origin, Annex 3B: /.test(b)&&!N.test(d)&&!N.test(b),'exports to Oman should not cite the Indian notification');
  ok(!/not (yet )?(been )?cross-checked/.test(await p.evaluate(()=>document.documentElement.innerHTML)),'old caveat still there')};

 const res=await Promise.allSettled([search(),excluded(),ai(),example(),later(),n48()]);for(const r of res)if(r.status==='rejected')fails.push('crash: '+r.reason.message.split('\n')[0]);
 if(errs.length)fails.push('errors: '+errs.join('; '));
 console.log(fails.length?'FAIL\n'+fails.join('\n'):'OK review');await b.close();process.exit(fails.length?1:0);
})();

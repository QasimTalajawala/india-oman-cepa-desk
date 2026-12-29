// This year's rate in the headline, status labels, progress counts and resets, glossary, and the PDF report.
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[],fails=[];p.on('pageerror',e=>errs.push(e.message));
 const ok=(c,m)=>{if(!c)fails.push(m)};
 const txt=s=>p.evaluate(s=>document.querySelector(s)?.innerText.replace(/\s+/g,' ')||'',s);

 // headline: a phased line shows this year's rate on top and the end rate below
 await p.goto(URL+'#hs-760110');await p.waitForTimeout(250);await p.click('#d-OI');await p.waitForTimeout(200);
 const hero=await txt('.answer .hero'),treat=await txt('.answer .treat');
 ok(/6\.75%\s*this year\s*Verified/.test(hero),'phased headline (notified year 1): '+hero);
 ok(/The duty reduces to 0% by CEPA year 10 \(2035-36\)/.test(treat),'end rate line: '+treat);
 // a line already at its end rate keeps base → CEPA
 await p.click('#d-IO');await p.waitForTimeout(200);
 ok(!/this year/.test(await txt('.answer .hero')),'final-rate headline should not say this year');

 // Notification 20/2026-Customs: a rate below the agreement's projection, AIDC kept on top, a line still in its no-cut years
 const look=async(h,q)=>{await p.goto(URL+'#hs-'+h);await p.waitForTimeout(250);await p.click('#d-OI');await p.waitForTimeout(150);if(q){await p.fill('#q',q);await p.press('#q','Enter');await p.waitForTimeout(300)}
  return (await txt('.answer'))+' || '+(await p.evaluate(()=>[...document.querySelectorAll('.notes .callout')].map(e=>e.innerText).join(' || ')))};
 const prawn=await look('230990','2309.90.31');ok(/15% → 4% this year Verified/.test(prawn)&&/below the 12%/.test(prawn),'prawn feed: '+prawn.slice(0,160));
 const urea=await look('310210');ok(/0% basic customs duty, plus 5% AIDC/.test(urea),'urea AIDC: '+urea.slice(0,120));
 const mor=await look('300490','3004.90.55');ok(/no reduction yet/.test(mor)&&/not listed in Notification 20\/2026-Customs/.test(mor),'no-cut line: '+mor.slice(0,120));
 await p.goto(URL+'#data');await p.waitForTimeout(250);
 ok(/464 Indian lines with a CEPA rate\. Of these, 459 are in Notification 20\/2026-Customs/.test(await txt('#datain')),'data page summary');

 // product-group icons: every product in the list has one of the drawn groups, and the lookup names it
 await p.goto(URL+'#products');await p.waitForTimeout(300);
 const grp=await p.evaluate(()=>[...document.querySelectorAll('#prods .pnm > span[title]')].map(s=>s.title));
 ok(grp.length===157&&!grp.includes('Other goods'),'group icons: '+grp.length+' products, fallback used: '+grp.includes('Other goods'));
 await p.goto(URL+'#hs-721049');await p.waitForTimeout(250);ok(/^Iron and steel · HS 7210\.49/.test(await txt('.prod .kick')),'group in the lookup header');

 // no old status words anywhere a visitor can read
 for(const h of ['#documents','#data','#hs-760110']){await p.goto(URL+h);await p.waitForTimeout(250);
  const t=await p.evaluate(()=>document.body.innerText);ok(!/\bIndicative\b|\bPending\b|Secondary source/.test(t),'old label on '+h)}

 // duty-saving calculator resets to the schedule rates
 await p.goto(URL+'#hs-760110');await p.waitForTimeout(250);await p.click('#d-OI');await p.waitForTimeout(150);
 await p.evaluate(()=>{document.querySelector('details[data-k=save]').open=true});
 await p.fill('#cv','5000');await p.fill('#cp','1');await p.click('#cvreset');
 ok(await p.evaluate(()=>document.querySelector('#cv').value==='100000'&&document.querySelector('#cp').value==='6.75'),'calculator reset');

 // origin check: progress count and Reset
 await p.goto(URL+'#hs-190590');await p.waitForTimeout(200);await p.evaluate(()=>{location.hash='origin'});await p.waitForTimeout(250);
 const p0=await txt('#oprog');await p.click('[data-q=ops][data-v=y]');await p.click('[data-q=imp][data-v=y]');
 await p.fill('#ofob','1000');await p.fill('#mt tr[data-i="0"] [data-k=n]','Flour');await p.fill('#mt tr[data-i="0"] [data-k=h]','110100');await p.fill('#mt tr[data-i="0"] [data-k=v]','300');
 const p1=await txt('#oprog');await p.click('#oex');await p.waitForTimeout(100);const p2=await txt('#oprog');
 ok(p0==='0 of 2 answered'&&p1==='All 4 answered'&&p2==='0 of 2 answered','origin progress: '+[p0,p1,p2].join(' / '));

 // documents: steps done, kept, and cleared
 await p.goto(URL+'#documents');await p.waitForTimeout(250);await p.click('#c-IO0');await p.click('#c-IO1');
 const d1=await txt('#dp-IO');await p.click('#cleardocs');await p.waitForTimeout(100);const d2=await txt('#dp-IO');
 ok(/861020/.test(await txt('#docs'))&&/ORC, qualifier COO and code OM/.test(await txt('#docs'))&&/of 9 steps done/.test(await txt('#dp-OI')),'the Bill of Entry code is in the checklist');
 ok(d1==='2 of 10 steps done'&&d2==='0 of 10 steps done','documents progress: '+d1+' / '+d2);

 // glossary: footer page, and a tap on a code shows its meaning
 await p.click('.fl a[data-t=glossary]');await p.waitForTimeout(250);
 ok(await p.evaluate(()=>document.querySelectorAll('.gloss>div').length)>=40,'glossary entries');
 await p.goto(URL+'#hs-760429');await p.waitForTimeout(400);await p.click('.facts abbr.gl');await p.waitForTimeout(100);
 ok(/^CTH: Change of tariff heading/.test(await txt('#gltip')),'tap definition');

 // PDF report: built for the product, with every section, and printed alone
 await p.evaluate(()=>{document.querySelector('details[data-k=brief]').open=true});await p.click('#pdfbtn');await p.waitForTimeout(700);
 const rep=await p.evaluate(()=>document.querySelector('#report').innerText);
 for(const s of ['Import duty in ','Rule of origin','Origin check','Documents and steps','Sources','not legal, tax or customs advice','Notification 20/2026-Customs'])ok(rep.includes(s),'report section: '+s);
 ok(/Likely qualifies/.test(rep),'report carries the origin result');
 const pdf=await p.pdf({format:'A4'});ok(pdf.length>20000,'pdf generated');

 if(errs.length)fails.push('errors: '+errs.join('; '));
 console.log(fails.length?'FAIL\n'+fails.join('\n'):'OK features');
 await b.close();process.exit(fails.length?1:0);
})();

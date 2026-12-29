/* Everyday words, weak matches and the rules that cover only part of a heading. usage: node tests/words.test.js */
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});p.on('pageerror',e=>ok(false,'page error '+e.message));
 await p.goto(URL);
 const go=async(q,d)=>{await p.click('#brand');await p.click('#d-'+d);await p.fill('#q',q);await p.press('#q','Enter');await p.waitForTimeout(60);
  return p.evaluate(()=>({hash:location.hash,miss:document.querySelector('.miss')?.innerText||'',note:document.querySelector('.mnote')?.innerText||'',rows:[...document.querySelectorAll('.omall tbody tr')].map(r=>r.cells[0].innerText)}))};
 // an everyday word shows the lines of its own heading and never opens an unrelated product
 for(const [q,c] of [['mobile phone','8517.1'],['Samsung mobile phones','8517.1'],['laptop','8471.30'],['Laptop 15.6 inch, 16 GB','8471.30'],['solar panels 540W','8541.43'],['air conditioner','8415'],['TMT bars','721'],['atta','1101'],['turmeric','0910.30'],['chicken','0207'],['water','2201'],['leather bags','4202'],['plastic chairs','9401'],['gold','7108.12'],['toys','9503']]){
  let r=await go(q,'IO');ok(!r.hash&&r.rows.length&&r.rows.every(x=>x.startsWith(c)),q+' in Oman: '+r.hash+' '+r.rows.slice(0,3));ok(/normally classified under HS/.test(r.miss)&&/[Rr]ule of origin/.test(r.miss),q+' heading and rule: '+r.miss.slice(0,160));
  r=await go(q,'OI');ok(!r.hash&&r.rows.length&&r.rows.every(x=>x.startsWith(c)),q+' in India: '+r.hash+' '+r.rows.slice(0,3));ok(/normally classified under HS/.test(r.miss)&&/duty in India is as below/.test(r.miss)&&/[Rr]ule of origin/.test(r.miss),q+' in India: '+r.miss.slice(0,160))}
 for(const [q,h] of [['chicken eggs','040721'],['long grain aromatic rice, milled, 25 kg bags','100630'],['sugar 50 kg bags','170199'],['petrol','271012'],['engine oil','271019'],['cosmetics','330499'],['aluminium','760110'],['steel pipes','730630'],['scrap','720449'],['paper','480592'],['long grain aromatic rice','100630'],['paracetamol','300490'],['LLDPE film grade','390110'],['car battery','850710'],['HS 1006.30','100630'],['HSN code: 10063020','100630'],['HS code 100630','100630'],['١٠٠٦٣٠','100630'],['१००६३०','100630']])for(const d of ['IO','OI']){const r=await go(q,d);ok(r.hash==='#hs-'+h,q+' '+d+' opened '+r.hash+r.miss.slice(0,60))}
 // only some of the words match: list the products, do not open one
 let r=await go('wireless copper gadget','OI');ok(!r.hash&&/match only a part of your search/.test(r.miss),'weak match: '+r.hash+' '+r.miss.slice(0,120));
 for(const q of ['5 kg','12 mm','packs','25%']){r=await go(q,'IO');ok(!r.hash&&/does not have/.test(r.miss),'a size alone opened '+r.hash+' '+q)}
 r=await go('x'.repeat(2000),'IO');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'a very long word widens the page');
 // rules that Annex 3B gives for only part of a heading
 r=await go('220830','IO');ok(/rule of origin for this code is Wholly obtained/.test(r.miss)&&/exception is undenatured ethyl alcohol for medical use, for which the rule is CTH \+ VA 40%/.test(r.miss),'whisky: '+r.miss);
 r=await go('030743','OI');ok(/VA 35%/.test(r.miss)&&/Live, fresh or chilled goods must be wholly obtained instead/.test(r.miss),'cuttlefish: '+r.miss);
 r=await go('710691','IO');ok(/CTSH \+ VA 3%/.test(r.miss)&&/certified as Oman or India good delivery/.test(r.miss),'silver: '+r.miss);
 r=await go('030211','IO');ok(/Wholly obtained/.test(r.miss)&&!/exception/.test(r.miss),'fish: '+r.miss);
 // the footer pages open at the top
 for(const h of ['data','glossary']){await p.goto('about:blank');await p.goto(URL+'#'+h);await p.waitForTimeout(150);ok(await p.evaluate(()=>scrollY)===0,h+' opens scrolled')}
 await b.close();console.log(bad?bad+' problems':'words: all checks passed');process.exit(bad?1:0)})();

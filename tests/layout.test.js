const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const issues=[];
 const views=['','hs-690721','hs-300490','hs-080410','hs-251512','hs-870322','hs-710239','products','origin','documents','data'];
 for(const cs of ['light','dark'])for(const w of [360,768,1024,1440]){
  const pg=await b.newPage({viewport:{width:w,height:900},colorScheme:cs});
  pg.on('pageerror',e=>issues.push(`${cs} ${w} pageerror ${e.message}`));pg.on('console',m=>{if(m.type()==='error')issues.push(`${cs} ${w} console ${m.text()}`)});
  await pg.goto(URL);await pg.waitForTimeout(300);if(cs==='dark')await pg.click('#themebtn');
  for(const dir of ['IO','OI']){await pg.click('#d-'+dir);
   for(const v of views){await pg.evaluate(v=>{location.hash=v},v);await pg.waitForTimeout(60);
    // open every collapsible so hidden content is checked too
    await pg.evaluate(()=>{for(const d of document.querySelectorAll('details'))d.open=true});
    const r=await pg.evaluate(()=>{const t=document.body.innerText;const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
      const noname=[...document.querySelectorAll('button,a,input,select')].filter(e=>e.offsetParent&&!(e.innerText||e.getAttribute('aria-label')||e.labels?.length||e.title||e.placeholder||e.value)).map(e=>e.outerHTML.slice(0,80));
      return {sw:document.documentElement.scrollWidth,bad:(t.match(/.{20}(undefined|NaN|\[object|null%).{20}/)||[''])[0],dup:[...new Set(dup)],noname}});
    if(r.sw>w)issues.push(`${cs} ${w} ${dir} ${v||'home'} overflow ${r.sw}`);
    if(r.bad)issues.push(`${cs} ${w} ${dir} ${v||'home'} badtext ${r.bad}`);
    if(r.dup.length)issues.push(`${cs} ${w} ${dir} ${v||'home'} dup ids ${r.dup}`);
    if(r.noname.length)issues.push(`${cs} ${w} ${dir} ${v||'home'} unnamed ${r.noname.slice(0,3)}`);
   }}
  await pg.close()}
 console.log([...new Set(issues)].slice(0,40).join('\n')||'no issues');await b.close()})();

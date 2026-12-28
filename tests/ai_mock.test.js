const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const errs=[];
 const pg=await b.newPage({viewport:{width:1440,height:900}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>{
  const sample=async(input,opts={})=>{
   if(opts.tools)throw {code:"tools_unavailable"}; // as in Claude apps that cannot run page functions
   if(/HS classification assistant/.test(input)){
    window.__cls=input;
    // a trade name the search does not know: no national lines are sent, so none can be picked
    if(/"""zz trade name"""/.test(input))return {text:JSON.stringify({hs6:"080410",in_sample:true,hs8_india:"",hs8_oman:"",confidence:"high",reasoning:"Subheading 0804.10 is 'Dates' (GRI 1).",alternatives:[{hs6:"200899",why:"This code applies only if the dates are prepared or preserved"},{hs6:"100630",why:"This code is for rice."}],questions:["Are the dates fresh or dried?"]})};
    const lines=input.split("\nNATIONAL LINES\n")[1],one=lines.split(/\n(?=\d{6}\n)/).find(x=>x.trim().startsWith("100630"))||"";
    return {text:JSON.stringify({hs6:"100630",in_sample:true,hs8_india:(one.match(/India (\d{8})/)||[])[1],hs8_oman:(one.match(/Oman (\d{8})/)||[])[1],confidence:"high",reasoning:"Heading 1006 covers rice; semi-milled or wholly milled rice is 1006.30 (GRI 1).",alternatives:[{hs6:"100630",why:"the same code"},{hs6:"100640",why:"broken rice"}],questions:[]})};
   }
   window.__note=input;const text="Dear client, under the India-Oman CEPA ... This is prototype output and not formal tax or customs advice.";
   if(opts.onText)opts.onText({text});return {text};
  };
  window.claude={use:async n=>n==="sample"?sample:null};
 });
 await pg.goto(URL);await pg.waitForTimeout(500);
 console.log('AI button visible',await pg.isVisible('#aibtn'));
 await pg.click('#q');await pg.keyboard.type('long grain aromatic rice, milled, 25 kg bags');await pg.waitForTimeout(150);await pg.click('#sugg [data-act=ai]');await pg.waitForTimeout(500);
 console.log('after classify',await pg.evaluate(()=>[location.hash,document.querySelector('#aiout').innerText.replace(/\s+/g,' ').slice(0,220),document.querySelector('#q').value]));
 await pg.click('details[data-k=brief] summary');await pg.click('#ainote');await pg.waitForTimeout(300);
 console.log('note',await pg.evaluate(()=>document.querySelector('#gen')?.textContent.slice(0,60)));
 
 const inp=await pg.evaluate(()=>window.__cls||'');
 const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
 ok((inp.match(/^\d{6} /gm)||[]).length===157,'the prompt lists all 157 products');ok(/100630\n India \d{8}/.test(inp),'the prompt carries the national lines of the likeliest product');ok(new TextEncoder().encode(inp).length<60000,'the prompt is too long');
 ok(await pg.evaluate(()=>location.hash)==='#hs-100630','the classified product opened');ok(/National lines selected: India 1006\.30/.test(await pg.evaluate(()=>document.querySelector('#aiout').innerText)),'the national lines were picked');
 const ai=await pg.evaluate(()=>document.querySelector('#aiout').innerText.replace(/\s+/g,' '));ok(/Also considered: 1006\.40/.test(ai)&&!/the same code/.test(ai),'the answer is listed as its own alternative: '+ai);
 const nt=await pg.evaluate(()=>window.__note);ok(/no new saving/.test(nt)&&!/when the CEPA came into force/.test(nt)&&/"lower_mfn_rule":""/.test(nt),'the note for a line already at 0% speaks of a cut');
 const pt=await pg.evaluate(()=>document.querySelector('#detail').innerText);ok(/no new saving/.test(pt)&&!/when the CEPA came into force/.test(pt),'the page for a line already at 0% speaks of a cut');
 // trade names of dates reach the product, and its national lines are sent to Claude
 await pg.goto(URL);await pg.waitForTimeout(200);
 for(const w of ['Mejdool','medjool','fardh','khajoor']){await pg.fill('#q',w);await pg.press('#q','Enter');await pg.waitForTimeout(150);ok(await pg.evaluate(()=>location.hash)==='#hs-080410',w+' did not open dates')}
 await pg.fill('#q','Mejdool');await pg.waitForTimeout(150);await pg.click('#aibtn');await pg.waitForTimeout(300);ok(/\n080410\n India 08041010/.test(await pg.evaluate(()=>window.__cls)),'the lines for dates were not sent');
 // no line picked: the page says how many there are and where to choose
 await pg.fill('#q','zz trade name');await pg.waitForTimeout(150);await pg.click('#aibtn');await pg.waitForTimeout(300);
 const zt=()=>pg.evaluate(()=>document.querySelector('#aiout').innerText.replace(/\s+/g,' '));let z=await zt();
 ok(/There are 3 national lines under 0804\.10 in Oman's schedule, all with the same rates\. Please select/.test(z),'no line picked, and not said: '+z);ok(/Also considered: 2008\.99\. This code applies only if the dates are prepared or preserved\. 1006\.30 This code is for rice\./.test(z),'alternatives read badly: '+z);
 await pg.click('#d-OI');await pg.fill('#q','zz trade name');await pg.waitForTimeout(150);await pg.click('#aibtn');await pg.waitForTimeout(300);z=await zt();ok(/There are 4 national lines under 0804\.10 in India's schedule, with different rates\./.test(z),'India lines: '+z);
 // every failure tells the user what to do, and names its code
 for(const [code,extra,want] of [['tools_unavailable',{},/request to Claude failed/],['not_granted',{},/choose Allow/],['rate_limited',{},/in a minute/],['rate_limited',{reason:'usage_limit'},/usage limit/],['session_expired',{},/log in to claude\.ai again/],['sampling_disabled',{},/in a web browser/],['refused',{},/reword it/],['empty_completion',{},/empty answer/],['upstream_error',{},/request to Claude failed/]]){
  const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(e=>{window.claude={use:async()=>async()=>{throw e}}},{code,message:'x',...extra});await p.goto(URL);await p.waitForTimeout(300);
  await p.fill('#q','rice');await p.waitForTimeout(150);await p.click('#sugg [data-act=ai]');await p.waitForTimeout(150);const t=await p.innerText('#aiout');
  ok(want.test(t)&&t.includes('Reason code: '+code),code+' -> '+t);ok(await p.isVisible('#aibtn'),code+' hid the button');ok(await p.evaluate(()=>{const r=document.querySelector('#aiout').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}),code+' message is off the screen');
  await p.goto(URL+'#hs-760429');await p.waitForTimeout(150);await p.click('details[data-k=brief] summary');await p.click('#ainote');await p.waitForTimeout(150);const g=await p.innerText('#gen');ok(want.test(g)&&g.includes(code),'note '+code+' -> '+g);await c.close()}
 console.log('prompt bytes',inp.length);console.log(bad.length||errs.length?'FAIL ai':'OK ai',bad,errs);await b.close();process.exit(bad.length||errs.length?1:0)})();

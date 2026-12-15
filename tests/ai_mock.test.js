const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const errs=[];
 const pg=await b.newPage({viewport:{width:1440,height:900}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>{
  const sample=async(input,opts={})=>{
   if(opts.tools){ // classification: exercise the tools like Claude would
    const t=Object.fromEntries(opts.tools.map(x=>[x.name,x]));
    const c=await t.search_catalogue.execute({query:"basmati rice"});
    const n=await t.national_lines.execute({hs6:c[0].hs6});
    return {text:JSON.stringify({hs6:c[0].hs6,in_sample:true,hs8_india:n.india[0].hs8,hs8_oman:n.oman[0].hs8,confidence:"high",reasoning:"Heading 1006 covers rice; semi-milled or wholly milled rice is 1006.30 (GRI 1).",alternatives:[{hs6:"100640",why:"broken rice"}],questions:[]})};
   }
   const text="Dear client, under the India–Oman CEPA ... Prototype output, not formal tax or customs advice.";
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
 
 // not-in-sample code path
 await pg.evaluate(()=>{window.claude={use:async()=>async(i,o)=>({text:JSON.stringify({hs6:"090111",in_sample:false,confidence:"medium",reasoning:"Coffee, not roasted (GRI 1).",alternatives:[],questions:["Is it roasted?"]})})}});
 console.log(errs);await b.close()})();

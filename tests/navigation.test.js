const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();const errs=[];
 const pg=await b.newPage({viewport:{width:1440,height:900}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(URL);await pg.waitForTimeout(600);
 
 await pg.click('#q');await pg.keyboard.type('basmati');await pg.waitForTimeout(200);
 await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
 console.log('after enter',await pg.evaluate(()=>[location.hash,document.body.className,document.querySelector('#detail h2')?.textContent]));
 
 await pg.fill('#q','steel pipe');await pg.press('#q','Enter');await pg.waitForTimeout(300);
 
 console.log('also',await pg.evaluate(()=>document.querySelector('.also')?.innerText));
 await pg.click('.alsod summary');await pg.click('.also a');await pg.waitForTimeout(300);console.log('also click',await pg.evaluate(()=>[location.hash,document.querySelector('#q').value]));
 await pg.fill('#q','zzzqqq');await pg.press('#q','Enter');await pg.waitForTimeout(300);
 console.log('nomatch',await pg.evaluate(()=>[location.hash,document.body.className,document.querySelector('#res').innerText]));
 
 await pg.click('.fl a[data-t=products]');await pg.waitForTimeout(300);
 await pg.click('#prods a.hs');await pg.waitForTimeout(300);console.log('prod click',await pg.evaluate(()=>[location.hash,document.querySelector('#q').value,document.querySelector('nav a[data-t=lookup]').getAttribute('aria-current')]));
 await pg.click('#brand');await pg.waitForTimeout(300);console.log('brand',await pg.evaluate(()=>[location.hash,document.body.className,document.querySelector('#q').value]));
 // keyboard nav in suggestions
 await pg.click('#q');await pg.keyboard.type('urea');await pg.waitForTimeout(150);await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
 console.log('kbd',await pg.evaluate(()=>location.hash));
 // chips
 await pg.click('#brand');await pg.waitForTimeout(200);await pg.click('#chips button[data-ex="0804.10.10"]');await pg.waitForTimeout(300);
 console.log('chip',await pg.evaluate(()=>[location.hash,document.querySelector('#d-OI').getAttribute('aria-pressed'),document.querySelector('.figs').innerText.slice(0,200).replace(/\n/g,' | ')]));
 const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push(e.message));
 await m.goto(URL);await m.waitForTimeout(500);
 await m.fill('#q','tiles');await m.press('#q','Enter');await m.waitForTimeout(300);
 const sw={};for(const v of ['','hs-690721','products','origin','documents','data']){await m.evaluate(v=>{location.hash=v},v);await m.waitForTimeout(200);sw[v||'home']=await m.evaluate(()=>document.documentElement.scrollWidth)}
 const d=await b.newPage({viewport:{width:1440,height:900},colorScheme:'dark'});await d.goto(URL);await d.waitForTimeout(400);
 console.log(errs,sw);await b.close()})();

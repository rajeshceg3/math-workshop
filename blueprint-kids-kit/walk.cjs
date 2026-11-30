const {chromium}=require('/tmp/ft/pw/node_modules/playwright-core');
const http=require('http'),fs=require('fs'),path=require('path');
const dir=process.argv[2], outd=process.argv[3]; fs.mkdirSync(outd,{recursive:true});
const srv=http.createServer((q,r)=>{let p=path.join(dir,q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{const d=fs.readFileSync(p);r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'}[path.extname(p)]||'text/plain');r.end(d)}catch(e){r.statusCode=404;r.end('no')}}).listen(0);
const SIZES=[[320,568],[360,640],[375,667],[390,844],[412,915],[414,896],[768,1024],[1024,768],[1280,800],[568,320],[667,375],[844,390],[915,412]];
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const port=srv.address().port; let fails=0,checks=0; const log=[];
for(const dark of [false,true])for(const [w,h] of SIZES){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:dark?'dark':'light'});
 await ctx.addInitScript(d=>{try{localStorage.setItem('theme',d?'dark':'light')}catch(e){}},dark);
 const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${port}/`); await pg.waitForTimeout(300);
 const N=await pg.evaluate(()=>window.__app.steps);
 const states=[];
 const tag=`${w}x${h}-${dark?'dark':'light'}`;
 async function audit(label){
  const r=await pg.evaluate(()=>{
   const vw=innerWidth,vh=innerHeight,bad=[];
   const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
   document.querySelectorAll('button').forEach(e=>{if(!vis(e)||e.closest('[hidden]'))return;const r=e.getBoundingClientRect();if(r.height<43.5||r.width<43.5)bad.push('tap '+e.id+e.textContent.slice(0,12)+' '+Math.round(r.width)+'x'+Math.round(r.height));if(r.left<-0.5||r.right>vw+0.5||r.top<-0.5||r.bottom>vh+0.5)bad.push('off '+e.id+e.textContent.slice(0,12))});
   document.querySelectorAll('body *:not(svg *)').forEach(e=>{if(!vis(e)||e.closest('[hidden]')||e.closest('svg'))return;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<13.99)bad.push('font '+e.tagName+e.id+' '+fs)});
   document.querySelectorAll('svg text').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).display==='none')return;const fs=parseFloat(getComputedStyle(e).fontSize)*e.getScreenCTM().a;if(fs<13.99)bad.push('svgfont '+e.textContent+' '+fs.toFixed(1))});
   if(document.documentElement.scrollWidth>vw+1)bad.push('hscroll');
   if(document.documentElement.scrollHeight>vh+1)bad.push('vscroll '+document.documentElement.scrollHeight);
   const st=document.getElementById('stage').getBoundingClientRect();const m=document.getElementById('machine').getBoundingClientRect();
   const svg=document.getElementById('machine');const gb=svg.getBoundingClientRect();
   const ruler=svg.querySelector('.nl-ruler,.fs-rack,.ap-plot');
   const top=Math.round(gb.top-m.top),bot=Math.round(m.bottom-gb.bottom);
   const hd=document.querySelector('header').getBoundingClientRect();
   const stR=document.getElementById('stage').getBoundingClientRect();
   const side=stR.right<vw*0.6&&stR.bottom>vh*0.5&&vw>vh*1.1&&!(vw<=899&&vh>520)||(vw>=900&&vh>520);
   const ids=['stage','trail','cap','words','chips','bar'];
   let blocks=ids.map(i=>document.getElementById(i)).filter(e=>e&&!e.hidden&&!e.closest('[hidden]')).map(e=>e.getBoundingClientRect()).filter(r=>r.height>0&&r.width>0);
   if(vw>vh*1.1){const colL=stR.right;blocks=blocks.filter(r=>r.left>=colL-1);}
   blocks.sort((a,b)=>a.top-b.top);
   const topEdge=hd.bottom;let gaps=[],prev=topEdge;
   const desk=vw>=900&&vh>520;blocks.forEach((r,i)=>{if(!(desk&&i===0))gaps.push(r.top-prev);prev=Math.max(prev,r.bottom)});if(!desk)gaps.push(vh-prev);
   const mx=Math.round(Math.max(...gaps));
   if(mx>60)bad.push('band '+mx);
   return {bad,top,bot,stageH:Math.round(st.height)};
  });
  checks++; if(r.bad.length){fails++;log.push(tag+' '+label+' '+r.bad.join('; '))}
 }
 await audit('cover');
 if(w===390&&h===844&&!dark) await pg.screenshot({path:`${outd}/s0-cover-${tag}.png`});
 await pg.evaluate(()=>window.__app.dispatch({type:'start'}));
 for(let s=1;s<=N;s++){
  await pg.evaluate(s=>window.__app.dispatch({type:'goto',step:s}),s); await pg.waitForTimeout(40);
  await audit('s'+s+'-ask');
  if(s===1&&((w===390&&h===844&&!dark)))await pg.screenshot({path:`${outd}/s1-ask-${tag}.png`});
  const t=await pg.evaluate(()=>window.__app.state());
  const teach=await pg.evaluate(s=>document.getElementById('act').dataset.do==='teach'&&!document.getElementById('act').hidden,s);
  if(teach){await pg.click('#act');}else{
   // wrong guess path: pick chip 0 maybe wrong; do via dispatch
   await pg.click('#chips .chip >> nth=0'); await pg.waitForTimeout(40); await audit('s'+s+'-watch0');
   for(let k=0;k<8;k++){const d=await pg.evaluate(()=>document.getElementById('act').dataset.do);await pg.click('#act');await pg.waitForTimeout(60); if(d==='seen')break;}
   const scr=await pg.evaluate(()=>window.__app.state().screen);
   if(scr==='retry'){await audit('s'+s+'-retry');await pg.click('#chips .chip >> nth=1');}
  }
  await pg.waitForTimeout(40); await audit('s'+s+'-result');
  if(s===N){await pg.click('#next');await pg.waitForTimeout(80);await audit('finish');
   const ss=await pg.evaluate(()=>window.__app.state().screen); if(ss!=='finish'){fails++;log.push(tag+' finish not reached')}
   if((w===390&&h===844&&!dark)||(w===568&&h===320&&dark))await pg.screenshot({path:`${outd}/sN-finish-${tag}.png`});
  }
 }
 if(errs.length){fails++;log.push(tag+' console '+errs.join('|'))}
 await ctx.close();
}
console.log('checks',checks,'fails',fails);console.log(log.slice(0,200).join('\n'));
await b.close();srv.close();})();

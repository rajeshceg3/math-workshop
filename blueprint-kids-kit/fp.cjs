const {chromium}=require('/tmp/ft/pw/node_modules/playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const dir=process.argv[2];
const srv=http.createServer((q,r)=>{let p=path.join(dir,q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{const d=fs.readFileSync(p);r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(p)]||'text/plain');r.end(d)}catch(e){r.statusCode=404;r.end('no')}}).listen(0);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const cs of ['dark','light']){const c=await b.newContext({colorScheme:cs,viewport:{width:390,height:844}});const pg=await c.newPage();await pg.goto('http://localhost:'+srv.address().port+'/');
const t=await pg.evaluate(()=>[document.documentElement.dataset.theme,getComputedStyle(document.body).backgroundColor]);console.log('OS',cs,'first paint',t.join(' '));
if(cs==='dark'){await pg.click('#theme-toggle');await pg.reload();await pg.waitForTimeout(200);console.log('after toggle+reload',await pg.evaluate(()=>[document.documentElement.dataset.theme,localStorage.theme]));}
await c.close()}
const c=await b.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}});const pg=await c.newPage();await pg.goto('http://localhost:'+srv.address().port+'/');
await pg.evaluate(()=>window.__app.dispatch({type:'goto',step:1}));await pg.click('#chips .chip >> nth=0');await pg.click('#act');await pg.waitForTimeout(100);
console.log('reduced motion marker transition',await pg.evaluate(()=>getComputedStyle(document.querySelector('.nl-marker')).transitionDuration));
await pg.screenshot({path:'/tmp/bk/w.png'});
// arrow keys
await pg.evaluate(()=>window.__app.dispatch({type:'goto',step:1}));await pg.click('#chips .chip >> nth=0');
for(let i=0;i<4;i++)await pg.keyboard.press('ArrowRight');console.log('after arrows',JSON.stringify(await pg.evaluate(()=>window.__app.state())));
await b.close();srv.close()})();

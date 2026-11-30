const {chromium}=require('/tmp/ft/pw/node_modules/playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const dir=process.argv[2];const [w,h]=[+process.argv[3],+process.argv[4]];
const srv=http.createServer((q,r)=>{let p=path.join(dir,q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{const d=fs.readFileSync(p);r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(p)]||'text/plain');r.end(d)}catch(e){r.statusCode=404;r.end('no')}}).listen(0);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:w,height:h}});await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForTimeout(300);
await pg.evaluate(()=>{window.__app.dispatch({type:'goto',step:7});window.__app.dispatch({type:'teach'})});await pg.click('#next');await pg.waitForTimeout(100);
const r=await pg.evaluate(()=>['stage','machine','panel','bar'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return i+' '+Math.round(r.top)+'-'+Math.round(r.bottom)}));console.log(r.join(' | '));
await pg.screenshot({path:process.argv[5]});await b.close();srv.close()})();

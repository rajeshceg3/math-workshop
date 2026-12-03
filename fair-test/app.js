(function(){
var NS='http://www.w3.org/2000/svg';
var svg=document.getElementById('stage');
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
var S=[
 {caption:'Mia says music makes bean plants grow taller. Is she right?',b:'She plays music to Plant A, and Plant A grows taller. Did the music do it?',A:{m:1,s:1,p:1},B:{m:0,s:0,p:0},hi:0},
 {caption:'But look closer. Plant A also gets sun and a big pot. What else could have made it taller?',b:'',A:{m:1,s:1,p:1},B:{m:0,s:0,p:0},hi:1},
 {caption:'So can we say the music was the reason?',b:'Which one made Plant A taller - the music, the sun, or the pot?',A:{m:1,s:1,p:1},B:{m:0,s:0,p:0},hi:1},
 {caption:'What would make this a fair test?',b:'Now both plants get sun and a big pot. What is the only thing different?',A:{m:1,s:1,p:1},B:{m:0,s:1,p:1},hi:2},
 {caption:'Now it is your test. Which one thing will you change for Plant B?',b:'Plant A stays the same.',A:{m:1,s:1,p:1},B:{m:0,s:1,p:1},tester:1},
 {caption:'Now only the music is different. What do you think will happen?',b:'Same sun, same pot, same soil, same water.',A:{m:1,s:1,p:1},B:{m:0,s:1,p:1},hi:3},
 {caption:'Both plants grew the same. So what did the music do?',b:'Nothing at all. A fair test changes one thing and keeps the rest the same.',A:{m:1,s:1,p:1},B:{m:0,s:1,p:1},done:1}
];
var step=0,diff={m:false,s:false,p:false};
var nextHidden=false; // tester step: Next hidden until the test is fair
var plants=[],aids={},L={};
var VW=300,CX=[80,220];
function height(c){return .4+.3*c.s+.3*c.p}
var D={'stroke':'var(--warn)','stroke-width':3,'stroke-dasharray':'6 5',fill:'none',class:'fade',opacity:0};
function mk(n,a,p){var o={};for(var k in D)o[k]=D[k];for(k in a)o[k]=a[k];return el(n,o,p)}
function build(){
 var defs=el('defs',{});
 var g1=el('linearGradient',{id:'skyg',x1:0,y1:0,x2:0,y2:1},defs);
 el('stop',{offset:0,style:'stop-color:var(--sky1)'},g1);el('stop',{offset:1,style:'stop-color:var(--sky2)'},g1);
 L.sky=el('rect',{x:0,y:0,width:VW,height:400,fill:'url(#skyg)'});
 L.glow=el('circle',{r:0,fill:'var(--sun)',opacity:.16});
 L.hill1=el('path',{d:'',fill:'var(--hill)'});
 L.hill2=el('path',{d:'',fill:'var(--hill2)'});
 L.clouds=el('g',{class:'drift'});
 el('ellipse',{cx:60,cy:26,rx:22,ry:8,fill:'var(--cl)',opacity:.8},L.clouds);el('ellipse',{cx:74,cy:20,rx:14,ry:7,fill:'var(--cl)',opacity:.8},L.clouds);
 el('ellipse',{cx:250,cy:60,rx:18,ry:6,fill:'var(--cl)',opacity:.7},L.clouds);
 L.fly=el('g',{class:'bob'});L.flyI=el('g',{},L.fly);
 el('ellipse',{cx:-4,cy:0,rx:5,ry:3.5,fill:'#e48a6b'},L.flyI);el('ellipse',{cx:4,cy:0,rx:5,ry:3.5,fill:'#f2b35a'},L.flyI);el('rect',{x:-1,y:-3,width:2,height:7,rx:1,fill:'#5b4636'},L.flyI);
 L.ground=el('rect',{x:0,y:300,width:VW,height:100,fill:'var(--soil)'});
 L.grass=el('rect',{x:0,y:300,width:VW,height:12,fill:'var(--grass)'});
 L.deco=el('g',{});
 [0,1].forEach(function(i){
  var o={};
  o.sky=el('g',{});
  o.sun=el('circle',{r:16,fill:'var(--sun)'},o.sky);
  o.cloud=el('g',{},o.sky);
  el('ellipse',{cx:-8,cy:2,rx:20,ry:11,fill:'#9aa7b2'},o.cloud);el('ellipse',{cx:10,cy:-4,rx:16,ry:10,fill:'#aab6c0'},o.cloud);
  o.note=el('g',{transform:'translate(36,-8)'},o.sky);
  el('ellipse',{cx:0,cy:12,rx:6,ry:4.5,fill:'var(--accent)'},o.note);el('rect',{x:4,y:-8,width:2.5,height:20,fill:'var(--accent)'},o.note);el('path',{d:'M6.5 -8 q10 3 6 12',stroke:'var(--accent)','stroke-width':2.5,fill:'none'},o.note);
  o.ring=mk('rect',{x:-30,y:-24,width:60,height:48,rx:14},o.sky);
  o.ringN=mk('rect',{x:26,y:-24,width:34,height:40,rx:12},o.sky);
  o.g=el('g',{});
  o.plant=el('g',{class:'grow'},o.g);
  o.pg=el('g',{},o.plant);
  el('rect',{x:-3,y:-100,width:6,height:100,rx:3,fill:'var(--leaf)'},o.pg);
  el('ellipse',{cx:-16,cy:-70,rx:16,ry:8,fill:'var(--leaf)',transform:'rotate(-25 -16 -70)'},o.pg);
  el('ellipse',{cx:16,cy:-52,rx:16,ry:8,fill:'var(--leaf)',transform:'rotate(25 16 -52)'},o.pg);
  el('ellipse',{cx:0,cy:-102,rx:9,ry:13,fill:'var(--leaf)'},o.pg);
  o.pot=el('path',{d:'',fill:'var(--pot)'},o.g);
  o.rim=el('rect',{x:-30,y:0,width:60,height:6,rx:3,fill:'var(--soil2)'},o.g);
  o.mark=mk('rect',{x:-54,y:-62,width:108,height:70,rx:14},o.g);
  plants.push(o);
 });
}
var geo={};
function layout(){
 var r=svg.getBoundingClientRect();if(!r.width||!r.height)return;
 var vh=Math.max(300,VW*r.height/r.width);svg.setAttribute('viewBox','0 0 '+VW+' '+vh);
 var gh=40+Math.max(0,vh-330)*.3, base=vh-gh+6;
 var s=Math.max(1,Math.min(1.35,(vh-gh-96)/170));
 geo={vh:vh,base:base,s:s};
 L.sky.setAttribute('height',vh);
 L.ground.setAttribute('y',vh-gh);L.ground.setAttribute('height',gh);
 L.grass.setAttribute('y',vh-gh);
 var hy=vh-gh;
 L.hill1.setAttribute('d','M0 '+hy+' L0 '+(hy-34)+' Q70 '+(hy-62)+' 140 '+(hy-30)+' T300 '+(hy-40)+' L300 '+hy+' Z');
 L.hill2.setAttribute('d','M0 '+hy+' L0 '+(hy-16)+' Q90 '+(hy-44)+' 190 '+(hy-18)+' T300 '+(hy-26)+' L300 '+hy+' Z');
 L.glow.setAttribute('cx',CX[0]);L.glow.setAttribute('cy',44);L.glow.setAttribute('r',46);
 L.fly.setAttribute('transform','translate(150,'+(vh*.34)+')');
 L.deco.innerHTML='';
 var pts=[[30,.35],[95,.7],[150,.4],[205,.75],[262,.3],[60,.8],[240,.55]];
 pts.forEach(function(p,k){el('ellipse',{cx:p[0],cy:vh-gh+14+p[1]*(gh-24),rx:3+(k%3),ry:2,fill:'var(--peb)',opacity:.7},L.deco)});
 [18,120,184,284].forEach(function(x){el('path',{d:'M'+x+' '+(vh-gh)+' l-3 -9 M'+x+' '+(vh-gh)+' l1 -11 M'+x+' '+(vh-gh)+' l5 -8',stroke:'var(--grass)','stroke-width':2.5,'stroke-linecap':'round',fill:'none'},L.deco)});
 plants.forEach(function(o,i){
  var cx=CX[i];
  o.sky.setAttribute('transform','translate('+cx+',44)');
  o.g.setAttribute('transform','translate('+cx+','+base+') scale('+s+')');
 });
 render(true);
}
function potPath(big){var w=big?44:30,h=big?46:30;return 'M'+(-w)+' '+(-h)+' L'+w+' '+(-h)+' L'+(w-8)+' 0 L'+(-w+8)+' 0 Z'}
function setPlant(o,c){
 o.sun.style.opacity=c.s?1:0;o.cloud.style.opacity=c.s?0:1;o.note.style.opacity=c.m?1:0;
 o.pot.setAttribute('d',potPath(c.p));
 var ph=c.p?46:30;o.rim.setAttribute('y',-ph-2);
 o.plant.style.transform='translate(0,'+(-ph)+'px) scale('+height(c)+')';
}
function render(){
 var s=S[step],A=s.A,B=s.B;
 if(s.tester){B={m:diff.m?0:1,s:diff.s?0:1,p:diff.p?0:1}}
 setPlant(plants[0],A);setPlant(plants[1],B);
 plants.forEach(function(o){['ring','ringN','mark'].forEach(function(k){o[k].setAttribute('opacity',0)})});
 var on=function(k){plants.forEach(function(o){o[k].setAttribute('opacity',1)})};
 if(s.hi===1){on('ring');on('ringN');on('mark')}
 if(s.hi===2)on('ringN');
 if(s.hi===3){on('mark');on('ring')}
 document.getElementById('line1').textContent=s.caption;
 document.getElementById('line2').textContent=s.b;
 var t=document.getElementById('tester');t.hidden=!s.tester;document.getElementById('card').className=s.tester?'t':'';
 var musicFair=diff.m&&!diff.s&&!diff.p;
 if(s.tester){
  var n=(diff.m?1:0)+(diff.s?1:0)+(diff.p?1:0);var v=document.getElementById('verdict');
  if(musicFair){v.className='ok';v.textContent='Fair test. One thing is different.'}
  else if(n===0){v.className='no';v.textContent='Nothing is different yet.'}
  else if(n===1){v.className='no';v.textContent=diff.s?'You changed the sun, not the music. In a fair test, only the music changes.':'You changed the pot, not the music. In a fair test, only the music changes.'}
  else{v.className='no';v.textContent='Not fair. '+n+' things are different.'}
  ['m','s','p'].forEach(function(k){var b=aids[k];b.setAttribute('aria-pressed',diff[k]);b.className='sw'+(musicFair&&diff[k]?' fairon':'')});
  nextHidden=!musicFair; // the gate lives in state, not styling
 } else nextHidden=false;
 document.getElementById('btnBack').style.visibility=step?'visible':'hidden';
 document.getElementById('btnNext').style.visibility=nextHidden?'hidden':'visible';
 document.getElementById('btnNext').textContent=step===S.length-1?'Again':'Next';
 var d=document.getElementById('dots').children;for(var i=0;i<d.length;i++)d[i].className=i===step?'on':'';
}
function go(n){step=Math.max(0,Math.min(S.length-1,n));if(S[step].tester)diff={m:false,s:false,p:false};render()}
build();
var sw=document.getElementById('switches'),lab={m:'Music',s:'Sun',p:'Pot'};
['m','s','p'].forEach(function(k){var b=document.createElement('button');b.id='sw_'+k;b.textContent=lab[k];b.setAttribute('aria-pressed',diff[k]);b.onclick=function(){diff[k]=!diff[k];render()};sw.appendChild(b);aids[k]=b});
var dots=document.getElementById('dots');S.forEach(function(){dots.appendChild(document.createElement('i'))});
document.getElementById('btnNext').onclick=function(){if(nextHidden)return;go(step===S.length-1?0:step+1)};
document.getElementById('btnBack').onclick=function(){go(step-1)};
document.getElementById('btnReset').onclick=function(){diff={m:false,s:false,p:false};go(0)};
document.addEventListener('keydown',function(e){
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.defaultPrevented)return;
 var t=e.target;
 if(t&&t.closest&&t.closest('input, textarea, select, [contenteditable]'))return; // buttons keep arrow nav: arrows never activate buttons natively
 if(e.key==='ArrowRight'){e.preventDefault();if(!nextHidden)go(step+1)}
 if(e.key==='ArrowLeft'){e.preventDefault();go(step-1)}
});
var rootEl=document.documentElement,bt=document.getElementById('btnTheme');
function themeUI(){var d=rootEl.getAttribute('data-theme')==='dark';bt.innerHTML=d?'&#9728;':'&#9790;';bt.setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme')}
bt.onclick=function(){var d=rootEl.getAttribute('data-theme')==='dark';if(d)rootEl.removeAttribute('data-theme');else rootEl.setAttribute('data-theme','dark');try{localStorage.setItem('theme',d?'light':'dark')}catch(e){}themeUI()};
themeUI();
window.addEventListener('resize',layout);
window.__ft={go:go,state:function(){return step},steps:S.length,heights:function(){return plants.map(function(o){var q=o.pg.getBoundingClientRect();return [q.top,q.bottom,q.height]})}};
svg.classList.add('noanim');layout();void svg.getBoundingClientRect();requestAnimationFrame(function(){requestAnimationFrame(function(){svg.classList.remove('noanim')})});
})();

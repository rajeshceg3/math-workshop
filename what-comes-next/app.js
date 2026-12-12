(function(){
'use strict';
var $=Kit.$;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TEST=/[?&]test/.test(location.search);
var NS='http://www.w3.org/2000/svg';
var RED='#e5484d',BLU='#2f6fe0',YEL='#f2b705',GRN='#2f9e6e';
function T(c,s){return{c:c,s:s,n:({'#e5484d':'red','#2f6fe0':'blue','#f2b705':'yellow','#2f9e6e':'green'})[c]+' '+({o:'circle',t:'triangle',q:'square',s:'star'})[s]}}
function NUM(v){return{v:v,n:'number '+v}}
var GAP={gap:1,n:'an empty place'},STAR=T(YEL,'s');
var RC=T(RED,'o'),BC=T(BLU,'o'),YT=T(YEL,'t'),GQ=T(GRN,'q'),RT=T(RED,'t'),BT=T(BLU,'t');
var ROUNDS=[
 [{seq:[RC,BC,RC,BC],opts:[RC,BC],ans:0}],
 [{seq:[YT,GQ,YT,GQ,YT],opts:[YT,GQ],ans:1},
  {seq:[RC,BC,BC,RC,BC,BC,RC],opts:[RC,BC],ans:1},
  {seq:[RC,BT,RC,BT,RC],opts:[BC,RT,BT],ans:2}],
 [{seq:[NUM(2),NUM(4),NUM(6)],opts:[NUM(7),NUM(8),NUM(10)],ans:1},
  {seq:[STAR,GAP,STAR,GAP,STAR],opts:[STAR,GAP],ans:1}],
 []
];
var STEPS=[
 {q:'Red, blue, red, blue... what comes next?',b:'A pattern repeats the same way again and again.'},
 {q:'Can you keep each pattern going?',b:'Shapes and colors repeat in a pattern, and the part that comes around again tells what is next.'},
 {q:'What comes next when a pattern grows or skips?',b:'Some patterns grow by the same step each time, and some skip a place. The rule stays the same every time.'},
 {q:'Can you build a pattern and see it guess?',b:''}
];
var WIN='A pattern repeats, so you can say what comes next before you see it. It guessed each next piece from the part that repeats.';
var N=STEPS.length;
var TOK=[RC,BC,YT];
var S={step:0,round:0,solved:0,fill:null,bad:-1,build:[],ready:[],rev:false,done:false,clock:0,note:'',msg:'',wig:-1,wigDone:false};
function clamp(v,a,b){return v<a?a:v>b?b:v}
var progress=$('progress'),callout=$('callout'),ctl=$('ctl'),ctlLab=$('ctlLab'),btnNext=$('btnNext'),btnBack=$('btnBack'),btnAct=$('btnAct'),actions=$('actions'),finale=$('finale'),labelsEl=$('labels'),stage=$('stage');
for(var i=0;i<N;i++)progress.appendChild(document.createElement('i'));
var rd=document.createElement('div');rd.className='lab';labelsEl.appendChild(rd);
Kit.audio.init();
var dlg=Kit.dialog();
var mark=function(){};
var svg=document.createElementNS(NS,'svg');svg.setAttribute('role','img');stage.appendChild(svg);
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function A(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?+a[k].toFixed(2):a[k])}
var bg=el('rect',{rx:16,fill:'#0f4c5c'});
function card(){
 var g=el('g',{});
 return{g:g,r:el('rect',{rx:10},g),c:el('circle',{},g),p:el('path',{},g),q:el('rect',{rx:3},g),t:el('text',{class:'tx','text-anchor':'middle'},g),x:0,y:0,s:0};
}
var POOL=[];for(i=0;i<18;i++)POOL.push(card());
var used=0;
var FREE=null,HIT=[];
function fitFree(){
 var W=innerWidth,H=innerHeight,d=$('dock').getBoundingClientRect(),h=$('hud').getBoundingClientRect();
 var side=d.left>W*.25,sm=innerHeight<=450;
 if(side)return{x:(sm?62:8),y:h.bottom+6,w:Math.max(80,d.left-16-(sm?54:0)),h:H-h.bottom-18,side:true,W:W,H:H};
 return{x:8,y:h.bottom+4,w:W-16,h:Math.max(80,d.top-h.bottom-12),side:false,W:W,H:H};
}
function reserveCallout(){
 var save=callout.textContent,h=0;callout.classList.remove('swap');
 var s=STEPS[S.step];callout.style.minHeight='0';
 var cand=[s.q+' '+s.b];
 if(S.step===N-1)cand=[s.q,WIN];
 cand.forEach(function(c){callout.textContent=c;h=Math.max(h,Math.ceil(callout.getBoundingClientRect().height))});
 callout.textContent=save;callout.style.minHeight=h+'px';
}
function layout(){
 reserveCallout();FREE=fitFree();
 svg.setAttribute('viewBox','0 0 '+FREE.W+' '+FREE.H);
 draw();mark();
}
function star(cx,cy,r){var d='';for(var k=0;k<10;k++){var rr=k%2?r*.45:r,a=-Math.PI/2+k*Math.PI/5;d+=(k?'L':'M')+(cx+Math.cos(a)*rr).toFixed(1)+' '+(cy+Math.sin(a)*rr).toFixed(1)}return d+'Z'}
/* mode: 'n' normal, 'slot' dashed question, 'ghost' guess, 'bad' amber outline, 'ok' green outline */
function put(item,x,y,sz,mode){
 var c=POOL[used++];if(!c)return null;
 c.g.style.display='';c.x=x;c.y=y;c.s=sz;
 var cx=x+sz/2,cy=y+sz/2,dark=true;
 var fill=mode==='slot'||mode==='ghost'?'#16687c':'#eaf6fb';
 var stroke=mode==='bad'?'#ffb347':mode==='ok'?'#7fe3a8':mode==='slot'||mode==='ghost'?'#9fd8e8':'#9fd8e8';
 A(c.r,{x:x,y:y,width:sz,height:sz,fill:fill,stroke:stroke,'stroke-width':mode==='bad'||mode==='ok'?4:2.5,'stroke-dasharray':mode==='slot'||mode==='ghost'?'6 5':'0',opacity:mode==='ghost'?.8:1});
 c.c.style.display=c.p.style.display=c.q.style.display=c.t.style.display='none';
 var u=sz*.3;
 if(mode==='slot'&&!item){c.t.style.display='';A(c.t,{x:cx,y:cy+sz*.17,fill:'#ffffff','font-size':Math.max(16,sz*.5),'font-weight':800});c.t.textContent='?';return c}
 if(!item||item.gap){if(item&&item.gap){A(c.r,{fill:'#16687c','stroke-dasharray':'3 4'})}return c}
 if(item.v!==undefined){c.t.style.display='';A(c.t,{x:cx,y:cy+sz*.17,fill:'#10243f','font-size':Math.max(16,sz*.5),'font-weight':900});c.t.textContent=item.v;return c}
 if(item.s==='o'){c.c.style.display='';A(c.c,{cx:cx,cy:cy,r:u,fill:item.c,stroke:'#10243f','stroke-width':2})}
 if(item.s==='t'){c.p.style.display='';A(c.p,{d:'M'+cx+' '+(cy-u*1.1)+' L'+(cx+u*1.15)+' '+(cy+u*.9)+' L'+(cx-u*1.15)+' '+(cy+u*.9)+'Z',fill:item.c,stroke:'#10243f','stroke-width':2,'stroke-linejoin':'round'})}
 if(item.s==='q'){c.q.style.display='';A(c.q,{x:cx-u,y:cy-u,width:u*2,height:u*2,fill:item.c,stroke:'#10243f','stroke-width':2})}
 if(item.s==='s'){c.p.style.display='';A(c.p,{d:star(cx,cy,u*1.25),fill:item.c,stroke:'#10243f','stroke-width':2,'stroke-linejoin':'round'})}
 return c;
}
function same(a,b){return a&&b&&a.n===b.n}
function period(sq){
 var L=sq.length;
 for(var p=1;p<=3;p++){
  if(L<2*p+(p===1?1:0)||L<4)continue;
  var ok=true;for(var k=p;k<L;k++)if(!same(sq[k],sq[k-p])){ok=false;break}
  if(ok)return p;
 }
 return 0;
}
function seqRow(items,x0,y0,w,sz,gapPx,ghost,slotMode,slotItem,noSlot){
 /* flow the items into rows, return bottom y; slot goes last */
 var list=items.slice();var all=list.length+(noSlot?0:1);
 var per=Math.max(1,Math.floor((w+gapPx)/(sz+gapPx)));
 var rows=Math.ceil(all/per);
 for(var i=0;i<all;i++){
  var r=Math.floor(i/per),inRow=Math.min(per,all-r*per),c=i-r*per;
  var rw=inRow*sz+(inRow-1)*gapPx,x=x0+(w-rw)/2+c*(sz+gapPx),y=y0+r*(sz+gapPx);
  if(i<list.length)put(list[i],x,y,sz,'n');
  else put(slotItem,x,y,sz,slotMode);
 }
 return y0+rows*(sz+gapPx)-gapPx;
}
function draw(){
 if(!FREE)return;
 var st=S.step,lab='';used=0;HIT=[];
 POOL.forEach(function(c){c.g.style.display='none';c.g.removeAttribute('transform')});
 A(bg,{x:FREE.x,y:FREE.y,width:FREE.w,height:FREE.h});
 var w=FREE.w-16,x0=FREE.x+8,cx=FREE.x+FREE.w/2;
 var availH=FREE.h-54;
 if(st<3){
  var R=ROUNDS[st][Math.min(S.round,ROUNDS[st].length-1)];
  var sz=clamp(Math.min(46,(w+4)/Math.min(R.seq.length+1,5)-4),30,46);
  var done=S.fill!==null;
  var bot=seqRow(R.seq,x0,FREE.y+10+(availH>200?20:0),w,sz,4,false,S.bad>=0?'bad':done?'ok':'slot',done?S.fill:(S.bad>=0?R.opts[S.bad]:null));
  var osz=Math.max(48,Math.min(60,(w-8)/R.opts.length-8)),ow=R.opts.length*osz+(R.opts.length-1)*8;
  var oy=Math.max(bot+16,FREE.y+availH-osz-4);
  if(!done||true){R.opts.forEach(function(o,i){var c=put(o,x0+(w-ow)/2+i*(osz+8),oy,osz,done?'ghost':(S.bad===i?'bad':'n'));if(c&&!done)HIT.push({i:i,n:o.n,x:c.x,y:c.y,s:osz})})}
  if(done&&S.ready[st]&&S.round>=ROUNDS[st].length-1)lab=ROUNDS[st].length>1?'Solved: '+ROUNDS[st].length+' of '+ROUNDS[st].length:'That fits the pattern';
  else if(S.bad>=0)lab='That breaks the pattern';
  else lab=ROUNDS[st].length>1?'Solved: '+S.solved+' of '+ROUNDS[st].length:'Next piece is missing';
 }else{
  var bs=S.build,p=period(bs);
  var sz2=44;
  var guess=p?bs[bs.length-p]:null;
  var row=bs.slice();
  var bot2=seqRow(row,x0,FREE.y+10+(availH>200?20:0),w,sz2,4,false,guess?'ghost':'slot',guess,bs.length>=6&&!guess);
  bs.forEach(function(it,i){});
  /* hit areas for removing a placed piece: stored from pool order */
  for(var k=0;k<bs.length;k++){var pc=POOL[k];HIT.push({rm:k,n:bs[k].n+', press to remove',x:pc.x,y:pc.y,s:pc.s});if(S.wig>=0&&S.wig<1.2&&!RM){var wa=Math.sin(S.wig*Math.PI*6)*8*(1-S.wig/1.2);pc.g.setAttribute('transform','rotate('+wa.toFixed(2)+' '+(pc.x+pc.s/2).toFixed(1)+' '+(pc.y+pc.s/2).toFixed(1)+')')}}
  var osz2=Math.max(48,Math.min(60,(w-8)/3-8)),ow2=3*osz2+16,oy2=Math.max(bot2+16,FREE.y+availH-osz2-4);
  TOK.forEach(function(o,i){if(S.done)return;var c=put(o,x0+(w-ow2)/2+i*(osz2+8),oy2,osz2,'n');if(c&&!S.done&&bs.length<6)HIT.push({tok:i,n:o.n,x:c.x,y:c.y,s:osz2})});
  lab=S.done?'Repeats every '+p+', guess shown':bs.length<2?'Pieces: '+bs.length+' of 6':p?'Repeats every '+p+', guess shown':'No pattern, '+bs.length+' of 6';
 }
 S.note=lab;label();
 svg.setAttribute('aria-label',lab||STEPS[st].q);
}
function label(){
 var txt=S.note;
 if(txt!==rd.textContent)rd.textContent=txt;
 rd.classList.toggle('on',!!txt);
 rd.style.maxWidth=Math.max(120,FREE.w-16)+'px';
 var rw=rd.offsetWidth,lo=FREE.x+8,rx=clamp(FREE.x+FREE.w/2,lo+rw/2,FREE.x+FREE.w-8-rw/2);
 rd.style.transform='translate('+Math.round(rx)+'px,'+Math.round(FREE.y+FREE.h-6)+'px) translate(-50%,-100%)';
}
function choose(i){
 var st=S.step,R=ROUNDS[st][S.round];
 if(i===R.ans){
  S.fill=R.opts[i];S.bad=-1;S.solved++;Kit.audio.play('plant',.5);
  if(S.round>=ROUNDS[st].length-1){S.ready[st]=true;Kit.audio.play('hear',.5);changed();return}
  changed();
  setTimeout(function(){if(S.step!==st||S.fill===null)return;S.round++;S.fill=null;S.bad=-1;changed()},RM?0:900);
  return;
 }
 S.bad=i;Kit.audio.play('plant',.15);changed();
}
function buildAdd(i){
 if(S.done||S.build.length>=6)return;
 S.build.push(TOK[i]);Kit.audio.play('plant',.4);
 if(S.build.length>=6&&!period(S.build)&&!S.wigDone){S.wigDone=true;S.wig=0}
 if(S.build.length>=6&&period(S.build)){S.done=true;S.ready[3]=true;callout.textContent=WIN;Kit.audio.play('win',1)}
 changed();
}
function activate(h){
 if(h.i!==undefined){if(S.fill===null)choose(h.i)}
 else if(h.tok!==undefined)buildAdd(h.tok);
 else if(h.rm!==undefined){S.build.length=h.rm;Kit.audio.play('plant',.2);changed()}
}
stage.addEventListener('pointerdown',function(e){
 if(S.done)return;e.preventDefault();
 var x=e.clientX,y=e.clientY;
 for(var k=0;k<HIT.length;k++){var h=HIT[k];if(x>=h.x&&x<=h.x+h.s&&y>=h.y&&y<=h.y+h.s){activate(h);return}}
});
/* keyboard: one tab stop, arrows move a ring across the same hit list, Enter or Space acts */
var KF=-1,kring=document.createElementNS(NS,'g'),kst=document.createElement('div');
stage.setAttribute('tabindex','0');stage.setAttribute('role','group');
kst.setAttribute('aria-live','polite');kst.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';stage.appendChild(kst);
['#10243f:7','#ffffff:3.5'].forEach(function(v){var r=document.createElementNS(NS,'rect');var a=v.split(':');r.setAttribute('fill','none');r.setAttribute('stroke',a[0]);r.setAttribute('stroke-width',a[1]);r.setAttribute('rx','8');kring.appendChild(r)});
kring.style.display='none';kring.setAttribute('pointer-events','none');svg.appendChild(kring);
function say(t){kst.textContent='';setTimeout(function(){kst.textContent=t},30)}
function paintFocus(){
 var on=document.activeElement===stage&&HIT.length>0&&!S.done;
 if(!on){kring.style.display='none';return}
 if(KF<0)KF=0;if(KF>=HIT.length)KF=HIT.length-1;
 var h=HIT[KF];
 for(var k=0;k<kring.childNodes.length;k++){var r=kring.childNodes[k];r.setAttribute('x',h.x-5);r.setAttribute('y',h.y-5);r.setAttribute('width',h.s+10);r.setAttribute('height',h.s+10)}
 kring.style.display='';svg.appendChild(kring);
}
var _draw=draw;draw=function(){_draw();paintFocus()};
stage.addEventListener('focus',function(){KF=0;paintFocus();if(HIT.length)say('Choice 1 of '+HIT.length+': '+HIT[0].n)});
stage.addEventListener('blur',function(){paintFocus()});
stage.addEventListener('keydown',function(e){
 var k=e.key,L=HIT.length;
 if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){
  e.preventDefault();e.stopPropagation();if(!L)return;
  KF=(KF+(k==='ArrowLeft'||k==='ArrowUp'?-1:1)+L)%L;paintFocus();say('Choice '+(KF+1)+' of '+L+': '+HIT[KF].n);return}
 if(k==='Enter'||k===' '){
  e.preventDefault();e.stopPropagation();if(!L||S.done)return;
  var h=HIT[KF],key=h.tok!==undefined?'tok':h.i!==undefined?'i':'rm',val=h[key];
  activate(h);
  for(var j=0;j<HIT.length;j++){if(HIT[j][key]===val&&key!=='rm'){KF=j;break}}
  paintFocus();
  setTimeout(function(){say(svg.getAttribute('aria-label')||'')},60)}
});
function enter(n,instant){
 S.step=n;S.rev=false;S.done=false;S.bad=-1;S.build=[];S.wig=-1;S.wigDone=false;
 S.round=0;S.solved=0;S.fill=null;
 if(n===3)S.ready[3]=false;
 else if(S.ready[n]){S.round=ROUNDS[n].length-1;S.solved=ROUNDS[n].length;S.fill=ROUNDS[n][S.round].opts[ROUNDS[n][S.round].ans]}
 var d=STEPS[n];
 btnAct.style.display='none';ctl.style.display=ctlLab.style.display='none';
 var go=function(){
  callout.textContent=(S.ready[n]&&n<N-1)?d.q+' '+d.b:d.q;callout.classList.remove('swap');
  var kids=progress.children;for(var i=0;i<kids.length;i++)kids[i].className=i<n?'past':i===n?'on':'';
  progress.setAttribute('aria-label','Step '+(n+1)+' of '+N);
 };
 if(instant||RM)go();else{callout.classList.add('swap');setTimeout(go,180)}
 layout();sync();mark();
}
function sync(){
 var n=S.step,ready=!!S.ready[n],fin=n===N-1&&S.done;
 if(ready&&!S.rev&&!fin&&n<N-1){S.rev=true;callout.textContent=STEPS[n].q+' '+STEPS[n].b}
 btnBack.classList.toggle('gone',n===0||fin);
 var nv=ready&&n<N-1;
 btnNext.classList.toggle('gone',!nv);
 actions.classList.toggle('gone',fin);finale.classList.toggle('gone',!fin);
 if(nv&&!btnNext.dataset.lit){btnNext.dataset.lit='1';if(!RM){btnNext.classList.remove('pulse');void btnNext.offsetWidth;btnNext.classList.add('pulse')}}
 if(!nv)delete btnNext.dataset.lit;
}
function goNext(){if(!S.ready[S.step]||S.step>=N-1)return;enter(S.step+1)}
function goBack(){if(S.step<=0)return;S.done=false;enter(S.step-1)}
var nextBtn=btnNext;nextBtn.addEventListener('click',goNext);
btnBack.addEventListener('click',goBack);
$('btnAgain').addEventListener('click',function(){S.ready=[];enter(0)});
document.addEventListener('keydown',function(e){
 if(dlg.isOpen())return;
 if(e.key==='ArrowRight'){e.preventDefault();goNext()}
 else if(e.key==='ArrowLeft'){e.preventDefault();goBack()}
});
function changed(){draw();sync();mark()}
function tick(dt,markDirty,take){
 S.clock+=dt;if(S.wig>=0&&S.wig<1.2){S.wig+=dt;markDirty()}sync();
 if(take())draw();
}
Kit.theme.init(function(){mark()});
var loop=Kit.loop(tick);
mark=loop.mark;
layout();
enter(0,true);
addEventListener('resize',function(){layout();mark()});
if(window.visualViewport)visualViewport.addEventListener('resize',function(){layout();mark()});
if(!/[?&]noloop/.test(location.search))loop.start();
if(TEST){window.TG={S:S,enter:enter,layout:layout,HIT:function(){return HIT},tick:function(n,dt){for(var i=0;i<n;i++)tick(dt,function(){},function(){return true})}}}
})();

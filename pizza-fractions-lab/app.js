(function(){
'use strict';
var $=Kit.$;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TEST=/[?&]test/.test(location.search);
var NS='http://www.w3.org/2000/svg';
var STEPS=[
 {q:'How do 4 friends share one pizza fairly?',b:'One cut through the middle makes 2 equal pieces. Each piece is one half, written 1/2.',ctl:'button',act:'Cut in half',label:'Cut in half'},
 {q:'Are 2 pieces enough for 4 friends?',b:'Cutting each half again makes 4 equal pieces. Each piece is one quarter, written 1/4, and every friend gets one.',ctl:'button',act:'Cut again',label:'Cut again'},
 {q:'How do 3 friends share one pizza fairly?',b:'Three equal pieces make 3 fair shares. Each piece is one third, written 1/3. The more pieces, the smaller each piece.',ctl:'slider',label:'Pieces'},
 {q:'Do 2 quarters make a half?',b:'Two quarters cover the half exactly, so 2/4 and 1/2 are the same amount.',ctl:'button',act:'Fold',label:'Fold'},
 {q:'Can you serve each order the right amount?',b:'',ctl:'none',label:''}
];
var WIN='Every order is served. Two quarters make a half, and 2/4 is the same amount as 1/2. Equal pieces make fair shares.';
var N=STEPS.length,DUR=[1.5,1.5,0,2.4],ORD=[{f:'1/2',q:2},{f:'3/4',q:3},{f:'1/4',q:1}];
var S={step:0,T:-1,pieces:1,ready:[],rev:false,done:false,clock:0,order:0,plated:[0,0,0,0],served:[0,0,0],msg:'',note:''};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
var progress=$('progress'),callout=$('callout'),ctl=$('ctl'),ctlLab=$('ctlLab'),btnNext=$('btnNext'),btnBack=$('btnBack'),btnAct=$('btnAct'),actions=$('actions'),finale=$('finale'),labelsEl=$('labels'),stage=$('stage');
for(var i=0;i<N;i++)progress.appendChild(document.createElement('i'));
var rd=document.createElement('div');rd.className='lab';labelsEl.appendChild(rd);
Kit.audio.init();
var dlg=Kit.dialog();
var mark=function(){};
var svg=document.createElementNS(NS,'svg');svg.setAttribute('role','img');stage.appendChild(svg);
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function A(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?+a[k].toFixed(2):a[k])}
var defs=el('defs',{});
var grad=el('linearGradient',{id:'skyg',x1:0,y1:0,x2:0,y2:1},defs);
var st1=el('stop',{offset:'0'},grad),st2=el('stop',{offset:'1'},grad);
var sky=el('rect',{x:0,y:0,fill:'url(#skyg)'});
var table=el('rect',{x:0}),tedge=el('line',{'stroke-width':4});
var stripes=[];for(i=0;i<9;i++)stripes.push(el('rect',{opacity:.22}));
var pan=el('circle',{});
var SL=[];
for(i=0;i<4;i++){
 var g=el('g',{style:'cursor:pointer'}),path=el('path',{'stroke-linejoin':'round'},g),crust=el('path',{fill:'none','stroke-linecap':'butt'},g),pp=[];
 for(var k=0;k<24;k++)pp.push(el('circle',{},g));
 SL.push({g:g,path:path,crust:crust,pp:pp,i:i,cx:0,cy:0,r:0});
}
var knifeB=el('line',{stroke:'#2a2f36','stroke-width':8,'stroke-linecap':'round'}),knife=el('line',{stroke:'#f5f7fa','stroke-width':4,'stroke-linecap':'round'});
var TX=[];for(i=0;i<4;i++){var t=el('text',{class:'tx','text-anchor':'middle','pointer-events':'none'});TX.push(t)}
var tickets=[];for(i=0;i<3;i++){var tg=el('g',{}),tr=el('rect',{rx:10,'stroke-width':3},tg),tt=el('text',{class:'tx','text-anchor':'middle'},tg);tickets.push({g:tg,r:tr,t:tt})}
var FREE=null,GY=0,R=60,CX=0,CY=0;
function fitFree(){
 var W=innerWidth,H=innerHeight,d=$('dock').getBoundingClientRect(),h=$('hud').getBoundingClientRect();
 var side=d.left>W*.25,sm=innerHeight<=450;
 if(side)return{x:(sm?62:8),y:h.bottom+6,w:Math.max(80,d.left-16-(sm?54:0)),h:H-h.bottom-18,side:true,W:W,H:H};
 return{x:8,y:h.bottom+4,w:W-16,h:Math.max(80,d.top-h.bottom-12),side:false,W:W,H:H};
}
function reserveCallout(){
 var save=callout.textContent,h=0;callout.classList.remove('swap');
 var s=STEPS[S.step];callout.style.minHeight='0';callout.textContent=s.q+' '+s.b;h=Math.ceil(callout.getBoundingClientRect().height);
 if(S.step===N-1){callout.textContent=WIN;h=Math.max(h,Math.ceil(callout.getBoundingClientRect().height))}
 callout.textContent=save;callout.style.minHeight=h+'px';
}

function reserveCallout(){
 var save=callout.textContent,h=0;callout.classList.remove('swap');
 var s=STEPS[S.step];callout.style.minHeight='0';callout.textContent=s.q+' '+s.b;h=Math.ceil(callout.getBoundingClientRect().height);
 if(S.step===N-1){callout.textContent=WIN;h=Math.max(h,Math.ceil(callout.getBoundingClientRect().height))}
 callout.textContent=save;callout.style.minHeight=h+'px';
}
function layout(){
 reserveCallout();FREE=fitFree();
 svg.setAttribute('viewBox','0 0 '+FREE.W+' '+FREE.H);
 sky.setAttribute('width',FREE.W);sky.setAttribute('height',FREE.H);
 GY=FREE.y+FREE.h-38;
 var top=FREE.y+(S.step===4?44:8),availH=GY-top-6;
 R=Math.max(34,Math.min(FREE.w/2-8,availH/2)/1.16);
 CX=FREE.x+FREE.w/2;CY=top+(GY-top-6)/2;
 A(table,{y:GY,width:FREE.W,height:FREE.H-GY+4});A(tedge,{x1:0,x2:FREE.W,y1:GY,y2:GY});
 for(var i=0;i<stripes.length;i++)A(stripes[i],{x:i*(FREE.W/9)+FREE.W/18*0,y:GY+3,width:FREE.W/18,height:FREE.H-GY});
 A(pan,{cx:CX,cy:CY,r:R+8});
 draw();mark();
}
function cols(){
 var dk=Kit.theme.get()==='dark';
 return dk?{a:'#10333a',b:'#1d5560',t:'#7a2a24',te:'#a8483a',pan:'#58626e',che:'#e0ad34',cru:'#b5762c',pep:'#b3301f',edge:'#8a5a1e',ink:'#2a1208',st:'#5a1f1a'}
 :{a:'#a9e3d6',b:'#d4f5ec',t:'#d4533f',te:'#a9372a',pan:'#9aa5b1',che:'#ffd45c',cru:'#d9923f',pep:'#c63a2b',edge:'#b3742a',ink:'#3a1a10',st:'#e8705c'};
}
function pt(a,r){var d=a*Math.PI/180;return[CX+r*Math.cos(d),CY+r*Math.sin(d)]}
function wedge(a0,a1){
 if(a1-a0>=359.9)return 'M'+(CX-R)+' '+CY+' A'+R+' '+R+' 0 1 1 '+(CX+R)+' '+CY+' A'+R+' '+R+' 0 1 1 '+(CX-R)+' '+CY+'Z';
 var p=pt(a0,R),q=pt(a1,R);return 'M'+CX+' '+CY+' L'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' A'+R+' '+R+' 0 '+(a1-a0>180?1:0)+' 1 '+q[0].toFixed(1)+' '+q[1].toFixed(1)+'Z';
}
function arc(a0,a1){
 if(a1-a0>=359.9)return 'M'+(CX-R)+' '+CY+' A'+R+' '+R+' 0 1 1 '+(CX+R)+' '+CY+' A'+R+' '+R+' 0 1 1 '+(CX-R)+' '+CY;
 var p=pt(a0,R),q=pt(a1,R);return 'M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' A'+R+' '+R+' 0 '+(a1-a0>180?1:0)+' 1 '+q[0].toFixed(1)+' '+q[1].toFixed(1);
}
function mid(a0,a1){return (a0+a1)/2}
function along(a,d){var r=a*Math.PI/180;return[Math.cos(r)*d,Math.sin(r)*d]}
/* returns {sl:[{a0,a1,dx,dy,rot,lab,pl}],knife} for the current state */
function model(){
 var st=S.step,t=S.T,g0=.06*R,sl=[],kn=null,e;
 function eq(n,gap){for(var i=0;i<n;i++){var a0=-90+360*i/n,a1=-90+360*(i+1)/n,o=n>1?along(mid(a0,a1),gap):[0,0];sl.push({a0:a0,a1:a1,dx:o[0],dy:o[1],rot:0,lab:n>1?'1/'+n:'',pl:0})}}
 if(st===0){
  if(t<0)eq(1,0);
  else{var p=clamp(t/.8,0,1);
   if(p<1){eq(1,0);kn={x1:CX,y1:CY-R-8,x2:CX,y2:CY-R-8+2*(R+8)*p}}
   else{e=ease((t-.8)/.6);sl.push({a0:-90,a1:90,dx:g0*e,dy:0,rot:0,lab:'1/2',pl:0},{a0:90,a1:270,dx:-g0*e,dy:0,rot:0,lab:'1/2',pl:0})}}
 }else if(st===1){
  function halves(){sl.push({a0:-90,a1:90,dx:g0,dy:0,rot:0,lab:'1/2',pl:0},{a0:90,a1:270,dx:-g0,dy:0,rot:0,lab:'1/2',pl:0})}
  if(t<0)halves();
  else{var p2=clamp(t/.8,0,1);
   if(p2<1){halves();kn={x1:CX-R-8,y1:CY,x2:CX-R-8+2*(R+8)*p2,y2:CY}}
   else{e=ease((t-.8)/.6);var s4=[[-1,-90,0],[1,0,90],[1,90,180],[-1,180,270]];
    var sg=[[1,-1],[1,1],[-1,1],[-1,-1]];
    for(var i=0;i<4;i++)sl.push({a0:-90+90*i,a1:i*90,dx:sg[i][0]*g0,dy:sg[i][1]*g0*e,rot:0,lab:'1/4',pl:0})}}
 }else if(st===2){eq(S.pieces,.05*R)}
 else if(st===3){
  var f=t<0?0:ease(t/2.2);
  sl.push({a0:90,a1:270,dx:-g0,dy:0,rot:0,lab:'1/2',pl:0});
  sl.push({a0:-90,a1:0,dx:g0,dy:-g0*.8*(1-f),rot:f*180,lab:f>.03?'':'1/4',pl:0});
  sl.push({a0:0,a1:90,dx:g0,dy:g0*.8*(1-f),rot:f*180,lab:f>.03?'':'1/4',pl:0});
 }else{
  for(var j=0;j<4;j++){var a0=-90+90*j,a1=a0+90,o=along(mid(a0,a1),(.05+.1*(S.plated[j]?1:0))*R);sl.push({a0:a0,a1:a1,dx:o[0],dy:o[1],rot:0,lab:'1/4',pl:S.plated[j]})}
 }
 return {sl:sl,kn:kn};
}
function draw(){
 if(!FREE)return;
 var st=S.step,c=cols(),m=model();
 st1.style.stopColor=c.a;st2.style.stopColor=c.b;table.setAttribute('fill',c.t);tedge.setAttribute('stroke',c.te);
 stripes.forEach(function(s,i){s.setAttribute('fill',i%2?'#fff':c.te)});
 pan.setAttribute('fill',c.pan);
 SL.forEach(function(o,i){
  var d=m.sl[i];
  if(!d){o.g.style.display='none';TX[i].style.display='none';return}
  o.g.style.display='';
  o.path.setAttribute('d',wedge(d.a0,d.a1));o.path.setAttribute('fill',c.che);
  o.path.setAttribute('stroke',d.pl?(Kit.theme.get()==='dark'?'#ffb454':'#b4421b'):c.edge);o.path.setAttribute('stroke-width',d.pl?5:2);
  o.crust.setAttribute('d',arc(d.a0,d.a1));o.crust.setAttribute('stroke',c.cru);o.crust.setAttribute('stroke-width',Math.max(7,R*.12));
  o.g.setAttribute('transform','rotate('+d.rot.toFixed(1)+' '+CX+' '+CY+') translate('+d.dx.toFixed(1)+' '+d.dy.toFixed(1)+')');
  for(var k=0;k<24;k++){
   var ak=-90+15+30*(k%12),rr=(k<12?.7:.36)*R,show=ak>=d.a0&&ak<d.a1,cc=o.pp[k];
   if(!show){cc.style.display='none';continue}
   var q=pt(ak,rr);cc.style.display='';A(cc,{cx:q[0],cy:q[1],r:k<12?Math.max(5,R*.1):Math.max(4.5,R*.075),fill:c.pep})
  }
  var tx=TX[i];
  if(!d.lab||R<40){tx.style.display='none'}
  else{
   var am=mid(d.a0,d.a1),rl=(m.sl.length===2?.5:.58)*R,q2=along(am,rl),px=CX+q2[0]+d.dx,py=CY+q2[1]+d.dy,rr2=d.rot*Math.PI/180,
    vx=px-CX,vy=py-CY,fx=CX+vx*Math.cos(rr2)-vy*Math.sin(rr2),fy=CY+vx*Math.sin(rr2)+vy*Math.cos(rr2);
   tx.style.display='';tx.textContent=d.lab;A(tx,{x:fx,y:fy+5,fill:c.ink,stroke:c.che,'stroke-width':4,'paint-order':'stroke','font-size':16,'font-weight':800});
  }
 });
 if(m.kn){knife.style.display=knifeB.style.display='';A(knife,m.kn);A(knifeB,m.kn)}else{knife.style.display=knifeB.style.display='none'}
 /* tickets */
 var dk=Kit.theme.get()==='dark';
 tickets.forEach(function(o,i){
  if(st!==4){o.g.style.display='none';return}
  o.g.style.display='';
  var tw=Math.min(76,(FREE.w-24)/3),gap=10,tot=tw*3+gap*2,x=CX-tot/2+i*(tw+gap),y=FREE.y+6,cur=S.order===i&&!S.done,dn=S.served[i];
  A(o.r,{x:x,y:y,width:tw,height:32,fill:dn?(dk?'#245a3a':'#d6f4de'):(dk?'#16345a':'#f6fbff'),stroke:dn?'#2f9a4a':cur?(dk?'#ffb454':'#b4421b'):(dk?'#7fa6d8':'#4f7fb0')});
  A(o.t,{x:x+tw/2,y:y+22,fill:dk?'#e9f1fc':'#10243f','font-size':16,'font-weight':800});o.t.textContent=ORD[i].f;
 });
 var lab='';
 if(st===0)lab=S.T<0||S.T<.8?'1 whole pizza':'2 pieces, each 1/2';
 else if(st===1)lab=S.T<0||S.T<.8?'2 pieces, each 1/2':'4 pieces, each 1/4';
 else if(st===2)lab=S.pieces===1?'1 whole pizza':S.pieces+' pieces, each 1/'+S.pieces;
 else if(st===3)lab=S.T<0?'1/2 and 2/4':S.T>=DUR[3]?'2/4 = 1/2':'Folding 2/4 onto 1/2';
 else{var p=S.plated.reduce(function(a,b){return a+b},0);lab=S.done?'All 3 orders served':S.msg?S.msg:'Order '+ORD[S.order].f+', on the plate '+p+'/4'}
 S.note=lab;label();
 svg.setAttribute('aria-label',lab||STEPS[st].q);
}
function slicePick(i){
 if(S.step!==4||S.done)return;
 S.plated[i]=S.plated[i]?0:1;S.msg='';
 var p=S.plated.reduce(function(a,b){return a+b},0);
 Kit.audio.play('plant',.4);
 if(p===ORD[S.order].q){
  S.served[S.order]=1;S.msg='Served '+ORD[S.order].f+(ORD[S.order].q!==ORD[S.order].f.charAt(0)*1?' ('+ORD[S.order].q+'/4)':'');S.plated=[0,0,0,0];S.order++;Kit.audio.play('hear',.6);
  if(S.order>=3){S.done=true;S.ready[4]=true;Kit.audio.play('win',1);callout.textContent=WIN;sync()}
 }
 changed();
}
SL.forEach(function(o){o.g.addEventListener('pointerdown',function(e){e.preventDefault();slicePick(o.i)})});
function label(){
 var txt=S.step===4&&S.try&&!S.done?S.try:S.note;
 if(txt!==rd.textContent)rd.textContent=txt;
 rd.classList.toggle('on',!!txt);
 rd.style.maxWidth=Math.max(120,FREE.x+FREE.w-16)+'px';
 var rw=rd.offsetWidth,lo=8,rx=Math.min(clamp(FREE.x+FREE.w/2,lo+rw/2,FREE.x+FREE.w-8-rw/2),FREE.x+FREE.w-8-rw/2);
 rd.style.transform='translate('+Math.round(rx)+'px,'+Math.round(FREE.y+FREE.h-4)+'px) translate(-50%,-100%)';
}


function ctlText(){if(S.step===2)ctlLab.textContent='Pieces: '+Math.round(ctl.value)}
function setCtl(){if(S.step===2){ctl.min=1;ctl.max=4;ctl.step=1;ctl.value=S.ready[2]?3:1;S.pieces=+ctl.value}}
function actLabel(){
 var st=S.step,t=STEPS[st].act||'';
 if(DUR[st]&&S.T>=DUR[st])t='Watch again';
 btnAct.textContent=t;btnAct.setAttribute('aria-label',t||'Action');
}
function enter(n,instant){
 S.step=n;S.rev=false;S.done=false;S.T=(DUR[n]&&S.ready[n])?DUR[n]:-1;S.pieces=1;S.msg='';S.note='';
 if(n===4){S.order=0;S.plated=[0,0,0,0];S.served=[0,0,0]}
 var d=STEPS[n];
 setCtl();actLabel();ctlText();
 btnAct.style.display=d.ctl==='button'?'':'none';
 ctl.style.display=ctlLab.style.display=d.ctl==='slider'?'':'none';
 ctl.setAttribute('aria-label',d.label||'Control');
 ctl.classList.toggle('cue',d.ctl==='slider'&&!RM&&!S.ready[n]);
 btnAct.classList.toggle('cue',d.ctl==='button'&&!RM&&!S.ready[n]);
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
 if(document.activeElement===ctl)return;
 if(e.key==='ArrowRight'){e.preventDefault();goNext()}
 else if(e.key==='ArrowLeft'){e.preventDefault();goBack()}
});
['change','pointerup','touchend'].forEach(function(n){ctl.addEventListener(n,function(){if(n!=='change'||!ctl.matches(':focus-visible'))ctl.blur()})});
function changed(){draw();sync();mark()}
ctl.addEventListener('input',function(){
 var v=Math.round(+ctl.value);ctl.classList.remove('cue');
 if(S.step===2){S.pieces=v;if(v===3)S.ready[2]=true;Kit.audio.play('plant',.3)}
 ctlText();changed();
});
btnAct.addEventListener('click',function(){
 var st=S.step;btnAct.classList.remove('cue');
 if(DUR[st]){
  if(S.T>=0&&S.T<DUR[st]&&!RM)return;
  S.T=RM?DUR[st]:0;Kit.audio.play('plant',.6);
  if(RM){S.ready[st]=true}
  actLabel();changed();
 }
});
function tick(dt,markDirty,take){
 S.clock+=dt;var st=S.step;
 if(DUR[st]&&S.T>=0&&S.T<DUR[st]){
  S.T+=dt;if(S.T>=DUR[st]){S.T=DUR[st];S.ready[st]=true;Kit.audio.play('hear',.4);actLabel()}
  markDirty();
 }
 sync();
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
if(TEST){window.TG={S:S,enter:enter,layout:layout,pick:slicePick,SL:SL,tick:function(n,dt){for(var i=0;i<n;i++)tick(dt,function(){},function(){return true})}}}
})();

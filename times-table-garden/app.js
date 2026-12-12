(function(){
'use strict';
var $=Kit.$;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TEST=/[?&]test/.test(location.search);
var NS='http://www.w3.org/2000/svg';
var TARGET=24;
var COLORS=['#e8505b','#f4a300','#1fa39a','#e86aa6','#3b8fe0','#6fbf2e','#e8702a','#2f9e5a','#d94f9a','#c9a400'];
var PETAL_DARK=['#ff8a93','#ffc94d','#52d6cc','#ff9cc9','#7db8ff','#a0e060','#ffa05a','#6fd990','#ff8ac0','#ffe14d'];

var STEPS=[
 {q:'How many flowers are in 3 beds when every bed has 4 flowers?',b:'Equal groups add up: 4 + 4 + 4 = 12. That is 3 \u00d7 4, said "3 times 4", a quick way to add equal groups.',ctl:'button',act:'Plant a bed',label:'Plant a bed'},
 {q:'If you walk round to the other side of the garden, do you count a different number of flowers?',b:'Rows become columns, but no flower moved. 3 beds of 4 and 4 beds of 3 both make 12, so 3 \u00d7 4 = 4 \u00d7 3.',ctl:'button',act:'Walk round',label:'Walk round'},
 {q:'What happens to the flowers if every bed gets one more flower?',b:'Each of the 3 beds gains 1, so the garden gains 3. That is why 3 \u00d7 5 is 3 more than 3 \u00d7 4.',ctl:'slider',label:'Flowers in each bed'},
 {q:'If you plant twice as many beds, do you get twice as many flowers?',b:'6 beds of 4 is 24, exactly double 12. Doubling one number doubles the answer.',ctl:'button',act:'Double the beds',label:'Double the beds'},
 {q:'Do the flower counts in rows of 5 show a pattern?',b:'Every count ends in 5 or 0: 5, 10, 15, 20. That pattern checks a times-5 answer fast.',ctl:'slider',label:'Number of beds'},
 {q:'Can you plant a garden with exactly 24 flowers?',b:'',ctl:'both',act:'Each bed: 2',label:'Number of beds'}
];
var WIN='Many gardens make 24: 3 \u00d7 8, 4 \u00d7 6, 6 \u00d7 4, 2 \u00d7 12. Times tables list all the equal groups.';
var N=STEPS.length;
var S={step:0,r:0,c:4,turned:false,dbl:false,ready:[],rev:false,done:false,tgtT:0,fbT:'',clock:0,win:0,moved:0,lastV:0,pops:{}};
function clamp(v,a,b){return v<a?a:v>b?b:v}

var progress=$('progress'),callout=$('callout'),ctl=$('ctl'),ctlLab=$('ctlLab'),btnNext=$('btnNext'),btnBack=$('btnBack'),btnAct=$('btnAct'),actions=$('actions'),finale=$('finale'),labelsEl=$('labels'),stage=$('stage');
for(var i=0;i<N;i++)progress.appendChild(document.createElement('i'));
var LAB={};var rd=document.createElement('div');rd.className='lab';labelsEl.appendChild(rd);LAB.read=rd;
Kit.audio.init();
var dlg=Kit.dialog();
var mark=function(){};

/* ---------- svg garden ---------- */
var svg=document.createElementNS(NS,'svg');svg.setAttribute('role','img');stage.appendChild(svg);
var FREE=null,CELL=30;
function fitFree(){
 var W=innerWidth,H=innerHeight,d=$('dock').getBoundingClientRect(),h=$('hud').getBoundingClientRect();
 var side=d.left>W*.25;
 if(side)return{x:(innerHeight<=450?62:8),y:h.bottom+6,w:Math.max(80,d.left-16-(innerHeight<=450?54:0)),h:H-h.bottom-18,side:true,W:W,H:H};
 return{x:8,y:h.bottom+4,w:W-16,h:Math.max(80,d.top-h.bottom-12),side:false,W:W,H:H};
}
var MAXD=[[3,4],[4,4],[3,8],[6,4],[10,5],[10,10]];
function reserveCallout(){
 var save=callout.textContent,h=0,s=STEPS[S.step];callout.classList.remove('swap');callout.style.minHeight='0';
 callout.textContent=s.q+' '+s.b;h=Math.ceil(callout.getBoundingClientRect().height);
 if(S.step===N-1){callout.textContent=WIN;h=Math.max(h,Math.ceil(callout.getBoundingClientRect().height))}
 callout.textContent=save;callout.style.minHeight=h+'px';
}
var AVAILW=0,AVAILH=0;
function fitCell(rows,cols){return Math.floor(clamp(Math.min(AVAILW/cols,AVAILH/rows),9,72))}
function layout(){
 reserveCallout();FREE=fitFree();
 svg.setAttribute('viewBox','0 0 '+FREE.W+' '+FREE.H);
 var availH=FREE.h-38,availW=FREE.w;AVAILW=availW;AVAILH=availH;
 var md=MAXD[S.step];
 CELL=fitCell(md[0],md[1]);
 draw(true);mark();
}
function dims(){return S.turned?{rows:S.c,cols:S.r}:{rows:S.r,cols:S.c}}
function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
function flower(cx,cy,bed,popDelay,isNew,dx,dy){
 var g=el('g',{});g.setAttribute('class','fl'+(isNew&&!RM?' pop':''));if(isNew&&!RM)g.style.animationDelay=popDelay+'ms';
 if(dx||dy){g.dataset.dx=dx;g.dataset.dy=dy}
 var R=CELL*.21,pr=CELL*.18,col=COLORS[bed%COLORS.length];
 for(var i=0;i<5;i++){var a=i*Math.PI*2/5-Math.PI/2;g.appendChild(el('circle',{cx:(cx+Math.cos(a)*R).toFixed(1),cy:(cy+Math.sin(a)*R).toFixed(1),r:pr.toFixed(1),fill:col}))}
 g.appendChild(el('circle',{cx:cx.toFixed(1),cy:cy.toFixed(1),r:(CELL*.11).toFixed(1),fill:'#fff3a8'}));
 return g;
}
var drawnKeys={},lastGeom=null,slideFrom=null;
function draw(full){
 if(!FREE)return;
 var d=dims(),rows=d.rows,cols=d.cols;
 if(S.step===2||S.step===4||S.step===5)CELL=fitCell(Math.max(rows,3),Math.max(cols,4));
 var gw=cols*CELL,gh=rows*CELL;
 var sf=slideFrom;slideFrom=null;
 var ox=FREE.x+(FREE.w-gw)/2,oy=FREE.y+(FREE.h-38-gh)/2;
 while(svg.firstChild)svg.removeChild(svg.firstChild);
 var slides=[];
 var keys={},k=0;
 for(var r=0;r<rows;r++){
  svg.appendChild(el('rect',{class:'bed',x:(ox-4).toFixed(1),y:(oy+r*CELL+2).toFixed(1),width:(gw+8).toFixed(1),height:(CELL-4).toFixed(1),rx:Math.round(CELL*.28)}));
  for(var c=0;c<cols;c++){
   var bed=S.turned?c:r,idx=S.turned?r:c;
   var key=bed+'_'+idx;keys[key]=1;
   var isNew=!drawnKeys[key]&&!full;
   var fx=ox+c*CELL+CELL/2,fy=oy+r*CELL+CELL/2;
   var fg=flower(fx,fy,bed,(k++%6)*55,isNew);
   if(sf&&!RM){var px=sf.ox+idx*sf.cell+sf.cell/2,py=sf.oy+bed*sf.cell+sf.cell/2;slides.push([fg,px-fx,py-fy])}
   svg.appendChild(fg);
  }
 }
 drawnKeys=keys;lastGeom={ox:ox,oy:oy,cell:CELL};
 slides.forEach(function(s){s[0].animate([{transform:'translate('+s[1].toFixed(1)+'px,'+s[2].toFixed(1)+'px)'},{transform:'translate(0,0)'}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'})});
 svg.setAttribute('aria-label',rows+' rows of '+cols+' flowers');
 label();
}
function total(){return S.r*S.c}
function label(){
 var d=dims(),txt='';
 if(S.step===5){var tt=total();txt=S.r+' \u00d7 '+S.c+' = '+tt+(tt===TARGET?'. Exactly '+TARGET:tt<TARGET?'. '+(TARGET-tt)+' short':'. '+(tt-TARGET)+' over')}
 else if(d.rows===0)txt='No beds yet';
 else txt=d.rows+(d.rows===1?' bed':' beds')+' of '+d.cols+' = '+(d.rows*d.cols);
 if(txt!==rd.textContent){rd.textContent=txt;if(!RM){rd.classList.remove('bump');void rd.offsetWidth;rd.classList.add('bump')}}
 rd.classList.add('on');
 var rw=rd.offsetWidth,rx=clamp(FREE.x+FREE.w/2,(FREE.side&&innerHeight<=450?62:8)+rw/2,FREE.x+FREE.w-8-rw/2);
 rd.style.transform='translate('+Math.round(rx)+'px,'+Math.round(FREE.y+FREE.h-4)+'px) translate(-50%,-100%)';
}

/* ---------- steps ---------- */
function setCtl(){
 var st=S.step;
 if(st===2){ctl.min=4;ctl.max=8;ctl.value=S.c}
 else if(st===4){ctl.min=1;ctl.max=10;ctl.value=S.r}
 else if(st===5){ctl.min=1;ctl.max=10;ctl.value=S.r}
 S.lastV=+ctl.value;
}
function ctlText(){
 var st=S.step;
 ctlLab.textContent=st===2?'Each bed: '+S.c:'Beds: '+S.r;
}
function actLabel(){
 var st=S.step;
 if(st===3)btnAct.textContent=S.dbl?'Back to 3 beds':'Double the beds';
 else if(st===5)btnAct.textContent='Each bed: '+S.c;
 else btnAct.textContent=STEPS[st].act||'';
 btnAct.setAttribute('aria-label',st===5?'Flowers in each bed, '+S.c+'. Tap to add one':btnAct.textContent||'Action');
}
function enter(n,instant){
 S.step=n;S.rev=false;S.fbT='';S.done=false;S.tgtT=0;S.moved=0;S.dbl=false;S.turned=false;
 if(n===0){S.r=0;S.c=4}
 if(n===1){S.r=3;S.c=4}
 if(n===2){S.r=3;S.c=4}
 if(n===3){S.r=3;S.c=4}
 if(n===4){S.r=1;S.c=5}
 if(n===5){S.r=2;S.c=2}
 drawnKeys={};lastGeom=null;slideFrom=null;
 setCtl();
 var d=STEPS[n];
 actLabel();ctlText();
 btnAct.style.display=(d.ctl==='button'||d.ctl==='both')?'':'none';
 var hasS=d.ctl==='slider'||d.ctl==='both';
 ctl.style.display=hasS?'':'none';ctlLab.style.display=hasS?'':'none';
 $('ctlline').classList.toggle('both',d.ctl==='both');
 ctl.setAttribute('aria-label',d.label);
 ctl.classList.toggle('cue',hasS&&!RM);
 btnAct.classList.toggle('cue',d.ctl==='button'&&!RM);
 var go=function(){
  callout.textContent=S.rev?d.q+' '+d.b:d.q;callout.classList.remove('swap');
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

function changed(){draw(false);Kit.audio.play('plant',.6);sync();mark()}
ctl.addEventListener('input',function(){
 var st=S.step,v=+ctl.value;
 ctl.classList.remove('cue');
 if(st===2){S.c=v;if(v>=5)S.ready[2]=true}
 if(st===4){S.r=v;if(v>=10)S.ready[4]=true}
 if(st===5){S.r=v;actLabel()}
 ctlText();
 S.lastV=v;changed();
});
btnAct.addEventListener('click',function(){
 var st=S.step;btnAct.classList.remove('cue');
 if(st===0){if(S.r<3){S.r++;if(S.r>=3)S.ready[0]=true;changed()}}
 else if(st===1){if(lastGeom)slideFrom={ox:lastGeom.ox,oy:lastGeom.oy,cell:lastGeom.cell};S.turned=!S.turned;S.ready[1]=true;changed()}
 else if(st===3){S.dbl=!S.dbl;S.r=S.dbl?6:3;if(S.dbl)S.ready[3]=true;actLabel();changed()}
 else if(st===5){S.c=S.c>=10?1:S.c+1;actLabel();ctlText();changed()}
});

function finaleFeedback(dt){
 if(S.step!==5||S.done)return;
 var t=total();
 S.tgtT=t===TARGET?S.tgtT+dt:0;
 if(S.tgtT>=1.2){S.ready[5]=true;S.done=true;S.win=RM?0:1.6;Kit.audio.play('win',1);callout.textContent=WIN;sync();mark()}
}
function tick(dt,markDirty,take){
 S.clock+=dt;
 finaleFeedback(dt);
 sync();
 take();
}

/* ---------- boot ---------- */
Kit.theme.init(function(){mark()});
var loop=Kit.loop(tick);
mark=loop.mark;
layout();
enter(0,true);
addEventListener('resize',function(){layout();mark()});
if(window.visualViewport)visualViewport.addEventListener('resize',function(){layout();mark()});
if(!/[?&]noloop/.test(location.search))loop.start();
if(TEST){window.TG={S:S,enter:enter,layout:layout,tick:function(n,dt){for(var i=0;i<n;i++)tick(dt,function(){},function(){return true})},total:total}}
})();

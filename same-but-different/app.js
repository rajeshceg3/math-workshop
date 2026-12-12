(function(){
'use strict';
var $=Kit.$;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TEST=/[?&]test/.test(location.search);
var NS='http://www.w3.org/2000/svg';
var STEPS=[
 {q:'Why do you look a little like your grandmother?',b:'A puppy gets features from its parents, so it looks like its family. Ears and coat match here, and the tail is different, so a puppy is like its parent but never an exact copy.',ctl:'none'},
 {q:'Can you guess what the chick will look like?',b:'The chick got its color from one parent and its beak from the other. Features are passed on in bits, and they can mix in new ways.',ctl:'none'},
 {q:'What do children get from their parents?',b:'Each child has a mix of the features of both parents, like eye color from one and hair from the other. Brothers and sisters mix them in different ways.',ctl:'button',act:'Meet the children'},
 {q:'Can you tell which two birds are the chick\'s parents?',b:'',ctl:'none'}
];
var WIN='The chick is red with a long beak, so one parent must be red and one must have a long beak. Young ones get features from both parents.';
var N=STEPS.length,DUR=[0,0,4.4,0];
var FEAT=['Ears','Coat','Tail'],SHARED=[1,1,0];
var BIRDS=[{n:'A',c:'#e84a5f',lg:0},{n:'B',c:'#2f6fe0',lg:1},{n:'C',c:'#2f6fe0',lg:0},{n:'D',c:'#2f6fe0',lg:0}];
var S={step:0,T:-1,tap:[0,0,0],col:-1,beak:-1,hatch:-1,sel:[],msg:'',ready:[],rev:false,done:false,clock:0,note:''};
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
function A(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?+a[k].toFixed(2):a[k]);if(a.fill&&e.getAttribute('class')==='tx'){e.style.fill=a.fill;e.style.stroke='none'}}
var bg=el('rect',{rx:16,fill:'#14506b'});
var cardL=el('g',{}),art=el('g',{});
var FREE=null,HIT=[];
function E(n,a){return el(n,a,art)}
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
function layout(){reserveCallout();FREE=fitFree();svg.setAttribute('viewBox','0 0 '+FREE.W+' '+FREE.H);draw();mark()}
function dog(cx,cy,s,pup,ring){
 var c='#b5651d',d='#7a4210';
 E('ellipse',{cx:cx,cy:cy+s*.55,rx:s*.62,ry:s*.34,fill:c,stroke:d,'stroke-width':2});
 var tx=cx+s*.62,ty=cy+s*.45;
 if(pup)E('path',{d:'M'+tx+' '+ty+' L'+(tx+s*.38)+' '+(ty-s*.2),fill:'none',stroke:d,'stroke-width':4,'stroke-linecap':'round'});
 else E('path',{d:'M'+tx+' '+ty+' q'+s*.35+' '+(-s*.05)+' '+s*.28+' '+(-s*.3)+' q'+(-s*.25)+' '+(-s*.12)+' '+(-s*.12)+' '+(s*.16),fill:'none',stroke:d,'stroke-width':4,'stroke-linecap':'round'});
 E('ellipse',{cx:cx-s*.42,cy:cy+s*.1,rx:s*.17,ry:s*.34,fill:'#7a4210',stroke:d,'stroke-width':2});
 E('ellipse',{cx:cx+s*.42,cy:cy+s*.1,rx:s*.17,ry:s*.34,fill:'#7a4210',stroke:d,'stroke-width':2});
 E('circle',{cx:cx,cy:cy,r:s*.4,fill:c,stroke:d,'stroke-width':2});
 E('circle',{cx:cx-s*.14,cy:cy-s*.05,r:s*.05,fill:'#10243f'});E('circle',{cx:cx+s*.14,cy:cy-s*.05,r:s*.05,fill:'#10243f'});
 E('ellipse',{cx:cx,cy:cy+s*.14,rx:s*.1,ry:s*.07,fill:'#10243f'});
 var col=function(i){return SHARED[i]?'#7fe3a8':'#ffb347'};
 if(ring[0]){E('ellipse',{cx:cx-s*.42,cy:cy+s*.1,rx:s*.24,ry:s*.4,fill:'none',stroke:col(0),'stroke-width':3});E('ellipse',{cx:cx+s*.42,cy:cy+s*.1,rx:s*.24,ry:s*.4,fill:'none',stroke:col(0),'stroke-width':4})}
 if(ring[1])E('ellipse',{cx:cx,cy:cy+s*.55,rx:s*.7,ry:s*.42,fill:'none',stroke:col(1),'stroke-width':4});
 if(ring[2])E('circle',{cx:tx+s*.2,cy:ty-s*.14,r:s*.3,fill:'none',stroke:col(2),'stroke-width':4});
}
function bird(cx,cy,s,color,long){
 E('ellipse',{cx:cx,cy:cy+s*.15,rx:s*.5,ry:s*.38,fill:color,stroke:'#10243f','stroke-width':2});
 E('circle',{cx:cx-s*.35,cy:cy-s*.15,r:s*.26,fill:color,stroke:'#10243f','stroke-width':2});
 var bl=long?s*.5:s*.22,bx=cx-s*.58,by=cy-s*.14;
 E('path',{d:'M'+bx+' '+(by-s*.08)+' L'+(bx-bl)+' '+by+' L'+bx+' '+(by+s*.08)+'Z',fill:'#ffb300',stroke:'#10243f','stroke-width':1.5,'stroke-linejoin':'round'});
 E('circle',{cx:cx-s*.38,cy:cy-s*.2,r:s*.045,fill:'#10243f'});
 E('path',{d:'M'+(cx+s*.4)+' '+(cy+s*.1)+' l'+s*.3+' '+(-s*.12)+' l'+(-s*.04)+' '+s*.2+'Z',fill:color,stroke:'#10243f','stroke-width':1.5,'stroke-linejoin':'round'});
}
function face(cx,cy,r,eye,curly){
 E('circle',{cx:cx,cy:cy,r:r,fill:'#f2c9a0',stroke:'#10243f','stroke-width':2});
 if(curly){for(var k=0;k<5;k++)E('circle',{cx:cx-r*.8+k*r*.4,cy:cy-r*.8+Math.abs(k-2)*r*.18,r:r*.26,fill:'#3b2314'})}
 else E('path',{d:'M'+(cx-r)+' '+(cy-r*.1)+' Q'+cx+' '+(cy-r*1.5)+' '+(cx+r)+' '+(cy-r*.1)+' L'+(cx+r*.8)+' '+(cy-r*.5)+' Q'+cx+' '+(cy-r*1.2)+' '+(cx-r*.8)+' '+(cy-r*.5)+'Z',fill:'#3b2314'});
 E('circle',{cx:cx-r*.35,cy:cy+r*.05,r:r*.14,fill:eye});E('circle',{cx:cx+r*.35,cy:cy+r*.05,r:r*.14,fill:eye});
 E('path',{d:'M'+(cx-r*.3)+' '+(cy+r*.45)+' Q'+cx+' '+(cy+r*.7)+' '+(cx+r*.3)+' '+(cy+r*.45),fill:'none',stroke:'#10243f','stroke-width':2,'stroke-linecap':'round'});
}
function cardBox(i,x,y,w,h,txt,tone,on){
 var g=el('rect',{x:x,y:y,width:w,height:h,rx:12,fill:on?'#d8f5e0':'#eaf6fb',stroke:tone||'#9fd8e8','stroke-width':on?4:2.5},cardL);
 if(txt){var t=el('text',{class:'tx','text-anchor':'middle',x:x+w/2,y:y+h/2+5,fill:'#10243f','font-size':15,'font-weight':800},cardL);t.style.stroke='none';t.style.fill='#10243f';t.textContent=txt}
 HIT.push({i:i,x:x,y:y,w:w,h:h});
}
function draw(){
 if(!FREE)return;
 var st=S.step,T=S.T,lab='';HIT=[];cardL.textContent='';art.textContent='';
 A(bg,{x:FREE.x,y:FREE.y,width:FREE.w,height:FREE.h,fill:'#14506b'});
 var cx=FREE.x+FREE.w/2,top=FREE.y+10,botY=FREE.y+FREE.h-52,cH=44;
 var artH=botY-cH-8-top;
 if(st===0){
  var s=Math.max(30,Math.min(artH*.4,FREE.w*.34));
  dog(cx-s*.3,top+s*.45,s,false,S.tap);
  dog(cx-s*.3,top+s*1.4+s*.85*.4,s*.85,true,S.tap);
  var cw=(FREE.w-24)/3,y0=botY-cH-4;
  for(var i=0;i<3;i++)cardBox(i,FREE.x+8+i*(cw+4),y0,cw,cH,FEAT[i],S.tap[i]?(SHARED[i]?'#2f9e6e':'#ffb347'):null,false);
  var n=0;for(i=0;i<3;i++)if(S.tap[i]&&SHARED[i])n++;
  lab='Shared: '+n+' of 3';
 }else if(st===1){
  var bs=Math.max(30,Math.min(artH*.34,FREE.w*.22));
  bird(FREE.x+FREE.w*.25,top+bs*.5,bs,'#e84a5f',true);
  bird(FREE.x+FREE.w*.75,top+bs*.5,bs,'#2f6fe0',false);
  var cyy=top+bs*1.6,hv=S.hatch;
  if(hv<0){E('ellipse',{cx:cx,cy:cyy+bs*.2,rx:bs*.3,ry:bs*.4,fill:'#eaf6fb',stroke:'#9fd8e8','stroke-width':3})}
  else if(hv<.5){E('ellipse',{cx:cx,cy:cyy+bs*.2,rx:bs*.3,ry:bs*.4,fill:'#eaf6fb',stroke:'#9fd8e8','stroke-width':3,transform:'rotate('+(RM?0:Math.sin(hv*60)*8).toFixed(1)+' '+cx+' '+cyy+')'})}
  else bird(cx+bs*.2,cyy+bs*.05,bs*.8,'#2f6fe0',true);
  var cw2=(FREE.w-20)/2,y1=botY-cH-4,pickRow=S.col<0?0:S.beak<0?1:2;
  if(pickRow===0){cardBox(0,FREE.x+8,y1,cw2,cH,'Red');cardBox(1,FREE.x+12+cw2,y1,cw2,cH,'Blue')}
  if(pickRow===1){cardBox(0,FREE.x+8,y1,cw2,cH,'Long beak');cardBox(1,FREE.x+12+cw2,y1,cw2,cH,'Short beak')}
  lab=hv<0&&S.col<0?'Pick a color for the chick':hv<0?'You said: '+(S.col===0?'red':'blue')+(S.beak>=0?', '+(S.beak===0?'long':'short'):''):hv<.5?'The egg is hatching':'Chick: blue, long beak';
 }else if(st===2){
  var fr=Math.max(16,Math.min(artH*.2,FREE.w*.1));
  face(FREE.x+FREE.w*.27,top+fr*1.2,fr,'#6b3e1a',true);
  face(FREE.x+FREE.w*.73,top+fr*1.2,fr,'#2f6fe0',false);
  var k1=T<0?0:ease((T-.4)/.8),k2=T<0?0:ease((T-2.2)/.8);
  if(k1>0){E('g',{});face(FREE.x+FREE.w*.35,top+fr*3.6,fr*.8*k1,'#6b3e1a',false)}
  if(k2>0)face(FREE.x+FREE.w*.65,top+fr*3.6,fr*.8*k2,'#2f6fe0',true);
  lab=T<0?'Mom: brown eyes, curly hair':T<2.2?'Kid 1: brown eyes, straight hair':T<DUR[2]?'Kid 2: blue eyes, curly hair':'Kids mix both parents';
  if(T>=0&&T<.4)lab='Mom: brown eyes, curly hair';
 }else{
  var cs=Math.max(24,Math.min(artH*.2,FREE.w*.14));
  bird(cx+cs*.4,top+cs*.55,cs,'#e84a5f',true);
  var gw=(FREE.w-20)/2,gh=Math.max(44,Math.min(60,(botY-(top+cs*1.5)-20)/2)),gy=botY-2*gh-12;
  for(i=0;i<4;i++){var gx=FREE.x+8+(i%2)*(gw+4),gyy=gy+Math.floor(i/2)*(gh+4),on=S.sel.indexOf(i)>=0;
   cardBox(i,gx,gyy,gw,gh,'',on?(S.done?'#2f9e6e':'#ffb347'):null,on&&S.done);
   bird(gx+gw*.55,gyy+gh*.4,Math.min(gh*.8,gw*.5),BIRDS[i].c,BIRDS[i].lg);
  }
  if(S.sel.length===2)lab=S.msg;else lab=S.sel.length===1?'Bird '+BIRDS[S.sel[0]].n+' picked':'Pick two parents';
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
function judge(){
 var a=BIRDS[S.sel[0]],b=BIRDS[S.sel[1]];
 var red=a.c==='#e84a5f'||b.c==='#e84a5f',lg=a.lg||b.lg;
 var pair=BIRDS[S.sel[0]].n+' and '+BIRDS[S.sel[1]].n;
 if(red&&lg){S.done=true;S.ready[3]=true;S.msg='Birds '+pair+': red and long beak';callout.textContent=WIN;Kit.audio.play('win',1)}
 else{S.msg='Birds '+pair+': '+(!red&&!lg?'no red, no long beak':!red?'no red':'no long beak');Kit.audio.play('plant',.15)}
}
function press(i){
 var st=S.step;
 if(st===0){
  S.tap[i]=1;Kit.audio.play('plant',SHARED[i]?.5:.25);
  if(!S.ready[0]&&S.tap[0]&&S.tap[1]&&S.tap[2]){S.ready[0]=true;Kit.audio.play('hear',.4)}
  changed();return;
 }
 if(st===1){
  if(S.hatch>=0)return;
  if(S.col<0)S.col=i;else if(S.beak<0){S.beak=i;S.hatch=RM?1:0}
  Kit.audio.play('plant',.4);
  if(RM&&S.beak>=0)S.ready[1]=true;
  changed();return;
 }
 if(st===3){
  if(S.done)return;
  var k=S.sel.indexOf(i);
  if(k>=0)S.sel.splice(k,1);else{if(S.sel.length>=2)S.sel.shift();S.sel.push(i)}
  Kit.audio.play('plant',.3);
  if(S.sel.length===2)judge();
  changed();
 }
}
stage.addEventListener('pointerdown',function(e){
 if(S.done)return;var st=S.step;if(st===2)return;e.preventDefault();
 for(var k=0;k<HIT.length;k++){var h=HIT[k];if(e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h){press(h.i);return}}
});
function actLabel(){
 var st=S.step,t=STEPS[st].act||'';
 if(DUR[st]&&S.T>=DUR[st])t='Watch again';
 btnAct.textContent=t;btnAct.setAttribute('aria-label',t||'Action');
}
function enter(n,instant){
 S.step=n;S.rev=false;S.done=false;S.T=(DUR[n]&&S.ready[n])?DUR[n]:-1;S.msg='';
 if(n===0){S.tap=[0,0,0];S.ready[0]=false}
 if(n===1){S.col=-1;S.beak=-1;S.hatch=-1;S.ready[1]=false}
 if(n===3){S.sel=[];S.ready[3]=false}
 var d=STEPS[n];
 actLabel();
 btnAct.style.display=d.ctl==='button'?'':'none';
 ctl.style.display=ctlLab.style.display='none';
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
 if(e.key==='ArrowRight'){e.preventDefault();goNext()}
 else if(e.key==='ArrowLeft'){e.preventDefault();goBack()}
});
function changed(){draw();sync();mark()}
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
 if(st===1&&S.hatch>=0&&S.hatch<1&&!S.ready[1]){S.hatch=Math.min(1,S.hatch+dt/1.6);markDirty();if(S.hatch>=1){S.ready[1]=true;Kit.audio.play('hear',.4)}}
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
if(TEST){window.TG={S:S,enter:enter,layout:layout,HIT:function(){return HIT},tick:function(n,dt){for(var i=0;i<n;i++)tick(dt,function(){},function(){return true})}}}
})();

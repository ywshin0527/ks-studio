/* KS STUDIO 별빛 탐험: 지도를 걸으며 야생 마스코트를 만나 별구슬로 잡아요.
   무엇이 나오는지, 잡혔는지는 서버가 정하고(server.js /api/go/*) 이 파일은 화면만 그려요. */
(function(){
"use strict";
var W=window.KSWILD,R=window.KSREP,Y=window.KSSTORY;
/* ───────── 바탕: 서버 연결 · 로그인 · 창 (KS STUDIO 사이트와 같은 계정을 써요) ───────── */
var API=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?"http://127.0.0.1:3111":"https://ksstudio-server.onrender.com",TK="ksstudio:token",SS="ksstudio:session";
var $=function(id){return document.getElementById(id)},ME=null,box=$("goBox");
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k)||"";if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return ""}}
/* 받침에 맞는 조사: jo("라바곰","을","를") */
function jo(w,a,b){var c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28?a:b)}
async function api(path,body){
  var h={},t=ls(TK),r,j={};if(body)h["Content-Type"]="application/json";if(t)h.Authorization="Bearer "+t;
  try{r=await fetch(API+path,{method:body?"POST":"GET",headers:h,body:body?JSON.stringify(body):undefined})}catch(e){throw new Error("서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요")}
  try{j=await r.json()}catch(e){}
  if(!r.ok||j.ok===false){var x=new Error(j.error||"요청하지 못했어요 ("+r.status+")");x.status=r.status;throw x}
  if(j.me)ME=j.me;return j}
var TY={fire:["🔥","불꽃"],water:["💧","물"],grass:["🌿","풀"],elec:["⚡","번개"],star:["⭐","별"]};
var X={
  toast:function(t,ms){var e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(X.tt);X.tt=setTimeout(function(){e.classList.remove("show")},ms||2600)},
  dialog:function(t){var b=$("dlgBox");b.style.maxWidth="";b.onclick=null;b.innerHTML=t;$("dlg").classList.add("show")},
  closeDlg:function(){$("dlg").classList.remove("show");$("dlgBox").innerHTML=""},
  ask:function(a,b){return new Promise(function(ok){X.dialog("<h3>"+a+"</h3><p>"+b+'</p><div class="btns"><button class="go" id="akY">좋아요</button><button class="ghost" id="akN">취소</button></div>');$("akY").onclick=function(){X.closeDlg();ok(true)};$("akN").onclick=function(){X.closeDlg();ok(false)}})},
  btTy:function(t){return '<span class="ty ty-'+t+'">'+TY[t][0]+" "+TY[t][1]+"</span>"},
  masId:function(){return ME&&ME.mascot||""},
  mascotOf:function(id){return R.MASC.filter(function(m){return m.id===id})[0]||(Object.prototype.hasOwnProperty.call(W.by,id)?W.by[id]:null)},
  mascotSVG:function(m,st){if(st===undefined)st=X.myStage();return m.wild?W.svg(m,st):R.svg(m,st)},
  evoInfo:function(m,st){return m.wild?W.info(m,st):R.info(m,st)},evoStage:R.evoStage,lvOfBond:R.lvOfBond,
  myStage:function(){return R.evoStage(R.lvOfBond(ME&&ME.bond))}
};
/* 효과음 */
var AC=null,mute=ls("ks_go_mute")==="1";
function sfx(a,type,v){if(mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();a.forEach(function(n){var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+n[1];o.type=type||"triangle";o.frequency.setValueAtTime(n[0],t);if(n[3])o.frequency.exponentialRampToValueAtTime(n[3],t+n[2]);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.12,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+n[2]);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+n[2]+.03)})}catch(e){}}
var SD={meet:function(){sfx([[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.3]])},toss:function(){sfx([[300,0,.3,900]],"sine")},hit:function(){sfx([[880,0,.12,300]],"square",.05)},shake:function(){sfx([[220,0,.09],[262,.12,.09]],"square",.05)},out:function(){sfx([[400,0,.3,150]],"sawtooth",.06)},win:function(){sfx([[523,0,.15],[659,.13,.15],[784,.26,.15],[1047,.39,.5],[1319,.39,.5]])},stop:function(){sfx([[784,0,.1],[988,.08,.1],[1319,.16,.25]],"sine")}};
var ZN={fire:["노을 화산",["#d9795f","#d27057"]],water:["물방울 바다",["#4fb0df","#48a8d8"]],grass:["새싹 숲",["#6cc087","#64b87f"]],elec:["네온 시티",["#7a78d6","#7371cf"]],star:["별빛 언덕",["#a06fd6","#9867ce"]]},ZK=Object.keys(ZN);
var G={x:0,y:0,tx:null,ty:null,go:null,jx:0,jy:0,key:{},sp:{},stops:{},cool:{},bag:null,dex:{},raf:0,t:0,enc:null,face:0,gps:0,look:0,busy:false,uid:"",old:false};
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ── 구슬 그림 ── */
var BC={orb:["#c4b5fd","#7c3aed","#fde047"],great:["#7dd3fc","#2563eb","#fff"],rainbow:["#f9a8d4","#f59e0b","#fff"]},BN={orb:"별구슬",great:"은하구슬",rainbow:"무지개구슬"},bn=0;
function ball(k){var c=BC[k],u="gb"+(++bn);return '<svg viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="'+u+'" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></radialGradient></defs><circle cx="30" cy="30" r="25" fill="url(#'+u+')" stroke="#3b2478" stroke-width="3"/><path d="M30 14l4.8 10.4 11.2 1.4-8.3 7.7 2.2 11.2L30 39l-9.9 5.7 2.2-11.2-8.3-7.7 11.2-1.4z" fill="'+c[2]+'" stroke="#3b2478" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="20" cy="15" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-35 20 15)"/></svg>'}
var BERRY='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 18C48 12 56 28 48 42Q40 56 30 55Q20 56 12 42C4 28 12 12 30 18Z" fill="#fb7185" stroke="#3b2478" stroke-width="3"/><path d="M30 18Q28 6 42 5Q42 16 30 18Z" fill="#4ade80" stroke="#3b2478" stroke-width="3" stroke-linejoin="round"/><g fill="#fef08a"><circle cx="22" cy="30" r="2"/><circle cx="37" cy="30" r="2"/><circle cx="30" cy="40" r="2"/></g></svg>';
/* ── 세상: 좌표만 있으면 언제나 똑같은 끝없는 땅 ── */
function h(a,b,s){var n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(s|0,2147483647-s*97);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
var RG=1300,TL=140,SG=620,RD=840,zc={};
function zone(x,y){
  var cx=Math.floor(x/RG),cy=Math.floor(y/RG),b=1e18,z="grass";
  for(var i=cx-1;i<=cx+1;i++)for(var j=cy-1;j<=cy+1;j++){var k=i+","+j,c=zc[k]||(zc[k]=[(i+.2+.6*h(i,j,1))*RG,(j+.2+.6*h(i,j,2))*RG,ZK[Math.floor(h(i,j,3)*5)]]),d=(c[0]-x)*(c[0]-x)+(c[1]-y)*(c[1]-y);if(d<b){b=d;z=c[2]}}
  return z}
function stopAt(i,j){return {x:(Math.round((i+.5)*SG/RD))*RD+70+h(i,j,5)*0,y:(j+.25+.5*h(i,j,6))*SG,n:Math.floor(h(i,j,7)*24),k:i+","+j}}
/* 장식 그림 */
function im(s){var i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="200" viewBox="0 0 80 100"><g stroke="#3b2478" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+s+'</g></svg>');return i}
var SH='<ellipse cx="40" cy="94" rx="24" ry="5" fill="#1b0f45" opacity=".28" stroke="none"/>';
var DC={
 grass:[im(SH+'<path d="M35 66H45V94H35Z" fill="#a4703f"/><circle cx="40" cy="42" r="28" fill="#4aa86b"/><circle cx="32" cy="33" r="9" fill="#8fe0a4" stroke="none" opacity=".7"/>'),im(SH+'<path d="M36 78H44V94H36Z" fill="#a4703f"/><path d="M40 8L62 46H52L68 78H12L28 46H18Z" fill="#3f9a66"/>'),im('<g stroke-width="2.4"><path d="M30 94V74M52 94V80" stroke="#2f855a"/><circle cx="30" cy="70" r="8" fill="#f9a8d4"/><circle cx="52" cy="77" r="7" fill="#fde68a"/><circle cx="30" cy="70" r="2.6" fill="#fff"/><circle cx="52" cy="77" r="2.4" fill="#fff"/></g>')],
 fire:[im(SH+'<path d="M10 94L30 42H50L70 94Z" fill="#8d4a50"/><path d="M30 42H50L56 58Q50 66 46 56Q42 70 36 58Q30 66 25 56Z" fill="#fbbf24"/>'),im(SH+'<path d="M16 94L22 66L42 58L62 70L66 94Z" fill="#b36a5e"/><path d="M24 70L42 62L48 74" fill="none" stroke="#f0a58c"/>'),im(SH+'<path d="M40 30C56 48 58 62 54 76Q50 90 40 90Q30 90 26 76Q24 64 32 56Q36 46 40 30Z" fill="#fb923c"/><path d="M40 60Q48 72 46 80Q40 88 34 80Q32 72 40 60Z" fill="#fef08a" stroke="none"/><path d="M22 94L58 84M58 94L22 84" stroke="#7c4a2d" stroke-width="6"/>')],
 water:[im('<ellipse cx="40" cy="84" rx="28" ry="10" fill="#5cc98a"/><path d="M40 84L64 78" stroke="#2f855a"/><path d="M40 78Q24 66 32 56Q40 60 40 70Q42 58 50 56Q56 68 40 78Z" fill="#fbcfe8"/>'),im('<g fill="#fda4af"><path d="M36 94V64Q22 62 22 44M36 70Q38 50 36 34M40 80Q58 76 58 54" fill="none" stroke="#3b2478" stroke-width="13"/><path d="M36 94V64Q22 62 22 44M36 70Q38 50 36 34M40 80Q58 76 58 54" fill="none" stroke="#fb8fa5" stroke-width="7"/></g>'),im('<g fill="none" stroke="#e0f2fe" stroke-width="4" opacity=".8"><path d="M8 84Q18 74 28 84T48 84T68 84"/><path d="M24 94Q34 86 44 94T62 94"/></g>')],
 elec:[im(SH+'<path d="M16 94V22H64V94Z" fill="#4b48a8"/><path d="M12 22H68L62 12H18Z" fill="#8b88ea"/><g fill="#fde047" stroke="none"><path d="M24 32h9v9h-9zM47 32h9v9h-9zM24 50h9v9h-9zM47 68h9v9h-9z"/></g><g fill="#67e8f9" stroke="none"><path d="M47 50h9v9h-9zM24 68h9v9h-9z"/></g>'),im(SH+'<path d="M38 94V34H42V94Z" fill="#cbd5e1"/><circle cx="40" cy="24" r="12" fill="#fef08a"/>'),im(SH+'<path d="M20 94V48H60V94Z" fill="#c2569c"/><path d="M14 48Q40 26 66 48Z" fill="#f9a8d4"/><path d="M32 94V72H48V94Z" fill="#4c1d95"/><path d="M26 56h28v8h-28z" fill="#67e8f9"/>')],
 star:[im(SH+'<path d="M40 16L56 44L48 94H32L24 44Z" fill="#c4b5fd"/><path d="M40 16V94M24 44H56" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>'),im(SH+'<path d="M40 38l8 17 18 2-13 13 3 19-16-9-16 9 3-19-13-13 18-2z" fill="#fde68a"/>'),im(SH+'<path d="M36 94Q38 76 36 62H44Q42 76 44 94Z" fill="#e9d5ff"/><path d="M8 58Q12 24 40 24Q68 24 72 58Q40 68 8 58Z" fill="#f0abfc"/><circle cx="28" cy="42" r="5" fill="#fff" stroke="none"/><circle cx="50" cy="38" r="6" fill="#fff" stroke="none"/>')]
};
var STOP='<svg viewBox="0 0 120 134" aria-hidden="true"><ellipse cx="60" cy="126" rx="34" ry="7" fill="#1b0f45" opacity=".35"/><path d="M50 122L55 76H65L70 122Z" fill="#c4b5fd" stroke="#3b2478" stroke-width="4" stroke-linejoin="round"/><ellipse cx="60" cy="122" rx="24" ry="7" fill="#8b5cf6" stroke="#3b2478" stroke-width="4"/><g class="spin"><circle cx="60" cy="44" r="36" fill="#38bdf8" stroke="#3b2478" stroke-width="4"/><path d="M60 14l9 20 22 3-16 15 4 22-19-11-19 11 4-22-16-15 22-3z" fill="#fde047" stroke="#3b2478" stroke-width="4" stroke-linejoin="round"/></g></svg>';
/* ── 화면 틀 ── */
box.innerHTML='<div class="gm" id="gm"><canvas></canvas><div class="gm-l"></div><div class="gm-ring"><i></i></div><div class="gm-me"><div></div></div>'+
 '<div class="gm-top"><div class="gm-pill" id="gmZone"></div><div class="gm-pill" id="gmBag"></div><div class="gm-pill" id="gmCoin"></div><button class="gm-pill gm-q" id="gmQ" hidden></button></div>'+
 '<div class="gm-joy" id="gmJoy" aria-label="걷기 조이스틱"><i></i></div><div class="gm-bot"><button class="gm-btn g" id="gmSnd" aria-label="소리"></button><button class="gm-btn g" id="gmHelp">❔ 놀이 방법</button><button class="gm-btn g" id="gmGps">🚶 진짜로 걷기</button><button class="gm-btn" id="gmDex">📖 도감</button></div><div class="gm-msg" id="gmMsg" hidden></div></div>';
var gm=$("gm"),cv=gm.querySelector("canvas"),cx=cv.getContext("2d"),lay=gm.querySelector(".gm-l"),me=gm.querySelector(".gm-me"),ring=gm.querySelector(".gm-ring"),w=0,H=0,HY=0,PY=0,D=430;
function size(){var r=gm.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;w=r.width;H=r.height;HY=H*.13;PY=H*.66;cv.width=w*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);me.style.left=ring.style.left=w/2+"px";me.style.top=ring.style.top=PY+"px"}
/* 세상 → 화면. y가 작을수록 먼 북쪽 */
function pj(x,y){var z=D+(G.y-y),s=D/Math.max(z,40);return [w/2+(x-G.x)*s,HY+(PY-HY)*s,s]}
function unpj(px,py){var s=(py-HY)/(PY-HY);if(s<.2)s=.2;return [G.x+(px-w/2)/s,G.y-(D/s-D)]}
function quad(x0,y0,x1,y1,f){var a=pj(x0,y0),b=pj(x1,y0),c=pj(x1,y1),d=pj(x0,y1);cx.fillStyle=f;cx.beginPath();cx.moveTo(a[0]-.6,a[1]-.6);cx.lineTo(b[0]+.6,b[1]-.6);cx.lineTo(c[0]+.6,c[1]+.6);cx.lineTo(d[0]-.6,d[1]+.6);cx.fill()}
var FAR=1500,SI={};
function starImg(n){var i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(Y.star(n,240).replace("<svg ","<svg xmlns=\"http://www.w3.org/2000/svg\" "));return i}
function draw(){
  var fy=pj(0,G.y-FAR)[1],g=cx.createLinearGradient(0,0,0,fy),q0;g.addColorStop(0,"#3b2a86");g.addColorStop(.55,"#f0a3cf");g.addColorStop(1,"#ffe3c2");cx.fillStyle=g;cx.fillRect(0,0,w,H);
  [[.09,"#d98fce",.05,190],[.055,"#c9a0e6",.12,130]].forEach(function(L,n){cx.fillStyle=L[1];cx.beginPath();cx.moveTo(0,fy+2);for(var x=0;x<=w+12;x+=12){q0=(x+G.x*L[2])/L[3];cx.lineTo(x,fy-H*L[0]*(.55+.3*Math.sin(q0+n)+.15*Math.sin(q0*2.3+n*4)))}cx.lineTo(w,fy+2);cx.fill()});
  var sn=ME&&ME.story?ME.story.end?5:Math.max(0,ME.story.ch-1):0,si=SI[sn]||(SI[sn]=starImg(sn)),sz=Math.min(H*.17,120)*(w<700?.62:1)*(ME&&ME.story&&ME.story.end?1.25:1),sx=w*.8,sy=w<700?fy-sz*.62:Math.max(sz*.6+14,fy*.5);
  if(si.complete){cx.save();if(sn){cx.shadowColor="#fff6c2";cx.shadowBlur=ME.story.end?46:sn*5}cx.drawImage(si,sx-sz/2,sy-sz/2,sz,sz);cx.restore()}
  var near=G.y+D-D*(PY-HY)/(H-HY)+TL,j0=Math.floor((G.y-FAR)/TL),j1=Math.ceil(near/TL),i,j,dc=[];
  for(j=j0;j<=j1;j++){
    var y0=j*TL,s=D/Math.max(D+G.y-y0,60),hw=w/2/s+TL,i0=Math.floor((G.x-hw)/TL),i1=Math.ceil((G.x+hw)/TL),run=null,rs=0;
    for(i=i0;i<=i1+1;i++){ /* 같은 색은 이어서 한 번에 */
      var z=i<=i1?zone((i+.5)*TL,(j+.5)*TL):null;
      if(z!==run){if(run)quad(rs*TL,Math.max(y0,G.y-FAR),i*TL,Math.min(y0+TL,near+60),ZN[run][1][j&1]);run=z;rs=i}
      if(z){var q=h(i,j,11);if(q<.2){var ax=(i+.25+.5*h(i,j,12))*TL,ay=(j+.25+.5*h(i,j,13))*TL,rx=((ax%RD)+RD)%RD,ry=((ay%RD)+RD)%RD;if(rx>95&&rx<RD-50&&ry>80&&ry<RD-40)dc.push([ax,ay,DC[z][Math.floor(q*15)]])}}
    }
  }
  /* 길 */
  var half=w/2/(D/(D+FAR))+RD;
  for(i=Math.floor((G.x-half)/RD);i<=(G.x+half)/RD;i++){quad(i*RD-24,G.y-FAR,i*RD+24,near+60,"#efe6ff");quad(i*RD-2.5,G.y-FAR,i*RD+2.5,near+60,"#c9b6f2")}
  for(j=Math.floor((G.y-FAR)/RD);j<=near/RD;j++){var ry0=Math.max(j*RD-24,G.y-FAR),ry1=Math.min(j*RD+24,near+60);if(ry1>ry0)quad(G.x-half,ry0,G.x+half,ry1,"#efe6ff")}
  dc.sort(function(a,b){return a[1]-b[1]});
  dc.forEach(function(d){var p=pj(d[0],d[1]),s=p[2]*1.05;if(p[2]>2.3||!d[2].complete)return;cx.globalAlpha=d[1]>G.y+20?.55:1;cx.drawImage(d[2],p[0]-40*s*1.3,p[1]-94*s*1.3,80*s*1.3,100*s*1.3)});cx.globalAlpha=1;
  g=cx.createLinearGradient(0,fy-4,0,fy+H*.17);g.addColorStop(0,"#ffe3c2");g.addColorStop(1,"#ffe3c200");cx.fillStyle=g;cx.fillRect(0,fy-4,w,H*.17+4);
}
function put(e,x,y,base){var p=pj(x,y),s=p[2],far=G.y-y>FAR-150||p[1]>H+150||p[0]<-120||p[0]>w+120||s>2.6;e.style.display=far?"none":"";if(far)return;e.style.transform="translate("+p[0].toFixed(1)+"px,"+p[1].toFixed(1)+"px) scale("+(s*base).toFixed(3)+")";e.style.zIndex=Math.round(p[1])}
function mk(cls,html,fn){var e=document.createElement("div");e.className="gm-e "+cls;e.innerHTML=html;e.firstChild.onclick=fn;lay.appendChild(e);return e}
/* ── 정거장 ── */
function stops(){
  var seen={},ci=Math.floor(G.x/SG),cj=Math.floor(G.y/SG);
  for(var i=ci-2;i<=ci+2;i++)for(var j=cj-3;j<=cj+1;j++){if(h(i,j,8)<.35&&!(i===0&&j===-1))continue;(function(s){
    seen[s.k]=1;var o=G.stops[s.k];if(!o){o=G.stops[s.k]=s;o.el=mk("stop",'<button aria-label="별똥 정거장">'+STOP+'</button>',function(){head(o,"stop")})}
    o.el.classList.toggle("off",(G.cool[o.n]||0)>Date.now());put(o.el,o.x,o.y,.95)})(stopAt(i,j))}
  for(var k in G.stops)if(!seen[k]){G.stops[k].el.remove();delete G.stops[k]}
}
async function spin(o){
  if(G.busy)return;var left=(G.cool[o.n]||0)-Date.now();if(left>0)return X.toast("⭐ 이 정거장은 "+Math.ceil(left/60000)+"분 뒤에 다시 받을 수 있어요");
  G.busy=true;try{var j=await api("/api/go/stop",{n:o.n});G.cool[o.n]=Date.now()+j.wait;G.bag=j.bag;hud();SD.stop();
    X.toast("⭐ 별똥 정거장! "+[["orb","별구슬"],["great","은하구슬"],["rainbow","무지개구슬"],["berry","달콤 열매"]].filter(function(a){return j.got[a[0]]}).map(function(a){return a[1]+" +"+j.got[a[0]]}).join(" · "),3200)}catch(e){X.toast("❌ "+e.message)}G.busy=false;story()}
/* ── 야생 친구 ── */
function place(s){var a=Math.random()*Math.PI*1.5-Math.PI*1.250,d=300+Math.random()*560;s.x=G.x+Math.cos(a)*d;s.y=G.y+Math.sin(a)*d}
async function look(){
  if(!on()||G.enc)return;G.look=Date.now();
  try{
    var j=await api("/api/go/look",{zone:zone(G.x,G.y)}),ids={};G.old=false;msg();G.bag=j.bag;G.dex=ME.dex;G.cool={};Object.keys(j.stops).forEach(function(n){G.cool[n]=Date.now()+j.stops[n]});
    j.list.forEach(function(s){ids[s.id]=1;if(G.sp[s.id]||!W.by[s.mid])return;var o=G.sp[s.id]=s;place(o);
      o.el=mk("sp"+(s.shiny?" shy":""),'<button aria-label="'+esc(W.by[s.mid].name)+'">'+W.svg(W.by[s.mid],0)+(s.shiny?'<span class="gm-tag">✨ 색다른!</span>':"")+'</button>',function(){head(o,"sp")})});
    for(var k in G.sp)if(!ids[k])drop(k);hud();
  }catch(e){if(e.status===404){G.old=true;msg("<b>🛠️ 탐험 서버를 준비하고 있어요</b><br>서버가 새 버전으로 바뀌면 바로 떠날 수 있어요!")}else if(!G.bag)msg("<b>😴 서버를 깨우는 중이에요…</b><br>잠시만 기다려 주세요")}
}
function drop(k){var o=G.sp[k];if(o){o.el.remove();delete G.sp[k];if(G.go&&G.go.o===o)G.go=null}}
function head(o,t){G.go={o:o,t:t};G.tx=null;arrive()}
function arrive(){var g=G.go;if(!g||G.enc)return;if(Math.hypot(g.o.x-G.x,g.o.y-G.y)<(g.t==="sp"?210:190)){G.go=null;if(g.t==="sp")meet(g.o);else if(g.t==="gd")guard();else spin(g.o)}}
/* ── 위쪽 정보 ── */
function hud(){
  var b=G.bag||{orb:"…",great:"…",berry:"…",rainbow:0};
  $("gmBag").innerHTML='<span>'+ball("orb")+b.orb+'</span><span>'+ball("great")+b.great+'</span>'+(b.rainbow?'<span>'+ball("rainbow")+b.rainbow+'</span>':"")+'<span>'+BERRY+b.berry+'</span>';
  $("gmCoin").textContent=(ME&&ME.story&&ME.story.end?"🌟 별빛 영웅 · ":"")+"✦ "+(ME?ME.coins:0);quest();
  $("gmDex").textContent="📖 도감 "+Object.keys(G.dex).length+" / "+W.list.length;
}
var zl="";function zoneHud(){var z=zone(G.x,G.y);if(z!==zl){zl=z;$("gmZone").innerHTML=X.btTy(z)+ZN[z][0]}}
function msg(t){var m=$("gmMsg");m.hidden=!t;if(t)m.innerHTML="<div>"+t+"</div>"}
/* ── 움직이기 ── */
function on(){return G.play&&!document.hidden&&!G.talk}
function tick(t){
  if(!on()||G.enc){G.raf=0;return}
  var dt=Math.min(.05,(t-G.t)/1000||.016);G.t=t;
  var kx=(G.key.r?1:0)-(G.key.l?1:0)+G.jx,ky=(G.key.d?1:0)-(G.key.u?1:0)+G.jy,sp=290,mv=false;
  if(kx||ky){G.tx=null;G.go=null;var l=Math.max(1,Math.hypot(kx,ky));G.x+=kx/l*sp*dt;G.y+=ky/l*sp*dt;mv=true;if(Math.abs(kx)>.1)G.face=kx<0?1:0}
  else{var tx=G.go?G.go.o.x:G.tx,ty=G.go?G.go.o.y:G.ty;if(tx!=null){var dx=tx-G.x,dy=ty-G.y,q=Math.hypot(dx,dy);if(q<6)G.tx=null;else{var st=Math.min(q,sp*dt);G.x+=dx/q*st;G.y+=dy/q*st;mv=true;if(Math.abs(dx)>8)G.face=dx<0?1:0}arrive()}}
  if(G.enc){G.raf=0;return}
  me.classList.toggle("walk",mv&&!reduce);me.classList.toggle("l",!!G.face);
  for(var k in G.sp){var o=G.sp[k];if(Math.hypot(o.x-G.x,o.y-G.y)>1500)place(o);put(o.el,o.x,o.y,1)}
  if(G.gd)put(G.gd.el,G.gd.x,G.gd.y,1.25);stops();draw();zoneHud();
  if(Date.now()-G.look>8000)look();
  if(t-(G.sv||0)>3000){G.sv=t;try{localStorage.setItem("ks_go_pos",Math.round(G.x)+","+Math.round(G.y))}catch(e){}}
  G.raf=requestAnimationFrame(tick);
}
function meArt(){var m=X.mascotOf(X.masId());if(!m)return;var k=m.id+X.myStage()+shiny(m.id);if(me.dataset.k!==k){me.dataset.k=k;me.firstChild.innerHTML=X.mascotSVG(m);me.firstChild.className=shiny(m.id)?"shy":"";}}
function shiny(id){var d=G.dex[id];return !!(d&&d[2])}
function start(){
  if(!G.play)return;size();meArt();hud();if(!G.raf&&!G.enc&&!document.hidden){G.t=performance.now();G.raf=requestAnimationFrame(tick)}
}
try{var ps=(localStorage.getItem("ks_go_pos")||"").split(",").map(Number);if(isFinite(ps[0])&&isFinite(ps[1])&&ps.length===2){G.x=ps[0];G.y=ps[1]}else{G.x=0;G.y=0}}catch(e){}
gm.addEventListener("pointerdown",function(e){if(e.target!==cv)return;var r=gm.getBoundingClientRect(),p=unpj(e.clientX-r.left,e.clientY-r.top);G.go=null;G.tx=p[0];G.ty=p[1]});
(function(){var J=$("gmJoy"),i=J.firstChild,id=null;function mv(e){var r=J.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/45,y=(e.clientY-r.top-r.height/2)/45,l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;G.jx=Math.hypot(x,y)<.15?0:x;G.jy=Math.hypot(x,y)<.15?0:y;i.style.transform="translate("+x*36+"px,"+y*36+"px)"}
 J.addEventListener("pointerdown",function(e){id=e.pointerId;J.setPointerCapture(id);mv(e)});J.addEventListener("pointermove",function(e){if(e.pointerId===id)mv(e)});
 function up(){id=null;G.jx=G.jy=0;i.style.transform=""}J.addEventListener("pointerup",up);J.addEventListener("pointercancel",up)})();
var KM={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
addEventListener("keydown",function(e){if(!G.play||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName)||$("dlg").classList.contains("show"))return;if(G.talk)return;if(G.enc){if(e.key==="Escape")G.enc.run();return}var k=KM[e.code];if(k){G.key[k]=1;e.preventDefault()}});
addEventListener("keyup",function(e){var k=KM[e.code];if(k)G.key[k]=0});addEventListener("blur",function(){G.key={}});
/* ── 진짜로 걷기 (GPS). 위치는 이 기기 안에서만 쓰고 서버로 보내지 않아요 ── */
function gpsOff(){if(G.gps){navigator.geolocation.clearWatch(G.gps);G.gps=0;G.fix=null;var b=$("gmGps");b.classList.remove("on");b.textContent="🚶 진짜로 걷기"}}
$("gmGps").onclick=async function(){
  if(G.gps){gpsOff();return X.toast("진짜로 걷기를 껐어요")}
  if(!navigator.geolocation)return X.toast("이 기기에서는 위치를 쓸 수 없어요");
  if(!(await X.ask("🚶 진짜로 걷기를 켤까요?","밖에서 걸으면 지도에서도 같이 걸어요. 위치는 이 기기 안에서만 쓰고 어디에도 보내지 않아요. 걸을 때는 화면 대신 앞을 보고, 찻길 근처에서는 하지 말고, 어린이는 꼭 어른과 함께해요!")))return;
  var b=$("gmGps");b.classList.add("on");b.textContent="🛰️ 위치 찾는 중…";
  G.gps=navigator.geolocation.watchPosition(function(p){
    if(!G.gps)return;b.textContent="🟢 걷는 중 (끄기)";var c=p.coords;if(c.accuracy>45)return;
    var f=G.fix;if(!f){G.fix=c;return}
    var my=(c.latitude-f.latitude)*111320,mx=(c.longitude-f.longitude)*111320*Math.cos(c.latitude*Math.PI/180),d=Math.hypot(mx,my);
    if(d<4)return;G.fix=c;if(d>120)return; /* 작은 흔들림과 갑작스런 튐은 무시 */
    var bx=G.tx==null?G.x:G.tx,by=G.tx==null?G.y:G.ty;G.go=null;G.tx=bx+mx*14;G.ty=by-my*14;
  },function(e){if(e.code===1){gpsOff();X.toast("위치 권한이 꺼져 있어요. 조이스틱으로 걸어 봐요!")}else if(G.gps)b.textContent="🛰️ 신호 찾는 중… (끄기)"},{enableHighAccuracy:true,maximumAge:3000});
};
/* ───────── 만남: 구슬을 위로 밀어 던져요 ───────── */
var SKY={fire:["#7c2d5c","#fda476","#c9604c"],water:["#1e3a8a","#7dd3fc","#3b94c9"],grass:["#1e6b7a","#a7f3d0","#4fa56e"],elec:["#1e1b4b","#8b5cf6","#5957b8"],star:["#1e1145","#c084fc","#7f50b8"]};
function rt(r){return '<span class="rr rr'+r+'">'+W.RAR[r]+'</span>'}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
function meet(s){
  var m=W.by[s.mid],k=SKY[zone(s.x,s.y)],el=document.createElement("div"),b="orb",busy=false,done=false,t0=performance.now(),rf=0,drag=null,B={x:0,y:0},ringR=1,berry=false;
  if(!(G.bag&&G.bag.orb>0))b=G.bag&&G.bag.great>0?"great":G.bag&&G.bag.rainbow>0?"rainbow":"orb";
  el.className="gx";el.innerHTML='<div class="gx-sky" style="background:linear-gradient('+k[0]+','+k[1]+')"></div><div class="gx-gr" style="background:linear-gradient('+k[2]+','+k[0]+')"></div>'+
   '<button class="gm-btn g gx-run">← 다음에</button><div class="gx-h"><div><b>'+(s.shiny?"✨ ":"")+esc(m.name)+'</b> Lv.'+s.lv+'<small>'+X.btTy(m.type)+' '+rt(m.rar)+' '+(G.dex[m.id]?"도감에 있어요":"🆕 처음 만난 친구!")+'</small></div></div>'+
   '<div class="gx-m'+(s.shiny?" shy":"")+'"><div>'+W.svg(m,0)+'</div></div><div class="gx-r0"></div><div class="gx-r"></div><div class="gx-say" aria-live="polite">구슬을 위로 휙! 밀어 던져요</div><div class="gx-b"></div>'+
   '<div class="gx-f"><div class="gx-balls"></div><button class="gm-btn" data-th>🎯 던지기</button></div>';
  document.body.appendChild(el);document.body.style.overflow="hidden";
  var mm=el.querySelector(".gx-m"),r0=el.querySelector(".gx-r0"),r1=el.querySelector(".gx-r"),bl=el.querySelector(".gx-b"),say=el.querySelector(".gx-say"),bs=el.querySelector(".gx-balls"),off=0;
  function home(){return {x:innerWidth/2,y:innerHeight-150}}
  function setB(x,y,sc,ro){B.x=x;B.y=y;bl.style.transform="translate("+x+"px,"+y+"px) scale("+(sc||1)+") rotate("+(ro||0)+"deg)"}
  function tgt(){var q=mm.offsetWidth;return {x:innerWidth/2+off,y:mm.offsetTop-q*.17,r:q*.42}}
  function bag(){
    bs.innerHTML=["orb","great","rainbow"].map(function(x){return '<button data-b="'+x+'" class="'+(x===b?"on":"")+'"'+(G.bag[x]>0?"":" disabled")+' title="'+BN[x]+'">'+ball(x)+G.bag[x]+'</button>'}).join("")+'<button data-berry'+(G.bag.berry>0&&!berry?"":" disabled")+' title="달콤 열매: 더 잘 잡혀요">'+BERRY+G.bag.berry+'</button>';
    bl.innerHTML=ball(b);bl.style.visibility=G.bag[b]>0?"":"hidden";if(!(G.bag.orb+G.bag.great+G.bag.rainbow))say.textContent="구슬이 없어요! 별똥 정거장에 들러요 ⭐"}
  function loop(t){
    if(done)return;var c=((t-t0)/1900)%1;ringR=1-c*.8;if(!reduce&&!busy)off=Math.sin((t-t0)/900)*m.rar*Math.min(26,innerWidth*.035);
    mm.style.left="calc(50% + "+off+"px)";var g=tgt();r0.style.cssText="left:"+g.x+"px;top:"+g.y+"px;width:"+g.r*2+"px;height:"+g.r*2+"px";
    r1.style.cssText="left:"+g.x+"px;top:"+g.y+"px;width:"+g.r*2*ringR+"px;height:"+g.r*2*ringR+"px;border-color:"+(ringR<.45?"#fb7185":ringR<.72?"#fde047":"#4ade80");
    r0.style.visibility=r1.style.visibility=busy?"hidden":"";rf=requestAnimationFrame(loop)}
  function end(){if(!el.isConnected)return;done=true;cancelAnimationFrame(rf);el.remove();document.body.style.overflow="";removeEventListener("resize",rs);G.enc=null;G.look=0;G.key={};G.tx=null;hud();start();story()}
  function rs(){if(!busy){var p=home();setB(p.x,p.y)}}
  function fly(x1,y1,sc){var x0=B.x,y0=B.y,T=620,s0=performance.now(),peak=Math.min(y0,y1)-innerHeight*.13;return new Promise(function(ok){(function f(t){var q=Math.min(1,Math.max(0,(t-s0)/T)),u=1-q,cy=2*peak-(y0+y1)/2;setB(x0+(x1-x0)*q,u*u*y0+2*u*q*cy+q*q*y1,1+(sc-1)*q,q*540);q<1?requestAnimationFrame(f):ok()})(s0)})}
  function burst(x,y,n){if(reduce)return;for(var i=0;i<n;i++){var p=document.createElement("i");p.className="gx-p";p.style.cssText="left:"+x+"px;top:"+y+"px;background:"+["#fde047","#f9a8d4","#7dd3fc","#fff"][i%4];el.appendChild(p);var a=Math.random()*6.283,d=60+Math.random()*130;p.animate([{transform:"scale(1)",opacity:1},{transform:"translate("+Math.cos(a)*d+"px,"+Math.sin(a)*d+"px) scale(.2)",opacity:0}],{duration:800,easing:"ease-out",fill:"forwards"}).onfinish=function(){this.effect.target.remove()}}}
  /* aim: 옆으로 벗어난 정도(px), pow: 1이 딱 좋은 세기 */
  async function toss(aim,pow){
    if(busy||done)return;if(!(G.bag[b]>0)){say.textContent="구슬이 없어요! 별똥 정거장에 들러요 ⭐";return}
    busy=true;SD.toss();say.textContent="";var g=tgt(),lx=g.x+aim,ly=pow<.4?g.y+(g.r*1.9):pow>2.2?g.y-g.r*2.2:g.y,hit=Math.abs(aim)<g.r&&pow>=.4&&pow<=2.2,q=0;
    if(hit){q=1;if(Math.abs(aim)<g.r*Math.max(ringR,.3))q=ringR<.45?3:ringR<.72?2:1}
    var rq=api("/api/go/throw",{id:s.id,ball:b,q:q}).then(function(j){return j},function(e){return {err:e}});
    await fly(lx,ly,hit?.55:.42);
    var j;if(hit){say.textContent=["","","좋아요!","최고예요!!"][q];SD.hit();burst(lx,ly,q*7);mm.classList.add("in")}
    j=await rq;
    if(!el.isConnected)return;
    if(j.err){X.toast("❌ "+j.err.message);if(j.err.status===404)drop(s.id);if(j.err.status!==429)return end();mm.classList.remove("in");busy=false;rs();return}
    G.bag=j.bag;
    if(!j.hit){say.textContent=pow<.4?"너무 약했어요! 더 세게 휙!":pow>2.2?"너무 셌어요!":"아깝다, 빗나갔어요!";await wait(650)}
    else{
      berry=false;await wait(250);var gy=innerHeight*.58;await fly(B.x,gy,.7);
      for(var i=0;i<j.shakes&&el.isConnected;i++){await wait(330);SD.shake();if(bl.animate){var bt=bl.style.transform;await bl.animate([{transform:bt},{transform:bt+" rotate(-24deg)"},{transform:bt+" rotate(24deg)"},{transform:bt}],{duration:420}).finished}say.textContent="·".repeat(i+1)}
      await wait(350);if(!el.isConnected)return;
      if(j.caught)return caught(j);
      burst(B.x,B.y,12);SD.out();mm.classList.remove("in");
      if(j.fled){say.textContent=jo(m.name,"이","가")+" 달아났어요… 다음에 또 만나요!";drop(s.id);mm.style.transition="transform .8s";mm.style.transform="translateX(120vw)";await wait(1500);return end()}
      say.textContent=["앗, 바로 튀어나왔어요!","아깝다! 조금만 더!","거의 잡았는데!"][j.shakes]||"튀어나왔어요!";await wait(500)}
    busy=false;t0=performance.now();bag();rs();
  }
  function caught(j){
    drop(s.id);G.dex=ME.dex;SD.win();
    var o=document.createElement("div");o.className="gx-res";o.innerHTML='<div><h3>🎉 '+esc(jo(m.name,"을","를"))+' 잡았어요!</h3><div class="'+(j.shiny?"shy":"")+'">'+W.svg(m,0)+'</div><div>'+X.btTy(m.type)+' '+rt(m.rar)+' Lv.'+j.lv+(j.shiny?" ✨ 색다른 친구!":"")+'</div><div>'+esc(m.trait)+'</div><b>'+(j.first?"📖 도감에 새로 등록! 스타더스트 +"+j.coins:"💗 이미 아는 사이! 이 친구 호감도 +"+j.bond)+'</b><div class="btns"><button class="go" data-ok>계속 탐험하기</button>'+(X.masId()!==m.id?'<button class="ghost" data-main>🐾 내 마스코트로!</button>':"")+'</div></div>';
    el.appendChild(o);burst(innerWidth/2,innerHeight*.4,28);o.querySelector("[data-ok]").onclick=end;var mb=o.querySelector("[data-main]");if(mb)mb.onclick=async function(){mb.disabled=true;if(await setMain(m.id))end();else mb.disabled=false};o.querySelector("[data-ok]").focus()}
  G.enc={run:function(){if(!busy||el.querySelector(".gx-res"))end()}};
  el.querySelector(".gx-run").onclick=G.enc.run;
  el.querySelector("[data-th]").onclick=function(){toss(0,1)};
  bs.onclick=async function(e){var t=e.target.closest("button");if(!t||busy)return;if(t.dataset.b){b=t.dataset.b;return bag()}
    busy=true;try{var j=await api("/api/go/berry",{id:s.id});G.bag=j.bag;berry=true;say.textContent="냠냠! 기분이 좋아졌어요 💗"}catch(er){X.toast("❌ "+er.message);if(er.status===404){drop(s.id);return end()}}busy=false;bag()};
  bl.addEventListener("pointerdown",function(e){if(busy)return;bl.setPointerCapture(e.pointerId);drag=[[e.clientX,e.clientY,performance.now()]];e.preventDefault()});
  bl.addEventListener("pointermove",function(e){if(!drag||busy)return;drag.push([e.clientX,e.clientY,performance.now()]);setB(e.clientX,e.clientY)});
  function up(e){if(!drag||busy){drag=null;return}var n=performance.now(),l=[e.clientX,e.clientY,n],a=drag.filter(function(p){return n-p[2]<140})[0]||drag[drag.length-1];drag=null;var dx=l[0]-a[0],dy=l[1]-a[1],dt=Math.max(16,n-a[2]),v=-dy/dt;
    if(-dy<18||v<.12){rs();return}
    var g=tgt(),aim=l[0]+dx/-dy*Math.max(0,l[1]-g.y)-g.x;toss(Math.max(-innerWidth*.5,Math.min(innerWidth*.5,aim)),v/(innerHeight*.0016))}
  bl.addEventListener("pointerup",up);bl.addEventListener("pointercancel",function(){drag=null;rs()});
  addEventListener("resize",rs);bag();rs();SD.meet();rf=requestAnimationFrame(loop);
}
/* ───────── 이야기: 대사는 story.js, 진행은 서버 ───────── */
function zoneNear(z){ /* 가장 가까운 그 지역의 한가운데 */
  if(!z)return null;var b=null,bd=1e18,cx0=Math.floor(G.x/RG),cy0=Math.floor(G.y/RG);zone(G.x,G.y);
  for(var i=cx0-7;i<=cx0+7;i++)for(var j=cy0-7;j<=cy0+7;j++){if(ZK[Math.floor(h(i,j,3)*5)]!==z)continue;var x=(i+.2+.6*h(i,j,1))*RG,y=(j+.2+.6*h(i,j,2))*RG,d=Math.hypot(x-G.x,y-G.y);if(d<bd){bd=d;b={x:x,y:y}}}
  return b}
var QN={catch:"야생 친구 잡기",stop:"별똥 정거장 들르기",nice:"‘좋아요’ 이상으로 맞히기",fire:"🔥 불꽃 친구 잡기",water:"💧 물 친구 잡기",grass:"🌿 풀 친구 잡기",elec:"⚡ 번개 친구 잡기",star:"⭐ 별 친구 잡기"};
function gdOff(){if(G.gd){G.gd.el.remove();G.gd=null;if(G.go&&G.go.t==="gd")G.go=null}}
function quest(){
  var q=$("gmQ"),s=ME&&ME.story;if(!s||!Y||(!s.on&&!s.end)){q.hidden=true;gdOff();return}
  q.hidden=false;if(s.end){gdOff();q.innerHTML="<b>📜 별빛 이야기</b>";return}
  var c=Y.CH[s.ch];
  if(s.guard){if(!G.gd){var p=zoneNear(s.zone);if(p){G.gd=p;p.el=mk("gd",'<button aria-label="수호자">'+W.svg(W.by[c.g],0)+'<span class="gm-tag">❗ 수호자</span></button>',function(){head(G.gd,"gd")})}}}else gdOff();
  q.innerHTML="<b>📜 "+(s.ch?s.ch+"장 ":"")+esc(c.t)+"</b>"+(s.guard?"<span>👉 "+ZN[s.zone][0]+"의 수호자에게 가기</span>":s.m.map(function(m){return "<span"+(m[2]>=m[1]?' class="ok">✅ ':">▫️ ")+QN[m[0]]+" "+m[2]+"/"+m[1]+"</span>"}).join(""));
}
$("gmQ").onclick=function(){if(ME.story.guard&&G.gd){X.toast("🚶 수호자를 찾아가요!");head(G.gd,"gd")}else book()};
/* 이야기 책: 진행 상황과 지난 이야기 다시 보기 */
function book(){
  var s=ME.story,z=!s.end&&s.on&&!s.guard&&s.zone&&zone(G.x,G.y)!==s.zone?s.zone:"";
  X.dialog('<div style="text-align:center">'+Y.star(s.end?5:Math.max(0,s.ch-1),110)+'</div><h3>📜 별빛 이야기</h3><div class="bk-l">'+Y.CH.map(function(c,i){var d=s.end||i<s.ch,now=!s.end&&i===s.ch;return '<div class="'+(d?"d":now?"now":"no")+'"><b>'+(i?i+"장":"처음")+' · '+(d||now?esc(c.t):"???")+'</b>'+(d?'<button class="ghost" data-re="'+i+'">다시 보기</button>':now?"<small>진행 중</small>":"")+(now&&s.on?'<ul>'+s.m.map(function(m){return "<li>"+(m[2]>=m[1]?"✅ ":"▫️ ")+QN[m[0]]+" "+m[2]+"/"+m[1]+"</li>"}).join("")+(c.g?"<li>"+(s.guard?"👉":"🔒")+" 수호자 만나기</li>":"")+"</ul>":"")+"</div>"}).join("")+'</div><div class="btns">'+(z?'<button class="go" id="bkZ">🚶 '+ZN[z][0]+'(으)로 가기</button>':"")+'<button class="ghost" id="bkX">닫기</button></div>');
  $("bkX").onclick=X.closeDlg;if(z)$("bkZ").onclick=function(){X.closeDlg();var p=zoneNear(z);if(p){G.go=null;G.tx=p.x;G.ty=p.y}};
  $("dlgBox").onclick=async function(e){var b=e.target.closest("[data-re]");if(!b)return;var i=+b.dataset.re,c=Y.CH[i];X.closeDlg();if(G.talk||G.enc)return;await talk(c.intro.concat(c.meet||[],c.outro),i);start()};
}
/* 대화 화면. 누르면 다음으로 */
function talk(lines,ch){
  return new Promise(function(ok){
    G.talk=1;G.key={};G.tx=null;G.go=null;G.jx=G.jy=0;
    var c=Y.CH[ch],k=SKY[c.sky],el=document.createElement("div"),i=-1,ty=0,full="",mm=X.mascotOf(X.masId()),mn=X.evoInfo(mm,X.myStage()).name,mst=X.myStage();
    el.className="st";el.style.background="linear-gradient(#0d0730,"+k[0]+" 45%,"+k[1]+")";
    el.innerHTML='<button class="gm-btn g st-skip">건너뛰기 ⏭</button><div class="st-ch"><small>'+(ch?ch+"장":"이야기의 시작")+'</small>'+esc(c.t)+'</div><div class="st-art"></div><button class="st-box"><b></b><p aria-live="polite"></p><i>▼</i></button>';
    document.body.appendChild(el);var art=el.querySelector(".st-art"),nm=el.querySelector(".st-box b"),tx=el.querySelector(".st-box p");
    function fill(t){return esc(t.replace(/\{u\}/g,ME.name).replace(/\{m\}/g,mn)).replace(/\n/g,"<br>")}
    function show(){
      var l=lines[i],w=l[0];nm.textContent=w==="b"?"부엉 박사":w==="m"?mn:w==="g"?W.by[c.g].name:"";nm.style.visibility=w==="n"?"hidden":"";
      if(w!=="n"){art.className="st-art p-"+w;art.innerHTML='<div class="'+(w==="m"&&shiny(mm.id)?"shy":"")+'">'+(w==="b"?Y.owl:w==="m"?X.mascotSVG(mm,mst):W.svg(W.by[c.g],0))+"</div>";sfx([[w==="b"?260:w==="m"?620:480,0,.07],[w==="b"?220:w==="m"?740:560,.07,.08]],"triangle",.06)}
      else if(l[2]){art.className="st-art s-"+l[2];art.innerHTML="<div>"+Y.star(5,230)+"</div>";if(l[2]==="boom")SD.out();else if(l[2]==="join"||l[2]==="whole"&&ch)SD.win()}
      else{art.className="st-art s-n";art.innerHTML="<div>"+(c.g&&!lines.pre?W.svg(W.by[c.g],0):Y.star(Math.max(0,ch-1),170))+"</div>"}
      full=fill(l[1]);clearInterval(ty);var n=0;
      if(reduce){tx.innerHTML=full;ty=0;return}
      var plain=l[1].replace(/\{u\}/g,ME.name).replace(/\{m\}/g,mn);tx.textContent="";ty=setInterval(function(){n+=1;tx.textContent=plain.slice(0,n);if(n>=plain.length){clearInterval(ty);ty=0;tx.innerHTML=full}},28);
    }
    function next(){if(ty){clearInterval(ty);ty=0;tx.innerHTML=full;return}if(++i>=lines.length)return fin();show()}
    function fin(){clearInterval(ty);removeEventListener("keydown",key,true);el.remove();G.talk=0;ok()}
    function key(e){if(e.key==="Enter"||e.key===" "||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();if(!e.repeat)next()}else if(e.key==="Escape")fin()}
    addEventListener("keydown",key,true);el.onclick=function(e){if(e.target.closest(".st-skip"))fin();else next()};next();
  })}
/* 지금 이야기에서 할 차례인 일을 해요: 시작 대사 → (임무) → 끝 대사와 보상 */
async function story(){
  var s=ME&&ME.story;if(!s||!Y||s.end||G.talk||G.enc||G.sb||!G.play)return;var c=Y.CH[s.ch];
  if(s.on&&!s.claim)return;G.sb=1;
  try{
    if(!s.on){var pre=c.intro.slice();pre.pre=1;await talk(pre,s.ch);await api("/api/go/story",{act:"start",ch:s.ch});hud();start();G.sb=0;if(!firstHelp())X.toast("📜 새 임무가 생겼어요! 위쪽 이야기를 확인해요",3200);return}
    await talk(c.outro,s.ch);var j=await api("/api/go/story",{act:"claim",ch:s.ch});G.bag=j.bag;hud();start();
    await prize(s.ch,j);
  }catch(e){X.toast("❌ "+e.message)}
  G.sb=0;hud();start();if(ME.story&&!ME.story.on&&!ME.story.end&&ME.story.ch!==s.ch)story();
}
function prize(ch,j){
  return new Promise(function(ok){SD.win();var e=ME.story.end;X.dialog('<div class="pz">'+Y.star(e?5:ch,130)+'<h3>'+(e?"🌟 큰별이 돌아왔어요!":(ch?ch+"장":"첫 이야기")+" 완료!")+'</h3>'+(ch>=1&&ch<=5?'<p>큰별 조각 '+ch+' / 5</p>':"")+'<p><b>✦ 스타더스트 +'+j.coins+' · 별구슬 +'+j.orb+(j.rainbow?" · 무지개구슬 +"+j.rainbow:"")+'</b></p>'+(e?"<p>이제 "+esc(ME.name)+"님은 <b>별빛 영웅</b>이에요!</p>":"")+'<button class="go" id="pzX">'+(e?"만세!":"다음 이야기")+'</button></div>');$("pzX").onclick=function(){X.closeDlg();ok()}})}
async function guard(){
  var s=ME.story,c=Y.CH[s.ch];if(!s.guard||G.talk||G.enc||G.sb)return;G.sb=1;
  try{if(G.met!==s.ch){await talk(c.meet,s.ch);G.met=s.ch}
    var j=await api("/api/go/story",{act:"guard",ch:s.ch,zone:s.zone});G.bag=j.bag;j.s.x=G.x;j.s.y=G.y;G.sb=0;meet(j.s)}
  catch(e){G.sb=0;X.toast("❌ "+e.message);start()}
}
/* ───────── 메인 마스코트 · 도감 ───────── */
async function setMain(id){
  try{await api("/api/go/main",{id:id});meArt();X.toast("🐾 이제 "+jo(X.evoInfo(X.mascotOf(id),X.myStage()).name,"이","가")+" 내 마스코트예요!");return true}catch(e){X.toast("❌ "+(e.message||"바꾸지 못했어요"));return false}}
function lvOf(id){return X.lvOfBond(id===X.masId()?ME.bond:ME.bonds[id])}
var dt="all";
function dex(){
  var c=Object.keys(G.dex).length,cur=X.masId(),stt=X.mascotOf(ME.starter);
  X.dialog('<h3>📖 별빛 도감 '+c+' / '+W.list.length+'</h3><div class="gd-b"><i style="width:'+c/W.list.length*100+'%"></i></div><div class="gd-t">'+[["all","전체"]].concat(ZK.map(function(z){return [z,X.btTy(z)]})).map(function(a){return '<button data-t="'+a[0]+'" class="'+(a[0]===dt?"on":"")+'">'+a[1]+'</button>'}).join("")+'</div><div class="gd">'+
   (stt&&dt==="all"?'<button data-d="'+stt.id+'" class="'+(stt.id===cur?"main":"")+'">'+X.mascotSVG(stt,X.evoStage(lvOf(stt.id)))+'<b>'+esc(X.evoInfo(stt,X.evoStage(lvOf(stt.id))).name)+'</b><small>대표 친구</small></button>':"")+
   W.list.filter(function(m){return dt==="all"||m.type===dt}).map(function(m){var d=G.dex[m.id],st=d?X.evoStage(lvOf(m.id)):0;return d?'<button data-d="'+m.id+'" class="'+(m.id===cur?"main":"")+(d[2]?" shy":"")+'">'+W.svg(m,st)+'<b>'+esc(W.info(m,st).name)+'</b><small>Lv.'+lvOf(m.id)+' · ×'+d[0]+'</small></button>':'<button class="no" disabled>'+W.svg(m,0)+'<b>???</b><small>No.'+m.no+'</small></button>'}).join("")+
   '</div><div class="btns"><button class="ghost" id="gdX">닫기</button></div>');
  var B=$("dlgBox");B.style.maxWidth="680px";$("gdX").onclick=X.closeDlg;
  B.onclick=function(e){var t=e.target.closest&&e.target.closest("[data-t],[data-d]");if(!t)return;if(t.dataset.t){dt=t.dataset.t;return dex()}one(t.dataset.d)};
}
function one(id){
  var m=X.mascotOf(id),lv=lvOf(id),st=X.evoStage(lv),i=X.evoInfo(m,st),d=G.dex[id],cur=X.masId()===id;
  X.dialog('<div class="gd-d'+(d&&d[2]?" shy":"")+'">'+X.mascotSVG(m,st)+'<h3>'+esc(i.name)+' <small>Lv.'+lv+'</small></h3><div class="note">'+esc(i.kind)+'</div><p>'+(m.wild?X.btTy(m.type)+" "+rt(m.rar):"⭐ 대표 친구")+(d&&d[2]?" ✨ 색다른 친구":"")+'</p><p>'+esc(i.trait)+'</p></div><div class="btns" style="justify-content:center">'+(cur?'<button class="go" disabled>지금 내 마스코트예요</button>':'<button class="go" id="gdM">🐾 내 마스코트로!</button>')+'<button class="ghost" id="gdB">← 도감</button></div>');
  $("gdB").onclick=dex;if(!cur)$("gdM").onclick=async function(){this.disabled=true;if(await setMain(id))X.closeDlg();else this.disabled=false};
}
$("gmDex").onclick=dex;
addEventListener("resize",function(){size()});document.addEventListener("visibilitychange",start);
/* ───────── 타이틀 · 로그인 · 대표 친구 고르기 ───────── */
function sound(){$("gmSnd").textContent=mute?"🔇 소리 끔":"🔊 소리 켬"}
$("gmSnd").onclick=function(){mute=!mute;ls("ks_go_mute",mute?"1":"0");sound();if(!mute)SD.stop()};sound();
function help(){X.dialog('<h3>❔ 놀이 방법</h3><ul class="hp"><li>🚶 <b>걷기:</b> 땅을 누르거나 조이스틱, 키보드 화살표·WASD</li><li>🐾 <b>만나기:</b> 야생 마스코트를 누르면 다가가서 만나요</li><li>🔮 <b>잡기:</b> 구슬을 위로 휙 밀어 던져요. 색깔 고리가 작을 때 맞히면 더 잘 잡혀요!</li><li>🍓 <b>달콤 열매:</b> 먼저 주면 더 잘 잡혀요</li><li>⭐ <b>별똥 정거장:</b> 5분마다 구슬을 받아요</li><li>🗺️ <b>지역:</b> 화산·바다·숲·네온 시티·별빛 언덕마다 자주 나오는 친구가 달라요</li><li>💗 <b>같은 친구를 또 잡으면</b> 그 친구의 호감도(레벨)가 올라요</li><li>📜 <b>이야기:</b> 임무를 끝내고 수호자를 만나 큰별 조각을 모아요</li><li>🏠 <b>내 마스코트:</b> 도감에서 정하면 KS STUDIO 사이트에서도 바뀌어요</li></ul><div class="btns"><button class="go" id="hpX">알겠어요!</button></div>');$("hpX").onclick=X.closeDlg}
$("gmHelp").onclick=help;
var tl=$("title"),tb=$("titleBody");
(function(){var s="",p=["hwaryang","kkubeok","dalto","penggeuri","bulsaerong","jelligom","robokong","yunibyeol","neonyang","haengseongi"];p.concat(p).forEach(function(id){s+="<i>"+W.svg(W.by[id],0)+"</i>"});$("parade").innerHTML="<div>"+s+"</div>"})();
function ready(){
  tb.innerHTML='<div class="hi">'+esc(ME.name)+'님, 어서 와요!</div><button class="go big" id="tGo">▶ 탐험 시작</button><button class="lk" id="tOut">다른 계정으로 로그인</button>';
  $("tGo").onclick=function(){if(!X.mascotOf(X.masId()))return pick();play()};$("tOut").onclick=function(){ls(TK,null);ls(SS,null);ME=null;login()};
}
function login(){
  tb.innerHTML='<form id="lf" autocomplete="on"><input id="lI" name="username" autocomplete="username" maxlength="16" placeholder="아이디" required><input id="lP" name="password" type="password" autocomplete="current-password" maxlength="40" placeholder="비밀번호" required><div class="btns"><button class="go" value="login">로그인</button><button class="ghost" value="signup">새로 가입</button></div><small>KS STUDIO 사이트와 같은 계정이에요</small></form>';
  $("lf").onsubmit=async function(e){e.preventDefault();var k=(e.submitter&&e.submitter.value)||"login",bs=this.querySelectorAll("button");bs.forEach(function(b){b.disabled=true});
    try{var j=await api("/api/"+k,{id:$("lI").value.trim().toLowerCase(),pw:$("lP").value});ls(TK,j.token);ls(SS,j.uid);await boot()}catch(er){X.toast("❌ "+er.message);bs.forEach(function(b){b.disabled=false})}};
}
function pick(){
  var cur="",sure=false;
  X.dialog('<h3>🐾 함께 떠날 대표 친구를 골라요</h3><div class="note">대표 친구는 <b>한 번만</b> 고를 수 있어요. 다른 친구들은 탐험에서 잡아요!</div><div class="gd">'+R.MASC.map(function(m){return '<button data-m="'+m.id+'">'+R.svg(m,0)+'<b>'+esc(m.name)+'</b><small>'+esc(m.kind)+'</small></button>'}).join("")+'</div><p id="pkT">눌러서 만나 보세요!</p><div class="btns"><button class="go" id="pkG">함께하기</button><button class="ghost" id="pkX">닫기</button></div>');
  $("dlgBox").style.maxWidth="640px";$("pkX").onclick=X.closeDlg;
  $("dlgBox").onclick=function(e){var b=e.target.closest("[data-m]");if(!b)return;cur=b.dataset.m;sure=false;$("pkG").textContent="함께하기";this.querySelectorAll("[data-m]").forEach(function(x){x.classList.toggle("main",x===b)});var m=X.mascotOf(cur);$("pkT").textContent=m.name+" · "+m.trait};
  $("pkG").onclick=async function(){if(!cur)return X.toast("친구를 먼저 골라 주세요");if(!sure){sure=true;this.textContent="정말 이 친구로! (바꿀 수 없어요)";return}this.disabled=true;try{await api("/api/mascot",{id:cur});await api("/api/go/me");X.closeDlg();play()}catch(e){X.toast("❌ "+e.message);this.disabled=false}};
}
function play(){G.play=1;G.dex=ME.dex;tl.hidden=true;msg("<b>✨ 별빛 세상으로 가는 중…</b>");SD.meet();start();if(ME.story&&!ME.story.on&&!ME.story.end)story();else if(!firstHelp())story()}
function firstHelp(){if(ls("ks_go_help"))return false;ls("ks_go_help","1");help();return true}
async function boot(){
  if(!ls(TK))return login();
  tb.innerHTML='<div class="hi" id="tw">불러오는 중…</div>';var slow=setTimeout(function(){var e=$("tw");if(e)e.textContent="😴 서버를 깨우는 중이에요… 처음엔 최대 1분 걸려요"},2500);
  try{await api("/api/go/me");ready()}
  catch(e){if(e.status===401){ls(TK,null);ls(SS,null);login()}else{tb.innerHTML='<div class="hi">'+(e.status===404?"🛠️ 탐험 서버를 준비하고 있어요. 조금 뒤에 다시 와 주세요!":esc(e.message))+'</div><button class="go" id="tR">다시 해 보기</button>';$("tR").onclick=boot}}
  clearTimeout(slow);
}
boot();
})();

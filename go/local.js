/* 서버 없이 혼자 해 보는 미리보기 (주소 끝에 ?demo). 규칙은 진짜 서버와 똑같은 파일이고, 기록은 이 기기에만 남아요. */
(function(){
"use strict";
if(!window.KSDEMO&&!/[?&]demo\b/.test(location.search))return;
var KEY="ks_go_demo1",U="me",w={name:"탐험가",coins:300,mascot:"",bond:0},K=window.KSGO,mem=null;
try{var s=localStorage.getItem(KEY);if(s)w=JSON.parse(s)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(w))}catch(e){mem=w}}
var n=0,core=K.create({wallet:function(){return w},save:save,now:Date.now,rid:function(){return Date.now().toString(36)+(++n).toString(36)+Math.random().toString(36).slice(2,6)},
  bad:function(m,c){var e=new Error(m);e.status=c||400;return e},main:function(x,id){x.mascot=id},luck:0,morph:window.KSMORPH,xmas:window.KSXMAS||/[?&]xmas\b/.test(location.search)?true:undefined,ny:window.KSNY||/[?&]ny\b/.test(location.search)?true:undefined});
window.KSLOCAL={call:async function(act,q){return core.call(U,act,JSON.parse(JSON.stringify(q||{})))},pick:function(id){w.mascot=id;save()},reset:function(){try{localStorage.removeItem(KEY);localStorage.removeItem("ks_go_help3")}catch(e){}},core:core};
})();

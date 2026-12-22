/* KS STUDIO 대표 마스코트 8마리와 진화 16종 (사이트와 별빛 탐험이 같이 써요) */
window.KSREP=(function(){
"use strict";
var INK="#2b1d4f";
/* 공통 얼굴: 날렵한 눈 + 시크한 미소. dy로 높이를 맞춰요 */
function mfSVG(dy,blush){
  return '<g transform="translate(0 '+(dy||0)+')"><g stroke="#2b1d4f" stroke-width="4" stroke-linecap="round" fill="none">'+
   '<g class="eyes bbEn" stroke="none"><ellipse cx="46" cy="65" rx="6.6" ry="8.2" fill="#2b1d4f"/><ellipse cx="74" cy="65" rx="6.6" ry="8.2" fill="#2b1d4f"/><circle cx="48.4" cy="61.8" r="2.7" fill="#fff"/><circle cx="76.4" cy="61.8" r="2.7" fill="#fff"/><circle cx="44.3" cy="68.3" r="1.2" fill="#fff" opacity=".85"/><circle cx="72.3" cy="68.3" r="1.2" fill="#fff" opacity=".85"/></g>'+
   '<g class="bbEs"><path d="M39 63Q46 70 53 63"/><path d="M67 63Q74 70 81 63"/></g>'+
   '<path class="bbMn" d="M54 80.5Q60 82.5 67 78.5" stroke-width="3.4"/></g>'+
  '<g class="bbMh"><path d="M52 79Q60 87 69 77" fill="none" stroke="#2b1d4f" stroke-width="3.6" stroke-linecap="round"/><path d="M62.5 82.6L65 85.6L66.8 81.2Z" fill="#fff" stroke="#2b1d4f" stroke-width="1.2" stroke-linejoin="round"/></g>'+
  '<g class="bbMo"><ellipse cx="60" cy="83" rx="4.4" ry="4.8" fill="#2b1d4f"/><ellipse cx="60" cy="85.6" rx="2.6" ry="1.8" fill="#fb7185"/></g>'+
  (blush===false?'':'<ellipse cx="33" cy="78" rx="6" ry="4" fill="#fb7185" opacity=".28"/><ellipse cx="87" cy="78" rx="6" ry="4" fill="#fb7185" opacity=".28"/>')+'</g>';
}
function mWrap(inner,defs){return '<svg viewBox="-10 -16 140 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>'+(defs||"")+'</defs><ellipse cx="60" cy="116" rx="30" ry="4" fill="#000" opacity=".25"/>'+inner+'</svg>'}
function mGrad(id,stops,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2||0)+'" y2="'+(y2||1)+'">'+stops.map(function(s,i){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'}).join("")+'</linearGradient>'}
var ST="#3b2478";
/* 돌돌이: 광석 몸에 광부 헬멧, 곡괭이 */
function doldolSVG(){
  var u="dd"+(++bbN);
  var cr=function(x,y,s,rot,g){return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')"><path d="M0 -16L9 -6L6 12L-6 12L-9 -6Z" fill="url(#'+u+g+')" stroke="'+ST+'" stroke-width="'+(2.6/s).toFixed(1)+'" stroke-linejoin="round"/><path d="M-3 -10L1 -4L-1 6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="'+(2/s).toFixed(1)+'" stroke-linecap="round"/></g>'};
  return mWrap(
   /* 헤드램프 빛 */
   '<path class="dbeam" d="M60 30L28 -14H92Z" fill="url(#'+u+'l)"/>'+
   /* 곡괭이 */
   '<g class="pick"><path d="M106 44L90 100" stroke="#e8c9a0" stroke-width="6" stroke-linecap="round"/><path d="M106 44L90 100" stroke="'+ST+'" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>'+
   '<path d="M84 40Q106 28 128 44Q108 38 100 48L96 52Q92 44 84 40Z" fill="url(#'+u+'m)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/></g>'+
   /* 몸 */
   '<path d="M12 82Q8 52 34 42Q60 34 86 42Q112 52 108 82Q106 106 82 110H38Q14 106 12 82Z" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<path d="M36 42L46 58L16 66ZM84 42L76 58L104 66ZM38 110L48 92L16 94Z" fill="#fff" opacity=".13"/>'+
   '<path d="M20 70L28 76L22 86M98 96L90 92L94 84" fill="none" stroke="'+ST+'" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
   '<g fill="#fff" opacity=".5"><circle cx="30" cy="100" r="1.6"/><circle cx="96" cy="72" r="1.6"/><circle cx="24" cy="58" r="1.4"/></g>'+
   '<ellipse cx="32" cy="64" rx="5" ry="9" fill="#fff" opacity=".35" transform="rotate(24 32 64)"/>'+
   /* 광석 */
   cr(100,88,.9,24,"k")+cr(16,96,.8,-28,"c")+cr(104,64,.55,40,"c")+
   /* 팔·발 */
   '<ellipse cx="8" cy="80" rx="7" ry="6" fill="#b9a2fa" stroke="'+ST+'" stroke-width="3"/><circle cx="96" cy="68" r="7" fill="#b9a2fa" stroke="'+ST+'" stroke-width="3"/>'+
   '<ellipse cx="40" cy="113" rx="13" ry="6" fill="#8b6cf0" stroke="'+ST+'" stroke-width="3"/><ellipse cx="80" cy="113" rx="13" ry="6" fill="#8b6cf0" stroke="'+ST+'" stroke-width="3"/>'+
   /* 헬멧 */
   '<path d="M30 46Q30 14 60 12Q90 14 90 46Z" fill="url(#'+u+'h)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<path d="M58 14V40M62 14V40" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><path d="M38 24Q44 16 54 15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3.4" stroke-linecap="round"/>'+
   '<rect x="22" y="42" width="76" height="9" rx="4.5" fill="#f9a8d4" stroke="'+ST+'" stroke-width="3"/>'+
   '<circle cx="60" cy="28" r="8" fill="#e0f2fe" stroke="'+ST+'" stroke-width="3"/><circle class="dlamp" cx="60" cy="28" r="4.4" fill="#7dd3fc"/>'+
   mfSVG(12)+
   '<g class="tw"><path d="M18 30l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6z" fill="#fffbe0"/></g><g class="tw tw2"><path d="M112 22l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#fbcfe8"/></g>',
   mGrad(u+"g",[[0,"#c9b8fc"],[1,"#7c5cf0"]])+mGrad(u+"k",[[0,"#fbcfe8"],[1,"#f472b6"]],1,1)+mGrad(u+"c",[[0,"#e0f2fe"],[1,"#7dd3fc"]],1,1)+mGrad(u+"h",[[0,"#f9a8d4"],[1,"#d946a8"]])+mGrad(u+"m",[[0,"#f5f3ff"],[1,"#a8b3d6"]],1,1)+
   '<linearGradient id="'+u+'l" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".5"/><stop offset="1" stop-color="#e0f2fe" stop-opacity="0"/></linearGradient>');
}
/* 겜돌이: 게임패드 */
function gamdolSVG(){
  var u="gd"+(++bbN);
  var heart=function(x,y,c){return '<path d="M'+x+' '+(y+6)+'q-7-5-7-9a4 4 0 0 1 7-2a4 4 0 0 1 7 2q0 4-7 9z" fill="'+c+'" stroke="'+ST+'" stroke-width="1.8" stroke-linejoin="round"/>'};
  return mWrap(
   /* 케이블 꼬리 */
   '<path d="M62 100Q64 116 90 114Q112 112 116 98" fill="none" stroke="'+ST+'" stroke-width="7" stroke-linecap="round"/><path d="M62 100Q64 116 90 114Q112 112 116 98" fill="none" stroke="#c4b5fd" stroke-width="3.4" stroke-linecap="round"/><rect x="112" y="86" width="10" height="14" rx="2" fill="#e0f2fe" stroke="'+ST+'" stroke-width="2.6"/>'+
   /* 몸 */
   '<path d="M30 36H90Q114 36 116 66Q118 96 100 100Q88 102 80 88H40Q32 102 20 100Q2 96 4 66Q6 36 30 36Z" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<path d="M30 40H90Q108 40 111 62" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>'+
   /* 범퍼 */
   '<path d="M20 44V36Q20 30 26 30H34Q40 30 40 36V44" fill="#7c5cf0" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/><path d="M80 44V36Q80 30 86 30H94Q100 30 100 36V44" fill="#7c5cf0" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/>'+
   /* 십자키 */
   '<g transform="translate(20 58)"><path d="M-5-13h10v8h8v10h-8v8h-10v-8h-8v-10h8z" fill="#3b2478" stroke="'+ST+'" stroke-width="2" stroke-linejoin="round"/><path d="M-3-9v6M-3 7v3" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/></g>'+
   /* 버튼 */
   '<g class="gbt"><circle cx="97" cy="50" r="4.8" fill="#7dd3fc" stroke="'+ST+'" stroke-width="2"/><circle cx="106" cy="60" r="4.8" fill="#f472b6" stroke="'+ST+'" stroke-width="2"/><circle cx="97" cy="70" r="4.8" fill="#fde68a" stroke="'+ST+'" stroke-width="2"/><circle cx="88" cy="60" r="4.8" fill="#a7f3d0" stroke="'+ST+'" stroke-width="2"/></g>'+
   /* 스틱·메뉴 */
   '<circle cx="34" cy="86" r="8" fill="#6d4fd6" stroke="'+ST+'" stroke-width="2.6"/><circle cx="34" cy="86" r="4" fill="#c4b5fd"/><circle cx="88" cy="88" r="8" fill="#6d4fd6" stroke="'+ST+'" stroke-width="2.6"/><circle cx="88" cy="88" r="4" fill="#c4b5fd"/>'+
   '<rect x="50" y="40" width="9" height="4" rx="2" fill="#6d4fd6"/><rect x="62" y="40" width="9" height="4" rx="2" fill="#6d4fd6"/>'+
   mfSVG(2,false)+
   /* 하트 생명바 */
   '<g class="hbob h2">'+heart(40,6,"#f472b6")+heart(60,6,"#f472b6")+heart(80,6,"#f9a8d4")+'</g>'+
   '<g class="tw"><path d="M108 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fffbe0"/></g><g class="tw tw2"><path d="M8 26l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#bae6fd"/></g>',
   mGrad(u+"g",[[0,"#ddd6fe"],[.55,"#a78bfa"],[1,"#f0abfc"]]));
}
/* 찌릿이: 정전기 솜뭉치 번개 꼬마 */
function jjiritSVG(){
  var u="jj"+(++bbN),pts=[],i;
  for(i=0;i<30;i++){var r=i%2?47:55,a=i*Math.PI/15;pts.push((60+Math.cos(a)*r).toFixed(1)+","+(68+Math.sin(a)*r*.93).toFixed(1))}
  return mWrap(
   '<circle class="aura" cx="60" cy="66" r="62" fill="url(#'+u+'a)"/>'+
   /* 번개 꼬리 */
   '<path class="zap" d="M92 92L118 78L108 94L124 92L100 116L106 100L88 104Z" fill="url(#'+u+'b)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/>'+
   /* 번개 귀 */
   '<g class="zap z2"><path d="M30 48L6 22L16 20L2 0L34 26L24 28Z" fill="url(#'+u+'b)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/><path d="M90 48L114 22L104 20L118 0L86 26L96 28Z" fill="url(#'+u+'b)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/></g>'+
   /* 발 */
   '<ellipse cx="42" cy="112" rx="14" ry="7" fill="#c4b5fd" stroke="'+ST+'" stroke-width="3"/><ellipse cx="78" cy="112" rx="14" ry="7" fill="#c4b5fd" stroke="'+ST+'" stroke-width="3"/>'+
   '<path d="M38 112v4M44 112v4M74 112v4M80 112v4" stroke="'+ST+'" stroke-width="2" stroke-linecap="round"/>'+
   /* 몸: 정전기로 부스스한 솜뭉치 */
   '<polygon points="'+pts.join(" ")+'" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<ellipse cx="60" cy="101" rx="24" ry="9" fill="url(#'+u+'p)" opacity=".9"/>'+
   '<path d="M62 94L55 102H60L57 109L67 100H62Z" fill="url(#'+u+'b)" stroke="#e0a000" stroke-width="1.2" stroke-linejoin="round"/>'+
   '<ellipse cx="34" cy="46" rx="6" ry="12" fill="#fff" opacity=".4" transform="rotate(30 34 46)"/>'+
   /* 앞머리 번개 */
   '<path d="M70 -8L44 30H62L50 54L88 16H68Z" fill="url(#'+u+'b)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<path d="M66 2L54 24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'+
   /* 손 */
   '<circle cx="12" cy="82" r="8" fill="#c4b5fd" stroke="'+ST+'" stroke-width="3"/><circle cx="108" cy="82" r="8" fill="#c4b5fd" stroke="'+ST+'" stroke-width="3"/>'+
   /* 지직 불꽃 */
   '<g class="tw"><path d="M110 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fffbe0"/></g><g class="tw tw2"><path d="M8 62l1.6 4.4 4.4 1.6-4.4 1.6L8 74l-1.6-4.4L2 68l4.4-1.6z" fill="#fde68a"/></g><g class="tw tw3"><path d="M20 106l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="#bae6fd"/></g>'+
   mfSVG(6),
   '<radialGradient id="'+u+'a"><stop offset="0" stop-color="#fff6c2" stop-opacity=".45"/><stop offset=".6" stop-color="#f9a8d4" stop-opacity=".18"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>'+
   mGrad(u+"g",[[0,"#bae6fd"],[.5,"#a78bfa"],[1,"#e879b9"]])+mGrad(u+"b",[[0,"#fffbe0"],[1,"#fbcf4d"]])+mGrad(u+"p",[[0,"#f5f3ff"],[1,"#fbcfe8"]]));
}
/* 반짝이: 소원을 들어주는 별 */
function banjjakSVG(){
  var u="bj"+(++bbN),pts=[],ip=[],i;
  for(i=0;i<10;i++){var r=i%2?30:57,a=-Math.PI/2+i*Math.PI/5;pts.push((60+Math.cos(a)*r).toFixed(1)+","+(64+Math.sin(a)*r).toFixed(1));var r2=i%2?15:36;ip.push((58+Math.cos(a)*r2).toFixed(1)+","+(60+Math.sin(a)*r2).toFixed(1))}
  var facets="";for(i=0;i<5;i++){var a1=-Math.PI/2+i*2*Math.PI/5+Math.PI/5;facets+='<path d="M60 64L'+(60+Math.cos(a1)*30).toFixed(1)+' '+(64+Math.sin(a1)*30).toFixed(1)+'"/>'}
  return mWrap(
   '<circle class="aura" cx="60" cy="64" r="64" fill="url(#'+u+'a)"/>'+
   /* 별똥별 꼬리 */
   '<path d="M24 96Q2 102 -4 118Q24 110 40 92Z" fill="url(#'+u+'t)" opacity=".8"/><circle cx="4" cy="104" r="2.4" fill="#fff" opacity=".8"/><circle cx="-2" cy="112" r="1.6" fill="#bae6fd"/><circle cx="14" cy="110" r="1.8" fill="#fbcfe8"/>'+
   /* 돌아가는 별 고리 */
   '<g class="orb"><ellipse cx="60" cy="68" rx="62" ry="22" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="3 5"/><path d="M122 68l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fffbe0"/><path d="M-2 68l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#bae6fd"/></g>'+
   /* 신발 */
   '<ellipse cx="38" cy="116" rx="13" ry="6.5" fill="#f9a8d4" stroke="'+ST+'" stroke-width="3"/><ellipse cx="82" cy="116" rx="13" ry="6.5" fill="#f9a8d4" stroke="'+ST+'" stroke-width="3"/>'+
   /* 별 몸 */
   '<polygon points="'+pts.join(" ")+'" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="7" stroke-linejoin="round"/>'+
   '<polygon points="'+pts.join(" ")+'" fill="url(#'+u+'g)" stroke="url(#'+u+'g)" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<g stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round">'+facets+'</g>'+
   '<polygon points="'+ip.join(" ")+'" fill="#fff" opacity=".2" stroke-linejoin="round"/>'+
   '<path d="M44 30L52 42" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="22" r="2.4" fill="#fff" opacity=".8"/>'+
   /* 별 위의 소원 */
   '<g class="tw"><path d="M60 -12l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fffbe0" stroke="#f9d56e" stroke-width="1"/></g>'+
   '<g class="tw tw2"><path d="M100 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#bae6fd"/></g><g class="tw tw3"><path d="M18 14l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6z" fill="#fbcfe8"/></g>'+
   mfSVG(5),
   '<radialGradient id="'+u+'a"><stop offset="0" stop-color="#e9d5ff" stop-opacity=".4"/><stop offset=".6" stop-color="#f9a8d4" stop-opacity=".15"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>'+
   mGrad(u+"g",[[0,"#e0f2fe"],[.35,"#c4a8fa"],[1,"#f472b6"]])+mGrad(u+"t",[[0,"#f9a8d4"],[1,"#7dd3fc"]],1,1));
}
/* 말랑이: 슬라임 왕 */
function malangSVG(){
  var u="ml"+(++bbN);
  return mWrap(
   '<ellipse cx="60" cy="112" rx="50" ry="8" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3" opacity=".9"/>'+
   '<g class="slimeB">'+
   /* 몸 */
   '<path d="M12 96Q4 58 34 40Q60 26 86 40Q116 58 108 96Q106 108 96 108Q90 118 84 108H36Q30 118 24 108Q14 108 12 96Z" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<path d="M20 86Q18 62 40 50" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><ellipse cx="38" cy="56" rx="7" ry="11" fill="#fff" opacity=".4" transform="rotate(28 38 56)"/>'+
   /* 속 방울 */
   '<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"><circle class="bub" cx="30" cy="94" r="5"/><circle class="bub b2" cx="92" cy="90" r="6.5"/><circle class="bub b3" cx="80" cy="100" r="3"/><circle cx="24" cy="76" r="2.4"/></g>'+
   '<path d="M60 96l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#fff" opacity=".35"/>'+
   /* 팔 */
   '<ellipse cx="6" cy="84" rx="8" ry="6.5" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3"/><ellipse cx="114" cy="84" rx="8" ry="6.5" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3"/>'+
   /* 왕관 */
   '<path d="M32 44L30 16L46 30L60 8L74 30L90 16L88 44Z" fill="url(#'+u+'c)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<rect x="30" y="40" width="60" height="9" rx="4.5" fill="url(#'+u+'c)" stroke="'+ST+'" stroke-width="3"/>'+
   '<circle cx="30" cy="15" r="4" fill="#f9a8d4" stroke="'+ST+'" stroke-width="2"/><circle cx="90" cy="15" r="4" fill="#f9a8d4" stroke="'+ST+'" stroke-width="2"/><circle cx="60" cy="7" r="4.6" fill="#7dd3fc" stroke="'+ST+'" stroke-width="2"/>'+
   '<path d="M60 28l5 6-5 6-5-6z" fill="#f472b6" stroke="'+ST+'" stroke-width="2" stroke-linejoin="round"/><circle cx="43" cy="44.5" r="2.4" fill="#fff" opacity=".9"/><circle cx="77" cy="44.5" r="2.4" fill="#fff" opacity=".9"/>'+
   mfSVG(10)+'</g>'+
   /* 떨어지는 방울 + 반짝 */
   '<path class="drip" d="M100 112q4 6 0 9q-4-3 0-9z" fill="#c4b5fd" stroke="'+ST+'" stroke-width="1.5"/>'+
   '<g class="tw"><path d="M108 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fffbe0"/></g><g class="tw tw2"><path d="M10 34l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#bae6fd"/></g>',
   mGrad(u+"g",[[0,"#a5e0fd"],[.5,"#a78bfa"],[1,"#f0abfc"]])+mGrad(u+"c",[[0,"#fff1a8"],[.55,"#ffd24d"],[1,"#e8890c"]]));
}
/* 헥사: 엠블럼 수호자 */
function hexaSVG(){
  var u="hx"+(++bbN),V=[],I=[],i,facet="";
  for(i=0;i<6;i++){var a=-Math.PI/2+i*Math.PI/3;V.push([60+Math.cos(a)*54,66+Math.sin(a)*54]);I.push([60+Math.cos(a)*40,66+Math.sin(a)*40]);facet+='<path d="M60 66L'+I[i][0].toFixed(1)+' '+I[i][1].toFixed(1)+'"/>'}
  var hp=function(P){return P.map(function(q){return q[0].toFixed(1)+","+q[1].toFixed(1)}).join(" ")};
  var rv=I.map(function(q){return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="2.8" fill="#fff" opacity=".85"/>'}).join("");
  return mWrap(
   '<circle class="aura" cx="60" cy="64" r="64" fill="url(#'+u+'a)"/>'+
   /* 수호 날개 */
   '<g class="hwing"><path d="M16 44L-2 30L3 54L-5 66L8 78L18 86Z" fill="url(#'+u+'w)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/><path d="M104 44L122 30L117 54L125 66L112 78L102 86Z" fill="url(#'+u+'w)" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/></g>'+
   /* 발 */
   '<polygon points="30,112 40,106 52,106 58,112 52,119 38,119" fill="#a78bfa" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/><polygon points="90,112 80,106 68,106 62,112 68,119 82,119" fill="#a78bfa" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/>'+
   /* 몸 */
   '<polygon points="'+hp(V)+'" fill="url(#'+u+'g)" stroke="'+ST+'" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<polygon points="'+hp(I)+'" fill="url(#'+u+'i)" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linejoin="round"/>'+
   '<g stroke="#fff" stroke-opacity=".22" stroke-width="2">'+facet+'</g>'+
   '<polygon points="'+hp([I[5],I[0],[60,66]])+'" fill="#fff" opacity=".18"/><polygon points="'+hp([I[0],I[1],[60,66]])+'" fill="#fff" opacity=".08"/>'+rv+
   '<path d="M18 40L52 18" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>'+
   /* 가슴 보석 */
   '<path d="M60 96l7 8-7 9-7-9z" fill="url(#'+u+'j)" stroke="'+ST+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M57 100l3-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'+
   /* KS 배지 */
   '<g class="hxs"><path d="M60 -10L80 2V24L60 36L40 24V2Z" fill="#1b1040" stroke="url(#'+u+'j)" stroke-width="3" stroke-linejoin="round"/><text x="60" y="24" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-style="italic" font-weight="900" font-size="18" fill="url(#'+u+'t)">KS</text></g>'+
   /* 떠다니는 작은 육각 */
   '<polygon class="hbob" points="112,98 118,95 124,98 124,105 118,108 112,105" fill="#c4b5fd" stroke="'+ST+'" stroke-width="2.4"/><polygon class="hbob h2" points="-6,98 0,95 6,98 6,105 0,108 -6,105" fill="#f9a8d4" stroke="'+ST+'" stroke-width="2.4"/>'+
   '<g class="tw"><path d="M104 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fffbe0"/></g><g class="tw tw2"><path d="M12 20l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#bae6fd"/></g>'+
   mfSVG(6,false),
   '<radialGradient id="'+u+'a"><stop offset="0" stop-color="#c4b5fd" stop-opacity=".4"/><stop offset=".6" stop-color="#f9a8d4" stop-opacity=".14"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>'+
   mGrad(u+"g",[[0,"#9be3fb"],[.5,"#a78bfa"],[1,"#f472b6"]],1,1)+mGrad(u+"i",[[0,"#d8ccff"],[1,"#b69bfa"]])+mGrad(u+"w",[[0,"#bae6fd"],[1,"#a78bfa"]])+mGrad(u+"j",[[0,"#fbcfe8"],[1,"#f472b6"]])+mGrad(u+"t",[[0,"#7dd3fc"],[1,"#f472b6"]],1,0));
}
var MASC=[
 {id:"bulbul",name:"불불이",kind:"불꽃 요정",sp:"bulbul",cp:"활활!",snack:"🌶️",trait:"온몸이 불꽃인 열정 대장이에요",hi:"활활 타오르는 불불이예요! 같이 달려 봐요, 활활!",
  lines:["연속 채굴은 불꽃처럼 이어가는 거예요, 활활!","오늘도 내 몸이 뜨끈뜨끈해요, 활활!","스타더스트가 잔뜩 모이면 더 신나요, 활활!"]},
 {id:"coini",name:"코인이",kind:"스타더스트 요정",sp:"coini",cp:"짤랑!",snack:"🍪",trait:"스타더스트가 살아난 알뜰 살림꾼이에요",hi:"나는 스타더스트에서 태어난 코인이예요, 짤랑!",
  lines:["내 몸값은 스타더스트 한 개예요, 짤랑!","모으는 재미가 최고예요, 짤랑!","반짝반짝 광이 나요, 짤랑!"]},
 {id:"doldol",name:"돌돌이",kind:"별 광산 광부",sp:"doldol",cp:"돌돌~",snack:"🍖",trait:"별 광산을 지키는 든든한 광부예요",hi:"별 광산은 내가 지켜요! 돌돌이예요, 돌돌~",
  lines:["헬멧 불빛이 오늘도 반짝여요, 돌돌~","곡괭이질은 꾸준함이 중요해요, 돌돌~","몸에 박힌 보석이 자랑이에요, 돌돌~"]},
 {id:"gamdol",name:"겜돌이",kind:"게임패드 친구",sp:"gamdol",cp:"삑!",snack:"🍕",trait:"게임이라면 뭐든 아는 게임 박사예요",hi:"게임이라면 나한테 맡겨요! 겜돌이예요, 삑!",
  lines:["버튼 연타는 내 특기예요, 삑!","새 게임 올라왔나 확인해 볼까요, 삑!","연습하면 카트도 1등이에요, 삑!"]},
 {id:"jjirit",name:"찌릿이",kind:"번개 꼬마",sp:"jjirit",cp:"찌릿!",snack:"🍌",trait:"번개처럼 빠른 속도왕이에요",hi:"번쩍! 찌릿이 등장이에요, 찌릿!",
  lines:["빠르게 달리는 건 내 전문이에요, 찌릿!","찌릿찌릿 기운이 솟아요, 찌릿!","카트 레이스 같이 달려요, 찌릿!"]},
 {id:"banjjak",name:"반짝이",kind:"소원 별",sp:"banjjak",cp:"반짝!",snack:"🍬",trait:"소원을 들어 주는 반짝이는 별이에요",hi:"반짝반짝! 소원 별 반짝이예요, 반짝!",
  lines:["오늘 소원은 스타더스트 부자예요, 반짝!","별똥별 보면 소원을 빌어요, 반짝!","당신은 최고의 광부예요, 반짝!"]},
 {id:"malang",name:"말랑이",kind:"슬라임 왕",sp:"malang",cp:"말랑~",snack:"🍓",trait:"말랑말랑 느긋한 슬라임 왕이에요",hi:"말랑말랑~ 슬라임 왕 말랑이예요, 말랑~",
  lines:["서두르지 말고 말랑하게 가요, 말랑~","내 왕관 멋지죠, 말랑~","푹신푹신 안아 줄까요, 말랑~"]},
 {id:"hexa",name:"헥사",kind:"엠블럼 수호자",sp:"hexa",cp:"헥!",snack:"🍰",trait:"KS STUDIO 엠블럼을 지키는 수호자예요",hi:"KS STUDIO의 수호자 헥사예요, 헥!",
  lines:["내 배에 새긴 KS가 자랑이에요, 헥!","광장은 내가 지키고 있어요, 헥!","여섯 개의 모서리가 반짝여요, 헥!"]}
];
/* ===== 불불이: 하늘·보라·핑크 그라데이션 불꽃. 움직이면 뒤 불꽃이 따라와요 ===== */
var bbN=0;
function bbSVG(){
  var u="bb"+(++bbN);
  return '<svg viewBox="-10 -16 140 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<defs><linearGradient id="'+u+'g" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="112"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".3" stop-color="#a78bfa"/><stop offset=".68" stop-color="#d28bf5"/><stop offset="1" stop-color="#f472b6"/></linearGradient>'+
  '<linearGradient id="'+u+'t" gradientUnits="userSpaceOnUse" x1="0" y1="-4" x2="0" y2="72"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".45" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient>'+
  '<radialGradient id="'+u+'b"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'+
  '<ellipse cx="60" cy="116" rx="30" ry="4" fill="#000" opacity=".25"/>'+
  '<g class="bbT" opacity=".9"><g fill="url(#'+u+'t)">'+
   '<path class="bbW w2" d="M52 72C30 62 28 40 36 10C48 32 62 52 52 72Z"/>'+
   '<path class="bbW w3" d="M68 72C90 62 92 40 84 10C72 32 58 52 68 72Z"/>'+
   '<path class="bbW w1" d="M60 74C42 58 50 30 60 -4C70 30 78 58 60 74Z"/></g></g>'+
  '<g class="bbTuft" fill="url(#'+u+'g)" stroke="#3b2478" stroke-width="3" stroke-linejoin="round">'+
   '<path class="bbW w2" d="M31 60C10 56 8 38 12 22C24 34 33 42 37 56Z"/><path class="bbW w3" d="M89 60C110 56 112 38 108 22C96 34 87 42 83 56Z"/></g>'+
  '<path d="M60 10C66 28 94 38 97 70C100 94 82 112 60 112C38 112 20 94 23 70C26 38 54 28 60 10Z" fill="url(#'+u+'g)" stroke="#3b2478" stroke-width="3.5" stroke-linejoin="round"/>'+
  '<ellipse cx="60" cy="94" rx="24" ry="14" fill="url(#'+u+'b)"/>'+
  '<ellipse cx="41" cy="52" rx="5" ry="11" fill="#fff" opacity=".4" transform="rotate(24 41 52)"/>'+
  '<g stroke="#2b1d4f" stroke-width="4" stroke-linecap="round" fill="none">'+
   '<g class="eyes bbEn" stroke="none"><ellipse cx="46" cy="70" rx="6.6" ry="8.2" fill="#2b1d4f"/><ellipse cx="74" cy="70" rx="6.6" ry="8.2" fill="#2b1d4f"/><circle cx="48.4" cy="66.8" r="2.7" fill="#fff"/><circle cx="76.4" cy="66.8" r="2.7" fill="#fff"/><circle cx="44.3" cy="73.3" r="1.2" fill="#fff" opacity=".85"/><circle cx="72.3" cy="73.3" r="1.2" fill="#fff" opacity=".85"/></g>'+
   '<g class="bbEh"><path d="M39 73Q46 60 53 73"/><path d="M67 73Q74 60 81 73"/></g>'+
   '<g class="bbEs"><path d="M39 69Q46 76 53 69"/><path d="M67 69Q74 76 81 69"/></g>'+
   '<path class="bbMn" d="M54 86.5Q60 88.5 67 84.5" stroke-width="3.4"/></g>'+
  '<g class="bbMh"><path d="M52 85Q60 93 69 83" fill="none" stroke="#2b1d4f" stroke-width="3.6" stroke-linecap="round"/><path d="M62.5 88.6L65 91.6L66.8 87.2Z" fill="#fff" stroke="#2b1d4f" stroke-width="1.2" stroke-linejoin="round"/></g><g class="bbMo"><ellipse cx="60" cy="89" rx="4.4" ry="4.8" fill="#2b1d4f"/><ellipse cx="60" cy="91.6" rx="2.6" ry="1.8" fill="#fb7185"/></g>'+
  '<ellipse cx="34" cy="84" rx="7" ry="4.5" fill="#fb7185" opacity=".28"/><ellipse cx="86" cy="84" rx="7" ry="4.5" fill="#fb7185" opacity=".28"/>'+
  '</svg>';
}

/* ===== 코인이: 사이트의 스타더스트(금색 ✦)이 살아난 모습 ===== */
function coinSVG(){
  var u="cn"+(++bbN);
  return '<svg viewBox="-10 -16 140 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<defs><linearGradient id="'+u+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient>'+
  '<linearGradient id="'+u+'d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a4fb"/><stop offset=".6" stop-color="#c9a0f7"/><stop offset="1" stop-color="#f6a7d4"/></linearGradient>'+
  '<clipPath id="'+u+'c"><circle cx="60" cy="60" r="47"/></clipPath><clipPath id="'+u+'k"><rect x="40" y="-4" width="40" height="24"/></clipPath></defs>'+
  '<ellipse cx="60" cy="116" rx="30" ry="4" fill="#000" opacity=".25"/>'+
  '<rect x="34" y="100" width="18" height="12" rx="5" fill="#a78bfa" stroke="#3b2478" stroke-width="3"/><rect x="68" y="100" width="18" height="12" rx="5" fill="#a78bfa" stroke="#3b2478" stroke-width="3"/>'+
  '<circle cx="60" cy="60" r="47" fill="url(#'+u+'r)" stroke="#3b2478" stroke-width="3.5"/>'+
  '<circle cx="60" cy="60" r="38" fill="url(#'+u+'d)" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>'+
  '<g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35">'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){var a=i*Math.PI/6,x1=60+Math.sin(a)*42.5,y1=60-Math.cos(a)*42.5,x2=60+Math.sin(a)*45,y2=60-Math.cos(a)*45;return '<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1)+'"/>'}).join("")+'</g>'+
  '<g class="cnTop"><circle cx="60" cy="19" r="12" fill="url(#'+u+'r)" stroke="#fff" stroke-opacity=".8" stroke-width="2.5" clip-path="url(#'+u+'k)"/></g>'+
  '<rect x="40" y="19" width="40" height="9" rx="4.5" fill="#120a30" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/><rect x="45" y="22" width="30" height="3" rx="1.5" fill="#f472b6" opacity=".9"/>'+
  '<path d="M88 40l2.2 5.2 5.2 2.2-5.2 2.2L88 55l-2.2-5.2-5.2-2.2 5.2-2.2z" fill="#c4b5fd" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" transform="translate(-3 -6) scale(.9)"/>'+
  '<g clip-path="url(#'+u+'c)"><rect class="cnShine" x="-30" y="-10" width="16" height="140" fill="#fff" opacity=".5" transform="rotate(20 60 60)"/></g>'+
  '<g stroke="#2b1d4f" stroke-width="4" stroke-linecap="round" fill="none">'+
   '<g class="eyes bbEn" stroke="none"><ellipse cx="46" cy="65" rx="6.6" ry="8.2" fill="#2b1d4f"/><ellipse cx="74" cy="65" rx="6.6" ry="8.2" fill="#2b1d4f"/><circle cx="48.4" cy="61.8" r="2.7" fill="#fff"/><circle cx="76.4" cy="61.8" r="2.7" fill="#fff"/><circle cx="44.3" cy="68.3" r="1.2" fill="#fff" opacity=".85"/><circle cx="72.3" cy="68.3" r="1.2" fill="#fff" opacity=".85"/></g>'+
   '<g class="bbEs"><path d="M39 63Q46 70 53 63"/><path d="M67 63Q74 70 81 63"/></g>'+
   '<path class="bbMn" d="M54 80.5Q60 82.5 67 78.5" stroke-width="3.4"/></g>'+
  '<g class="bbMh"><path d="M52 79Q60 87 69 77" fill="none" stroke="#2b1d4f" stroke-width="3.6" stroke-linecap="round"/><path d="M62.5 82.6L65 85.6L66.8 81.2Z" fill="#fff" stroke="#2b1d4f" stroke-width="1.2" stroke-linejoin="round"/></g>'+
  '<g class="bbMo"><ellipse cx="60" cy="83" rx="4.4" ry="4.8" fill="#2b1d4f"/><ellipse cx="60" cy="85.6" rx="2.6" ry="1.8" fill="#fb7185"/></g>'+
  '<ellipse cx="34" cy="78" rx="7" ry="4.5" fill="#fb7185" opacity=".4"/><ellipse cx="86" cy="78" rx="7" ry="4.5" fill="#fb7185" opacity=".4"/>'+
  '</svg>';
}


/* ===== 진화: 호감도 Lv.15에서 1진화, Lv.45에서 최종 진화. 올릴수록 레벨업이 힘들어져요 ===== */
var EVO_LV=[1,15,45],LV_MAX=50;
function bondFor(lv){var n=lv-1;return 20*n+3*n*(n-1)/2}
function lvOfBond(b){b=b||0;var l=1;while(l<LV_MAX&&b>=bondFor(l+1))l++;return l}
function evoStage(lv){return lv>=45?2:lv>=15?1:0}
var EVO_P={
 wf:"M0 4C6 -14 24 -34 54 -46C50 -38 48 -33 44 -30C58 -33 70 -33 82 -28C70 -22 64 -19 56 -17C68 -16 78 -12 88 -4C74 0 64 0 54 0C60 6 62 12 62 20C44 16 20 14 0 12Z",
 wb:"M0 8L6 -22L18 -14L26 -44L40 -22L58 -46L62 -14L84 -22L72 2L90 14L60 14L66 34L36 22L0 18Z",
 wc:"M0 4L16 -52L32 -8ZM4 8L56 -38L44 8ZM2 12L76 -6L48 26ZM0 16L52 30L34 44Z",
 wp:"M0 6H12V-6H24V-18H36V-30H48V-42H60V-30H72V-18H84V-6H72V6H60V18H48V30H36V18H24V12H0Z",
 wk:"M0 4L14 -24L10 -32L34 -34L30 -46L58 -36L50 -24L76 -22L56 -8L84 0L54 6L66 22L30 14L0 18Z"
};
function evoSp(x,y,s,c){return '<path class="tw" d="M'+x+' '+(y-s)+'l'+s*.34+' '+s*.66+' '+s*.66+' '+s*.34+' -'+s*.66+' '+s*.34+' -'+s*.34+' '+s*.66+' -'+s*.34+' -'+s*.66+' -'+s*.66+' -'+s*.34+' '+s*.66+' -'+s*.34+'z" fill="'+c+'" stroke="#fff" stroke-width=".8"/>'}
function evoWings(u,k,g,s,x,y,rot){
  var one=function(m){return '<g transform="translate('+(m?120-x:x)+' '+y+') scale('+(m?-1:1)+' 1) rotate('+(rot||0)+')"><g class="evoW"><use href="#'+u+k+'" transform="scale('+s+')" fill="url(#'+u+g+')" stroke="'+ST+'" stroke-width="'+(3/s).toFixed(1)+'" stroke-linejoin="round"/></g></g>'};
  return one(0)+one(1);
}
function evoOrbit(items,r,cls){
  return '<g transform="translate(60 62)"><g class="'+(cls||"evoOrb")+'">'+items.map(function(c,i){var a=i*Math.PI*2/items.length,x=Math.cos(a)*r,y=Math.sin(a)*r;return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')">'+c+'</g>'}).join("")+'</g></g>';
}
function evoHalo(cy,c1,c2,rx){rx=rx||25;return '<ellipse cx="60" cy="'+cy+'" rx="'+rx+'" ry="6.5" fill="none" stroke="'+c2+'" stroke-width="7" opacity=".35"/><ellipse cx="60" cy="'+cy+'" rx="'+rx+'" ry="6.5" fill="none" stroke="'+c1+'" stroke-width="3.4"/>'}
function evoBolt(x,y,s,rot,c){return '<path transform="translate('+x+' '+y+') rotate('+(rot||0)+') scale('+s+')" d="M4 -22L-9 3H-1L-5 22L11 -4H2Z" fill="'+(c||"#fde047")+'" stroke="'+ST+'" stroke-width="'+(3/s).toFixed(1)+'" stroke-linejoin="round"/>'}
function evoGem(x,y,s,c1,c2){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -10L8 -2L0 12L-8 -2Z" fill="'+c1+'" stroke="'+ST+'" stroke-width="'+(2.6/s).toFixed(1)+'" stroke-linejoin="round"/><path d="M-8 -2H8M0 -10L-3 -2L0 12L3 -2Z" fill="none" stroke="'+c2+'" stroke-width="1.4" opacity=".8"/></g>'}
var GR=function(id,a,b,h){return mGrad(id,[[0,a],[1,b]],h?1:0,h?0:1)};
function P(d,f,sw,x){return '<path d="'+d+'" fill="'+f+'"'+(sw===0?'':(/ stroke="/.test(x||"")?'':' stroke="'+ST+'"')+' stroke-width="'+(sw||3.2)+'" stroke-linejoin="round" stroke-linecap="round"')+(x||"")+'/>'}
function E(cx,cy,rx,ry,f,sw,rot){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(sw===0?'':' stroke="'+ST+'" stroke-width="'+(sw||3.2)+'"')+(rot?' transform="rotate('+rot+' '+cx+' '+cy+')"':'')+'/>'}
function MR(s){return s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>'}
function FC(cx,cy,s,blush){return '<g transform="translate('+cx+' '+cy+') scale('+s+') translate(-60 -72)">'+mfSVG(0,blush)+'</g>'}
function GL(x,y,rx,ry,rot){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#fff" opacity=".4" transform="rotate('+(rot||-25)+' '+x+' '+y+')"/>'}
var DROP="M60 10C66 28 94 38 97 70C100 94 82 112 60 112C38 112 20 94 23 70C26 38 54 28 60 10Z";
function EV(u,o){
  var pth="";(o.paths||[]).forEach(function(k){pth+='<path id="'+u+k+'" d="'+EVO_P[k]+'"/>'});
  var aur='<radialGradient id="'+u+'au"><stop offset="0" stop-color="'+o.aura+'" stop-opacity="'+(o.ao||.55)+'"/><stop offset=".6" stop-color="'+o.aura+'" stop-opacity=".18"/><stop offset="1" stop-color="'+o.aura+'" stop-opacity="0"/></radialGradient>';
  return '<svg viewBox="'+(o.vb||"-16 -22 152 152")+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="evo evo'+o.st+'"><defs>'+(o.defs||"")+aur+pth+'</defs>'+
   '<circle class="evoAu" cx="60" cy="62" r="'+(o.ar||74)+'" fill="url(#'+u+'au)"/><ellipse cx="60" cy="116" rx="'+(o.sh||32)+'" ry="4.5" fill="#000" opacity=".28"/>'+o.body+'</svg>';
}
var VB2="-26 -30 172 172";
/* 진화 원칙: 같은 몸·같은 색. 그 친구의 특징이 자라고, 커지고, 표정은 친구마다 달라요 (두 발 몸통·옷·무기 없음) */
var G3=function(id,a,b,c){return mGrad(id,[[0,a],[.5,b],[1,c]])};
/* 얼굴: 친구마다 눈과 입이 모두 달라요. 화난 눈썹·송곳니는 쓰지 않아요 */
var K0="#2b1d4f";
function two(f){return f(45)+f(75)}
function dot(x,y,r,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff"'+(o?' opacity="'+o+'"':'')+'/>'}
function ln(d,w,c){return '<path d="'+d+'" fill="none" stroke="'+(c||K0)+'" stroke-width="'+(w||3.6)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
function el(x,y,rx,ry,f,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'}
var FACE={
 /* 불불이: 초롱초롱 불꽃 눈 + 활짝 웃는 입 */
 bulbul:{e:function(x,v){return el(x,65,8.4,10.6,K0)+'<path d="M'+x+' 62C'+(x+4)+' 66 '+(x+6)+' 69 '+(x+5)+' 72Q'+x+' 77 '+(x-5)+' 72C'+(x-6)+' 69 '+(x-3)+' 67 '+x+' 62Z" fill="'+(v>1?"#fbbf24":"#fb923c")+'"/>'+dot(x+2.6,59.6,3.3)+dot(x-3.6,66,1.5)},
   m:'<path d="M50 81Q60 84 70 81Q69 93 60 93Q51 93 50 81Z" fill="#2b1d4f"/><path d="M54 90Q60 86 66 90Q63 93 60 93Q57 93 54 90Z" fill="#fb7185"/>'},
 /* 코인이: 별이 박힌 동그란 눈 + 고양이 입 */
 coini:{e:function(x,v){return el(x,65,9.4,9.4,K0)+el(x,65,7,7,v>1?"#f59e0b":"#d9a11c")+'<path d="M'+x+' 58.6l1.9 4.5 4.5 1.9-4.5 1.9-1.9 4.5-1.9-4.5-4.5-1.9 4.5-1.9z" fill="#fff"/>'},m:ln("M50 81Q55 87 60 81.6Q65 87 70 81",3.4)},
 /* 돌돌이: 원래 그 순한 동글 눈 그대로 + 큰 볼 */
 doldol:{e:function(x){return el(x,66,7.4,9.2,K0)+dot(x+2.6,62,3.1)+dot(x-2,70,1.5,.9)},m:ln("M52 80Q60 87 68 80",3.4),bl:1},
 /* 겜돌이: 도트 눈 + 도트 입 */
 gamdol:{e:function(x,v){return '<path d="M'+(x-5)+' 55H'+(x+5)+'V59H'+(x+9)+'V72H'+(x+5)+'V76H'+(x-5)+'V72H'+(x-9)+'V59H'+(x-5)+'Z" fill="'+K0+'"/><path d="M'+(x-5)+' 59H'+(x+1)+'V65H'+(x-5)+'ZM'+(x+2)+' 68H'+(x+5)+'V71H'+(x+2)+'Z" fill="#fff"/>'+''},m:'<path d="M48 80H52V84H68V80H72V84H68V88H52V84H48Z" fill="#2b1d4f"/>'},
 /* 찌릿이: 한쪽 윙크하는 장난꾸러기 + 메롱 */
 jjirit:{e:function(x,v){return x<60?el(x,65,8.2,10,K0)+'<path d="M'+(x+2)+' 60L'+(x-5)+' 68.4H'+(x-.6)+'L'+(x-2.4)+' 74.4L'+(x+5)+' 65.6H'+(x+.8)+'Z" fill="#fde047"/>'+dot(x+3,59.6,2.6):ln("M"+(x-8)+" 59L"+(x+7)+" 65L"+(x-8)+" 71",4.6)},
   m:ln("M49 80Q60 89 71 80",3.6)+'<path d="M61 85.6Q62 95 67 93Q71 90 68 82.6Z" fill="#fb7185" stroke="#2b1d4f" stroke-width="2.6" stroke-linejoin="round"/>'},
 /* 반짝이: 속눈썹 있는 보석 눈 + 살짝 웃는 입 */
 banjjak:{e:function(x,v){var d=x<60?-1:1;return el(x,66,8,10.6,K0)+el(x,71,5.6,5,v>1?"#f0abfc":"#c084fc")+dot(x+2.6,60.4,3.4)+dot(x-3.4,68,1.8)+dot(x+2,72.6,1.2)+ln("M"+(x+d*6)+" 58.6L"+(x+d*12)+" 54M"+(x+d*8)+" 63L"+(x+d*13.4)+" 61",2.8)},m:ln("M54 82Q60 88 66 82",3.2)},
 /* 말랑이: 느긋하게 웃는 눈 + 방긋 입 */
 malang:{e:function(x){return ln("M"+(x-9)+" 69Q"+x+" 56 "+(x+9)+" 69",4.8)},m:ln("M48 80Q60 90 72 80",3.6)+'<path d="M56 85.4Q60 93 66 85Z" fill="#fb7185"/>'},
 /* 헥사: 육각 눈 + 씩 웃는 입 */
 hexa:{e:function(x,v){return '<path d="'+hexP(x,66,10.4)+'" fill="'+K0+'"/><path d="'+hexP(x,67.4,6.6)+'" fill="'+(v>1?"#38bdf8":"#7dd3fc")+'"/>'+dot(x+2.4,62.4,2.7)+dot(x-2.6,70,1.3)},m:ln("M52 82Q61 88 69 80",3.6)}
};
function FF(k,cx,cy,s,lv){
  var f=FACE[k],b=f.bl?[7.6,5,.42]:[6.4,4,.32];
  return '<g transform="translate('+cx+' '+cy+') scale('+s+') translate(-60 -72)">'+el(31,79,b[0],b[1],"#fb7185",b[2])+el(89,79,b[0],b[1],"#fb7185",b[2])+
   '<g class="eyes bbEn">'+two(function(x){return f.e(x,lv)})+'</g>'+
   '<g class="bbEs">'+ln("M37 66Q45 73 53 66M67 66Q75 73 83 66",4)+'</g><g class="bbMn" stroke="none">'+f.m+'</g>'+
   '<g class="bbMh"><path d="M48 80Q60 98 72 80Z" fill="#2b1d4f" stroke="#2b1d4f" stroke-width="3" stroke-linejoin="round"/><path d="M54 89Q60 85 66 89Q60 94 54 89Z" fill="#fb7185"/></g>'+
   '<g class="bbMo">'+el(60,86,5,5.4,K0)+el(60,89,3,2,"#fb7185")+'</g></g>';
}
/* 뾰족뾰족한 둥근 몸 */
function spk(cx,cy,n,R,r,sy,rot){var d="";for(var i=0;i<n*2;i++){var a=-Math.PI/2+(rot||0)+i*Math.PI/n,q=i%2?r:R*(i%4?.92:1);d+=(i?"L":"M")+(cx+Math.cos(a)*q).toFixed(1)+" "+(cy+Math.sin(a)*q*(sy||1)).toFixed(1)}return d+"Z"}
/* ───── 불불이 → 이그니 → 피닉스 : 불꽃이 커지고 옆 불꽃이 날개로 ───── */
function bulbulE1(){var u="ig"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#c084fc",defs:G3(u+"b","#7dd3fc","#a78bfa","#f472b6")+G3(u+"t","#7dd3fc","#8b5cf6","#ec4899")+GR(u+"i","#ddd6fe","#fbcfe8"),
 body:'<g class="bbTuft">'+MR('<g class="bbW w2">'+P("M26 92C-4 84 -14 54 -4 22C2 36 10 40 16 36C14 24 18 14 26 6C28 28 36 44 42 62Z",g("t"))+'</g>')+'</g>'+
  P("M60 -14C64 6 74 12 84 2C86 22 108 42 108 74C108 100 88 114 60 114C32 114 12 100 12 74C12 42 34 22 36 2C46 12 56 6 60 -14Z",g("b"),3.8)+
  P("M60 18C64 32 78 36 86 54C78 50 70 50 60 44C50 50 42 50 34 54C42 36 56 32 60 18Z",g("i"),0,' opacity=".55"')+
  '<ellipse cx="60" cy="102" rx="28" ry="9" fill="#fff" opacity=".35"/>'+GL(27,62,5,13,14)+FF("bulbul",60,78,1,1)})}
function bulbulE2(){var u="ph"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#f472b6",ao:.7,ar:88,sh:42,defs:G3(u+"b","#7dd3fc","#8b5cf6","#ec4899")+G3(u+"t","#38bdf8","#6d28d9","#db2777")+GR(u+"i","#fef9c3","#f9a8d4")+G3(u+"k","#4338ca","#6d28d9","#9d174d"),
 body:MR('<g class="bbW w2">'+P("M30 104C-10 104 -28 70 -20 28C-14 40 -8 42 -4 38C-10 18 -4 -6 10 -20C8 0 16 6 22 0C26 24 38 40 46 62Z",g("k"))+P("M34 102C4 98 -10 76 -10 48C-4 56 2 56 6 52C2 36 6 20 16 10C18 30 32 44 44 66Z",g("t"),2.8)+'</g>')+
  P("M60 -30C66 -6 74 -4 82 -18C86 2 92 8 102 0C100 20 118 46 118 78C118 108 94 124 60 124C26 124 2 108 2 78C2 46 20 20 18 0C28 8 34 2 38 -18C46 -4 54 -6 60 -30Z",g("b"),4.2)+
  P("M60 -4C64 14 74 16 80 6C82 22 94 28 98 46C88 38 78 42 72 36C68 42 64 44 60 50C56 44 52 42 48 36C42 42 32 38 22 46C26 28 38 22 40 6C46 16 56 14 60 -4Z",g("i"),2.6)+
  '<ellipse cx="60" cy="112" rx="32" ry="8" fill="#fff" opacity=".28"/>'+GL(14,72,5,15,10)+FF("bulbul",60,80,1.12,2)})}
/* ───── 코인이 → 골디 → 아우룸 : 테두리가 톱니·햇살로, 투입구가 코인 대포로 ───── */
function coiniBody(u,g,cy,R,face){return P(spk(60,cy,face>1?18:14,R+(face>1?15:9),R+1,1,.1),g("r"),3.6)+'<circle cx="60" cy="'+cy+'" r="'+R+'" fill="'+g("b")+'" stroke="'+ST+'" stroke-width="3.8"/><circle cx="60" cy="'+cy+'" r="'+(R-8)+'" fill="'+g("d")+'" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>'}
function coiniE1(){var u="gd"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#fcd34d",defs:G3(u+"b","#7dd3fc","#a78bfa","#f472b6")+G3(u+"d","#c4b5fd","#c9a0f7","#f6a7d4")+GR(u+"r","#fef08a","#f59e0b"),
 body:E(38,112,15,7,"#a78bfa")+E(82,112,15,7,"#a78bfa")+coiniBody(u,g,62,46,1)+
  P("M34 20Q36 -8 60 -8Q84 -8 86 20Z",g("b"),3.6)+'<rect x="30" y="14" width="60" height="12" rx="6" fill="#120a30" stroke="#fde68a" stroke-width="3"/><rect x="38" y="18" width="44" height="4" rx="2" fill="#f472b6"/>'+GL(36,44,5,11,30)+FF("coini",60,72,.98,1)})}
function coiniE2(){var u="au"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 var can='<g transform="translate(8 30) rotate(-32)"><rect x="-15" y="-34" width="30" height="52" rx="6" fill="url(#'+u+'b)" stroke="'+ST+'" stroke-width="3.6"/><path d="M-15 -8H15M-15 2H15" stroke="'+ST+'" stroke-width="2.6"/><rect x="-19" y="-44" width="38" height="14" rx="7" fill="url(#'+u+'r)" stroke="'+ST+'" stroke-width="3.4"/><ellipse cx="0" cy="-43" rx="13" ry="4.4" fill="#120a30"/></g>';
 return EV(u,{st:2,vb:VB2,aura:"#fbbf24",ao:.7,ar:88,sh:44,defs:G3(u+"b","#7dd3fc","#8b5cf6","#ec4899")+G3(u+"d","#c4b5fd","#b794f6","#f0abfc")+GR(u+"r","#fef08a","#ea8a04"),
 body:MR(can)+E(30,122,20,9,"#8b5cf6",3.6)+E(90,122,20,9,"#8b5cf6",3.6)+coiniBody(u,g,68,52,2)+
  P("M26 24L32 -4L46 8L60 -20L74 8L88 -4L94 24Q60 12 26 24Z",g("r"),3.6)+'<rect x="28" y="20" width="64" height="12" rx="6" fill="#120a30" stroke="#fde68a" stroke-width="3"/><rect x="36" y="24" width="48" height="4" rx="2" fill="#f472b6"/>'+GL(28,54,5,12,30)+FF("coini",60,78,1.12,2)})}
/* ───── 돌돌이 → 크리돌 → 다이돌 : 몸의 보석이 자라 등을 덮어요 ───── */
function crys(u,x,y,w,h,rot,k){return '<g transform="translate('+x+' '+y+') rotate('+(rot||0)+')"><path d="M0 '+(-h)+'L'+w+' '+(-h*.68)+'L'+w*.8+' 6H'+(-w*.8)+'L'+(-w)+' '+(-h*.68)+'Z" fill="url(#'+u+(k||"k")+')" stroke="'+ST+'" stroke-width="3" stroke-linejoin="round"/><path d="M0 '+(-h)+'L'+(-w*.25)+' '+(-h*.55)+'L'+(-w*.2)+' 4M'+(-w)+' '+(-h*.68)+'L'+(-w*.25)+' '+(-h*.55)+'L'+w+' '+(-h*.68)+'" fill="none" stroke="#fff" stroke-width="1.8" opacity=".75"/></g>'}
function helm(u,sc,y){return '<g transform="translate(60 '+y+') scale('+sc+') translate(-60 -46)">'+P("M28 46Q28 8 60 8Q92 8 92 46Z","url(#"+u+"m)",3.6)+P("M54 9Q60 7 66 9V20H54Z","#fbcfe8",0,' opacity=".6"')+'<path d="M36 34Q38 20 48 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><rect x="21" y="40" width="78" height="11" rx="5.5" fill="#f9a8d4" stroke="'+ST+'" stroke-width="3.4"/><circle cx="60" cy="25" r="9" fill="#e0f7ff" stroke="'+ST+'" stroke-width="3.2"/><circle cx="60" cy="25" r="5" fill="#7dd3fc"/><circle cx="57.6" cy="22.6" r="2" fill="#fff"/></g>'}
function doldolE1(){var u="cg"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#a78bfa",sh:42,defs:GR(u+"b","#cbb8ff","#8b6cf5")+GR(u+"f","#c4b5fd","#8b6cf5")+GR(u+"k","#e0f7ff","#7dd3fc")+GR(u+"p","#fce7f3","#f472b6")+GR(u+"m","#f9a8d4","#e05aa8"),
 body:crys(u,20,54,8,30,-40)+crys(u,100,54,8,30,40,"p")+crys(u,34,42,7,26,-20,"p")+crys(u,86,42,7,26,20)+
  E(38,113,16,8,g("f"))+E(82,113,16,8,g("f"))+
  P("M6 82Q2 50 32 40Q60 32 88 40Q118 50 114 82Q112 108 86 113H34Q8 108 6 82Z",g("b"),3.8)+'<ellipse cx="60" cy="102" rx="26" ry="8" fill="#fff" opacity=".25"/>'+GL(20,66,5,11,20)+
  E(6,88,11,10,g("f"),3.4)+E(114,88,11,10,g("f"),3.4)+helm(u,.98,44)+FF("doldol",60,79,1.06,1)+evoSp(116,22,6,"#fbcfe8")+evoSp(4,26,5,"#a5f3fc")})}
function doldolE2(){var u="dg"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#c4b5fd",ao:.65,ar:88,sh:54,defs:GR(u+"b","#cbb8ff","#7c5cf0")+GR(u+"f","#c4b5fd","#7c5cf0")+GR(u+"k","#ecfeff","#67d5fb")+GR(u+"p","#fce7f3","#f472b6")+GR(u+"y","#fef9c3","#fbbf24")+GR(u+"m","#f9a8d4","#d6489a"),
 body:crys(u,6,64,10,36,-52,"y")+crys(u,114,64,10,36,52,"y")+crys(u,16,50,11,44,-36)+crys(u,104,50,11,44,36)+crys(u,30,36,10,42,-20,"p")+crys(u,90,36,10,42,20,"p")+
  E(32,126,21,10,g("f"),3.6)+E(88,126,21,10,g("f"),3.6)+
  P("M-6 86Q-10 48 26 36Q60 26 94 36Q130 48 126 86Q124 118 92 126H28Q-4 118 -6 86Z",g("b"),4.2)+'<ellipse cx="60" cy="113" rx="32" ry="10" fill="#fff" opacity=".25"/>'+GL(10,66,6,14,20)+
  E(-8,96,14,13,g("f"),3.8)+E(128,96,14,13,g("f"),3.8)+crys(u,60,6,8,28,0)+crys(u,45,10,6,18,-18,"p")+crys(u,75,10,6,18,18,"p")+helm(u,1.12,42)+
  FF("doldol",60,82,1.26,2)+evoGem(60,117,1.1,"#f9a8d4","#fff")+evoSp(-14,16,6,"#a5f3fc")+evoSp(134,20,7,"#fbcfe8")})}
/* ───── 겜돌이 → 패드론 → 기가패드 : 손잡이가 발톱으로, 트리거가 대포로 ───── */
function padBits(u,x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-6 -17H6V-6H17V6H6V17H-6V6H-17V-6H-6Z" fill="#3b1f86" stroke="'+ST+'" stroke-width="2.6" stroke-linejoin="round"/></g><g transform="translate('+(120-x)+' '+y+') scale('+s+')" stroke="'+ST+'" stroke-width="2.6"><circle cx="0" cy="-12" r="6" fill="#7dd3fc"/><circle cx="12" cy="0" r="6" fill="#f472b6"/><circle cx="-12" cy="0" r="6" fill="#86efac"/><circle cx="0" cy="12" r="6" fill="#fde68a"/></g>'}
function gamdolE1(){var u="gb"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#a78bfa",defs:G3(u+"b","#ddd6fe","#a78bfa","#f0abfc")+GR(u+"t","#a78bfa","#6d28d9")+GR(u+"n","#7dd3fc","#f472b6"),
 body:MR(P("M12 36Q14 8 40 12L46 34Z",g("t"),3.6)+P("M4 40L-10 18L16 28Z",g("n"),3))+
  P("M28 26H92C116 26 126 46 128 72C130 96 124 116 114 116C104 116 98 98 88 90H32C22 98 16 116 6 116C-4 116 -10 96 -8 72C-6 46 4 26 28 26Z",g("b"),3.8)+
  MR(P("M-8 90C-6 108 0 116 6 116C12 116 16 108 20 100C10 102 0 98 -8 90Z",g("t"),3))+
  padBits(u,14,60,.92)+'<rect x="48" y="31" width="24" height="7" rx="3.5" fill="url(#'+u+'n)" stroke="'+ST+'" stroke-width="2.4"/>'+FF("gamdol",60,66,.86,1)+
  MR('<circle cx="36" cy="92" r="11" fill="url(#'+u+'t)" stroke="'+ST+'" stroke-width="3.4"/><circle cx="36" cy="91" r="5.4" fill="#ddd6fe"/>')})}
function gamdolE2(){var u="ak"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 var can='<g transform="translate(20 26) rotate(-20)"><rect x="-13" y="-42" width="26" height="50" rx="5" fill="url(#'+u+'t)" stroke="'+ST+'" stroke-width="3.6"/><rect x="-17" y="-52" width="34" height="14" rx="6" fill="url(#'+u+'n)" stroke="'+ST+'" stroke-width="3.4"/><ellipse cx="0" cy="-51" rx="11" ry="4" fill="#120a30"/><path d="M-13 -20H13" stroke="'+ST+'" stroke-width="2.6"/></g>';
 return EV(u,{st:2,vb:VB2,aura:"#8b5cf6",ao:.7,ar:88,sh:40,defs:G3(u+"b","#c4b5fd","#8b5cf6","#d946ef")+GR(u+"t","#8b5cf6","#3b1f86")+GR(u+"n","#7dd3fc","#f472b6"),
 body:MR(can)+MR(P("M0 44L-24 14L-14 46L-26 44L-14 72Z",g("n"),3.2))+
  P("M22 22H98C126 22 138 48 140 80C142 112 132 138 118 138C104 138 102 112 88 102H32C18 112 16 138 2 138C-12 138 -22 112 -20 80C-18 48 -6 22 22 22Z",g("b"),4.2)+
  MR(P("M-20 96C-18 122 -10 138 2 138C10 138 14 128 18 116L6 122L4 108L-8 112L-10 98Z",g("t"),3.2)+P("M-12 62Q-8 36 16 30","none",3,' stroke="#fff" opacity=".6"'))+
  P("M40 22L46 8L60 16L74 8L80 22L72 34H48Z",g("n"),3.2)+padBits(u,8,62,1.05)+FF("gamdol",60,72,1,2)+
  MR('<circle cx="32" cy="106" r="14" fill="url(#'+u+'t)" stroke="'+ST+'" stroke-width="3.8"/><circle cx="32" cy="105" r="7.4" fill="url(#'+u+'n)" stroke="'+ST+'" stroke-width="2"/>')})}
/* ───── 찌릿이 → 썬더 → 라이덴 : 털 가시와 번개가 길어져요 ───── */
function jjiritE1(){var u="tw"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#fde047",defs:G3(u+"b","#a5cbfd","#a78bfa","#d97bd0")+GR(u+"y","#fff6c2","#fbbf24"),
 body:evoBolt(118,84,1.5,40,g("y"))+E(38,113,17,7,"#c4b5fd")+E(82,113,17,7,"#c4b5fd")+
  MR(P("M30 40L-10 -8L12 2L6 -18L50 24Z",g("y"),3.6))+
  P(spk(60,66,15,58,42,.9),g("b"),3.8)+evoBolt(60,8,1.35,6,g("y"))+
  el(60,105,24,8.6,"#fce7f3",.9)+'<path transform="translate(60 105) scale(0.34)" d="M4 -22L-9 3H-1L-5 22L11 -4H2Z" fill="#fbbf24"/>'+GL(32,52,5,11,28)+FF("jjirit",60,72,1,1)+
  E(8,80,10,9,"#c4b5fd")+E(112,80,10,9,"#c4b5fd")})}
function jjiritE2(){var u="ld"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#facc15",ao:.75,ar:88,sh:46,defs:G3(u+"b","#93c5fd","#8b5cf6","#c026d3")+G3(u+"m","#60a5fa","#5b21b6","#86198f")+GR(u+"y","#fff6c2","#f59e0b"),
 body:MR(P("M20 96L-22 110L-8 94L-26 84L4 78Z",g("y"),3.4))+
  P(spk(60,66,17,82,52,.94),g("m"),3.8)+MR(P("M34 34L-20 -24L6 -16L-2 -30L54 12Z",g("y"),4))+
  E(32,125,22,9,"#a78bfa",3.6)+E(88,125,22,9,"#a78bfa",3.6)+
  P(spk(60,74,15,62,47,.92,.1),g("b"),4)+P("M72 -28L38 10H54L46 42L84 2H67Z",g("y"),3.8)+
  el(60,117,29,9.6,"#fce7f3",.9)+'<path transform="translate(60 117) scale(0.4)" d="M4 -22L-9 3H-1L-5 22L11 -4H2Z" fill="#fbbf24"/>'+FF("jjirit",60,78,1.12,2)+
  P("M-10 96L-8 80L6 74L16 84L16 100L2 106Z","#a78bfa",3.6)+P("M130 96L128 80L114 74L104 84L104 100L118 106Z","#a78bfa",3.6)})}
/* ───── 반짝이 → 스텔라 → 갤럭시아 : 빛살과 혜성 꼬리가 자라요 ───── */
function starP(cx,cy,R,r,n){n=n||5;var d="";for(var i=0;i<n*2;i++){var a=-Math.PI/2+i*Math.PI/n,rr=i%2?r:R;d+=(i?"L":"M")+(cx+Math.cos(a)*rr).toFixed(1)+" "+(cy+Math.sin(a)*rr).toFixed(1)}return d+"Z"}
function starRot(d,cx,cy,a){return ' transform="rotate('+a+' '+cx+' '+cy+')"'}
function banjjakE1(){var u="st"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#c4b5fd",defs:G3(u+"b","#dbeafe","#b794f6","#f472b6")+GR(u+"r","#fef9c3","#fbbf24")+GR(u+"c","#a5f3fc","#8b5cf6"),
 body:P("M34 92C14 92 -4 104 -14 120C-6 116 0 118 2 124C10 114 18 118 20 126C30 116 42 112 50 104Z",g("c"),3.2)+
  P(starP(60,64,62,34),g("r"),3.4,starRot("",60,64,36))+E(38,112,14,7,"#f9a8d4")+E(82,112,14,7,"#f9a8d4")+
  P(starP(60,64,74,37),g("b"),3.8)+P(starP(60,64,56,27),"#fff",0,' opacity=".22"')+GL(50,20,4,11,18)+FF("banjjak",60,72,.94,1)+evoSp(112,14,8,"#a5f3fc")+evoSp(8,20,6,"#fff")})}
function banjjakE2(){var u="gx"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#a78bfa",ao:.75,ar:90,sh:40,defs:G3(u+"b","#bfdbfe","#8b5cf6","#ec4899")+GR(u+"r","#fff6c2","#f59e0b")+G3(u+"k","#38bdf8","#6d28d9","#be185d")+GR(u+"c","#a5f3fc","#7c3aed"),
 body:MR(P("M36 104C10 102 -14 114 -24 136C-14 128 -6 130 -4 138C6 126 16 128 20 138C32 126 46 122 56 112Z",g("c"),3.2))+
  P(starP(60,62,86,46,8),g("k"),3.6,starRot("",60,62,22.5))+P(starP(60,64,74,40),g("r"),3.4,starRot("",60,64,36))+
  E(34,124,18,8,"#f9a8d4",3.6)+E(86,124,18,8,"#f9a8d4",3.6)+P(starP(60,68,88,45),g("b"),4.2)+P(starP(60,68,66,33),"#fff",0,' opacity=".2"')+
  '<g transform="rotate(-14 60 100)"><path d="M-14 92C10 122 110 122 134 92" fill="none" stroke="'+ST+'" stroke-width="10" stroke-linecap="round"/><path d="M-14 92C10 122 110 122 134 92" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/><path d="M-6 98C20 120 100 120 126 98" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>'+
  P(starP(60,24,12,5.4),g("r"),2.6)+FF("banjjak",60,72,1.08,2)})}
/* ───── 말랑이 → 말랑트 → 말랑킹 : 덩치와 왕관이 커지고 팔이 파도로 ───── */
function malangE1(){var u="mk"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#c084fc",sh:54,defs:G3(u+"b","#a5cbfd","#b794f6","#f0a6f5")+GR(u+"y","#fff3a0","#f59e0b"),
 body:MR(P("M22 84C6 84 -10 74 -12 56C-4 60 0 58 2 52C14 54 24 62 30 74Z",g("b"),3.6))+
  P("M4 108C-4 116 6 120 18 118C30 124 42 116 52 120C66 124 78 117 90 120C104 122 124 118 116 108C112 100 114 92 112 80C108 48 88 34 60 34C32 34 12 48 8 80C6 92 8 100 4 108Z",g("b"),3.8)+
  '<path d="M20 92C18 72 24 58 36 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/><g fill="#fff" opacity=".4"><circle cx="96" cy="100" r="6"/><circle cx="84" cy="108" r="3"/><circle cx="26" cy="106" r="3.4"/></g>'+
  P("M28 38L20 4L42 18L60 -14L78 18L100 4L92 38Q60 26 28 38Z",g("y"),3.6)+'<g stroke="'+ST+'" stroke-width="2.6"><circle cx="20" cy="4" r="5.4" fill="#f9a8d4"/><circle cx="100" cy="4" r="5.4" fill="#f9a8d4"/><circle cx="60" cy="-14" r="6" fill="#7dd3fc"/></g>'+evoGem(60,18,1.1,"#ec4899","#fff")+FF("malang",60,76,1.02,1)})}
function malangE2(){var u="mw"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#a78bfa",ao:.7,ar:90,sh:66,defs:G3(u+"b","#93c5fd","#9f6ff5","#ec7be6")+G3(u+"k","#60a5fa","#6d28d9","#be3fb4")+GR(u+"y","#fff3a0","#ea8a04"),
 body:MR(P("M26 112C-6 116 -24 94 -22 62C-20 42 -6 32 6 38C16 44 12 58 2 56C-2 70 8 80 26 78Z",g("k"),3.8)+P("M8 40C2 40 -2 36 -2 30","none",0))+
  P("M-6 122C-22 132 -4 140 12 136C26 142 40 134 54 138C70 142 82 134 98 137C114 140 142 134 126 122C118 114 122 100 118 84C112 48 92 30 60 30C28 30 8 48 2 84C-2 100 2 114 -6 122Z",g("b"),4.2)+
  P("M-6 122C8 112 18 126 32 120C46 112 54 126 70 119C84 112 96 126 108 118C114 114 120 116 126 122C142 134 114 140 98 137C82 134 70 142 54 138C40 134 26 142 12 136C-4 140 -22 132 -6 122Z","#fff",0,' opacity=".22"')+
  '<path d="M14 96C12 72 20 56 34 48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/><g fill="#fff" opacity=".4"><circle cx="104" cy="108" r="6.4"/><circle cx="92" cy="118" r="3.4"/><circle cx="20" cy="112" r="4"/></g>'+
  P("M22 38L4 -6L32 8L42 -20L60 2L78 -20L88 8L116 -6L98 38Q60 22 22 38Z",g("y"),4)+P("M24 38Q60 22 96 38L94 46Q60 31 26 46Z",g("y"),3)+'<g stroke="'+ST+'" stroke-width="2.8"><circle cx="4" cy="-6" r="6" fill="#f9a8d4"/><circle cx="116" cy="-6" r="6" fill="#f9a8d4"/><circle cx="42" cy="-20" r="6" fill="#7dd3fc"/><circle cx="78" cy="-20" r="6" fill="#7dd3fc"/></g>'+evoGem(60,17,1.5,"#ec4899","#fff")+FF("malang",60,82,1.14,2)})}
/* ───── 헥사 → 헥사 가디언 → 헥사 오메가 : 옆 날개와 껍질이 겹겹이 ───── */
function hexP(cx,cy,r){var d="";for(var i=0;i<6;i++){var a=-Math.PI/2+i*Math.PI/3;d+=(i?"L":"M")+(cx+Math.cos(a)*r).toFixed(1)+" "+(cy+Math.sin(a)*r).toFixed(1)}return d+"Z"}
function hexKS(u,y,s){return '<g transform="translate(60 '+y+') scale('+s+')">'+P(hexP(0,0,18),"#1b1040",3,' stroke="#f9a8d4"')+'<text x="0" y="6" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-style="italic" font-weight="900" font-size="16" fill="#e0d4ff">KS</text></g>'}
function hexaE1(){var u="hg"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:1,aura:"#c084fc",defs:'<linearGradient id="'+u+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be3fb"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient>'+GR(u+"i","#e4dcff","#b69bfa")+GR(u+"w","#bae6fd","#8b5cf6"),
 body:MR(P("M20 82L-14 96L-6 70L14 58Z",g("w"),3.2)+P("M22 66L-14 26L-10 58L8 82Z",g("w"),3.4))+P("M36 108L22 118H52L60 112L68 118H98L84 108Z",g("w"),3.2)+
  P(hexP(60,62,56),g("b"),4)+P(hexP(60,62,43),g("i"),2.8,' stroke="#fff" stroke-opacity=".9"')+
  P("M60 19L97 40.5L78 50L60 40L42 50L23 40.5Z","#fff",0,' opacity=".28"')+hexKS(u,6,.95)+FF("hexa",60,72,.98,1)+evoGem(60,106,1,"#f9a8d4","#fff")})}
function hexaE2(){var u="ho"+(++bbN),g=function(k){return "url(#"+u+k+")"};
 return EV(u,{st:2,vb:VB2,aura:"#a855f7",ao:.75,ar:90,sh:44,defs:'<linearGradient id="'+u+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67d5fb"/><stop offset=".5" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient>'+GR(u+"i","#ddd3ff","#a184f7")+GR(u+"w","#a5e4fd","#6d28d9")+GR(u+"k","#f0abfc","#86198f"),
 body:MR(P("M24 100L-18 134L-14 102L8 78Z",g("k"),3.4)+P("M20 88L-25 88L-16 62L10 56Z",g("w"),3.4)+P("M22 66L-24 -14L-14 -4L-10 -28L38 30Z",g("w"),3.8)+'<path d="M-12 4L16 46M-10 74L10 72M-8 114L12 94" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>')+
  P("M30 118L10 134H50L60 126L70 134H110L90 118Z",g("w"),3.6)+
  P(hexP(60,66,68),g("b"),4.4)+MR(P("M1.1 66V32L18 42V90L1.1 100Z",g("k"),3)+'<path d="M7 48V84" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>')+
  P(hexP(60,66,48),g("i"),3,' stroke="#fff" stroke-opacity=".95"')+P("M60 -14L98 10L84 30L60 18L36 30L22 10Z",g("b"),3.8)+hexKS(u,6,1.05)+FF("hexa",60,76,1.08,2)+evoGem(60,112,1.5,"#f9a8d4","#fff")})}
var EVO_FN={bulbul:[bulbulE1,bulbulE2],coini:[coiniE1,coiniE2],doldol:[doldolE1,doldolE2],gamdol:[gamdolE1,gamdolE2],jjirit:[jjiritE1,jjiritE2],banjjak:[banjjakE1,banjjakE2],malang:[malangE1,malangE2],hexa:[hexaE1,hexaE2]};
var EVO_INFO={
 bulbul:[["이그니","큰불꽃 요정","옆 불꽃이 쑥 자란 뜨거운 불꽃이에요","불꽃이 커졌어요! 더 뜨거워요, 활활!"],["피닉스","불꽃 날개 군주","거대한 불꽃 날개를 펼친 불꽃의 군주예요","내 불꽃은 꺼지지 않아요, 활활!"]],
 coini:[["골디","황금 톱니","테두리에 황금 톱니가 돋은 스타더스트예요","황금 톱니가 돋았어요! 짤랑!"],["아우룸","쌍둥이 코인 대포","양쪽 코인 대포로 스타더스트를 쏘는 거대 코인이에요","코인 대포 준비 끝! 짤랑!"]],
 doldol:[["크리돌","수정 바위","몸에 박힌 보석이 쑥쑥 자란 단단한 바위예요","보석이 자랐어요! 더 단단해요, 돌돌~"],["다이돌","보석산 대장","등에 알록달록 보석산을 키운 듬직한 광부예요","등에 보석이 한가득이에요! 돌돌~"]],
 gamdol:[["패드론","발톱 패드","손잡이가 발톱으로 자란 날쌘 게임패드예요","손잡이가 발톱이 됐어요! 삑!"],["기가패드","트리거 대포","트리거가 대포로 변한 최강 게임패드예요","트리거 대포 장전 완료! 삑!"]],
 jjirit:[["썬더","번개 털뭉치","가시와 번개 귀가 길어진 번개 털뭉치예요","온몸이 찌릿찌릿해요! 찌릿!"],["라이덴","천둥 짐승","거대한 번개 갈기를 두른 천둥 짐승이에요","우르릉 쾅! 놀랐죠? 찌릿!"]],
 banjjak:[["스텔라","혜성 별","황금 빛살과 혜성 꼬리가 생긴 별이에요","혜성 꼬리가 생겼어요! 반짝!"],["갤럭시아","은하 별","고리를 두르고 은하를 품은 거대한 별이에요","온 은하가 내 안에 있어! 반짝!"]],
 malang:[["말랑트","물결 슬라임","덩치와 왕관이 커진 힘센 슬라임이에요","덩치가 커졌어요! 말랑~"],["말랑킹","파도 슬라임 왕","파도 같은 팔을 휘두르는 거대 슬라임 왕이에요","다 같이 말랑하게 놀아요, 말랑~"]],
 hexa:[["헥사 가디언","날개 수호자","날개 칼날이 자란 엠블럼 수호자예요","날개가 자랐어요! 광장은 내가 지켜요, 헥!"],["헥사 오메가","궁극의 수호자","겹겹의 껍질과 여섯 날개를 가진 궁극의 수호자예요","언제나 광장을 지킬게요, 헥!"]]
};
var SPF={bulbul:bbSVG,coini:coinSVG,doldol:doldolSVG,gamdol:gamdolSVG,jjirit:jjiritSVG,banjjak:banjjakSVG,malang:malangSVG,hexa:hexaSVG};
function svg(m,st){return st>0&&EVO_FN[m.id]?EVO_FN[m.id][st-1]():(SPF[m.sp]?SPF[m.sp]():"")}
function info(m,st){var i=st>0&&EVO_INFO[m.id]?EVO_INFO[m.id][st-1]:null;return i?{name:i[0],kind:i[1],trait:i[2],hi:i[3]}:{name:m.name,kind:m.kind,trait:m.trait,hi:m.hi}}
return {MASC:MASC,svg:svg,info:info,EVO_LV:EVO_LV,LV_MAX:LV_MAX,bondFor:bondFor,lvOfBond:lvOfBond,evoStage:evoStage};
})();

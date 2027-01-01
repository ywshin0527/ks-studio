/* 별빛백과: 이름을 치면 알려 주는 작은 백과사전. 게임 안(📚)과 wiki.html에서 같이 써요.
   아직 못 만난 친구는 그림자로, 진화 레벨·다음 모습·숨은 곳은 비밀로 남겨요. */
(function(){
"use strict";
var W=window.KSWILD,R=window.KSREP,K=window.KSGO,Y=window.KSSTORY;
var TY={fire:["🔥","불꽃"],water:["💧","물"],grass:["🌿","풀"],elec:["⚡","번개"],star:["⭐","별"]},ZN={plaza:"별빛 광장",fire:"노을 화산",water:"물방울 바다",grass:"새싹 숲",elec:"네온 시티",star:"별빛 언덕",sea:"별빛 바다"};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var ty=function(t){return '<span class="ty ty-'+t+'">'+TY[t][0]+" "+TY[t][1]+"</span>"},rr=function(r){return '<span class="rr" style="--c:'+K.RCOL[r]+'">'+K.RAR[r]+"</span>"};
var CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",cho=function(s){return s.replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-44032)/588)]})},nrm=function(s){return String(s).toLowerCase().replace(/\s+/g,"")};
var link=function(q,t){return '<button class="wl" data-q="'+esc(q)+'">'+esc(t||q)+"</button>"},beats=function(t){return (K.ADV[t]||[]).map(function(x){return ty(x)}).join(" ")},weak=function(t){return K.TYPES.filter(function(x){return (K.ADV[x]||[]).indexOf(t)>=0}).map(ty).join(" ")};
/* 항목: {n 이름, i 그림글자, c 종류, k 같이 찾는 말, h 내용} */
function build(o){
  var L=[],add=function(c,i,n,k,h){L.push({c:c,i:i,n:n,k:k||"",h:typeof h==="function"?h:function(){return h}})},ul=function(a){return "<ul><li>"+a.join("</li><li>")+"</li></ul>"},P=function(s){return "<p>"+s+"</p>"};
  R.MASC.forEach(function(m){var d=K.SP[m.id];L.push({c:"친구",id:m.id,met:1,n:m.name,k:"대표 케스몬 "+TY[d.type][1]+" "+(m.kind||""),h:function(){return P(ty(d.type)+" <b>대표 케스몬</b>"+(m.kind?" · "+esc(m.kind):""))+P(esc(m.trait||""))+P("특기 <b>"+esc(K.SK[m.id].n)+"</b> · 성격 <b>"+K.TRAIT[K.SK[m.id].t][0]+"</b> ("+K.TRAIT[K.SK[m.id].t][1]+")")+P("대표 케스몬 8마리는 모험을 시작할 때 부엉 박사 연구소에서 <b>딱 한 번</b> 고를 수 있어요.")}})});
  W.list.forEach(function(m){var d=K.SP[m.id],met=o.dex&&o.dex[m.id],leg=d.rar>=4;L.push({c:"친구",id:m.id,met:!!met,n:m.name,k:m.kind+" "+TY[d.type][1]+" "+K.RAR[d.rar]+(d.ride==="s"||d.type==="water"&&d.ride?" 바다":"")+(d.ride?" 타기 탈것":""),h:function(){var s=K.SK[m.id],r=d.ride,sw=d.type==="water"&&r;
    var where=leg?""+(d.rar===5?"신전의 미로에서 흔적 셋을 찾으면 나타나요. 친구와 레이드로 싸워요! ":"깊은 동굴 끝에 산다는 소문이 있어요. ")+""+link(Y.CAVE[d.type].n):(sw||m.id==="penggeuri"?"먼바다와 ":"")+ZN[d.type]+"에서 만날 수 있어요";
    if(!met)return P(ty(d.type)+" "+rr(d.rar))+P("<b>아직 만나지 못한 친구예요.</b>")+P("📍 "+where)+P("만나서 친구가 되면 이 페이지가 채워져요!");
    return P(ty(d.type)+" "+rr(d.rar)+" · "+esc(m.kind))+P(esc(m.trait)+" <b>“"+esc(m.cp)+"”</b>")+"<dl><dt>사는 곳</dt><dd>"+(d.ny?(d.rar===4?"🥁 해맞이 북을 울리면 첫 해와 함께 찾아와요":"🧧 새해 잔치 때 온 들판"):d.xm?(d.rar===4?"🔔 고요한 밤의 종을 울리면 찾아와요":"🎄 크리스마스 이벤트 때 눈 내리는 들판"):where)+"</dd><dt>키</dt><dd>보통 "+d.h.toFixed(1)+"m</dd><dt>특기</dt><dd>"+esc(s.n)+"</dd><dt>성격</dt><dd>"+K.TRAIT[s.t][0]+" · "+K.TRAIT[s.t][1]+"</dd><dt>잘 이기는 타입</dt><dd>"+beats(d.type)+"</dd><dt>조심할 타입</dt><dd>"+weak(d.type)+"</dd><dt>타기</dt><dd>"+(!r?"작아서 탈 수 없어요":r==="f"?(sw?"🪽 하늘도 날고 🐬 바다도 헤엄쳐요":"🪽 등에 타고 하늘을 날아요"):sw?"🐬 등에 타고 바다를 달려요":"🏇 등에 타고 땅을 달려요")+"</dd><dt>진화</dt><dd>"+(d.evo?"자라면 모습이 달라진대요. 언제, 어떻게? 그건 비밀!":"지금 모습 그대로 쭉 함께해요")+"</dd>"+(d.rar===5?"<dt>신화 능력</dt><dd>"+K.mythMv(m.id).map(function(x){return esc(x.n)}).join(" · ")+"</dd>":"")+"</dl>"}})});
  K.TYPES.forEach(function(t){add("타입",TY[t][0],TY[t][1]+" 타입",t+" 상성",function(){return P(ty(t)+" 친구들은 "+beats(t)+" 에게 <b>굉장한</b> 공격을 해요.")+P(weak(t)+" 의 공격은 조심하세요!")+P("많이 사는 곳: "+link(ZN[t]))});
    add("장소",TY[t][0],ZN[t],TY[t][1]+" 지역",P("별빛 광장 둘레에 있는 다섯 지역 가운데 하나예요. "+ty(t)+" 친구가 많이 살아요.")+P("레이드 문과 정거장이 있고, 어딘가에 "+link(Y.CAVE[t].n)+" 입구도 있어요."));
    add("동굴","🕳️",Y.CAVE[t].n,"전설 동굴 "+TY[t][1],P(ZN[t]+"에 있는 전설의 동굴이에요. 문은 언제나 열려 있어요! 방 사이에는 <b>날마다 바뀌는 미로</b>가 있고, 떠도는 그림자에게 닿으면 미로 입구로 돌아가요. 수수께끼를 풀 때마다 한 칸씩 나아가요.")+P("전설보다 높은 등급, <b>신화</b>도 있어요! 마지막 문을 열면 동굴 어딘가에 흔적이 나타나요. 흔적 셋을 찾으면 <b>Lv.50 신화</b>를 만나요. 능력이 13가지라서 <b>친구와 함께 레이드</b>로 싸워요(혼자도 되지만 아주 어려워요). 이기면 링크 기회가 다섯 번!")+P("끝까지 가면 전설이 “용케 왔군” 하고 나타나요. 전설도 <b>친구와 함께 레이드</b>로 싸우고, 이기면 함께한 모두와 친구가 돼요. 모두 열 명까지 함께 들어갈 수 있어요!")+P("벽에 적힌 글: <i>“"+esc(Y.CAVE[t].wall[0])+"”</i>"))});
  add("장소","⭐","별빛 광장","시작 마을",P("모험이 시작되는 한가운데 마을이에요. 큰별과 부엉 박사 연구소, 알록달록한 집들이 있어요."));
  add("장소","🌊","별빛 바다","수영 헤엄 물 먼바다",P("육지 바깥의 넓은 바다예요. 걸어 들어가면 <b>튜브</b>를 타고 둥둥 헤엄쳐요.")+P("큰 물 친구가 있으면 "+link("바다 타기")+"로 훨씬 빨리 갈 수 있어요. 섬이 세 개 있어요!")+P("너무 멀리 가면 안개가 짙어서 더 갈 수 없어요."));
  K.ISLES.forEach(function(s){add("장소","🏝️",s.n,"섬 보물상자 바다",P("별빛 바다에 있는 작은 섬이에요. 보물상자를 <b>하루에 한 번</b> 열 수 있어요: ✦15와 보주 하나!")+P("지도에서 🏝️ 표시를 찾아보세요."))});
  add("장소","🦉","부엉 박사 연구소","부엉박사",P("광장에 있는 연구소예요. 여기서 첫 친구를 고르고 이야기를 시작해요. 막히면 박사님께 물어보세요."));
  add("장소","🏡","우리 집","집 마당 침대 거실 부엌 꾸미기 가구",P("하늘에 뜬 작은 섬의 이층집이에요. 마당에서는 친구들이 뛰어놀고, 집 안에는 거실·부엌·침실·욕실·놀이방이 있어요.")+ul(["🛏️ 침대에서 자면 하루 한 번 빛이 가득 차요","🎁 빛나무 선물도 하루 한 번","💗 치료소에서 다친 친구를 바로 치료해요","💦 연못에 들어가 물장구를 쳐요","🔔 작은 친구를 두 명까지 데려와요","🎨 벽·바닥·지붕 색을 바꾸고 물건을 사서 놓아요","🍓 간식을 주면 "+link("친밀도")+"가 올라요"]));
  add("장소","❓","숨은 정원","비밀 장소 히든",o.secret?P("버섯 고리 아래에 있던 비밀의 정원! 이미 찾아냈군요. 친구들에게는 비밀로 해 줘요."):P("지도에 없는 곳이 있다는 소문이에요. <b>버섯</b>을 조심해서 살펴보라던데…"));
  var hd=o.hid||[],hq=function(k,i,n,t,f,h){var on=hd.indexOf(k)>=0;add("장소",on?i:"❓",on?n:t,"비밀 장소 히든맵",P(on?f:h)+(on?P("안에서 숨은 것 다섯 개를 찾으면 보물상자가 열려요. 보물은 <b>하루에 한 번</b>: ✦20과 좋은 보주!"):""))};
  hq("deep","🔱","가라앉은 신전","소문: 바다의 구멍","먼바다 소용돌이 아래에 잠긴 옛 신전이에요. 물 친구가 많이 살아요. 조개가 입을 벌릴 때 진주를 꺼내요.","물방울 바다를 지나 아주 먼바다에 <b>빙글빙글 도는 물</b>이 있대요. 배들은 모두 피해 간다던데…");
  hq("sky","🌈","구름 위 하늘섬","소문: 하늘의 고리","무지개다리로 이어진 하늘섬이에요. 하늘을 나는 친구가 많이 살아요. 바람 종 다섯 개를 2분 안에 모두 울려요.","나는 친구를 타고 <b>더 못 올라갈 만큼 높이</b> 올라간 사람만 봤대요. 별빛 언덕 쪽 하늘이라던데…");
  hq("flip","🙃","거꾸로 도시","소문: 이상한 신호등","하늘에 도시가 매달린 곳이에요. 번개 친구가 많이 살아요. 숫자를 5번부터 거꾸로 찾아요.","네온 시티에 고장 난 신호등이 네 개 있대요. <b>몇 번 깜빡이는지</b> 세어 본 사람이 있을까요?");
  add("놀이","🔗","링크","잡기 친구 되기 사귀기",P("야생 친구와 마음을 잇는 일이에요. 배틀로 조금 약해졌을 때, <b>고리가 가장 작을 때</b> 누르면 제일 잘 통해요.")+P("링크에는 "+link("빛")+"을 쓰고, 좋은 "+link("암즈")+"일수록 잘 이어져요."));
  add("놀이","⚔️","배틀","싸움 공격 기운",P("차례대로 기술을 골라요. 기술에는 <b>기운</b>이 들고, 기운 모으기로 다시 채워요.")+P("타입이 중요해요! ")+ul(K.TYPES.map(function(t){return ty(t)+" → "+beats(t)}))+P("훈련사와 다른 사람과도 배틀할 수 있어요."));
  add("놀이","👑","레이드","보스 대장",P("레이드 문에서 커다란 보스와 여럿이 싸워요. 바닥이 빨갛게 물들면 <b>대시</b>로 피하세요!")+P("친구들과 함께 가면 훨씬 쉬워요."));
  add("놀이","🦋","진화","자라기 변신",P("친구를 키우다 보면 어느 날 몸이 빛나면서 모습이 바뀌어요. 같은 몸, 같은 색에서 특징이 더 멋지게 자라요.")+P("언제 진화하는지, 어떤 모습이 되는지는 <b>비밀</b>이에요. 직접 키워서 확인해 보세요!"));
  add("놀이","🏇","타기","탈것 라이드 날기 비행",P("키가 1.5m가 넘는 큰 친구를 팀에 넣으면 등에 탈 수 있어요.")+ul(["🏇 땅을 달리는 친구","🪽 하늘을 나는 친구 (▲▼로 높이 바꾸기)","🐬 "+link("바다 타기")]));
  add("놀이","🐬","바다 타기","돌고래 고래 상어 수영 바다",P("큰 물 친구는 바다에서 탈 수 있어요. ▲를 누르면 물 위로 점프!")+P("고래와 물의 용처럼 나는 물 친구는 ▲로 하늘까지 날아오르고, ▼로 다시 바다에 내려와요.")+P("아직 없다면 바닷가에서 <b>돌고래를 빌려</b> 탈 수 있어요."));
  add("놀이","🎣","낚시","연못 물고기",P("연못가에서 낚싯대를 던지고, 찌가 쑥 들어갈 때 당겨요. 물 친구가 낚이기도 해요!"));
  add("놀이","💫","별고리 달리기","경주 레이스",P("하늘에 뜬 고리 14개를 차례로 지나요. 빠를수록 좋은 기록!"));
  add("놀이","⛏️","보물 파기","땅파기",P("땅에서 반짝이는 자리를 찾아 파 보세요. 자리는 매일 바뀌어요."));
  add("놀이","🌠","별똥별","",P("가끔 하늘에서 떨어져요. 빛기둥이 사라지기 전에 달려가서 주워요."));
  add("놀이","🔄","교환","바꾸기 친구",P("‘같이 놀기’에서 다른 사람과 친구를 바꿀 수 있어요. 둘 다 좋다고 해야 바뀌어요."));
  add("놀이","👋","다른 사람","멀티 같이 놀기 온라인",P("같은 세상에서 노는 사람이 가까이 오면 화면에 보여요. 다가가서 인사하고, 배틀하고, 교환해 보세요."));
  add("놀이","🚶","걷기와 위치","GPS 진짜 위치",P("보통은 화면의 조이스틱으로 걸어요. 폰에서 ⚙️ 설정의 <b>진짜로 걷기</b>를 켜면, 밖에서 걸은 만큼 게임에서도 같이 걸어요. 처음에는 꺼져 있어요.")+P("진짜 위치는 <b>내 기기 안에서만</b> 쓰고 서버로 보내지 않아요. 다른 사람에게는 게임 속 위치만 보여요. 걸을 때는 앞을 보고, 어린이는 꼭 어른과 함께해요."));
  add("물건","💠","빛","에너지",P("링크할 때 쓰는 힘이에요. 1분에 하나씩 차고, 정거장·빛 물약·우리 집 침대로도 채워요."));
  add("물건","✦","스타더스트","별가루 돈 코인",P("배틀, 임무, 보물에서 얻어요. 상점과 우리 집에서 써요."));
  add("물건","⭐","정거장","스탑",P("돌고 있는 큰 별이에요. 가까이 가면 스타더스트와 보주를 받을 수 있어요."));
  add("물건","🔮","보주","orb "+Object.keys(K.ORBS).map(function(k){return K.ORBS[k]}).join(" "),P("친구에게 끼워 주면 힘이 세지고, 배틀과 레이드에서 <b>보주 기술</b>을 쓸 수 있어요. 불꽃·물·풀·번개·별 보주는 <b>같은 속성 친구만</b> 달 수 있어요.")+P("배틀에서는 두 턴이 지나면 쓸 수 있고, 쓴 다음에는 빛을 다시 모아야 해요. 같은 보주 세 개를 합치면 등급이 오르고 기술도 바뀌어요!")+Object.keys(K.ORBSK).map(function(k){return P("<b>"+K.ORBS[k]+"</b>")+ul([0,1,2,3,4].map(function(r){var o={k:k,r:r};return K.RAR[r]+" · <b>"+K.orbMove(o).n+"</b> — "+K.orbSay(o)}))}).join(""));
  add("물건","🦾","암즈","팔찌 링크 장치",P("손목에 차는 링크 장치예요. 좋을수록 링크가 잘 되고, 빛과 팀 자리도 늘어나요.")+ul(Object.keys(K.ARMS).map(function(k){var a=K.ARMS[k];return rr(a.r)+" <b>"+a.n+"</b> · 빛 "+a.en+" · 팀 "+a.slot+"명"})));
  Object.keys(K.SHOP).forEach(function(k){var s=K.SHOP[k];add("물건",s[2],s[0],"상점",P(esc(s[3]))+P("상점에서 ✦"+s[1]+(s[4]?"부터 (레벨이 높을수록 비싸져요)":"")))});
  add("놀이","❤️","친밀도","하트 쓰다듬기 간식",P("우리 집에서 쓰다듬고 간식을 주면 하트가 차요. 친하면 급소를 잘 맞히고, 쓰러질 공격을 버티기도 해요."));
  add("놀이","👤","아바타 꾸미기","여자 남자 머리 양갈래 포니테일 단발 리본 모자 옷 설정",P("⚙️ 설정에서 <b>아바타 꾸미기</b>를 누르면 여자와 남자, 머리 모양 6가지, 모자나 리본, 머리색과 옷 색을 골라요. 같이 노는 친구에게도 그 모습으로 보여요."));
  add("놀이","🩹","다침과 치료","회복 병원 치료소 아파",P("배틀에서 맞은 만큼 친구가 다친 채로 남아요. <b>우리 집 치료소</b>에 가면 모두 바로 나아요. 침대에서 자도 나아요.")+P("30분 동안 쉬면 저절로 나아요. 사람끼리 하는 배틀, 레이드, 전설과의 배틀은 늘 건강하게 시작해요."));
  add("놀이","✨","색다른 친구","이로치 샤이니",P("아주 가끔 색이 다른 친구가 나와요. 무지개 향을 쓰면 5배 잘 만나요!"));
  add("놀이","💯","레벨","만렙 50",P("사람도 친구들도 최고 레벨은 <b>50</b>이에요."));
  add("놀이","⭐","케스몬","마스코트 몬스터 이름 뜻 KS STUDIO",P("별빛 세상에 사는 친구들을 모두 <b>케스몬</b>이라고 불러요. KS STUDIO의 KS와 몬스터를 합친 이름이에요.")+P("대표 케스몬 8마리와 야생 케스몬 "+W.list.length+"종이 있어요."));
  add("놀이","🌟","기적의 변신","전설로 변신 확률 링크",P("링크에 성공한 순간, 정말 아주 가끔 새 친구가 눈부시게 빛나며 <b>같은 타입의 전설</b>로 변해요. 200번에 한 번쯤 일어나는 기적이에요!"));
  add("놀이","🎄","별빛 크리스마스","산타 눈꽃 사탕 겨울 이벤트 선물 트리",P("12월 24일부터 1월 10일까지 온 세상에 눈이 내려요. 광장의 큰 트리에서 날마다 선물을 열고, 들판의 분홍 빛기둥을 따라가 잃어버린 선물 여섯 개를 찾아요.")+P("모은 <b>🍬 눈꽃 사탕</b>은 산타 할아버지의 가게에서 집 꾸미기 물건이나 오브로 바꿔요. 사탕 "+K.XM.bell+"개로 <b>고요한 밤의 종</b>을 울리면 전설의 별사슴 <b>성야록</b>이 찾아와요!")+P("크리스마스 케스몬 "+K.XMAS_IDS.length+"종은 이 기간에만 만날 수 있어요."));
  add("놀이","🧧","별빛 새해 잔치","새해 설날 복주머니 떡국 할머니 세배 윷놀이 연 소원 등불 이벤트 1월",P("1월 한 달 동안 별빛 광장에서 잔치가 열려요. 떡국 할머니에게 날마다 <b>세배</b>하고 세뱃돈을 받아요. 첫 세배에는 <b>갓</b>도 받아요!")+P("🪁 줄이 끊어진 <b>방패연 다섯 개</b>가 들판을 빙글빙글 날아다녀요. 밑에서 달려가 잡아요.<br>🎲 <b>윷놀이</b>: 말 두 개를 먼저 다 들여보내면 이겨요. 윷·모가 나오거나 상대 말을 잡으면 한 번 더! 하루 "+K.NY.yut+"판까지 복주머니를 받아요.<br>🏮 <b>소원 등불</b>: 하루 한 번, 고른 소원대로 힘이 생겨요.")+P("모은 <b>🧧 복주머니</b>로 집 꾸미기 물건을 바꿔요. "+K.NY.sun+"개로 <b>해맞이 북</b>을 울리면 새해 첫 해와 함께 전설의 세 발 까마귀 <b>삼족오</b>가 날아와요!")+P("새해 케스몬 "+K.NY_IDS.length+"종은 이 기간에만 만날 수 있어요."));
  add("놀이","📖","도감","모으기",P("야생 케스몬은 모두 <b>"+W.list.length+"종</b>이에요. 만난 친구는 도감과 별빛백과에 채워져요."));
  add("인물","🦉","부엉 박사","박사님",P("별빛 광장 연구소의 박사님. 첫 친구를 소개해 주고, 이야기 내내 도와줘요."));
  K.NPCS.forEach(function(n){if(n.folk!==undefined||n.gang!==undefined||n.boss||n.top||n.ap!==undefined)return;var L=n.lead,B=L!==undefined&&K.BADGE[L];add("인물",B?"🏮":n.champ?"🏆":n.rival?"⚡":"🧢",n.n,B?"마을 대장":"훈련사",P(B?K.TOWNS[L].n+"의 대장이에요. 시합에서 이기면 "+B[1]+" "+B[0]+"를 받아요.":n.rival?"나와 같은 날 모험을 시작한 라이벌! 내가 자라면 하루도 같이 강해져요.":n.champ?"광장에서 기다리는 챔피언이에요. 준비가 되면 도전해 보세요.":ZN[n.t]+"에서 만날 수 있는 훈련사예요. "+ty(n.t)+" 친구를 좋아해요.")+(B?P("마을 규칙 · "+K.RULE[L][0]+": "+K.RULE[L][1]):""))});
  K.TOWNS.forEach(function(w,v){if(v>9)return;add("장소","🏘️",w.n,"마을",P(Y.TOWN[v].d+"이에요.")+P("분수와 별등, 시합장, 편의점, 치료소가 있고 건물 여덟 곳에 들어가 조사할 수 있어요."))});
  add("놀이","🏮","여행 등불","빛씨 모으기",P("마을 대장을 이기면 받는 빛씨를 넣는 등불이에요. 가까운 마을 다섯 곳을 먼저 이기면 먼 마을 대장에게도 도전할 수 있어요."));
  add("놀이","🧱","막힌 길과 별돌","숨은 마을 찾기",P("처음 가는 마을은 지도에 안 나와요. 단서를 보고 직접 찾아가요! 마을 둘레가 막혀 있으면 근처에 숨은 별돌을 모두 찾아요. 가까워질수록 🔥 뜨거워져요.")+P("마을 대장은 뒤로 갈수록 세져요. 지면 친구들을 더 키우고, 상성이 좋은 친구와 보주를 데리고 다시 도전해요."));
  add("놀이","🚨","긴급 사건","마을에서 조사하기",P("마을에 🚨 표시가 뜨면 분수 옆 사건판으로 가요. 건물에서 단서 세 개를 찾고, 추리하고, 배틀로 이기면 해결! 상처약 2개와 보주를 받아요."));
  add("놀이","🩹","상처약","편의점 물건",P("마을 편의점에서 스타더스트로 사요. 다친 케스몬에게 가방에서 꺼내 써요."));
  L.forEach(function(e){e.a=nrm(e.n);e.b=nrm(e.n+e.k);e.o=cho(e.a)});return L;
}
function find(L,q){q=nrm(q);if(!q)return[];var c=/^[ㄱ-ㅎ]+$/.test(q);return L.map(function(e){var s=c?(e.o.indexOf(q)===0?2:e.o.indexOf(q)>0?1:0):e.a===q?5:e.a.indexOf(q)===0?4:e.a.indexOf(q)>0?3:e.b.indexOf(q)>=0?2:0;return[s,e]}).filter(function(x){return x[0]}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]})}
function mount(el,o){
  o=o||{};var L=build(o),cat="",pic=function(e){return e.id?'<span class="pp'+(e.met?"":" shd")+'">'+(W.by[e.id]?W.svg(W.by[e.id],0):R.svg(R.MASC.filter(function(m){return m.id===e.id})[0],0))+"</span>":'<span class="wi">'+e.i+"</span>"};
  el.className="wk";el.innerHTML='<h3>📚 별빛백과</h3><form class="ws"><input type="search" id="wkQ" autocomplete="off" maxlength="30" placeholder="궁금한 이름을 써 보세요 (예: 돌고롱, 레이드, ㅂㄷ)" aria-label="별빛백과에서 찾기"><button class="go">찾기</button></form><div class="tabs sm" id="wkT"></div><div id="wkR" aria-live="polite"></div>';
  var I=el.querySelector("#wkQ"),T=el.querySelector("#wkT"),B=el.querySelector("#wkR"),cats=["친구","장소","동굴","놀이","물건","인물","타입"];
  var tabs=function(){T.innerHTML=cats.map(function(c){return '<button type="button" data-c="'+c+'" class="'+(c===cat?"on":"")+'">'+c+"</button>"}).join("")},list=function(a,t){B.innerHTML=(t?'<p class="note">'+t+"</p>":"")+'<div class="wg">'+a.map(function(e){return '<button type="button" data-n="'+L.indexOf(e)+'">'+pic(e)+"<b>"+esc(e.n)+"</b></button>"}).join("")+"</div>"};
  var home=function(){var r=[];while(r.length<6){var e=L[Math.random()*L.length|0];if(r.indexOf(e)<0)r.push(e)}list(r,"오늘은 이런 걸 읽어 볼까요?")},page=function(e){B.innerHTML='<article class="wp"><div class="wh">'+pic(e)+"<h4>"+esc(e.n)+"</h4><small>"+e.c+"</small></div>"+e.h()+"</article>";if(B.scrollIntoView&&I!==document.activeElement)I.scrollIntoView({block:"nearest"})};
  var go=function(ent){var q=I.value.trim();cat="";tabs();if(!q)return home();var a=find(L,q);if(!a.length){B.innerHTML='<p class="note">“'+esc(q)+'”은(는) 아직 백과에 없어요. 다른 말로 찾아볼까요?</p>';return}if(a[0].a===nrm(q)||a.length===1||ent===2)page(a[0]);else list(a.slice(0,60),a.length+"개를 찾았어요")};
  I.oninput=function(){go()};el.querySelector("form").onsubmit=function(e){e.preventDefault();go(1);I.blur()};
  el.onclick=function(ev){var b=ev.target.closest("[data-c],[data-n],[data-q]");if(!b)return;if(b.dataset.c){cat=b.dataset.c;I.value="";tabs();list(L.filter(function(e){return e.c===cat}))}else if(b.dataset.q){I.value=b.dataset.q;go(2)}else{var e=L[+b.dataset.n];I.value=e.n;page(e)}};
  ["keydown","keyup"].forEach(function(k){I.addEventListener(k,function(e){e.stopPropagation()})});
  tabs();if(o.q){I.value=o.q;go(2)}else home();
}
window.KSWIKI={mount:mount,build:build,find:find};
})();

/* ══════════════ 데이터 계층 ══════════════ */
const LS_KEY='coffeeLogApp.v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const nowTime=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};

let S={beans:[],logs:[],recipes:[],settings:{grinders:['코만단테 C40','1Zpresso JX-Pro','바라짜 엔코','니치 제로','기타'],waters:['정수','생수(삼다수)','브리타','수돗물','기타']}};

function load(){try{const raw=localStorage.getItem(LS_KEY); if(raw){const p=JSON.parse(raw); S={...S,...p, settings:{...S.settings,...(p.settings||{})}};}}catch(e){console.warn('load fail',e);} migrate();}
function migrate(){
  if(!Array.isArray(S.settings.flavorTags)||!S.settings.flavorTags.length)S.settings.flavorTags=FLAVOR_TAGS.slice();
  S.beans.forEach(b=>{
    if(!Array.isArray(b.purchases)){
      b.purchases=(b.weight||b.price)?[{date:b.buyDate||b.roastDate||todayStr(),amount:+b.weight||0,price:+b.price||null,memo:'최초 등록'}]:[];
    }
    if(b.noStock===undefined)b.noStock=false;
    if(!Array.isArray(b.adjustments))b.adjustments=[]; // v1.4: 실측 보정 이력
    if(b.finishedDate===undefined)b.finishedDate=null; // v1.4: 소진(사용 완료) 처리
  });
  if(!S.settings.theme)S.settings.theme='auto'; // v1.2: 'light'|'dark'|'auto'
  S.logs.forEach(l=>{if(!Array.isArray(l.photos))l.photos=[];}); // v1.2: 사진 첨부
  if(!S.settings.ui||typeof S.settings.ui!=='object')S.settings.ui={}; // v1.3: UI 꾸미기
  S.recipes.forEach(r=>{if(!Array.isArray(r.steps))r.steps=[];}); // v1.6: 구조화된 단계
}
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(S));}catch(e){toast('⚠️ 저장 실패: 저장공간 부족');}}
function toast(msg){const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._tm); t._tm=setTimeout(()=>t.classList.remove('on'),2200);}

/* 상수 */
const BREW_METHODS=['V60','칼리타 웨이브','오리가미','케멕스','에어로프레스','클레버','프렌치프레스','사이폰','모카포트','콜드브루','기타'];
const ESP_DRINKS=['에스프레소','리스트레토','룽고','아메리카노','라떼','플랫화이트','카푸치노','기타'];
const ROAST_LEVELS=['라이트','라이트-미디엄','미디엄','미디엄-다크','다크'];
const PROCESSES=['워시드','내추럴','허니','무산소 발효','디카페인','기타'];
const TASTE_KEYS=[['aroma','향'],['acidity','산미'],['sweetness','단맛'],['body','바디'],['bitterness','쓴맛'],['aftertaste','후미']];
const FLAVOR_TAGS=['플로럴','자스민','시트러스','레몬','오렌지','베리','블루베리','딸기','스톤프루트','복숭아','열대과일','사과','포도','와인','초콜릿','다크초콜릿','카라멜','흑설탕','견과류','아몬드','헤이즐넛','꿀','바닐라','시나몬','허브','홍차','곡물','스모키','흙내음'];

/* 파생 값 */
const beanById=id=>S.beans.find(b=>b.id===id);
const beanName=id=>{const b=beanById(id); return b?b.name:'(삭제된 원두)';};
const logBeanName=l=>l.beanId?beanName(l.beanId):(l.beanCustom?l.beanCustom+' ✍️':'(원두 미지정)');
function beanUsed(id){return S.logs.filter(l=>l.beanId===id).reduce((s,l)=>s+(+l.dose||0),0);}
const adjSum=b=>(b.adjustments||[]).reduce((s,a)=>s+(+a.delta||0),0);
function beanRemain(b){if(b.finishedDate)return 0; return Math.max(0,(+b.weight||0)-beanUsed(b.id)+adjSum(b));}
function beanForecast(b){ /* v1.4: 남은 회분·소진 예상일 */
  if(b.noStock||b.finishedDate)return null;
  const rem=beanRemain(b); if(rem<=0)return null;
  const ls=S.logs.filter(l=>l.beanId===b.id&&+l.dose>0);
  if(ls.length<2)return null;
  const totDose=ls.reduce((s,l)=>s+ +l.dose,0);
  const avgDose=totDose/ls.length;
  const dates=ls.map(l=>l.date).sort();
  const span=Math.max(1,(new Date(dates[dates.length-1])-new Date(dates[0]))/86400000);
  const rate=totDose/span; /* g/일 */
  return {shots:Math.floor(rem/avgDose), avgDose, days:rate>0?Math.round(rem/rate):null};
}
function restDays(b){if(!b.roastDate)return null; return Math.floor((new Date(todayStr())-new Date(b.roastDate))/86400000);}
function ratioStr(d,w){if(!d||!w)return '—'; return '1 : '+(w/d).toFixed(1);}
function extYield(l){ // 수율% = TDS × 음료량 / 원두량
  if(l.type==='brew'){if(!l.tds||!l.dose)return null; const bev=l.beverage||((+l.water||0)*0.99-(+l.dose||0)*2); if(bev<=0)return null; return (+l.tds*bev/+l.dose);}
  else{if(!l.tds||!l.dose||!l.yield)return null; return (+l.tds*+l.yield/+l.dose);}
}
const fmt1=v=>v==null?'—':(+v).toFixed(1);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

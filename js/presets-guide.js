/* ══════════════ 유명 레시피 프리셋 + 따라하기 가이드 (v1.4) ══════════════ */
/* steps: [초, 안내문] — 가이드 타이머가 경과 시간에 따라 현재 단계를 하이라이트 */
const PRESET_RECIPES=[
 {key:'hoffmann-v60',type:'brew',name:'제임스 호프만 V60 (1컵)',method:'V60',dose:15,water:250,temp:95,grind:'중간-곱게',brewTime:'3:30',
  desc:"유튜브에서 가장 유명한 'Ultimate V60'의 1인분 버전. 뜸 직후 드리퍼를 흔들어(스월) 골고루 적시는 것이 핵심입니다.",
  steps:[[0,'뜸: 물 50g을 붓고 드리퍼를 가볍게 스월'],[45,'1차 푸어: 150g까지 천천히 (1:15까지)'],[75,'2차 푸어: 250g까지 (1:45까지)'],[105,'스푼으로 가장자리 한 바퀴 젓고 가볍게 스월'],[210,'3:30 전후 — 물이 다 빠지면 완료']]},
 {key:'kasuya-46',type:'brew',name:'테츠 카스야 4:6 메소드',method:'V60',dose:20,water:300,temp:92,grind:'굵게',brewTime:'3:30',
  desc:'2016 월드 브루어스컵 우승 레시피. 앞 40%로 단맛·산미를, 뒤 60%로 농도를 조절합니다. 45초 간격 5회 푸어.',
  steps:[[0,'1차: 60g까지 (산미를 줄이려면 70g)'],[45,'2차: 120g까지'],[90,'3차: 180g까지'],[135,'4차: 240g까지'],[180,'5차: 300g까지'],[210,'3:30 전후 — 물이 다 빠지면 완료']]},
 {key:'hoffmann-aeropress',type:'brew',name:'제임스 호프만 에어로프레스',method:'에어로프레스',dose:11,water:200,temp:98,grind:'곱게',brewTime:'3:00',
  desc:'정방향, 뜸 없이 한 번에 붓는 미니멀 레시피. 젓지 않고 기다렸다가 천천히 누릅니다.',
  steps:[[0,'물 200g을 한 번에 붓기 (뜸 없음)'],[15,'뚜껑을 끼우고 그대로 대기 (젓지 않음)'],[120,'2:00 — 가볍게 스월'],[150,'2:30부터 약 30초에 걸쳐 천천히 프레스']]},
 {key:'hoffmann-frenchpress',type:'brew',name:'프렌치프레스 (호프만식)',method:'프렌치프레스',dose:30,water:500,temp:95,grind:'중간',brewTime:'9:00',
  desc:'플런저를 끝까지 누르지 않는 것이 포인트. 미분이 가라앉아 놀랄 만큼 깔끔합니다.',
  steps:[[0,'물 500g을 붓고 그대로 두기'],[240,'4:00 — 크러스트를 저어 깨고 거품 걷어내기'],[300,'5분간 침전 대기'],[540,'9:00 — 플런저를 수면까지만 내리고 바로 따르기']]},
 {key:'clever-basic',type:'brew',name:'클레버 드리퍼 기본',method:'클레버',dose:18,water:270,temp:93,grind:'중간',brewTime:'3:30',
  desc:'침출+여과 하이브리드. 변수가 적어 실패가 드뭅니다. 처음 쓰는 원두 파악용으로도 좋습니다.',
  steps:[[0,'물 270g을 모두 붓고 한 번 젓기'],[30,'뚜껑 덮고 대기'],[150,'2:30 — 서버 위에 올려 배출 시작'],[210,'약 1분간 배출되면 완료']]},
 {key:'espresso-12',type:'espresso',name:'에스프레소 기본 1:2',method:'에스프레소',dose:18,yield:36,temp:93,grind:'곱게 (다이얼인 필요)',brewTime:'27초',
  desc:'가장 표준적인 출발점: 18g → 36g을 25–30초에. 여기서 맛을 보고 분쇄도를 조정하세요. 시면 곱게, 쓰면 굵게.',
  steps:[[0,'추출 시작 — 첫 방울이 7–10초 사이에 떨어지는지 확인'],[25,'25–30초 사이, 36g(±1g)에서 컷']]},
 {key:'coldbrew-110',type:'brew',name:'콜드브루 (1:10)',method:'콜드브루',dose:100,water:1000,temp:20,grind:'굵게',brewTime:'12시간',
  desc:'냉장 12–16시간 침출. 완성된 원액은 기호에 따라 물이나 우유에 1:1로 희석해 마십니다.',
  steps:[[0,'분쇄 원두에 물을 부어 골고루 적시기'],[300,'5:00 — 한 번 저어주기'],[600,'뚜껑을 덮고 냉장 12–16시간 (타이머는 여기까지)']]}
];
const fmtSec=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
/* v1.5: 시간 문자열 → 초 ('2:30', '27초', '3분' 지원) */
function parseTimeSec(s){
  if(!s)return null; s=String(s).trim();
  const m=/^(\d+):(\d{1,2})/.exec(s); if(m)return +m[1]*60+ +m[2];
  if(/시간/.test(s))return null;
  const n=parseFloat(s.replace(/[^\d.]/g,'')); if(!n)return null;
  if(/분/.test(s))return Math.round(n*60);
  if(/초/.test(s))return Math.round(n);
  return null;
}
/* v1.5: 레시피 → 가이드 단계. 프리셋은 steps 그대로, 내 레시피는 뜸·푸어링·추출시간에서 생성 */
function recipeSteps(r){
  if(r.steps&&r.steps.length)return r.steps;
  const st=[]; const end=parseTimeSec(r.brewTime);
  if(r.type==='brew'){
    if(r.bloomWater)st.push([0,`뜸: 물 ${r.bloomWater}g${r.bloomTime?` (${r.bloomTime}초)`:''}`]);
    if(r.pours){
      /* v1.5.1: '0:45 …/1:15 …' 형태면 시간 기준으로 단계 분리 (가독성) */
      const parts=String(r.pours).split(/\s*\/\s*/).filter(Boolean);
      const parsed=parts.map(p=>{const m=/^(\d+):(\d{1,2})\s*(.*)$/.exec(p.trim()); return m&&m[3]?[+m[1]*60+ +m[2],m[3]]:null;});
      if(parts.length>1&&parsed.every(Boolean))parsed.forEach(s=>st.push(s));
      else st.push([r.bloomTime?+r.bloomTime:0,`푸어링: ${r.pours}`]);
    }
    if(end&&!st.some(s=>s[0]===end))st.push([end,'목표 추출 시간 — 물이 다 빠지면 완료']);
  }else{
    st.push([0,'추출 시작 — 첫 방울이 7–10초 사이에 떨어지는지 확인']);
    if(end)st.push([end,`목표: ${r.yield?r.yield+'g':'목표량'}에서 컷`]);
  }
  return st;
}
/* v1.5: 안내문 속 g 수치를 원두량 비율로 환산 */
const scaleTxt=(txt,sc)=>sc===1?String(txt):String(txt).replace(/(\d+(?:\.\d+)?)\s*g/g,(m,n)=>Math.round(n*sc)+'g');
function guideStepsHtml(steps,sc,pre){
  return steps.map((s,i)=>`<div id="${pre}-${i}" style="padding:.45rem .6rem;border-radius:8px;border-left:4px solid transparent;margin-bottom:.15rem;font-size:.9rem;"><b style="font-variant-numeric:tabular-nums;color:var(--brown-d);">${fmtSec(s[0])}</b> &nbsp;${esc(scaleTxt(s[1],sc)).replace(/ \/ /g,'<br>')}</div>`).join('');
}
function openGuide(key){const r=PRESET_RECIPES.find(p=>p.key===key); if(r)showGuide(r);}
function openGuideMy(id){const r=S.recipes.find(x=>x.id===id); if(r)showGuide(r);}
function showGuide(r){
  window._guide=r; window._guideSteps=recipeSteps(r); window._formType=r.type;
  const desc=r.desc||r.memo||'';
  openModal(`
  <div class="mhead"><h2>▶ ${esc(r.name)}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  ${desc?`<p class="muted small" style="margin-bottom:.5rem;">${esc(desc)}</p>`:''}
  <div class="row" style="margin-bottom:.6rem;align-items:flex-end;">
    <div><label>사용할 원두량 (g)</label><input type="number" step="0.1" min="1" id="g-dose" value="${r.dose||''}" oninput="guideRescale()" style="max-width:110px;"></div>
    <div class="small muted" id="g-scaleinfo" style="padding-bottom:.4rem;">원래 레시피: ${r.dose||'—'}g${r.water?' / 물 '+r.water+'g':''}${r.yield?' / 추출 '+r.yield+'g':''} · ${r.temp||'—'}°C · 분쇄 ${esc(r.grind||'—')}</div>
  </div>
  <div style="text-align:center;background:var(--calc);border:1px solid var(--line);border-radius:12px;padding:.8rem .6rem .9rem;margin-bottom:.7rem;">
    <b id="tmr-disp" style="display:block;font-size:var(--tmr-size,2.8rem);line-height:1.15;font-variant-numeric:tabular-nums;color:var(--brown-d);">0:00.0</b>
    <div class="row" style="justify-content:center;margin-top:.55rem;">
      <button type="button" class="btn btn-p" id="tmr-btn" onclick="tmrToggle()" style="font-size:1.05rem;padding:.6rem 1.3rem;">▶ 시작</button>
      <button type="button" class="btn btn-g" onclick="tmrReset();guideHighlight()">리셋</button>
    </div>
  </div>
  <div id="guide-steps">${guideStepsHtml(window._guideSteps,1,'gs')}</div>
  ${window._guideSteps.length?'':'<p class="help">이 레시피에는 단계 정보가 없어 타이머만 제공합니다.</p>'}
  <div class="row" style="justify-content:flex-end;margin-top:.8rem;">
    <button class="btn btn-g" onclick="closeModal()">닫기</button>
    <button class="btn btn-p" onclick="guideFinish()">완료 → 기록 작성</button>
  </div>`);
  guideHighlight();
}
function guideScale(){
  const r=window._guide; if(!r||!r.dose)return 1;
  const el=document.getElementById('g-dose'); const v=el?+el.value:0;
  return v>0?v/r.dose:1;
}
function guideRescale(){
  const r=window._guide; if(!r)return;
  const sc=guideScale();
  document.getElementById('guide-steps').innerHTML=guideStepsHtml(window._guideSteps||[],sc,'gs');
  const info=document.getElementById('g-scaleinfo');
  if(info)info.innerHTML=`원래 레시피: ${r.dose}g${r.water?' / 물 '+r.water+'g':''}${r.yield?' / 추출 '+r.yield+'g':''}${sc!==1?` → <b>환산 ${(sc*100).toFixed(0)}%: ${r.water?'물 '+Math.round(r.water*sc)+'g':''}${r.yield?'추출 '+(+(r.yield*sc).toFixed(1))+'g':''}</b>`:''}`;
  guideHighlight();
}
function guideHighlight(){
  const r=window._guide; if(!r)return;
  const steps=window._guideSteps||[];
  const t=tmrElapsed()/1000;
  let cur=-1; steps.forEach((s,i)=>{if(t>=s[0])cur=i;});
  steps.forEach((s,i)=>{const el=document.getElementById('gs-'+i); if(!el)return;
    el.style.background=i===cur?'var(--accent-l)':'transparent';
    el.style.opacity=(cur>-1&&i<cur)?'.55':'1';
    el.style.borderLeft=i===cur?'4px solid var(--accent)':'4px solid transparent';});
}
function guideFinish(){
  const r=window._guide; if(!r)return;
  if(TMR.run)tmrToggle();
  const t=Math.round(tmrElapsed()/1000);
  const sc=guideScale();
  const brewTime=t>1?(r.type==='espresso'?t+'초':Math.floor(t/60)+':'+String(t%60).padStart(2,'0')):r.brewTime;
  const pre={type:r.type,method:r.method,dose:r.dose?+(r.dose*sc).toFixed(1):null,temp:r.temp,grind:r.grind,brewTime};
  if(r.type==='brew'&&r.water)pre.water=Math.round(r.water*sc);
  if(r.type==='espresso'&&r.yield)pre.yield=+(r.yield*sc).toFixed(1);
  const rid=r.key?('preset:'+r.key):(r.id||'');
  window._guide=null; window._guideSteps=null; tmrHalt();
  openLogForm(r.type,null,pre);
  const sel=document.getElementById('l-recipe');
  if(sel&&rid){sel.value=rid; window._formRecipe=r; renderFormGuide();}
  toast('가이드 완료 — 기록을 저장해 주세요');
}
/* v1.5: 기록 폼 내 따라하기 가이드 (레시피 불러오기와 연동, 원두량 비율 환산) */
function renderFormGuide(){
  const box=document.getElementById('l-guide'); if(!box)return;
  const r=window._formRecipe;
  if(!r){box.style.display='none'; box.innerHTML=''; return;}
  const doseNow=+((document.getElementById('l-dose')||{}).value)||r.dose||0;
  const sc=r.dose&&doseNow?doseNow/r.dose:1;
  const steps=recipeSteps(r);
  box.style.display='block';
  box.innerHTML=`
    <div class="spread"><b style="font-size:.92rem;">📖 ${esc(r.name)} — 따라하기</b>
      <span class="small muted">원래 레시피: <b>${r.dose||'—'}g</b>${r.water?' / 물 '+r.water+'g':''}${r.yield?' / 추출 '+r.yield+'g':''}</span></div>
    ${sc!==1?`<div class="small" style="margin:.3rem 0;"><b style="color:var(--accent);">현재 원두량 ${doseNow}g 기준 ${(sc*100).toFixed(0)}% 환산</b>${r.water?` — 총 물량 <b>${Math.round(r.water*sc)}g</b>`:''}${r.yield?` — 목표 추출량 <b>${+(r.yield*sc).toFixed(1)}g</b>`:''}
      ${r.water?`<button type="button" class="btn btn-g btn-sm" style="margin-left:.4rem;" onclick="applyScaledWater()">물량 칸에 적용</button>`:''}</div>`:''}
    <div style="margin-top:.35rem;">${steps.map((s,i)=>`<div id="lgs-${i}" style="padding:.35rem .55rem;border-radius:7px;border-left:3px solid transparent;font-size:.87rem;"><b style="font-variant-numeric:tabular-nums;color:var(--brown-d);">${fmtSec(s[0])}</b> &nbsp;${esc(scaleTxt(s[1],sc)).replace(/ \/ /g,'<br>')}</div>`).join('')||'<span class="help">단계 정보가 없는 레시피입니다. 타이머로 시간만 재세요.</span>'}</div>`;
  formGuideHighlight();
}
function formGuideHighlight(){
  const r=window._formRecipe; if(!r)return;
  const steps=recipeSteps(r); const t=tmrElapsed()/1000;
  let cur=-1; steps.forEach((s,i)=>{if(t>=s[0])cur=i;});
  steps.forEach((s,i)=>{const el=document.getElementById('lgs-'+i); if(!el)return;
    el.style.background=i===cur?'var(--accent-l)':'transparent';
    el.style.borderLeft=i===cur?'3px solid var(--accent)':'3px solid transparent';
    el.style.opacity=(cur>-1&&i<cur)?'.55':'1';});
}
function applyScaledWater(){
  const r=window._formRecipe; if(!r||!r.water||!r.dose)return;
  const doseNow=+document.getElementById('l-dose').value||r.dose;
  const w=Math.round(r.water*doseNow/r.dose);
  const el=document.getElementById('l-water'); if(el){el.value=w; calcRatio();}
  toast('물량을 '+w+'g로 설정했습니다');
}
function copyPreset(key){
  const r=PRESET_RECIPES.find(p=>p.key===key); if(!r)return;
  S.recipes.push({id:uid(),type:r.type,name:r.name,method:r.method,dose:r.dose,temp:r.temp,grind:r.grind,brewTime:r.brewTime,
    water:r.water||null,yield:r.yield||null,bloomWater:null,bloomTime:null,pressure:null,preInfusion:null,
    steps:r.steps.map(s=>s.slice()), /* v1.6: 단계를 그대로 복사 — 통합 형식 */
    pours:'',memo:r.desc});
  save(); renderRecipes(); toast('내 레시피로 저장했습니다: '+r.name);
}

/* ══════════════ 레시피 ══════════════ */
function renderRecipes(){
  const v=document.getElementById('view-recipes');
  const card=r=>{
    const isB=r.type==='brew';
    const params=[
      r.dose?`${r.dose}g`:null,
      isB?(r.water?`물 ${r.water}g`:null):(r.yield?`추출 ${r.yield}g`:null),
      (r.dose&&(r.water||r.yield))?ratioStr(r.dose,isB?r.water:r.yield):null,
      r.temp?`${r.temp}°C`:null, r.brewTime||null, r.grind?`분쇄 ${esc(r.grind)}`:null,
      (r.steps&&r.steps.length)?`⏱ 단계 ${r.steps.length}개`:null
    ].filter(Boolean).join(' · ');
    return `<div class="card">
      <div class="spread"><h3>${isB?'☕':'🔥'} ${esc(r.name)} <span class="badge ${isB?'b-brew':'b-esp'}">${esc(r.method)}</span></h3>
        <div class="row">
          <button class="iconbtn" title="수정" onclick="openRecipeForm('${r.id}')">✏️</button>
          <button class="iconbtn" title="삭제" onclick="delRecipe('${r.id}')">🗑️</button></div></div>
      <div class="muted small">${params||'파라미터 없음'}</div>
      ${r.pours?`<div class="small" style="margin-top:.35rem;">💧 ${esc(r.pours)}</div>`:''}
      ${r.memo?`<div class="small muted" style="margin-top:.35rem;">💬 ${esc(r.memo)}</div>`:''}
      <div class="row" style="margin-top:.6rem;">
        <button class="btn btn-a btn-sm" onclick="openGuideMy('${r.id}')">▶ 따라하기 (가이드 + 타이머)</button>
        <button class="btn btn-o btn-sm" onclick="brewFromRecipe('${r.id}')">기록만 시작</button>
      </div>
    </div>`;
  };
  const presetCard=p=>`<div class="card">
      <div class="spread"><h3>${p.type==='brew'?'☕':'🔥'} ${esc(p.name)} <span class="badge ${p.type==='brew'?'b-brew':'b-esp'}">${esc(p.method)}</span></h3></div>
      <div class="muted small">${esc(p.desc)}</div>
      <div class="small" style="margin-top:.35rem;">${p.dose}g · ${p.type==='brew'?'물 '+p.water+'g':'추출 '+p.yield+'g'} · ${ratioStr(p.dose,p.type==='brew'?p.water:p.yield)} · ${p.temp}°C · ${esc(p.grind)} · ${esc(p.brewTime)}</div>
      <div class="row" style="margin-top:.6rem;">
        <button class="btn btn-a btn-sm" onclick="openGuide('${p.key}')">▶ 따라하기 (가이드 + 타이머)</button>
        <button class="btn btn-o btn-sm" onclick="copyPreset('${p.key}')">+ 내 레시피로 저장</button>
      </div>
    </div>`;
  v.innerHTML=`
    <div class="spread" style="margin-bottom:.8rem;"><h2 style="font-size:1.1rem;">📖 내 레시피</h2>
      <button class="btn btn-p btn-sm" onclick="openRecipeForm()">+ 레시피 추가</button></div>
    ${S.recipes.length?S.recipes.map(card).join(''):`<div class="empty"><div class="big">📖</div>저장된 레시피가 없습니다.<br>맛있게 내린 기록의 상세 화면에서 '레시피로 저장'을 누르거나, 아래 유명 레시피를 가져와 보세요.</div>`}
    <h2 style="font-size:1.1rem;margin:1.2rem 0 .8rem;">📚 유명 레시피 따라하기</h2>
    <p class="help" style="margin-bottom:.8rem;">[▶ 따라하기]를 누르면 타이머와 단계별 안내가 함께 실행되고, 완료하면 그대로 기록 폼으로 이어집니다.</p>
    ${PRESET_RECIPES.map(presetCard).join('')}`;
}
function openRecipeForm(editId=null,fromLog=null){
  const r=editId?S.recipes.find(x=>x.id===editId):(fromLog?{...fromLog,name:''}:{type:'brew'});
  const type=r.type||'brew'; const isB=type==='brew';
  openModal(`
  <div class="mhead"><h2>${editId?'레시피 수정':'📖 레시피 저장'}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <fieldset><legend>기본</legend>
    <div class="grid g2">
      <div style="grid-column:1/-1;"><label>레시피 이름 *</label><input id="r-name" value="${esc(r.name||'')}" placeholder="예: 주말 아침 V60 (밝은 원두용)"></div>
      <div><label>종류</label><select id="r-type" ${editId?'disabled':''} onchange="closeModal();openRecipeForm(null,{type:this.value})"><option value="brew" ${isB?'selected':''}>브루잉</option><option value="espresso" ${!isB?'selected':''}>에스프레소</option></select></div>
      <div><label>${isB?'추출 방식':'음료'}</label><select id="r-method">${(isB?BREW_METHODS:ESP_DRINKS).map(m=>`<option ${r.method===m?'selected':''}>${m}</option>`).join('')}</select></div>
    </div>
  </fieldset>
  <fieldset><legend>파라미터</legend>
    <div class="grid g3">
      <div><label>원두량 (g)</label><input type="number" step="0.1" id="r-dose" value="${r.dose||''}"></div>
      ${isB?`<div><label>물량 (g)</label><input type="number" id="r-water" value="${r.water||''}"></div>`
           :`<div><label>추출량 (g)</label><input type="number" step="0.1" id="r-yield" value="${r.yield||''}"></div>`}
      <div><label>물 온도 (°C)</label><input type="number" step="0.5" id="r-temp" value="${r.temp||''}"></div>
      <div><label>그라인더</label><select id="r-grinder">${grinderOptions(r.grinder)}</select></div>
      <div><label>분쇄도</label><input id="r-grind" value="${esc(r.grind||'')}"></div>
      <div><label>추출 시간</label><input id="r-brewtime" value="${esc(r.brewTime||'')}"></div>
      ${isB?`<div><label>뜸 물량 (g)</label><input type="number" id="r-bloomw" value="${r.bloomWater||''}"></div>
      <div><label>뜸 시간 (초)</label><input type="number" id="r-bloomt" value="${r.bloomTime||''}"></div>
      <div style="grid-column:1/-1;"><label>푸어링 단계</label><input id="r-pours" value="${esc(r.pours||'')}"></div>`
      :`<div><label>압력 (bar)</label><input type="number" step="0.5" id="r-pressure" value="${r.pressure||''}"></div>
      <div><label>프리인퓨전 (초)</label><input type="number" id="r-preinf" value="${r.preInfusion||''}"></div>`}
    </div>
  </fieldset>
  <fieldset><legend>따라하기 단계 (선택)</legend>
    <p class="help" style="margin-bottom:.5rem;">시간 · 목표 누적 물량 · 설명을 단계별로 입력하면 유명 레시피처럼 따라하기 가이드(타이머 하이라이트·원두량 환산)가 제공됩니다. 시간은 <b>m:ss</b> 또는 초, 물량은 그 시점까지 부을 누적량입니다.</p>
    <div class="row small muted" style="gap:.4rem;flex-wrap:nowrap;margin-bottom:.2rem;"><span style="min-width:80px;">시간</span><span style="min-width:90px;">물량(g)</span><span>설명</span></div>
    <div id="r-steps">${(r.steps&&r.steps.length)?r.steps.map(s=>recipeStepRow(s)).join(''):recipeStepRow()+recipeStepRow()}</div>
    <button type="button" class="btn btn-g btn-sm" onclick="addStepRow()">+ 단계 추가</button>
  </fieldset>
  <fieldset><legend>메모</legend>
    <textarea id="r-memo" rows="2" placeholder="어떤 원두에 잘 맞는지, 팁 등">${esc(r.memo||'')}</textarea>
  </fieldset>
  <div class="row" style="justify-content:flex-end;">
    <button class="btn btn-g" onclick="closeModal()">취소</button>
    <button class="btn btn-p" onclick="saveRecipe('${editId||''}','${type}')">저장</button>
  </div>`);
}
/* v1.6: 단계 편집기 — 유명 레시피와 동일한 steps:[[초,안내문]] 형식으로 저장 */
function recipeStepRow(s){
  let t='',w='',desc='';
  if(s){t=fmtSec(s[0]); const m=/^물 (\d+(?:\.\d+)?)g까지(?:\s*—\s*)?(.*)$/.exec(s[1]); if(m){w=m[1];desc=m[2];}else desc=s[1];}
  return `<div class="row rstep" style="margin-bottom:.35rem;flex-wrap:nowrap;gap:.4rem;">
    <input class="rs-t" value="${esc(t)}" placeholder="0:45" style="max-width:80px;" title="시간 (m:ss 또는 초)">
    <input class="rs-w" type="number" step="1" min="0" value="${esc(w)}" placeholder="—" style="max-width:90px;" title="목표 누적 물량(g), 선택">
    <input class="rs-d" value="${esc(desc)}" placeholder="설명 (예: 2차 푸어 — 중심부터 천천히)">
    <button type="button" class="iconbtn" title="단계 삭제" onclick="this.parentNode.remove()">🗑️</button>
  </div>`;
}
function addStepRow(){document.getElementById('r-steps').insertAdjacentHTML('beforeend',recipeStepRow());}
function collectRecipeSteps(){
  return [...document.querySelectorAll('#r-steps .rstep')].map(row=>{
    const tv=row.querySelector('.rs-t').value.trim(), wv=row.querySelector('.rs-w').value.trim(), dv=row.querySelector('.rs-d').value.trim();
    if(!tv&&!wv&&!dv)return null;
    let t; const m=/^(\d+):(\d{1,2})$/.exec(tv);
    if(m)t=+m[1]*60+ +m[2]; else if(/^\d+$/.test(tv))t=+tv; else t=parseTimeSec(tv)||0;
    const text=wv?('물 '+wv+'g까지'+(dv?' — '+dv:'')):dv;
    return text?[t,text]:null;
  }).filter(Boolean).sort((a,b)=>a[0]-b[0]);
}
function saveRecipe(editId,type){
  const g=id=>{const el=document.getElementById(id); return el?el.value.trim():'';};
  const n=id=>{const v=g(id); return v===''?null:+v;};
  const isB=type==='brew';
  const data={type, name:g('r-name'), method:g('r-method'), dose:n('r-dose'), temp:n('r-temp'),
    grinder:g('r-grinder'), grind:g('r-grind'), brewTime:g('r-brewtime'), memo:g('r-memo'), steps:collectRecipeSteps()};
  if(isB)Object.assign(data,{water:n('r-water'), bloomWater:n('r-bloomw'), bloomTime:n('r-bloomt'), pours:g('r-pours')});
  else Object.assign(data,{yield:n('r-yield'), pressure:n('r-pressure'), preInfusion:n('r-preinf')});
  if(!data.name){toast('레시피 이름을 입력해 주세요'); return;}
  if(editId){const i=S.recipes.findIndex(x=>x.id===editId); S.recipes[i]={...S.recipes[i],...data};}
  else{data.id=uid(); S.recipes.push(data);}
  save(); closeModal(); toast('✅ 레시피가 저장되었습니다'); refreshAll();
}
function delRecipe(id){if(!confirm('이 레시피를 삭제할까요?'))return; S.recipes=S.recipes.filter(r=>r.id!==id); save(); renderRecipes(); toast('삭제되었습니다');}
function brewFromRecipe(id){
  const r=S.recipes.find(x=>x.id===id); if(!r)return;
  const pre={...r}; delete pre.id; delete pre.name; delete pre.memo;
  showView('logs'); openLogForm(r.type,null,pre);
  /* v1.5: 폼 가이드 연동 */
  const sel=document.getElementById('l-recipe');
  if(sel){sel.value=id; window._formRecipe=r; renderFormGuide();}
}

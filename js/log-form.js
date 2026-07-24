/* ══════════════ 기록 폼 (브루잉/에스프레소) ══════════════ */
function beanOptions(sel,customSel){
  const act=S.beans.filter(b=>!b.archived);
  return '<option value="">— 원두 선택 —</option>'+act.map(b=>{
    const r=restDays(b);
    const info=b.noStock?(r!=null?'D+'+r:''):`${beanRemain(b).toFixed(0)}g 남음${r!=null?', D+'+r:''}`;
    return `<option value="${b.id}" ${sel===b.id?'selected':''}>${esc(b.name)}${info?` (${info})`:''}</option>`;
  }).join('')+S.beans.filter(b=>b.archived&&b.id===sel).map(b=>`<option value="${b.id}" selected>${esc(b.name)} (보관됨)</option>`).join('')
  +`<option value="__custom" ${customSel?'selected':''}>✍️ 직접 입력 (미등록·단발성 원두)</option>`;
}
function onBeanSelChange(v){
  const row=document.getElementById('l-beanname-row');
  if(row)row.style.display=v==='__custom'?'block':'none';
}
function grinderOptions(sel){return S.settings.grinders.map(g=>`<option ${sel===g?'selected':''}>${esc(g)}</option>`).join('');}
function tasteSliders(t={}){
  return TASTE_KEYS.map(([k,lab])=>`
    <div class="srow"><label>${lab}</label>
      <input type="range" min="1" max="10" step="1" id="l-${k}" value="${t[k]||5}" oninput="this.parentNode.querySelector('output').value=this.value">
      <output>${t[k]||5}</output></div>`).join('');
}
function flavorChips(selected=[]){
  const tags=[...new Set([...S.settings.flavorTags,...selected])];
  return `<div class="flavor-wrap">`+tags.map(f=>
    `<span class="chip click ${selected.includes(f)?'sel':''}" data-tag="${esc(f)}" onclick="this.classList.toggle('sel')">${esc(f)}</span>`).join('')+`</div>
  <div class="row" style="margin-top:.5rem;">
    <input id="l-newtag" placeholder="새 태그 입력 (예: 무화과)" style="max-width:220px;" onkeydown="if(event.key==='Enter'){event.preventDefault();addTagInline();}">
    <button type="button" class="btn btn-g btn-sm" onclick="addTagInline()">+ 태그 추가</button>
  </div>`;
}
function addTagInline(){
  const inp=document.getElementById('l-newtag'); const t=inp.value.trim();
  if(!t)return;
  if(!S.settings.flavorTags.includes(t)){S.settings.flavorTags.push(t); save();}
  const sel=[...document.querySelectorAll('#l-flavors .chip.sel')].map(c=>c.dataset.tag);
  if(!sel.includes(t))sel.push(t);
  document.getElementById('l-flavors').innerHTML=flavorChips(sel);
  toast('태그 추가: '+t);
}
function openLogForm(type,editId=null,prefill=null){
  const l=editId?S.logs.find(x=>x.id===editId):(prefill||{});
  const isB=type==='brew';
  const html=`
  <div class="mhead"><h2>${editId?'기록 수정':(isB?'☕ 브루잉 기록':'🔥 에스프레소 기록')}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <fieldset><legend>기본 정보</legend>
    <div class="grid g3">
      <div><label>날짜</label><input type="date" id="l-date" value="${l.date||todayStr()}"></div>
      <div><label>시각</label><input type="time" id="l-time" value="${l.timeOfDay||nowTime()}"></div>
      <div><label>${isB?'추출 방식':'음료'}</label><select id="l-method">${(isB?BREW_METHODS:ESP_DRINKS).map(m=>`<option ${l.method===m?'selected':''}>${m}</option>`).join('')}</select></div>
    </div>
    <div class="grid g2" style="margin-top:.6rem;">
      <div><label>원두</label><select id="l-bean" onchange="onBeanSelChange(this.value)">${beanOptions(l.beanId,!!l.beanCustom)}</select></div>
      <div><label>레시피 불러오기</label><select id="l-recipe" onchange="applyRecipeToForm(this.value)">
        <option value="">—</option>
        <optgroup label="📚 유명 레시피">${PRESET_RECIPES.filter(p=>p.type===type).map(p=>`<option value="preset:${p.key}">${esc(p.name)}</option>`).join('')}</optgroup>
        ${S.recipes.filter(r=>r.type===type).length?`<optgroup label="📖 내 레시피">${S.recipes.filter(r=>r.type===type).map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</optgroup>`:''}
      </select></div>
      <div id="l-beanname-row" style="grid-column:1/-1;display:${l.beanCustom?'block':'none'};">
        <label>원두 이름 직접 입력</label><input id="l-beanname" value="${esc(l.beanCustom||'')}" placeholder="예: 카페에서 받은 게이샤 드립백">
        <p class="help">재고 관리 없이 이름만 기록됩니다. 자주 쓰는 원두라면 🫘 원두 탭에 등록하세요.</p>
      </div>
    </div>
  </fieldset>
  <fieldset><legend>추출 변수</legend>
    <div class="grid g3">
      <div><label>원두량 (g)</label><input type="number" step="0.1" id="l-dose" value="${l.dose||''}" placeholder="${isB?'15':'18'}" oninput="calcRatio()"></div>
      ${isB
        ?`<div><label>물량 (g)</label><input type="number" step="1" id="l-water" value="${l.water||''}" placeholder="240" oninput="calcRatio()"></div>`
        :`<div><label>추출량 (g)</label><input type="number" step="0.1" id="l-yield" value="${l.yield||''}" placeholder="36" oninput="calcRatio()"></div>`}
      <div><label>비율</label><input id="l-ratio" readonly value="${ratioStr(l.dose,isB?l.water:l.yield)}" style="background:var(--calc);"></div>
      <div><label>물 온도 (°C)</label><input type="number" step="0.5" id="l-temp" value="${l.temp||''}" placeholder="${isB?'93':'93'}"></div>
      <div><label>그라인더</label><select id="l-grinder">${grinderOptions(l.grinder)}</select></div>
      <div><label>분쇄도</label><input id="l-grind" value="${esc(l.grind||'')}" placeholder="${isB?'예: 24클릭 / 중간':'예: 2.5'}"></div>
      <div><label>추출 시간</label><input id="l-brewtime" value="${esc(l.brewTime||'')}" placeholder="${isB?'2:30':'28초'}"></div>
      ${isB?`
      <div><label>뜸(블룸) 물량 (g)</label><input type="number" id="l-bloomw" value="${l.bloomWater||''}" placeholder="30"></div>
      <div><label>뜸 시간 (초)</label><input type="number" id="l-bloomt" value="${l.bloomTime||''}" placeholder="30"></div>
      <div style="grid-column:1/-1;"><label>푸어링 단계</label><input id="l-pours" value="${esc(l.pours||'')}" placeholder="예: 30g 뜸 → 100g → 170g → 240g"></div>
      <div><label>음료량 (g, 선택)</label><input type="number" id="l-beverage" value="${l.beverage||''}" placeholder="서버에 담긴 최종 무게"></div>`
      :`
      <div><label>추출 압력 (bar)</label><input type="number" step="0.5" id="l-pressure" value="${l.pressure||''}" placeholder="9"></div>
      <div><label>프리인퓨전 (초)</label><input type="number" id="l-preinf" value="${l.preInfusion||''}" placeholder="5"></div>
      <div><label>바스켓/포터필터</label><input id="l-basket" value="${esc(l.basket||'')}" placeholder="예: 18g VST"></div>`}
      <div><label>물 종류</label><select id="l-watertype">${S.settings.waters.map(w=>`<option ${l.waterType===w?'selected':''}>${esc(w)}</option>`).join('')}</select></div>
      <div><label>TDS % (선택)</label><input type="number" step="0.01" id="l-tds" value="${l.tds||''}" placeholder="${isB?'1.35':'9.5'}"></div>
    </div>
    <p class="help">TDS를 입력하면 추출 수율이 자동 계산되어 통계의 추출 컨트롤 차트에 표시됩니다.</p>
    ${timerRow()}
    <div id="l-guide" style="display:none;margin-top:.6rem;border:1px dashed var(--line);border-radius:10px;padding:.6rem .7rem;background:var(--fset);"></div>
  </fieldset>
  <fieldset><legend>맛 평가 (1–10)</legend>
    ${tasteSliders(l.taste)}
    <hr class="sep">
    <div class="srow"><label style="font-weight:800;color:var(--brown-d);">총점</label>
      <input type="range" min="1" max="10" step="0.5" id="l-score" value="${l.score||7}" oninput="this.parentNode.querySelector('output').value=this.value">
      <output>${l.score||7}</output></div>
    <label style="margin-top:.5rem;">플레이버 태그</label>
    <div id="l-flavors">${flavorChips(l.tags||[])}</div>
  </fieldset>
  ${photoFieldset()}
  <fieldset><legend>메모</legend>
    <textarea id="l-memo" rows="3" placeholder="느낀 점, 다음에 바꿔볼 것...">${esc(l.memo||'')}</textarea>
    ${!isB?`<div class="dial" id="dialhint" style="display:none;"></div>`:''}
  </fieldset>
  <div class="row" style="justify-content:flex-end;">
    ${editId?`<button class="btn btn-r" onclick="delLog('${editId}')">삭제</button>`:''}
    <button class="btn btn-g" onclick="closeModal()">취소</button>
    ${!editId?`<button class="btn btn-o" onclick="saveLog('${type}',null,true)">저장 + 레시피로</button>`:''}
    <button class="btn btn-p" onclick="saveLog('${type}','${editId||''}')">저장</button>
  </div>`;
  openModal(html);
  window._formType=type;
  window._formRecipe=null;
  window._formPhotos=(l.photos||[]).slice();
  renderPhotoPreview();
  if(!isB)attachDialWatcher();
}
function calcRatio(){
  const d=+document.getElementById('l-dose').value;
  const wEl=document.getElementById('l-water'), yEl=document.getElementById('l-yield');
  const w=wEl?+wEl.value:(yEl?+yEl.value:0);
  document.getElementById('l-ratio').value=ratioStr(d,w);
  if(window._formRecipe)renderFormGuide(); /* v1.5: 원두량 변경 시 가이드 물량 환산 */
}
/* 에스프레소 다이얼인 도우미 */
function attachDialWatcher(){
  const upd=()=>{
    const t=parseFloat((document.getElementById('l-brewtime').value||'').replace(/[^\d.]/g,''));
    const d=+document.getElementById('l-dose').value, y=+document.getElementById('l-yield').value;
    const box=document.getElementById('dialhint'); if(!box)return;
    const tips=[];
    if(t&&d&&y){
      const ratio=y/d;
      if(t<22)tips.push('⏱ 추출이 빠릅니다('+t+'초). 분쇄를 더 곱게 하거나 도징을 0.5g 올려보세요.');
      if(t>35)tips.push('⏱ 추출이 느립니다('+t+'초). 분쇄를 더 굵게 하거나 도징을 0.5g 줄여보세요.');
      if(ratio<1.7)tips.push('📏 리스트레토 비율(1:'+ratio.toFixed(1)+')입니다. 시거나 강하면 추출량을 늘려보세요.');
      if(ratio>2.6)tips.push('📏 룽고 비율(1:'+ratio.toFixed(1)+')입니다. 쓰거나 묽으면 추출량을 줄여보세요.');
      if(!tips.length)tips.push('✅ 시간·비율이 일반적인 범위입니다. 맛 기준으로 미세 조정하세요: 시면 더 곱게/길게, 쓰면 더 굵게/짧게.');
    }
    box.style.display=tips.length?'block':'none';
    box.innerHTML='<b>다이얼인 도우미</b><br>'+tips.join('<br>');
  };
  ['l-brewtime','l-dose','l-yield'].forEach(id=>{const el=document.getElementById(id); if(el)el.addEventListener('input',upd);});
  upd();
}
function collectForm(type){
  const g=id=>{const el=document.getElementById(id); return el?el.value.trim():'';};
  const n=id=>{const v=g(id); return v===''?null:+v;};
  const taste={}; TASTE_KEYS.forEach(([k])=>taste[k]=+g('l-'+k));
  const tags=[...document.querySelectorAll('#l-flavors .chip.sel')].map(c=>c.dataset.tag);
  const beanSel=g('l-bean');
  const base={type, date:g('l-date')||todayStr(), timeOfDay:g('l-time'), method:g('l-method'),
    beanId:(beanSel&&beanSel!=='__custom')?beanSel:null,
    beanCustom:beanSel==='__custom'?g('l-beanname'):'',
    dose:n('l-dose'), temp:n('l-temp'), grinder:g('l-grinder'),
    grind:g('l-grind'), brewTime:g('l-brewtime'), waterType:g('l-watertype'), tds:n('l-tds'),
    taste, score:+g('l-score'), tags, memo:g('l-memo'), photos:(window._formPhotos||[]).slice()};
  if(type==='brew')Object.assign(base,{water:n('l-water'), bloomWater:n('l-bloomw'), bloomTime:n('l-bloomt'), pours:g('l-pours'), beverage:n('l-beverage')});
  else Object.assign(base,{yield:n('l-yield'), pressure:n('l-pressure'), preInfusion:n('l-preinf'), basket:g('l-basket')});
  return base;
}
function saveLog(type,editId,alsoRecipe=false){
  const data=collectForm(type);
  if(!data.dose){toast('원두량을 입력해 주세요'); return;}
  if(editId){const i=S.logs.findIndex(l=>l.id===editId); S.logs[i]={...S.logs[i],...data};}
  else{data.id=uid(); S.logs.push(data);}
  save(); closeModal(); toast('✅ 기록이 저장되었습니다');
  if(alsoRecipe)openRecipeForm(null,data);
  refreshAll();
}
function delLog(id){if(!confirm('이 기록을 삭제할까요?'))return; S.logs=S.logs.filter(l=>l.id!==id); save(); closeModal(); toast('삭제되었습니다'); refreshAll();}
function applyRecipeToForm(v){
  let r=null;
  if(v&&v.indexOf('preset:')===0)r=PRESET_RECIPES.find(p=>'preset:'+p.key===v);
  else if(v)r=S.recipes.find(x=>x.id===v);
  window._formRecipe=r||null; /* v1.5: 폼 내 따라하기 가이드 연동 */
  if(!r){renderFormGuide(); return;}
  const setv=(id,val)=>{const el=document.getElementById(id); if(el&&val!=null&&val!=='')el.value=val;};
  setv('l-method',r.method); setv('l-dose',r.dose); setv('l-water',r.water); setv('l-yield',r.yield);
  setv('l-temp',r.temp); setv('l-grinder',r.grinder); setv('l-grind',r.grind); setv('l-brewtime',r.brewTime);
  setv('l-bloomw',r.bloomWater); setv('l-bloomt',r.bloomTime); setv('l-pours',r.pours);
  setv('l-pressure',r.pressure); setv('l-preinf',r.preInfusion);
  calcRatio(); renderFormGuide(); toast('레시피를 적용했습니다: '+r.name);
}

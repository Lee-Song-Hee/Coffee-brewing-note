/* ══════════════ 기록 목록 & 상세 ══════════════ */
function logFilterBeanSel(){
  const sel=document.getElementById('f-bean'); const cur=sel.value;
  sel.innerHTML='<option value="">전체</option>'+S.beans.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');
  sel.value=cur;
}
function renderLogs(){
  logFilterBeanSel();
  const ft=document.getElementById('f-type').value, fb=document.getElementById('f-bean').value;
  const q=document.getElementById('f-q').value.toLowerCase(), sort=document.getElementById('f-sort').value;
  let list=S.logs.filter(l=>(!ft||l.type===ft)&&(!fb||l.beanId===fb)&&
    (!q||[l.memo,l.method,(l.tags||[]).join(' '),logBeanName(l)].join(' ').toLowerCase().includes(q)));
  list.sort((a,b)=>sort==='old'?(a.date+a.timeOfDay).localeCompare(b.date+b.timeOfDay)
    :sort==='score'?(b.score-a.score):(b.date+b.timeOfDay).localeCompare(a.date+a.timeOfDay));
  const box=document.getElementById('loglist');
  if(!list.length){box.innerHTML=`<div class="empty"><div class="big">☕</div>기록이 없습니다.<br>오른쪽 아래 ＋ 버튼으로 첫 추출을 기록해 보세요.</div>`; return;}
  box.innerHTML=list.map(l=>{
    const isB=l.type==='brew';
    const amount=isB?`${fmt1(l.dose)}g / ${l.water??'—'}g`:`${fmt1(l.dose)}g → ${fmt1(l.yield)}g`;
    return `<div class="logitem" onclick="openLogDetail('${l.id}')">
      <div class="logdot">${isB?'☕':'🔥'}</div>
      <div style="min-width:0;">
        <div class="row" style="gap:.4rem;"><b>${esc(l.method)}</b>
          <span class="badge ${isB?'b-brew':'b-esp'}">${isB?'브루잉':'에스프레소'}</span></div>
        <div class="muted small">${l.date} ${l.timeOfDay||''} · ${esc(logBeanName(l))} · ${amount} · ${ratioStr(l.dose,isB?l.water:l.yield)}</div>
        ${(l.tags&&l.tags.length)?`<div class="row" style="gap:.25rem;margin-top:.2rem;">${l.tags.slice(0,4).map(t=>`<span class="chip">${t}</span>`).join('')}${l.tags.length>4?`<span class="muted small">+${l.tags.length-4}</span>`:''}</div>`:''}
      </div>
      <div class="score-pill">${l.score??'—'}<span class="muted small">/10</span></div>
    </div>`;
  }).join('');
}
function openLogDetail(id){
  const l=S.logs.find(x=>x.id===id); if(!l)return;
  const isB=l.type==='brew'; const ey=extYield(l);
  const rows=[];
  /* v1.4: 세로로 길던 스펙 표 → 컴팩트 그리드 (가독성 개선) */
  const add=(k,v,wide)=>{if(v!=null&&v!=='')rows.push(`<div ${wide?'style="grid-column:1/-1;"':''}><div class="muted" style="font-size:.7rem;margin-bottom:.1rem;">${k}</div><div style="font-weight:600;font-size:.92rem;">${v}</div></div>`);};
  add('날짜',`${l.date} ${l.timeOfDay||''}`); add('원두',esc(logBeanName(l)));
  add(isB?'추출 방식':'음료',esc(l.method));
  add('원두량',fmt1(l.dose)+' g');
  if(isB){add('물량',(l.water??'—')+' g'); add('비율',ratioStr(l.dose,l.water));}
  else{add('추출량',fmt1(l.yield)+' g'); add('비율',ratioStr(l.dose,l.yield));}
  add('물 온도',l.temp?l.temp+' °C':null); add('그라인더',esc(l.grinder)); add('분쇄도',esc(l.grind));
  add('추출 시간',esc(l.brewTime));
  if(isB){add('뜸',l.bloomWater?`${l.bloomWater}g / ${l.bloomTime||'—'}초`:null); add('푸어링',esc(l.pours),true); add('음료량',l.beverage?l.beverage+' g':null);}
  else{add('압력',l.pressure?l.pressure+' bar':null); add('프리인퓨전',l.preInfusion?l.preInfusion+'초':null); add('바스켓',esc(l.basket));}
  add('물',esc(l.waterType)); add('TDS',l.tds?l.tds+' %':null);
  add('추출 수율',ey?ey.toFixed(1)+' %':null);
  const tasteHtml=TASTE_KEYS.map(([k,lab])=>{const v=l.taste?.[k]??0;
    return `<div class="srow" style="grid-template-columns:60px 1fr 26px;"><label>${lab}</label><div class="tbar"><i style="width:${v*10}%"></i></div><output>${v}</output></div>`;}).join('');
  openModal(`
  <div class="mhead"><h2>${isB?'☕':'🔥'} ${esc(l.method)} <span class="score-pill" style="font-size:1rem;">${l.score}/10</span></h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <div class="card" style="margin-bottom:.8rem;"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.55rem .9rem;">${rows.join('')}</div></div>
  <div class="card" style="margin-bottom:.8rem;"><h3>👅 맛 평가</h3>${tasteHtml}
    ${(l.tags&&l.tags.length)?`<div class="flavor-wrap" style="margin-top:.5rem;">${l.tags.map(t=>`<span class="chip">${t}</span>`).join('')}</div>`:''}</div>
  ${(l.photos&&l.photos.length)?`<div class="card" style="margin-bottom:.8rem;"><h3>📷 사진</h3><div class="row">${l.photos.map(p=>`<img src="${p}" alt="기록 사진" style="width:calc(33.3% - .45rem);min-width:110px;border-radius:10px;border:1px solid var(--line);">`).join('')}</div></div>`:''}
  ${l.memo?`<div class="card" style="margin-bottom:.8rem;"><h3>📝 메모</h3><div style="white-space:pre-wrap;font-size:.9rem;">${esc(l.memo)}</div></div>`:''}
  <div class="card" style="margin-bottom:.8rem;"><h3>💡 다음 추출 개선 제안</h3>
    ${improveTips(l).map(([h,b])=>`<div class="dial" style="margin-top:.5rem;"><b>${h}</b><br>${b}</div>`).join('')}
    <p class="help" style="margin-top:.5rem;">TDS·수율 판정과 맛 평가(산미/단맛/쓴맛/바디/향/후미)를 함께 분석한 제안입니다. 변수는 한 번에 하나씩만 바꾸는 것이 좋습니다.</p></div>
  <div class="row" style="justify-content:flex-end;">
    <button class="btn btn-o" onclick="closeModal();openRecipeForm(null,S.logs.find(x=>x.id==='${l.id}'))">레시피로 저장</button>
    <button class="btn btn-o" onclick="closeModal();repeatLog('${l.id}')">이 설정으로 재추출</button>
    <button class="btn btn-p" onclick="closeModal();openLogForm('${l.type}','${l.id}')">수정</button>
  </div>`);
}
function repeatLog(id){
  const l=S.logs.find(x=>x.id===id); if(!l)return;
  const c={...l}; delete c.id; delete c.photos; c.date=todayStr(); c.timeOfDay=nowTime(); c.memo='';
  openLogForm(l.type,null,c);
}

/* ══════════════ 원두 관리 ══════════════ */
function renderBeans(){
  const v=document.getElementById('view-beans');
  const act=S.beans.filter(b=>!b.archived), arc=S.beans.filter(b=>b.archived);
  const card=b=>{
    const rem=beanRemain(b), r=restDays(b), used=beanUsed(b.id);
    const pct=b.weight?Math.max(0,Math.min(100,rem/b.weight*100)):0;
    let rest='';
    if(r!=null){
      const cls=r<4?'b-amber':(r>30?'b-red':'b-green');
      const txt=r<4?`디게싱 중 (D+${r})`:(r>30?`로스팅 ${r}일 경과`:`마시기 좋음 (D+${r})`);
      rest=`<span class="badge ${cls}">${txt}</span>`;
    }
    const logs=S.logs.filter(l=>l.beanId===b.id);
    const avg=logs.length?(logs.reduce((s,l)=>s+(+l.score||0),0)/logs.length).toFixed(1):null;
    const hist=(b.purchases&&b.purchases.length)?`<details style="margin-top:.5rem;"><summary class="muted small" style="cursor:pointer;">🧾 구매 이력 (${b.purchases.length}건${b.purchases.length>1?', 총 '+b.purchases.reduce((s,p)=>s+(+p.amount||0),0)+'g':''})</summary>
        <table style="margin-top:.4rem;"><tr><th>날짜</th><th>양</th><th>가격</th><th>메모</th><th></th></tr>
        ${b.purchases.map((p,i)=>`<tr><td>${p.date||'—'}</td><td>${p.amount?p.amount+'g':'—'}</td><td>${p.price?(+p.price).toLocaleString()+'원':'—'}</td><td class="muted">${esc(p.memo||'')}</td>
          <td><button class="iconbtn" title="이 구매 삭제" onclick="delPurchase('${b.id}',${i})">🗑️</button></td></tr>`).join('')}</table></details>`:'';
    const adjT=adjSum(b);
    const adjHist=(b.adjustments&&b.adjustments.length)?`<details style="margin-top:.4rem;"><summary class="muted small" style="cursor:pointer;">⚖️ 보정 이력 (${b.adjustments.length}건, 누적 ${adjT>0?'+':''}${adjT.toFixed(0)}g)</summary>
        <table style="margin-top:.4rem;"><tr><th>날짜</th><th>보정량</th><th>메모</th><th></th></tr>
        ${b.adjustments.map((a,i)=>`<tr><td>${a.date||'—'}</td><td>${a.delta>0?'+':''}${a.delta}g</td><td class="muted">${esc(a.memo||'')}</td>
          <td><button class="iconbtn" title="이 보정 삭제" onclick="delAdjust('${b.id}',${i})">🗑️</button></td></tr>`).join('')}</table></details>`:'';
    const fc=beanForecast(b);
    return `<div class="card">
      <div class="spread"><h3>🫘 ${esc(b.name)} ${b.noStock?'<span class="badge b-amber">단발성</span>':''} ${b.finishedDate?`<span class="badge b-green">✅ 소진 (${b.finishedDate})</span>`:''}</h3>
        <div class="row">${b.finishedDate?'':rest}
          ${!b.noStock?`<button class="btn btn-o btn-sm" onclick="openRestockForm('${b.id}')">+ 재입고</button>`:''}
          ${!b.noStock&&!b.archived&&!b.finishedDate&&b.weight?`<button class="btn btn-g btn-sm" title="저울 실측값으로 잔량 보정" onclick="openAdjustForm('${b.id}')">⚖️ 보정</button>
          <button class="btn btn-g btn-sm" title="남은 양과 무관하게 사용 완료 처리" onclick="finishBean('${b.id}')">✅ 소진</button>`:''}
          <button class="iconbtn" title="수정" onclick="openBeanForm('${b.id}')">✏️</button>
          <button class="iconbtn" title="${b.archived?'복원':'보관'}" onclick="toggleArchiveBean('${b.id}')">${b.archived?'📤':'📥'}</button>
          <button class="iconbtn" title="삭제" onclick="delBean('${b.id}')">🗑️</button></div></div>
      <div class="muted small">${[b.roaster,b.origin,b.variety,b.process,b.roastLevel].filter(Boolean).map(esc).join(' · ')||'상세 정보 없음'}</div>
      <div class="row" style="margin-top:.55rem; gap:1.2rem;">
        <div class="small">☕ 추출 <b>${logs.length}</b>회</div>
        ${avg?`<div class="small">⭐ 평균 <b>${avg}</b>점</div>`:''}
        ${b.price?`<div class="small">💰 ${(+b.price).toLocaleString()}원${b.weight&&!b.noStock?` (g당 ${(b.price/b.weight).toFixed(0)}원)`:''}</div>`:''}
      </div>
      ${b.weight&&!b.noStock&&!b.finishedDate?`<div style="margin-top:.55rem;">
        <div class="spread small"><span class="muted">잔량 ${rem.toFixed(0)}g / ${b.weight}g (사용 ${used.toFixed(0)}g${adjT?', 보정 '+(adjT>0?'+':'')+adjT.toFixed(0)+'g':''})</span><span class="muted">${pct.toFixed(0)}%</span></div>
        <div class="tbar" style="height:8px;margin-top:.2rem;"><i style="width:${pct}%;background:${pct<15?'var(--red)':'var(--green)'};"></i></div></div>`:''}
      ${fc?`<div class="small muted" style="margin-top:.35rem;">📉 약 <b>${fc.shots}회분</b> 남음 (평균 ${fc.avgDose.toFixed(1)}g 사용)${fc.days!=null?` · 약 ${fc.days}일 후 소진 예상`:''}</div>`:''}
      ${(fc&&rem>0&&rem<fc.avgDose)?`<div class="dial" style="margin-top:.45rem;">🫙 잔량 ${rem.toFixed(1)}g — 평소 사용량(${fc.avgDose.toFixed(1)}g)에 못 미칩니다. [✅ 소진] 버튼으로 정리하는 것을 권합니다.</div>`:''}
      ${b.noStock?'':hist+adjHist}
      ${b.notes?`<div class="small muted" style="margin-top:.5rem;">💬 ${esc(b.notes)}</div>`:''}
    </div>`;
  };
  v.innerHTML=`
    <div class="spread" style="margin-bottom:.8rem;"><h2 style="font-size:1.1rem;">🫘 원두 관리</h2>
      <button class="btn btn-p btn-sm" onclick="openBeanForm()">+ 원두 추가</button></div>
    ${act.length?act.map(card).join(''):`<div class="empty"><div class="big">🫘</div>등록된 원두가 없습니다.</div>`}
    ${arc.length?`<details style="margin-top:1rem;"><summary class="muted" style="cursor:pointer;">📦 보관된 원두 (${arc.length})</summary><div style="margin-top:.7rem;">${arc.map(card).join('')}</div></details>`:''}`;
}
function openBeanForm(editId=null){
  const b=editId?S.beans.find(x=>x.id===editId):{};
  openModal(`
  <div class="mhead"><h2>${editId?'원두 수정':'🫘 원두 추가'}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <fieldset><legend>기본 정보</legend>
    <div class="grid g2">
      <div style="grid-column:1/-1;"><label>이름 *</label><input id="b-name" value="${esc(b.name||'')}" placeholder="예: 에티오피아 예가체프 코케"></div>
      <div><label>로스터리</label><input id="b-roaster" value="${esc(b.roaster||'')}" placeholder="예: 프릳츠"></div>
      <div><label>원산지</label><input id="b-origin" value="${esc(b.origin||'')}" placeholder="예: 에티오피아 예가체프"></div>
      <div><label>품종</label><input id="b-variety" value="${esc(b.variety||'')}" placeholder="예: 헤어룸 74110"></div>
      <div><label>가공 방식</label><select id="b-process"><option value=""></option>${PROCESSES.map(p=>`<option ${b.process===p?'selected':''}>${p}</option>`).join('')}</select></div>
      <div><label>로스팅 정도</label><select id="b-roastlevel"><option value=""></option>${ROAST_LEVELS.map(p=>`<option ${b.roastLevel===p?'selected':''}>${p}</option>`).join('')}</select></div>
      <div><label>고도 (m)</label><input id="b-altitude" value="${esc(b.altitude||'')}" placeholder="예: 1,900–2,100"></div>
    </div>
  </fieldset>
  <fieldset><legend>구매 · 재고</legend>
    <div class="grid g3">
      <div><label>로스팅 날짜</label><input type="date" id="b-roastdate" value="${b.roastDate||''}"></div>
      <div><label>구매 날짜</label><input type="date" id="b-buydate" value="${b.buyDate||''}"></div>
      <div><label>가격 (원)</label><input type="number" id="b-price" value="${b.price||''}" placeholder="18000"></div>
      <div><label>구매량 (g)</label><input type="number" id="b-weight" value="${b.weight||''}" placeholder="200"></div>
    </div>
    <label style="margin-top:.7rem;display:flex;align-items:center;gap:.45rem;cursor:pointer;">
      <input type="checkbox" id="b-nostock" style="width:auto;" ${b.noStock?'checked':''}>
      단발성 원두 — 재고 관리 안 함 (드립백, 선물, 카페 원두 등)
    </label>
    <p class="help">체크하면 잔량 추적·소진 알림 없이 이름과 정보만 관리합니다. 구매량을 입력한 일반 원두는 기록할 때마다 자동 차감되며, 원두 카드의 [+ 재입고] 버튼으로 재구매를 누적 관리할 수 있습니다.</p>
  </fieldset>
  <fieldset><legend>노트</legend>
    <textarea id="b-notes" rows="2" placeholder="컵노트, 로스터 설명 등">${esc(b.notes||'')}</textarea>
  </fieldset>
  <div class="row" style="justify-content:flex-end;">
    <button class="btn btn-g" onclick="closeModal()">취소</button>
    <button class="btn btn-p" onclick="saveBean('${editId||''}')">저장</button>
  </div>`);
}
function saveBean(editId){
  const g=id=>document.getElementById(id).value.trim();
  const data={name:g('b-name'), roaster:g('b-roaster'), origin:g('b-origin'), variety:g('b-variety'),
    process:g('b-process'), roastLevel:g('b-roastlevel'), altitude:g('b-altitude'),
    roastDate:g('b-roastdate'), buyDate:g('b-buydate'), price:g('b-price')?+g('b-price'):null,
    weight:g('b-weight')?+g('b-weight'):null, notes:g('b-notes'),
    noStock:document.getElementById('b-nostock').checked};
  if(!data.name){toast('원두 이름을 입력해 주세요'); return;}
  if(editId){const i=S.beans.findIndex(x=>x.id===editId); S.beans[i]={...S.beans[i],...data};}
  else{data.id=uid(); data.archived=false;
    data.purchases=(data.weight||data.price)?[{date:data.buyDate||todayStr(),amount:data.weight||0,price:data.price,memo:'최초 구매'}]:[];
    S.beans.push(data);}
  save(); closeModal(); toast('✅ 원두가 저장되었습니다'); refreshAll();
}
function openRestockForm(id){
  const b=beanById(id); if(!b)return;
  openModal(`
  <div class="mhead"><h2>🔄 재입고 — ${esc(b.name)}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <fieldset><legend>구매 정보</legend>
    <div class="grid g3">
      <div><label>구매 날짜</label><input type="date" id="p-date" value="${todayStr()}"></div>
      <div><label>구매량 (g) *</label><input type="number" id="p-amount" placeholder="200"></div>
      <div><label>가격 (원)</label><input type="number" id="p-price" placeholder="18000"></div>
      <div style="grid-column:1/-1;"><label>새 로스팅 날짜 (선택)</label><input type="date" id="p-roastdate" value="">
        <p class="help">새로 산 봉지의 로스팅일이 다르면 입력하세요. 원두의 로스팅 날짜가 갱신됩니다.</p></div>
      <div style="grid-column:1/-1;"><label>메모</label><input id="p-memo" placeholder="예: 두 번째 구매, 할인 행사"></div>
    </div>
  </fieldset>
  <div class="row" style="justify-content:flex-end;">
    <button class="btn btn-g" onclick="closeModal()">취소</button>
    <button class="btn btn-p" onclick="saveRestock('${id}')">재입고 저장</button>
  </div>`);
}
function saveRestock(id){
  const b=beanById(id); if(!b)return;
  const g=x=>document.getElementById(x).value.trim();
  const amount=+g('p-amount');
  if(!amount||amount<=0){toast('구매량을 입력해 주세요'); return;}
  const price=g('p-price')?+g('p-price'):null;
  if(!Array.isArray(b.purchases))b.purchases=[];
  b.purchases.push({date:g('p-date')||todayStr(),amount,price,memo:g('p-memo')});
  b.weight=(+b.weight||0)+amount;
  if(price)b.price=(+b.price||0)+price;
  if(g('p-roastdate'))b.roastDate=g('p-roastdate');
  if(b.archived)b.archived=false;
  if(b.finishedDate)b.finishedDate=null; /* v1.4: 소진된 원두 재입고 → 재활성화 */
  save(); closeModal(); renderBeans(); toast('✅ 재입고 +'+amount+'g 반영되었습니다');
}
/* ── v1.4: 소진 처리 · 실측 보정 ── */
function finishBean(id){
  const b=beanById(id); if(!b)return;
  const rem=beanRemain(b);
  if(!confirm(`'${b.name}'을(를) 사용 완료로 처리할까요?${rem>0?`\n남은 ${rem.toFixed(0)}g는 소진된 것으로 정리됩니다.`:''}\n보관 목록으로 이동하며, 재입고하면 다시 활성화됩니다.`))return;
  b.finishedDate=todayStr(); b.archived=true;
  save(); refreshAll(); toast('✅ 사용 완료 처리했습니다 (보관됨)');
}
function openAdjustForm(id){
  const b=beanById(id); if(!b)return;
  const rem=beanRemain(b);
  openModal(`
  <div class="mhead"><h2>⚖️ 재고 보정 — ${esc(b.name)}</h2><button class="xbtn" onclick="closeModal()">✕</button></div>
  <fieldset><legend>실측 잔량</legend>
    <p class="help" style="margin-bottom:.6rem;">계산상 잔량은 <b>${rem.toFixed(1)}g</b>입니다. 저울로 잰 실제 잔량을 입력하면 차이가 보정 이력으로 기록됩니다 (그라인더 잔류, 흘림, 계량 오차 등).</p>
    <div class="grid g2">
      <div><label>실측 잔량 (g) *</label><input type="number" step="0.1" min="0" id="adj-actual" placeholder="${rem.toFixed(0)}"></div>
      <div><label>메모</label><input id="adj-memo" placeholder="예: 저울 실측"></div>
    </div>
  </fieldset>
  <div class="row" style="justify-content:flex-end;">
    <button class="btn btn-g" onclick="closeModal()">취소</button>
    <button class="btn btn-p" onclick="saveAdjust('${id}')">보정 저장</button>
  </div>`);
}
function saveAdjust(id){
  const b=beanById(id); if(!b)return;
  const v=document.getElementById('adj-actual').value.trim();
  if(v===''||isNaN(+v)||+v<0){toast('실측 잔량을 입력해 주세요'); return;}
  const delta=+(+v-beanRemain(b)).toFixed(1);
  if(delta===0){closeModal(); toast('계산 잔량과 차이가 없습니다'); return;}
  if(!Array.isArray(b.adjustments))b.adjustments=[];
  b.adjustments.push({date:todayStr(),delta,memo:document.getElementById('adj-memo').value.trim()||'실측 보정'});
  save(); closeModal(); renderBeans(); toast('⚖️ '+(delta>0?'+':'')+delta+'g 보정되었습니다');
}
function delAdjust(id,idx){
  const b=beanById(id); if(!b||!b.adjustments||!b.adjustments[idx])return;
  if(!confirm('이 보정 기록을 삭제할까요? 잔량이 다시 계산됩니다.'))return;
  b.adjustments.splice(idx,1); save(); renderBeans(); toast('보정 기록을 삭제했습니다');
}
function delPurchase(id,idx){
  const b=beanById(id); if(!b||!b.purchases||!b.purchases[idx])return;
  const p=b.purchases[idx];
  if(!confirm(`${p.date||''} 구매(${p.amount||0}g${p.price?', '+(+p.price).toLocaleString()+'원':''}) 기록을 삭제할까요? 총 구매량·구매액에서 차감됩니다.`))return;
  b.weight=Math.max(0,(+b.weight||0)-(+p.amount||0));
  if(p.price)b.price=Math.max(0,(+b.price||0)-(+p.price));
  b.purchases.splice(idx,1);
  save(); renderBeans(); toast('구매 이력을 삭제했습니다');
}
function toggleArchiveBean(id){const b=beanById(id); b.archived=!b.archived; save(); renderBeans(); toast(b.archived?'📦 보관 처리했습니다':'복원했습니다');}
function delBean(id){
  const n=S.logs.filter(l=>l.beanId===id).length;
  if(!confirm(n?`이 원두로 기록 ${n}건이 있습니다. 삭제하면 기록에는 '(삭제된 원두)'로 표시됩니다. 삭제할까요?`:'이 원두를 삭제할까요?'))return;
  S.beans=S.beans.filter(b=>b.id!==id); save(); renderBeans(); toast('삭제되었습니다');
}

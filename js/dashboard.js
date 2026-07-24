/* ══════════════ 대시보드 ══════════════ */
function renderDash(){
  const v=document.getElementById('view-dash');
  const total=S.logs.length;
  const week=S.logs.filter(l=>(new Date(todayStr())-new Date(l.date))/86400000<7).length;
  const avg=total?(S.logs.reduce((s,l)=>s+(+l.score||0),0)/total).toFixed(1):'—';
  const best=[...S.logs].sort((a,b)=>b.score-a.score)[0];
  const recent=[...S.logs].sort((a,b)=>(b.date+(b.timeOfDay||'')).localeCompare(a.date+(a.timeOfDay||''))).slice(0,5);
  const actBeans=S.beans.filter(b=>!b.archived);
  const lowBeans=actBeans.filter(b=>!b.noStock&&!b.finishedDate&&b.weight&&beanRemain(b)>0&&beanRemain(b)<b.weight*0.15);
  const degassing=actBeans.filter(b=>{const r=restDays(b); return r!=null&&r<4;});
  v.innerHTML=`
    <div class="grid g4" style="margin-bottom:1rem;">
      <div class="tile"><div class="tv">${total}</div><div class="tl">총 기록</div></div>
      <div class="tile"><div class="tv">${week}</div><div class="tl">최근 7일 추출</div></div>
      <div class="tile"><div class="tv">${avg}</div><div class="tl">평균 총점</div></div>
      <div class="tile"><div class="tv">${actBeans.length}</div><div class="tl">사용 중 원두</div></div>
    </div>
    ${(lowBeans.length||degassing.length)?`<div class="card"><h3>🔔 알림</h3>
      ${degassing.map(b=>`<div class="small" style="margin-bottom:.3rem;">⏳ <b>${esc(b.name)}</b> — 로스팅 D+${restDays(b)}, 디게싱 중입니다.</div>`).join('')}
      ${lowBeans.map(b=>{const rem=beanRemain(b),fc=beanForecast(b),sub=fc&&rem<fc.avgDose;
        return `<div class="small spread" style="margin-bottom:.3rem;"><span>${sub?'🫙':'⚠️'} <b>${esc(b.name)}</b> — 잔량 ${rem.toFixed(0)}g${sub?' (1회분 미만)':', 곧 소진됩니다'}</span><button class="btn btn-g btn-sm" onclick="finishBean('${b.id}')">✅ 소진 처리</button></div>`;}).join('')}</div>`:''}
    ${best?`<div class="card"><h3>🏆 최고의 한 잔</h3>
      <div class="logitem" style="border:none;cursor:pointer;padding:.3rem 0;" onclick="openLogDetail('${best.id}')">
        <div class="logdot">${best.type==='brew'?'☕':'🔥'}</div>
        <div><b>${esc(best.method)}</b> · ${esc(logBeanName(best))}<div class="muted small">${best.date}</div></div>
        <div class="score-pill">${best.score}<span class="muted small">/10</span></div></div></div>`:''}
    <div class="card"><div class="spread"><h3>🕐 최근 기록</h3>
      <button class="btn btn-g btn-sm" onclick="showView('logs')">전체 보기 →</button></div>
      ${recent.length?recent.map(l=>`
        <div class="logitem" onclick="openLogDetail('${l.id}')">
          <div class="logdot">${l.type==='brew'?'☕':'🔥'}</div>
          <div style="min-width:0;"><b>${esc(l.method)}</b><div class="muted small">${l.date} · ${esc(logBeanName(l))}</div></div>
          <div class="score-pill">${l.score??'—'}<span class="muted small">/10</span></div></div>`).join('')
      :`<div class="empty"><div class="big">☕</div>아직 기록이 없습니다.<br>＋ 버튼으로 시작해 보세요!</div>`}
    </div>`;
}

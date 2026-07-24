/* ══════════════ 설정 · 백업 ══════════════ */
function renderSettings(){
  const v=document.getElementById('view-settings');
  v.innerHTML=`
    <div class="card"><h3>💾 데이터 백업</h3>
      <p class="help" style="margin-bottom:.7rem;">데이터는 이 브라우저에 저장됩니다. 브라우저 데이터를 지우면 사라질 수 있으니 주기적으로 백업(내보내기)해 주세요.</p>
      <div class="row">
        <button class="btn btn-p" onclick="exportJSON()">📤 JSON 내보내기 (전체 백업)</button>
        <button class="btn btn-o" onclick="document.getElementById('imp-file').click()">📥 JSON 가져오기</button>
        <input type="file" id="imp-file" accept=".json" style="display:none;" onchange="importJSON(this)">
        <button class="btn btn-o" onclick="exportCSV()">📄 기록 CSV 내보내기</button>
      </div></div>
    <div class="card"><h3>🎨 화면 테마</h3>
      <div class="row">
        <select id="set-theme" style="max-width:220px;" onchange="setTheme(this.value)">
          <option value="auto" ${S.settings.theme==='auto'?'selected':''}>시스템 설정 따름</option>
          <option value="light" ${S.settings.theme==='light'?'selected':''}>라이트</option>
          <option value="dark" ${S.settings.theme==='dark'?'selected':''}>다크</option>
        </select>
        <span class="help" style="margin:0;">상단의 🌗 버튼으로도 전환할 수 있습니다.</span>
      </div></div>
    <div class="card"><h3>🖌️ UI 꾸미기</h3>
      <p class="help" style="margin-bottom:.6rem;">변경 즉시 적용되고 저장됩니다. 색상을 바꾸면 라이트·다크 테마 양쪽에 우선 적용됩니다.</p>
      <div class="grid g3 g2m1">
        <div><label>포인트 색</label><input type="color" id="ui-brown" value="${(S.settings.ui&&S.settings.ui.brown)||'#6f4e37'}" oninput="uiChanged()" style="height:2.4rem;padding:.15rem;"></div>
        <div><label>강조 색</label><input type="color" id="ui-accent" value="${(S.settings.ui&&S.settings.ui.accent)||'#c08552'}" oninput="uiChanged()" style="height:2.4rem;padding:.15rem;"></div>
        <div><label>배경 색</label><input type="color" id="ui-bg" value="${(S.settings.ui&&S.settings.ui.bg)||'#f6f1e9'}" oninput="uiChanged()" style="height:2.4rem;padding:.15rem;"></div>
        <div><label>글자 크기 <span id="ui-font-v">${(S.settings.ui&&S.settings.ui.font)||15}px</span></label><input type="range" min="13" max="19" step="1" id="ui-font" value="${(S.settings.ui&&S.settings.ui.font)||15}" oninput="uiChanged()"></div>
        <div><label>타이머 크기 <span id="ui-timer-v">${(S.settings.ui&&S.settings.ui.timer)||2.8}rem</span></label><input type="range" min="1.6" max="4.6" step="0.2" id="ui-timer" value="${(S.settings.ui&&S.settings.ui.timer)||2.8}" oninput="uiChanged()"></div>
        <div><label>모서리 둥글기 <span id="ui-radius-v">${(S.settings.ui&&S.settings.ui.radius!=null)?S.settings.ui.radius:14}px</span></label><input type="range" min="0" max="24" step="1" id="ui-radius" value="${(S.settings.ui&&S.settings.ui.radius!=null)?S.settings.ui.radius:14}" oninput="uiChanged()"></div>
      </div>
      <label style="margin-top:.7rem;">사용자 CSS (고급)</label>
      <textarea id="ui-css" rows="4" spellcheck="false" placeholder="예) .card{box-shadow:none}  header{background:#333}  #fab{display:none}" style="font-family:ui-monospace,'SF Mono',monospace;font-size:.82rem;">${esc((S.settings.ui&&S.settings.ui.css)||'')}</textarea>
      <p class="help">어떤 선택자든 앱 기본 스타일 위에 덮어쓸 수 있습니다. 문제가 생기면 [기본값 복원]을 누르세요.</p>
      <div class="row" style="justify-content:flex-end;margin-top:.6rem;">
        <button class="btn btn-g btn-sm" onclick="resetUI()">기본값 복원</button>
        <button class="btn btn-p btn-sm" onclick="uiChanged(true)">CSS 적용</button>
      </div></div>
    <div class="card"><h3>🏷️ 플레이버 태그 관리</h3>
      <p class="help" style="margin-bottom:.5rem;">기록 폼에서 선택하는 태그 목록입니다. ✕를 눌러 삭제하고, 아래에서 추가하세요. 삭제해도 기존 기록에 붙은 태그는 지워지지 않습니다.</p>
      <div class="flavor-wrap" id="set-tags">${S.settings.flavorTags.map(t=>`<span class="chip">${esc(t)} <span style="cursor:pointer;opacity:.6;" onclick="removeFlavorTag('${esc(t).replace(/'/g,"\\'")}')" title="삭제">✕</span></span>`).join('')}</div>
      <div class="row" style="margin-top:.6rem;">
        <input id="set-newtag" placeholder="새 태그" style="max-width:200px;" onkeydown="if(event.key==='Enter'){event.preventDefault();addFlavorTagSetting();}">
        <button class="btn btn-p btn-sm" onclick="addFlavorTagSetting()">+ 추가</button>
        <button class="btn btn-g btn-sm" onclick="resetFlavorTags()">기본값 복원</button>
      </div></div>
    <div class="card"><h3>⚙️ 그라인더 목록</h3>
      <p class="help" style="margin-bottom:.5rem;">기록 폼의 그라인더 선택지를 관리합니다. 한 줄에 하나씩 입력하세요.</p>
      <textarea id="set-grinders" rows="4">${S.settings.grinders.join('\n')}</textarea>
      <label style="margin-top:.7rem;">물 종류 목록</label>
      <textarea id="set-waters" rows="3">${S.settings.waters.join('\n')}</textarea>
      <div class="row" style="justify-content:flex-end;margin-top:.6rem;">
        <button class="btn btn-p btn-sm" onclick="saveSettings()">저장</button></div></div>
    <div class="card"><h3>🧪 샘플 데이터</h3>
      <p class="help" style="margin-bottom:.5rem;">앱을 둘러볼 수 있도록 예시 원두·기록·레시피를 넣어봅니다. 언제든 삭제할 수 있습니다.</p>
      <button class="btn btn-o btn-sm" onclick="loadSample()">샘플 데이터 넣기</button></div>
    <div class="card"><h3>🗑️ 초기화</h3>
      <button class="btn btn-r btn-sm" onclick="wipeAll()">모든 데이터 삭제</button></div>
    <p class="muted small" style="text-align:center;">커피 로그 v2.0 · 데이터는 사용자 브라우저에만 저장됩니다</p>`;
}
function addFlavorTagSetting(){
  const inp=document.getElementById('set-newtag'); const t=inp.value.trim(); if(!t)return;
  if(S.settings.flavorTags.includes(t)){toast('이미 있는 태그입니다'); return;}
  S.settings.flavorTags.push(t); save(); renderSettings(); toast('태그 추가: '+t);
}
function removeFlavorTag(t){
  S.settings.flavorTags=S.settings.flavorTags.filter(x=>x!==t); save(); renderSettings(); toast('태그 삭제: '+t);
}
function resetFlavorTags(){
  if(!confirm('태그 목록을 기본값으로 되돌릴까요? 직접 추가한 태그는 목록에서 사라집니다.'))return;
  S.settings.flavorTags=FLAVOR_TAGS.slice(); save(); renderSettings(); toast('기본 태그로 복원했습니다');
}
function saveSettings(){
  const lines=id=>document.getElementById(id).value.split('\n').map(s=>s.trim()).filter(Boolean);
  S.settings.grinders=lines('set-grinders'); S.settings.waters=lines('set-waters');
  if(!S.settings.grinders.length)S.settings.grinders=['기타'];
  if(!S.settings.waters.length)S.settings.waters=['기타'];
  save(); toast('✅ 설정이 저장되었습니다');
}
function exportJSON(){
  const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
  dl(blob,'coffee-log-backup-'+todayStr()+'.json'); toast('백업 파일을 내려받았습니다');
}
function importJSON(input){
  const f=input.files[0]; if(!f)return;
  const rd=new FileReader();
  rd.onload=()=>{try{
    const p=JSON.parse(rd.result);
    if(!p.logs||!p.beans)throw new Error('형식 오류');
    if(!confirm(`가져오기: 기록 ${p.logs.length}건, 원두 ${p.beans.length}개, 레시피 ${(p.recipes||[]).length}개.\n현재 데이터를 덮어씁니다. 계속할까요?`))return;
    S={...S,...p, settings:{...S.settings,...(p.settings||{})}}; migrate(); save(); refreshAll(); toast('✅ 가져오기 완료');
  }catch(e){toast('⚠️ 올바른 백업 파일이 아닙니다');}};
  rd.readAsText(f); input.value='';
}
function exportCSV(){
  const H=['id','종류','날짜','시각','방식','원두','원두량g','물량g','추출량g','비율','온도C','그라인더','분쇄도','추출시간','뜸물량','뜸시간','푸어링','압력bar','프리인퓨전s','물종류','TDS%','수율%','향','산미','단맛','바디','쓴맛','후미','총점','태그','메모'];
  const q=s=>{s=String(s??''); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  const rows=S.logs.map(l=>{const ey=extYield(l);
    return [l.id,l.type==='brew'?'브루잉':'에스프레소',l.date,l.timeOfDay,l.method,logBeanName(l),l.dose,l.water??'',l.yield??'',
      (l.dose&&(l.water||l.yield))?((l.water||l.yield)/l.dose).toFixed(2):'',l.temp??'',l.grinder,l.grind,l.brewTime,
      l.bloomWater??'',l.bloomTime??'',l.pours??'',l.pressure??'',l.preInfusion??'',l.waterType,l.tds??'',ey?ey.toFixed(1):'',
      ...TASTE_KEYS.map(([k])=>l.taste?.[k]??''),l.score,(l.tags||[]).join('|'),l.memo].map(q).join(',');});
  const blob=new Blob(['﻿'+H.join(',')+'\n'+rows.join('\n')],{type:'text/csv;charset=utf-8'});
  dl(blob,'coffee-log-'+todayStr()+'.csv'); toast('CSV 파일을 내려받았습니다');
}
function dl(blob,name){const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
function wipeAll(){
  if(!confirm('정말 모든 데이터를 삭제할까요? 되돌릴 수 없습니다.'))return;
  if(!confirm('마지막 확인입니다. 백업하지 않았다면 취소를 누르세요.'))return;
  localStorage.removeItem(LS_KEY); S={beans:[],logs:[],recipes:[],settings:{grinders:['기타'],waters:['기타']}}; load(); refreshAll(); toast('초기화되었습니다');
}
function loadSample(){
  const d=n=>{const dt=new Date(); dt.setDate(dt.getDate()-n); return dt.toISOString().slice(0,10);};
  const b1={id:uid(),name:'에티오피아 예가체프 코케 워시드',roaster:'프릳츠',origin:'에티오피아 예가체프',variety:'헤어룸',process:'워시드',roastLevel:'라이트',roastDate:d(10),buyDate:d(7),price:18000,weight:200,notes:'자스민, 레몬, 홍차',archived:false};
  const b2={id:uid(),name:'브라질 세하도 내추럴',roaster:'테라로사',origin:'브라질 세하도',variety:'옐로우 버번',process:'내추럴',roastLevel:'미디엄-다크',roastDate:d(14),buyDate:d(12),price:15000,weight:250,notes:'초콜릿, 견과류 — 에스프레소용',archived:false};
  S.beans.push(b1,b2);
  S.logs.push(
    {id:uid(),type:'brew',date:d(5),timeOfDay:'08:30',method:'V60',beanId:b1.id,dose:15,water:240,temp:93,grinder:S.settings.grinders[0],grind:'24클릭',brewTime:'2:40',bloomWater:30,bloomTime:30,pours:'30 → 100 → 170 → 240',beverage:205,waterType:'정수',tds:1.32,taste:{aroma:8,acidity:8,sweetness:7,body:5,bitterness:2,aftertaste:7},score:8.5,tags:['자스민','레몬','홍차'],memo:'산미가 화사하고 좋음. 다음엔 92°C로.'},
    {id:uid(),type:'brew',date:d(3),timeOfDay:'09:10',method:'V60',beanId:b1.id,dose:15,water:240,temp:92,grinder:S.settings.grinders[0],grind:'25클릭',brewTime:'2:35',bloomWater:30,bloomTime:30,pours:'30 → 120 → 240',beverage:207,waterType:'정수',tds:1.28,taste:{aroma:7,acidity:7,sweetness:8,body:5,bitterness:2,aftertaste:8},score:9,tags:['꿀','레몬'],memo:'단맛이 확 올라옴. 이 레시피 고정!'},
    {id:uid(),type:'espresso',date:d(2),timeOfDay:'14:00',method:'에스프레소',beanId:b2.id,dose:18,yield:36,temp:93,grinder:S.settings.grinders[1]||S.settings.grinders[0],grind:'2.2',brewTime:'27초',pressure:9,preInfusion:5,basket:'18g',waterType:'정수',taste:{aroma:7,acidity:4,sweetness:7,body:8,bitterness:5,aftertaste:6},score:7.5,tags:['다크초콜릿','헤이즐넛'],memo:'바디 묵직. 라떼에 잘 어울림.'},
    {id:uid(),type:'espresso',date:d(1),timeOfDay:'13:30',method:'라떼',beanId:b2.id,dose:18,yield:38,temp:93,grinder:S.settings.grinders[1]||S.settings.grinders[0],grind:'2.3',brewTime:'29초',pressure:9,preInfusion:5,waterType:'정수',taste:{aroma:6,acidity:3,sweetness:8,body:8,bitterness:4,aftertaste:6},score:8,tags:['카라멜','초콜릿'],memo:'우유랑 밸런스 좋음.'});
  S.recipes.push({id:uid(),type:'brew',name:'주말 아침 V60 (밝은 원두)',method:'V60',dose:15,water:240,temp:92,grinder:S.settings.grinders[0],grind:'25클릭',brewTime:'2:35',bloomWater:30,bloomTime:30,pours:'30 → 120 → 240',memo:'밝은 로스팅 원두에 잘 맞음'});
  migrate(); save(); refreshAll(); toast('🧪 샘플 데이터를 넣었습니다'); showView('dash');
}

/* ══════════════ UI 꾸미기 (v1.3) ══════════════ */
const UI_DEFAULTS={brown:'#6f4e37',accent:'#c08552',bg:'#f6f1e9',font:15,timer:2.8,radius:14};
function shade(hex,p){ /* p>0 밝게, p<0 어둡게 */
  const m=/^#?([0-9a-f]{6})$/i.exec(hex||''); if(!m)return hex;
  const n=parseInt(m[1],16); const ch=[n>>16&255,n>>8&255,n&255];
  return '#'+ch.map(c=>Math.round(p>0?c+(255-c)*p:c*(1+p)).toString(16).padStart(2,'0')).join('');
}
function applyUI(){
  const u=S.settings.ui||{};
  const st=document.documentElement.style;
  const set=(k,v)=>v!=null&&v!==''?st.setProperty(k,v):st.removeProperty(k);
  set('--brown',u.brown); set('--brown-d',u.brown?shade(u.brown,-0.3):null);
  set('--accent',u.accent); set('--accent-l',u.accent?shade(u.accent,0.72):null);
  set('--bg',u.bg);
  set('--r',u.radius!=null?u.radius+'px':null);
  set('--tmr-size',u.timer!=null?u.timer+'rem':null);
  document.documentElement.style.fontSize=u.font?u.font+'px':'';
  let tag=document.getElementById('custom-css');
  if(!tag){tag=document.createElement('style'); tag.id='custom-css'; document.head.appendChild(tag);}
  tag.textContent=u.css||'';
}
function uiChanged(withCss=false){
  const g=id=>document.getElementById(id);
  if(!S.settings.ui)S.settings.ui={};
  const u=S.settings.ui;
  /* 기본값과 같으면 저장하지 않음 → 다크 테마·기본 스타일과 충돌 방지 */
  ['brown','accent','bg'].forEach(k=>{const v=(g('ui-'+k).value||'').toLowerCase();
    if(v===UI_DEFAULTS[k])delete u[k]; else u[k]=v;});
  ['font','timer','radius'].forEach(k=>{const v=+g('ui-'+k).value;
    if(v===UI_DEFAULTS[k])delete u[k]; else u[k]=v;
    const lab=g('ui-'+k+'-v'); if(lab)lab.textContent=v+(k==='timer'?'rem':'px');});
  if(withCss===true){u.css=g('ui-css').value; if(!u.css)delete u.css; toast('사용자 CSS를 적용했습니다');}
  save(); applyUI();
}
function resetUI(){
  if(!confirm('UI 꾸미기를 모두 기본값으로 되돌릴까요? (사용자 CSS 포함)'))return;
  S.settings.ui={}; save(); applyUI(); renderSettings(); toast('UI를 기본값으로 복원했습니다');
}

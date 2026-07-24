/* ══════════════ 테마 (다크 모드) ══════════════ */
function applyTheme(){
  const t=S.settings.theme||'auto';
  const dark=t==='dark'||(t==='auto'&&!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches));
  document.documentElement.dataset.theme=dark?'dark':'light';
  const btn=document.getElementById('theme-btn');
  if(btn)btn.textContent=t==='auto'?'🌗':(t==='dark'?'🌙':'☀️');
  const meta=document.getElementById('meta-theme');
  if(meta)meta.content=dark?'#171210':'#503626';
}
function setTheme(t){
  S.settings.theme=t; save(); applyTheme();
  const st=document.getElementById('view-stats');
  if(st&&st.classList.contains('on'))renderStats(); // 차트 글자색 갱신
  toast('테마: '+(t==='auto'?'시스템 설정 따름':(t==='dark'?'다크':'라이트')));
}
function cycleTheme(){const o=['light','dark','auto']; setTheme(o[(o.indexOf(S.settings.theme||'auto')+1)%3]);}
try{window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if((S.settings.theme||'auto')==='auto')applyTheme();});}catch(e){}
/* ══════════════ PWA (홈 화면 설치) ══════════════ */
function setupPWA(){
  try{
    const icon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#6f4e37"/><text x="50" y="68" font-size="52" text-anchor="middle">☕</text></svg>');
    const man={name:'커피 로그',short_name:'커피 로그',description:'브루잉 · 에스프레소 기록장',display:'standalone',start_url:'.',background_color:'#f6f1e9',theme_color:'#503626',icons:[{src:icon,sizes:'any',type:'image/svg+xml'}]};
    const link=document.createElement('link');
    link.rel='manifest';
    link.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(man));
    document.head.appendChild(link);
  }catch(e){/* 미지원 환경 무시 */}
}

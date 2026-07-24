/* ══════════════ 초기화 ══════════════ */
function refreshAll(){
  document.getElementById('hd-count').textContent=S.logs.length?`총 ${S.logs.length}잔 기록됨`:'';
  const cur=document.querySelector('#nav button.on')?.dataset.v||'dash';
  showView(cur);
}
load();
applyTheme();
applyUI();
setupPWA();
refreshAll();

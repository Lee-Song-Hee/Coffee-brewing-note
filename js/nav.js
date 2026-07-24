/* ══════════════ 네비게이션 ══════════════ */
document.getElementById('nav').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return; showView(b.dataset.v);
});
function showView(v){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='view-'+v));
  if(v==='dash')renderDash(); if(v==='logs')renderLogs(); if(v==='beans')renderBeans();
  if(v==='recipes')renderRecipes(); if(v==='stats')renderStats(); if(v==='settings')renderSettings();
}
function toggleFab(){document.getElementById('fabmenu').classList.toggle('on');}
document.addEventListener('click',e=>{if(!e.target.closest('#fab')&&!e.target.closest('#fabmenu'))document.getElementById('fabmenu').classList.remove('on');});

/* 모달 공통 */
function openModal(html){document.getElementById('modal').innerHTML=html; document.getElementById('overlay').classList.add('on'); window.scrollTo(0,0);}
function closeModal(){document.getElementById('overlay').classList.remove('on'); window._guide=null; window._guideSteps=null; window._formRecipe=null; if(typeof tmrHalt==='function')tmrHalt();}
document.getElementById('overlay').addEventListener('click',e=>{if(e.target.id==='overlay')closeModal();});

/* ══════════════ 통계 ══════════════ */
let charts={};
function mkChart(id,cfg){if(charts[id])charts[id].destroy(); const el=document.getElementById(id); if(!el)return; charts[id]=new Chart(el,cfg);}
const CHART_COLORS=['#6f4e37','#c08552','#4a7c59','#d9a13b','#8a6d9c','#b5484d','#5a87a0','#a0764b'];
function statBeanSel(){
  const sel=document.getElementById('st-bean'); if(!sel)return '';
  const cur=sel.value;
  sel.innerHTML='<option value="">전체</option>'+S.beans.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');
  sel.value=cur;
  return sel.value;
}
function renderStats(){
  /* v1.2: 기간·원두 필터 */
  const fb=statBeanSel();
  const per=+((document.getElementById('st-period')||{}).value||0);
  const logs=S.logs.filter(l=>(!fb||l.beanId===fb)&&(!per||(new Date(todayStr())-new Date(l.date))/86400000<per));
  const tiles=document.getElementById('stat-tiles');
  const brews=logs.filter(l=>l.type==='brew'), esps=logs.filter(l=>l.type==='espresso');
  const totalDose=logs.reduce((s,l)=>s+(+l.dose||0),0);
  const spent=S.beans.filter(b=>!fb||b.id===fb).reduce((s,b)=>s+(+b.price||0),0);
  tiles.innerHTML=`
    <div class="tile"><div class="tv">${brews.length}</div><div class="tl">브루잉</div></div>
    <div class="tile"><div class="tv">${esps.length}</div><div class="tl">에스프레소</div></div>
    <div class="tile"><div class="tv">${(totalDose/1000).toFixed(2)}kg</div><div class="tl">사용한 원두</div></div>
    <div class="tile"><div class="tv">${spent?spent.toLocaleString()+'원':'—'}</div><div class="tl">원두 총 구매액</div></div>`;
  if(typeof Chart==='undefined'){toast('차트 라이브러리를 불러오지 못했습니다 (오프라인?)'); return;}
  if(Chart.defaults){ /* 다크 모드 시 차트 글자·격자 색 */
    const cs=getComputedStyle(document.documentElement);
    Chart.defaults.color=(cs.getPropertyValue('--ink2')||'#6b5b4d').trim();
    Chart.defaults.borderColor=(cs.getPropertyValue('--line')||'#e7ddd0').trim();
  }
  /* 점수 추이 */
  const sorted=[...logs].sort((a,b)=>(a.date+(a.timeOfDay||'')).localeCompare(b.date+(b.timeOfDay||'')));
  mkChart('ch-score',{type:'line',data:{labels:sorted.map(l=>l.date.slice(5)),
    datasets:[{label:'총점',data:sorted.map(l=>l.score),borderColor:'#6f4e37',backgroundColor:'rgba(111,78,55,.12)',fill:true,tension:.3,pointRadius:3,
      pointBackgroundColor:sorted.map(l=>l.type==='brew'?'#4a7c59':'#c08552')}]},
    options:{maintainAspectRatio:false,scales:{y:{min:0,max:10}},plugins:{legend:{display:false},
      tooltip:{callbacks:{afterLabel:c=>{const l=sorted[c.dataIndex];return l.method+' · '+logBeanName(l);}}}}}});
  /* 방식 분포 */
  const mc={}; logs.forEach(l=>mc[l.method]=(mc[l.method]||0)+1);
  mkChart('ch-method',{type:'doughnut',data:{labels:Object.keys(mc),
    datasets:[{data:Object.values(mc),backgroundColor:CHART_COLORS}]},
    options:{maintainAspectRatio:false,plugins:{legend:{position:'right'}}}});
  /* 원두별 평균 */
  const bstat=S.beans.map(b=>{const ls=logs.filter(l=>l.beanId===b.id); return ls.length?{name:b.name,avg:ls.reduce((s,l)=>s+l.score,0)/ls.length,n:ls.length}:null;}).filter(Boolean).sort((a,b)=>b.avg-a.avg);
  mkChart('ch-bean',{type:'bar',data:{labels:bstat.map(b=>b.name.length>12?b.name.slice(0,12)+'…':b.name),
    datasets:[{label:'평균 점수',data:bstat.map(b=>+b.avg.toFixed(2)),backgroundColor:'#c08552',borderRadius:6}]},
    options:{maintainAspectRatio:false,indexAxis:'y',scales:{x:{min:0,max:10}},plugins:{legend:{display:false},
      tooltip:{callbacks:{afterLabel:c=>bstat[c.dataIndex].n+'회 추출'}}}}});
  /* 추출 컨트롤 차트 */
  const pts=brews.map(l=>{const ey=extYield(l); return ey?{x:+ey.toFixed(2),y:+l.tds,label:l.date+' '+l.method}:null;}).filter(Boolean);
  mkChart('ch-ext',{type:'scatter',data:{datasets:[{label:'추출',data:pts,backgroundColor:'#6f4e37',pointRadius:5}]},
    options:{maintainAspectRatio:false,
      scales:{x:{title:{display:true,text:'추출 수율 (%)'},min:14,max:26},y:{title:{display:true,text:'TDS (%)'},min:0.8,max:1.8}},
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>{const p=pts[c.dataIndex];return p.label+' — 수율 '+p.x+'%, TDS '+p.y+'%';}}}}},
    plugins:[{id:'targetZone', /* v1.2: 권장 범위 박스 (수율 18–22%, TDS 1.15–1.45%) */
      beforeDatasetsDraw(ch){
        try{
          const {ctx,scales:{x,y}}=ch; if(!x||!y)return;
          const x1=x.getPixelForValue(18),x2=x.getPixelForValue(22);
          const y1=y.getPixelForValue(1.45),y2=y.getPixelForValue(1.15);
          ctx.save();
          ctx.fillStyle='rgba(74,124,89,.10)'; ctx.fillRect(x1,y1,x2-x1,y2-y1);
          ctx.strokeStyle='rgba(74,124,89,.55)'; ctx.setLineDash([5,4]); ctx.lineWidth=1.5;
          ctx.strokeRect(x1,y1,x2-x1,y2-y1);
          ctx.fillStyle='rgba(74,124,89,.85)'; ctx.font='11px sans-serif';
          ctx.fillText('목표 영역',x1+5,y1+13);
          ctx.restore();
        }catch(e){}
      }}]});
  /* 맛 레이더 */
  const avgT=k=>{const ls=logs.filter(l=>l.taste&&l.taste[k]); return ls.length?ls.reduce((s,l)=>s+l.taste[k],0)/ls.length:0;};
  const bAvg=k=>{const ls=brews.filter(l=>l.taste&&l.taste[k]); return ls.length?ls.reduce((s,l)=>s+l.taste[k],0)/ls.length:0;};
  const eAvg=k=>{const ls=esps.filter(l=>l.taste&&l.taste[k]); return ls.length?ls.reduce((s,l)=>s+l.taste[k],0)/ls.length:0;};
  mkChart('ch-taste',{type:'radar',data:{labels:TASTE_KEYS.map(([,l])=>l),
    datasets:[
      {label:'브루잉',data:TASTE_KEYS.map(([k])=>+bAvg(k).toFixed(1)),borderColor:'#4a7c59',backgroundColor:'rgba(74,124,89,.15)'},
      {label:'에스프레소',data:TASTE_KEYS.map(([k])=>+eAvg(k).toFixed(1)),borderColor:'#c08552',backgroundColor:'rgba(192,133,82,.15)'}]},
    options:{maintainAspectRatio:false,scales:{r:{min:0,max:10,ticks:{stepSize:2,showLabelBackdrop:false}}}}});
}

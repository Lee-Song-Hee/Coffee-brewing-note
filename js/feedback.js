/* ══════════════ 다음 추출 개선 피드백 ══════════════ */
function improveTips(l){
  const isB=l.type==='brew'; const t=l.taste||{}; const tips=[];
  const ey=extYield(l);
  /* ① 추출 컨트롤 차트(TDS×수율) 기반 판정 — 브루잉 */
  if(isB&&ey!=null&&l.tds!=null){
    const under=ey<18, over=ey>22, weak=l.tds<1.15, strong=l.tds>1.45;
    if(under&&weak)tips.push(['📉 과소추출 + 묽음 (수율 '+ey.toFixed(1)+'%, TDS '+l.tds+'%)','분쇄를 더 곱게 하고 추출 시간을 늘리세요. 비율은 유지하거나 물을 약간 줄이세요.']);
    else if(under&&strong)tips.push(['📉 과소추출 + 진함 (수율 '+ey.toFixed(1)+'%, TDS '+l.tds+'%)','물을 늘려 비율을 묽게 하되(예: 1:15→1:16.5) 분쇄는 더 곱게 하세요.']);
    else if(over&&weak)tips.push(['📈 과다추출 + 묽음 (수율 '+ey.toFixed(1)+'%, TDS '+l.tds+'%)','물을 줄여 비율을 진하게 하고(예: 1:17→1:15) 분쇄는 약간 굵게 하세요.']);
    else if(over&&strong)tips.push(['📈 과다추출 + 진함 (수율 '+ey.toFixed(1)+'%, TDS '+l.tds+'%)','분쇄를 굵게 하고 추출 시간을 줄이거나 온도를 1–2°C 낮추세요.']);
    else if(under)tips.push(['📉 수율이 낮습니다 ('+ey.toFixed(1)+'%)','분쇄를 한 단계 곱게 하거나, 온도를 1–2°C 올리거나, 총 추출 시간을 늘려보세요.']);
    else if(over)tips.push(['📈 수율이 높습니다 ('+ey.toFixed(1)+'%)','분쇄를 한 단계 굵게 하거나, 온도를 1–2°C 내리거나, 추출을 일찍 끊어보세요.']);
    else if(weak)tips.push(['💧 농도가 묽습니다 (TDS '+l.tds+'%)','수율은 적정 범위이니 물량만 줄여 비율을 진하게 잡아보세요.']);
    else if(strong)tips.push(['🍫 농도가 진합니다 (TDS '+l.tds+'%)','수율은 적정 범위이니 물량만 늘려 비율을 묽게 잡아보세요.']);
    else tips.push(['🎯 이상 범위 안입니다 (수율 '+ey.toFixed(1)+'%, TDS '+l.tds+'%)','수치는 훌륭합니다. 이제 맛 평가 기준으로 미세 조정만 하면 됩니다.']);
  }
  /* ② 에스프레소: 시간·비율 기반 */
  if(!isB&&l.dose&&l.yield){
    const sec=parseFloat(String(l.brewTime||'').replace(/[^\d.]/g,''));
    const ratio=l.yield/l.dose;
    if(sec&&sec<22)tips.push(['⏱ 추출이 빨랐습니다 ('+sec+'초)','분쇄를 더 곱게 하거나 도징을 0.5g 올리세요. 신맛이 도드라졌다면 특히 유효합니다.']);
    if(sec&&sec>35)tips.push(['⏱ 추출이 느렸습니다 ('+sec+'초)','분쇄를 더 굵게 하거나 도징을 0.5g 줄이세요. 쓴맛이 있었다면 특히 유효합니다.']);
    if(ratio<1.7)tips.push(['📏 진한 비율 (1:'+ratio.toFixed(1)+')','시거나 강했다면 추출량을 2–4g 늘려보세요.']);
    if(ratio>2.6)tips.push(['📏 묽은 비율 (1:'+ratio.toFixed(1)+')','쓰거나 묽었다면 추출량을 2–4g 줄여보세요.']);
  }
  /* ③ 맛 항목별 피드백 */
  const acid=t.acidity??5, sweet=t.sweetness??5, bitter=t.bitterness??5,
        body=t.body??5, aroma=t.aroma??5, after=t.aftertaste??5;
  if(acid>=8&&sweet<=5)tips.push(['🍋 산미 과다 · 단맛 부족','과소추출 신호입니다. '+(isB?'분쇄를 곱게, 온도를 1–2°C 올리고, 추출 시간을 늘리세요.':'분쇄를 곱게 하거나 추출량을 늘려(비율 길게) 단맛 구간까지 뽑아내세요.')]);
  else if(acid<=3&&(l.tds==null))tips.push(['🫓 산미가 죽어 있음','과다추출이거나 원두가 오래됐을 수 있습니다. '+(isB?'분쇄를 굵게 하고 온도를 낮춰보세요.':'추출량을 줄이거나 온도를 낮춰보세요.')+' 로스팅일도 확인하세요.']);
  if(bitter>=7)tips.push(['🌰 쓴맛 강함','과다추출 신호입니다. '+(isB?'분쇄를 굵게, 온도를 1–2°C 내리고, 마지막 푸어를 줄이거나 추출을 일찍 끊으세요.':'분쇄를 굵게 하거나 추출량·온도를 줄이세요. 바스켓 채널링도 점검하세요.')]);
  if(body<=3)tips.push(['🪶 바디 부족','비율을 더 진하게 잡거나(물↓) 분쇄를 약간 곱게 하세요. '+(isB?'프렌치프레스·클레버 등 침출식도 바디를 살립니다.':'도징을 0.5–1g 올려보는 것도 방법입니다.')]);
  if(sweet<=4&&acid<=4&&bitter<=4)tips.push(['😐 전반적으로 밋밋함','추출 강도가 부족하거나 원두 신선도 문제일 수 있습니다. 도징을 늘리고, 로스팅 후 2–4주 내 원두인지 확인하세요.']);
  if(aroma<=4)tips.push(['👃 향 약함','추출 직전에 분쇄하고, '+(isB?'뜸(블룸)을 30–45초 충분히 주세요.':'원두 보관 상태(밀폐·차광)를 점검하세요.')+' 로스팅 후 오래된 원두는 향부터 사라집니다.']);
  if(after<=4&&sweet>=6)tips.push(['🌬 후미가 짧음','수율을 소폭 올리면(분쇄 곱게 또는 시간 늘리기) 여운이 길어지는 경우가 많습니다.']);
  /* ④ 총평 */
  if(l.score>=9)tips.push(['🏆 훌륭한 추출!','재현할 수 있도록 지금 바로 레시피로 저장해 두세요.']);
  if(!tips.length)tips.push(['✅ 균형이 좋습니다','크게 고칠 점이 없습니다. 변수를 하나씩만 바꿔가며 취향의 최적점을 찾아보세요.']);
  return tips;
}

/* ══════════════ 추출 타이머 (v1.2) ══════════════ */
let TMR={run:false,t0:0,acc:0,int:null,laps:[]};
const tmrFmt=ms=>{const s=ms/1000,m=Math.floor(s/60);return m+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor(s*10%10);};
function tmrElapsed(){return TMR.acc+(TMR.run?Date.now()-TMR.t0:0);}
function tmrTick(){const el=document.getElementById('tmr-disp'); if(!el){tmrHalt(); return;} el.textContent=tmrFmt(tmrElapsed()); if(window._guide)guideHighlight(); else if(window._formRecipe)formGuideHighlight();}
function tmrToggle(){
  const btn=document.getElementById('tmr-btn');
  if(TMR.run){ /* 정지 → 추출 시간 자동 입력 */
    TMR.acc+=Date.now()-TMR.t0; TMR.run=false; clearInterval(TMR.int); TMR.int=null;
    const t=Math.round(tmrElapsed()/1000);
    const bt=document.getElementById('l-brewtime');
    if(bt){
      bt.value=window._formType==='espresso'?t+'초':(Math.floor(t/60)+':'+String(t%60).padStart(2,'0'));
      bt.dispatchEvent(new Event('input')); /* 다이얼인 도우미 갱신 */
      toast('⏱ 추출 시간 입력: '+bt.value);
    }
    if(btn)btn.textContent='▶ 재개';
  }else{
    TMR.t0=Date.now(); TMR.run=true; TMR.int=setInterval(tmrTick,100);
    if(btn)btn.textContent='⏸ 정지';
  }
  tmrTick();
}
function tmrLap(){
  if(!TMR.run&&!TMR.acc)return;
  TMR.laps.push(tmrFmt(tmrElapsed()));
  const el=document.getElementById('tmr-laps');
  if(el)el.textContent='랩: '+TMR.laps.join(' → ');
}
function tmrReset(){
  clearInterval(TMR.int); TMR={run:false,t0:0,acc:0,int:null,laps:[]};
  const d=document.getElementById('tmr-disp'); if(d)d.textContent='0:00.0';
  const l=document.getElementById('tmr-laps'); if(l)l.textContent='';
  const b=document.getElementById('tmr-btn'); if(b)b.textContent='▶ 타이머 시작';
}
function tmrHalt(){clearInterval(TMR.int); TMR={run:false,t0:0,acc:0,int:null,laps:[]};}
function timerRow(){
  return `<hr class="sep">
    <div style="text-align:center;background:var(--calc);border:1px solid var(--line);border-radius:12px;padding:.8rem .6rem .9rem;">
      <b id="tmr-disp" style="display:block;font-size:var(--tmr-size,2.8rem);line-height:1.15;font-variant-numeric:tabular-nums;color:var(--brown-d);letter-spacing:.02em;">0:00.0</b>
      <div class="row" style="justify-content:center;margin-top:.55rem;">
        <button type="button" class="btn btn-p" id="tmr-btn" onclick="tmrToggle()" style="font-size:1.05rem;padding:.6rem 1.3rem;">▶ 타이머 시작</button>
        <button type="button" class="btn btn-g" onclick="tmrLap()">⏱ 랩</button>
        <button type="button" class="btn btn-g" onclick="tmrReset()">리셋</button>
      </div>
      <div class="small muted" id="tmr-laps" style="margin-top:.45rem;"></div>
    </div>
    <p class="help">정지하면 위의 '추출 시간' 칸에 자동 입력됩니다. 랩은 푸어링 단계 시점 확인용입니다.</p>`;
}

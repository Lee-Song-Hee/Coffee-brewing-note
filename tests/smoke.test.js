/**
 * 커피 로그 회귀 테스트 (jsdom)
 *
 * 사용법:
 *   npm install jsdom     (최초 1회, 아무 폴더에서나)
 *   node tests/smoke.test.js
 *
 * - Chart.js CDN은 스텁으로 치환되므로 오프라인에서도 실행됩니다.
 * - 앱 코드 수정 시 반드시 실행하고, 새 기능에는 케이스를 추가하십시오.
 * - 주의: 최상위 let/const(S 등)는 window에 안 붙습니다 → w.eval('S')로 접근.
 */
const {JSDOM}=require('jsdom');
const fs=require('fs');
const path=require('path');

let html=fs.readFileSync(path.join(__dirname,'..','coffee-log.html'),'utf8');
html=html.replace(/<script src="[^"]*chart[^"]*"><\/script>/i,'<script>window.Chart=class{constructor(){}destroy(){}};</script>');
/* v2.0: css/js가 별도 파일로 분리됨 — jsdom은 외부 리소스를 자동으로 불러오지 않으므로 로컬 js/*.js를 인라인으로 치환 */
html=html.replace(/<script src="(js\/[^"]+\.js)"><\/script>/g,(m,rel)=>
  '<script>'+fs.readFileSync(path.join(__dirname,'..',rel),'utf8')+'</script>');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/'});
const w=dom.window,d=w.document,errs=[];
w.addEventListener('error',e=>errs.push(e.message));
w.confirm=()=>true; w.alert=()=>{};
const A=(c,m)=>{if(!c)errs.push('ASSERT: '+m); else console.log('ok -',m);};
const St=()=>w.eval('S');

try{
  /* ── v1.0 기본 동작 ── */
  A(d.querySelectorAll('#nav button').length===6,'6 nav tabs');
  w.loadSample();
  A(St().beans.length===2&&St().logs.length===4&&St().recipes.length===1,'sample data loaded');
  w.openLogForm('brew');
  d.getElementById('l-dose').value='15'; d.getElementById('l-water').value='250'; w.calcRatio();
  A(d.getElementById('l-ratio').value.includes('16.7'),'ratio auto-calc');
  w.closeModal();
  const brewTds=St().logs.find(l=>l.type==='brew'&&l.tds);
  const ey=w.extYield(brewTds);
  A(ey>15&&ey<25,'extraction yield in range ('+ey.toFixed(1)+'%)');
  A(w.beanRemain(St().beans[0])===200-15-15,'bean remaining auto-decrement');

  /* ── v1.1 태그 관리 ── */
  w.openLogForm('brew');
  d.getElementById('l-newtag').value='무화과'; w.addTagInline();
  A(St().settings.flavorTags.includes('무화과'),'inline tag add');
  A([...d.querySelectorAll('#l-flavors .chip.sel')].some(c=>c.dataset.tag==='무화과'),'new tag auto-selected');

  /* ── v1.1 단발성 원두 (직접 입력) ── */
  d.getElementById('l-bean').value='__custom'; w.onBeanSelChange('__custom');
  A(d.getElementById('l-beanname-row').style.display==='block','custom bean input toggles');
  d.getElementById('l-beanname').value='카페 게이샤 드립백';
  d.getElementById('l-dose').value='15'; d.getElementById('l-water').value='240';
  w.saveLog('brew','');
  const last=St().logs[St().logs.length-1];
  A(last.beanCustom==='카페 게이샤 드립백'&&last.beanId===null,'one-off bean saved');
  A(w.eval('logBeanName(S.logs[S.logs.length-1])').includes('게이샤'),'logBeanName resolves custom');
  A(last.tags.includes('무화과'),'custom tag persisted on log');

  /* ── v1.1 설정 탭 태그 관리 ── */
  w.showView('settings');
  w.removeFlavorTag('허브'); A(!St().settings.flavorTags.includes('허브'),'settings tag delete');
  d.getElementById('set-newtag').value='유자'; w.addFlavorTagSetting();
  A(St().settings.flavorTags.includes('유자'),'settings tag add');

  /* ── v1.1 개선 피드백 ── */
  A(w.improveTips(brewTds).length>=1,'brew TDS feedback generated');
  const sour={type:'espresso',dose:18,yield:36,brewTime:'18초',taste:{acidity:9,sweetness:3,bitterness:2,body:5,aroma:6,aftertaste:5},score:5};
  A(w.improveTips(sour).some(t=>t[0].includes('빨랐'))&&w.improveTips(sour).some(t=>t[0].includes('산미')),'espresso fast+sour feedback');
  const over={type:'brew',dose:15,water:240,tds:1.5,taste:{bitterness:8,acidity:3,sweetness:4,body:6,aroma:5,aftertaste:5},score:4};
  A(w.improveTips(over).some(t=>t[0].includes('과다추출')||t[0].includes('쓴맛')),'over-extraction feedback');
  w.openLogDetail(brewTds.id);
  A(d.getElementById('modal').innerHTML.includes('다음 추출 개선 제안'),'feedback card in detail modal');
  w.closeModal();

  /* ── v1.1 재고 관리 (재입고·이력) ── */
  const b1=St().beans[0]; const w0=b1.weight;
  A(b1.purchases.length===1,'migrate() created initial purchase');
  w.openRestockForm(b1.id);
  d.getElementById('p-amount').value='200'; d.getElementById('p-price').value='17000';
  w.saveRestock(b1.id);
  A(b1.weight===w0+200&&b1.purchases.length===2,'restock adds weight + history');
  w.delPurchase(b1.id,1);
  A(b1.weight===w0&&b1.purchases.length===1,'purchase delete rolls back totals');

  /* ── v1.1 noStock 원두 ── */
  w.openBeanForm();
  d.getElementById('b-name').value='선물 받은 드립백 세트';
  d.getElementById('b-nostock').checked=true;
  w.saveBean('');
  A(St().beans.find(x=>x.name.includes('선물'))?.noStock===true,'noStock bean saved');
  w.renderBeans();
  A(d.getElementById('view-beans').innerHTML.includes('단발성'),'noStock badge rendered');

  /* ── v1.2 다크 모드 ── */
  w.setTheme('dark');
  A(d.documentElement.dataset.theme==='dark','dark theme applied');
  A(St().settings.theme==='dark','theme persisted in settings');
  w.setTheme('auto');
  A(['light','dark'].includes(d.documentElement.dataset.theme),'auto theme resolves');

  /* ── v1.2 PWA ── */
  A(!!d.querySelector('link[rel="manifest"]'),'PWA manifest link injected');
  A(!!d.querySelector('meta[name="theme-color"]'),'theme-color meta present');

  /* ── v1.2 추출 타이머 ── */
  w.openLogForm('espresso');
  A(!!d.getElementById('tmr-disp'),'timer widget rendered');
  w.tmrToggle();                       // 시작
  w.eval('TMR.t0=Date.now()-27500');   // 27.5초 경과 시뮬레이션
  w.tmrLap();
  A(d.getElementById('tmr-laps').textContent.includes('랩'),'lap recorded');
  w.tmrToggle();                       // 정지 → 추출 시간 자동 입력
  A(/^2[78]초$/.test(d.getElementById('l-brewtime').value),'timer writes espresso seconds ('+d.getElementById('l-brewtime').value+')');
  w.tmrReset();
  A(d.getElementById('tmr-disp').textContent==='0:00.0','timer reset');
  w.closeModal();

  /* ── v1.2 사진 첨부 ── */
  w.openLogForm('brew');
  A(!!d.getElementById('l-photo'),'photo input rendered');
  const px='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  w._formPhotos.push(px); w.renderPhotoPreview();
  A(d.getElementById('l-photos').querySelectorAll('img').length===1,'photo preview rendered');
  d.getElementById('l-dose').value='15'; d.getElementById('l-water').value='240';
  w.saveLog('brew','');
  const wp=St().logs[St().logs.length-1];
  A(Array.isArray(wp.photos)&&wp.photos.length===1,'photo saved on log');
  w.openLogDetail(wp.id);
  A(d.getElementById('modal').innerHTML.includes('📷 사진'),'photo card in detail modal');
  w.closeModal();
  A(St().logs.every(l=>Array.isArray(l.photos)),'migrate/collect keeps photos array on all logs');

  /* ── v1.2 통계 필터 (기간·원두) ── */
  w.showView('stats');
  A(d.getElementById('st-bean').options.length>1,'stats bean filter populated');
  d.getElementById('st-period').value='30'; w.renderStats();
  d.getElementById('st-bean').value=St().beans[0].id; w.renderStats();
  console.log('ok - stats filters re-render without throwing');
  d.getElementById('st-period').value=''; d.getElementById('st-bean').value=''; w.renderStats();

  /* ── v1.3 UI 꾸미기 ── */
  w.showView('settings');
  A(!!d.getElementById('ui-brown')&&!!d.getElementById('ui-css'),'UI customize card rendered');
  d.getElementById('ui-timer').value='4.0'; w.uiChanged();
  A(d.documentElement.style.getPropertyValue('--tmr-size')==='4rem'||d.documentElement.style.getPropertyValue('--tmr-size')==='4.0rem','timer size var applied');
  A(St().settings.ui.timer===4,'timer size persisted');
  d.getElementById('ui-brown').value='#123456'; w.uiChanged();
  A(d.documentElement.style.getPropertyValue('--brown')==='#123456','custom brown applied');
  A(!!d.documentElement.style.getPropertyValue('--brown-d'),'brown-d auto-derived');
  d.getElementById('ui-css').value='.card{border-width:2px}'; w.uiChanged(true);
  A(d.getElementById('custom-css').textContent.includes('border-width'),'custom CSS injected');
  w.resetUI();
  A(!d.documentElement.style.getPropertyValue('--brown')&&d.getElementById('custom-css').textContent==='','resetUI clears overrides');
  A(Object.keys(St().settings.ui).length===0,'resetUI clears settings.ui');

  /* ── v1.3 레이더 눈금 backdrop 제거 (다크 모드 가독성) ── */
  const statsSrc=fs.readFileSync(path.join(__dirname,'..','js','stats.js'),'utf8');
  A(statsSrc.includes('showLabelBackdrop:false'),'radar tick backdrop disabled');

  /* ── v1.4 재고 고도화 (보정·소진·예측) ── */
  const sb=St().beans[0];
  A(Array.isArray(sb.adjustments)&&sb.finishedDate===null,'migrate adds adjustments/finishedDate');
  const r0=w.beanRemain(sb);
  w.openAdjustForm(sb.id);
  d.getElementById('adj-actual').value=String(r0-5);
  w.saveAdjust(sb.id);
  A(Math.abs(w.beanRemain(sb)-(r0-5))<0.01&&sb.adjustments.length===1,'measured adjust applied (-5g)');
  w.delAdjust(sb.id,0);
  A(Math.abs(w.beanRemain(sb)-r0)<0.01,'adjust delete restores remain');
  const fc=w.beanForecast(sb);
  A(fc&&fc.shots>=1&&fc.avgDose>0,'forecast computed ('+(fc&&fc.shots)+'회분)');
  w.renderBeans();
  A(d.getElementById('view-beans').innerHTML.includes('소진'),'finish button rendered');
  w.finishBean(sb.id);
  A(!!sb.finishedDate&&sb.archived===true&&w.beanRemain(sb)===0,'finish → remain 0 + archived');
  w.showView('dash'); // 소진 원두가 알림에서 제외된 채 렌더
  w.openRestockForm(sb.id);
  d.getElementById('p-amount').value='100'; w.saveRestock(sb.id);
  A(!sb.finishedDate&&sb.archived===false,'restock reactivates finished bean');

  /* ── v1.4 유명 레시피 + 따라하기 가이드 ── */
  w.showView('recipes');
  A(d.getElementById('view-recipes').innerHTML.includes('유명 레시피'),'preset section rendered');
  const nR=St().recipes.length;
  w.copyPreset('kasuya-46');
  A(St().recipes.length===nR+1&&St().recipes[nR].dose===20,'preset copied to my recipes');
  w.openGuide('hoffmann-v60');
  A(!!d.getElementById('guide-steps')&&!!d.getElementById('tmr-disp'),'guide modal: steps + timer');
  w.tmrToggle();
  w.eval('TMR.t0=Date.now()-50000'); w.eval('tmrTick()'); // 50초 경과 시뮬레이션
  A(d.getElementById('gs-1').style.borderLeft.includes('4px solid var(--accent)'),'current step highlighted (step 2 at 0:50)');
  w.guideFinish();
  A(d.getElementById('l-dose').value==='15','guide finish prefills dose');
  A(/^0:5\d$/.test(d.getElementById('l-brewtime').value),'guide passes measured brew time ('+d.getElementById('l-brewtime').value+')');
  w.closeModal();

  /* ── v1.4 기록 상세 스펙 그리드 (가독성) ── */
  w.openLogDetail(brewTds.id);
  A(d.getElementById('modal').innerHTML.includes('auto-fill,minmax'),'detail spec uses compact grid');
  w.closeModal();

  /* ── v1.5 레시피 불러오기 분류 + 폼 내 가이드 + 비율 환산 ── */
  w.openLogForm('brew');
  const rsel=d.getElementById('l-recipe');
  A(rsel.querySelectorAll('optgroup').length>=2&&rsel.innerHTML.includes('유명 레시피')&&rsel.innerHTML.includes('내 레시피'),'recipe select grouped (preset+my)');
  w.applyRecipeToForm('preset:kasuya-46');
  A(d.getElementById('l-dose').value==='20','preset applied via select');
  A(d.getElementById('l-guide').style.display==='block'&&d.getElementById('l-guide').innerHTML.includes('원래 레시피'),'inline guide shows original recipe dose');
  d.getElementById('l-dose').value='30'; w.calcRatio();
  A(d.getElementById('l-guide').innerHTML.includes('90g'),'guide steps scaled by dose (60g→90g)');
  A(d.getElementById('l-guide').innerHTML.includes('450g'),'guide total water scaled (300→450g)');
  A(d.getElementById('l-guide').innerHTML.includes('150%'),'scale percent shown');
  w.applyScaledWater();
  A(d.getElementById('l-water').value==='450','scaled water applied to field');
  w.closeModal();

  /* ── v1.5 내 레시피 따라하기 + 가이드 내 원두량 환산 ── */
  const myR=St().recipes.find(r=>r.name.includes('4:6'));
  A(!!myR,'copied preset exists as my recipe');
  w.openGuideMy(myR.id);
  A(!!d.getElementById('guide-steps')&&!!d.getElementById('g-dose'),'my-recipe guide with dose input');
  d.getElementById('g-dose').value='40'; w.guideRescale();
  A(d.getElementById('guide-steps').innerHTML.includes('120g'),'guide steps rescaled (60g→120g)');
  A(d.getElementById('g-scaleinfo').innerHTML.includes('600'),'scaled total water in info (300→600g)');
  /* v1.5.1: 복사된 프리셋의 푸어링을 시간 기준으로 단계 분리 (가독성) */
  const mySteps=w.recipeSteps(myR);
  A(mySteps.length>=5,'copied preset pours split into '+mySteps.length+' steps');
  A(d.querySelectorAll('#guide-steps > div').length>=5,'guide renders steps as separate lines');
  w.guideFinish();
  A(d.getElementById('l-dose').value==='40'&&d.getElementById('l-water').value==='600','guide finish prefills scaled dose+water');
  A(d.getElementById('l-recipe').value===myR.id,'recipe attached to form select');
  A(d.getElementById('l-guide').style.display==='block','inline guide follows into log form');
  w.closeModal();

  /* ── v1.6 구조화된 레시피 단계 편집 (유명 레시피와 통합 형식) ── */
  w.showView('recipes');
  w.openRecipeForm();
  A(!!d.getElementById('r-steps')&&d.querySelectorAll('#r-steps .rstep').length>=2,'step editor rows rendered');
  w.addStepRow();
  A(d.querySelectorAll('#r-steps .rstep').length>=3,'step row added');
  d.getElementById('r-name').value='단계 테스트';
  d.getElementById('r-dose').value='15'; d.getElementById('r-water').value='240';
  const srows=d.querySelectorAll('#r-steps .rstep');
  srows[0].querySelector('.rs-t').value='0:00'; srows[0].querySelector('.rs-w').value='30'; srows[0].querySelector('.rs-d').value='뜸';
  srows[1].querySelector('.rs-t').value='45'; srows[1].querySelector('.rs-w').value='140'; srows[1].querySelector('.rs-d').value='1차 푸어';
  w.saveRecipe('','brew');
  const sr=St().recipes.find(r=>r.name==='단계 테스트');
  A(sr&&sr.steps.length===2&&sr.steps[1][0]===45&&sr.steps[1][1].includes('140g'),'structured steps saved as [[sec,text]]');
  w.openGuideMy(sr.id);
  A(d.getElementById('guide-steps').innerHTML.includes('0:45')&&d.getElementById('guide-steps').innerHTML.includes('140g'),'unified guide from structured steps');
  d.getElementById('g-dose').value='30'; w.guideRescale();
  A(d.getElementById('guide-steps').innerHTML.includes('280g'),'structured steps scale (140→280g)');
  w.closeModal();
  w.openRecipeForm(sr.id);
  const erows=d.querySelectorAll('#r-steps .rstep');
  A(erows[1].querySelector('.rs-w').value==='140'&&erows[1].querySelector('.rs-d').value==='1차 푸어','step decomposed into time/water/desc on edit');
  w.closeModal();
  A(St().recipes.every(r=>Array.isArray(r.steps)),'migrate ensures steps array on all recipes');

  /* ── 전체 뷰 렌더 + 내보내기 + 저장 지속성 ── */
  ['dash','logs','beans','recipes','stats','settings'].forEach(v=>{w.showView(v); A(d.getElementById('view-'+v).classList.contains('on'),'view '+v+' renders');});
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  w.exportCSV(); w.exportJSON(); console.log('ok - exports run without throwing');
  A(JSON.parse(w.localStorage.getItem('coffeeLogApp.v1')).logs.length===St().logs.length,'localStorage persistence');
}catch(e){errs.push(e.stack);}

if(errs.length){console.log('\nERRORS:');errs.forEach(x=>console.log(x));process.exit(1);}
console.log('\nALL TESTS PASSED');

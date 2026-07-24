/* ══════════════ 기록 사진 첨부 (v1.2) ══════════════ */
function photoFieldset(){
  return `<fieldset><legend>📷 사진 (최대 3장)</legend>
    <div class="row">
      <input type="file" id="l-photo" accept="image/*" multiple style="display:none;" onchange="addPhotos(this)">
      <button type="button" class="btn btn-g btn-sm" onclick="document.getElementById('l-photo').click()">+ 사진 추가</button>
      <span class="help" style="margin:0;">저장 공간(localStorage) 절약을 위해 긴 변 900px로 축소 저장됩니다.</span>
    </div>
    <div class="row" id="l-photos" style="margin-top:.55rem;"></div>
  </fieldset>`;
}
function renderPhotoPreview(){
  const box=document.getElementById('l-photos'); if(!box)return;
  box.innerHTML=(window._formPhotos||[]).map((p,i)=>`
    <span style="position:relative;display:inline-block;">
      <img src="${p}" alt="첨부 사진" style="width:76px;height:76px;object-fit:cover;border-radius:10px;border:1px solid var(--line);">
      <button type="button" class="iconbtn" title="삭제" style="position:absolute;top:-8px;right:-8px;background:var(--card);border-radius:50%;box-shadow:var(--shadow);font-size:.75rem;" onclick="removePhoto(${i})">✕</button>
    </span>`).join('');
}
function removePhoto(i){(window._formPhotos||[]).splice(i,1); renderPhotoPreview();}
function shrinkImage(src,max,cb){
  const img=new Image();
  img.onload=()=>{try{
    const sc=Math.min(1,max/Math.max(img.width,img.height));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(img.width*sc)); c.height=Math.max(1,Math.round(img.height*sc));
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    cb(c.toDataURL('image/jpeg',0.72));
  }catch(e){cb(src);}};
  img.onerror=()=>cb(src);
  img.src=src;
}
function addPhotos(input){
  const files=[...(input.files||[])]; input.value='';
  if(!Array.isArray(window._formPhotos))window._formPhotos=[];
  files.forEach(f=>{
    if(window._formPhotos.length>=3){toast('사진은 기록당 최대 3장입니다'); return;}
    const rd=new FileReader();
    rd.onload=()=>shrinkImage(rd.result,900,url=>{
      if(window._formPhotos.length>=3)return;
      window._formPhotos.push(url); renderPhotoPreview();
    });
    rd.readAsDataURL(f);
  });
}

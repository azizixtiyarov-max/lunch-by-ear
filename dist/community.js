(() => {
  'use strict';
  const t=(en,zh)=>window.LunchI18n?.t(en,zh)||en;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const draftKey='lunch-by-ear.recommendation.v2';
  const names=['dish','chineseName','shop','directions','price','paidOn','tip','sound','diners','mealId','placeId','credit','photoKind'];
  const newId=()=>crypto.randomUUID();
  const money=value=>'¥'+Number(value).toLocaleString(window.LunchI18n?.lang==='zh'?'zh-CN':'en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
  const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  const select=(items,label)=>`<option value="">${esc(label)}</option>${items.map(item=>`<option value="${esc(item.id)}">${esc(window.LunchI18n?.lang==='zh'?item.cn:item.name)}</option>`).join('')}`;
  function readDraft(){try{const d=JSON.parse(localStorage.getItem(draftKey));if(d?.id&&d.fields)return d;}catch{}return{id:newId(),fields:{diners:'1',photoKind:'food'}};}
  function saveDraft(d){try{localStorage.setItem(draftKey,JSON.stringify(d));}catch{}}
  function clearDraft(id){try{if(JSON.parse(localStorage.getItem(draftKey))?.id===id)localStorage.removeItem(draftKey);}catch{}}
  async function post(payload){
    const response=await fetch('/api/community',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
    const result=await response.json();
    if(!response.ok){const err=new Error(window.LunchI18n?.lang==='zh'?'未能提交，请检查表单或稍后重试。':result.error||'Could not send this note.');err.status=response.status;throw err;}
    if(result.id!==payload.id)throw new Error(t('The inbox did not confirm your note. Please retry.','未能确认接收，请重试。'));
    return result;
  }
  async function loadApproved(){
    const response=await fetch('/api/community?view=approved',{cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error('Recommendations unavailable');
    const data=await response.json();
    if(!Array.isArray(data.recommendations))throw new Error('Invalid recommendations');
    return data.recommendations;
  }
  function showPhoto(photo,credit){
    const dlg=document.createElement('dialog');dlg.className='community-photo-dialog';
    dlg.innerHTML=`<button type="button" class="smallbutton">${t('Close','关闭')}</button><img src="${esc(photo)}" alt="${t('Student photograph','学生实拍照片')}"><p>${esc(credit)}</p>`;
    const focus=document.activeElement;
    dlg.querySelector('button').onclick=()=>dlg.close();
    dlg.addEventListener('close',()=>{dlg.remove();if(focus?.isConnected)focus.focus();});
    document.body.append(dlg);dlg.showModal();
  }
  function noteCard(note) {
    const age = (Date.parse(today()) - Date.parse(note.paidOn)) / 86400000;
    const dishName = t(note.dish, note.chineseName || note.dish);
    const meal = window.LUNCH_MEALS?.find(item => item.id === note.mealId);
    const place = window.LUNCH_PLACES?.find(item => item.id === note.placeId);
    return `
      <details class="student-note">
        <summary>
          ${note.photo ? `<img class="note-thumb" src="${esc(note.photo)}" alt="" loading="lazy">` : ''}
          <span class="note-title"><strong>${esc(dishName)}</strong><span>${esc(note.shop)}</span></span>
          <span class="note-meta">
            <strong>${money(note.priceFen / 100 / note.diners)} ${t('/ person', '/ 人')}</strong>
            <time datetime="${esc(note.paidOn)}">${esc(note.paidOn)}</time>
          </span>
        </summary>
        <div class="note-body">
          <p class="fineprint">
            ${t(`${money(note.priceFen / 100)} total paid`, `实付总价 ${money(note.priceFen / 100)}`)} ·
            ${t(note.diners === 1 ? '1 diner' : `${note.diners} diners`, `${note.diners} 人`)} ·
            ${esc(note.credit || t('Anonymous student', '匿名同学'))}
            ${age > 90 ? ' · ' + t('Older price', '价格较旧') : ''}
          </p>
          <p class="student-tip">${esc(note.tip)}</p>
          ${note.directions ? `<p class="fineprint">${esc(note.directions)}</p>` : ''}
          <div class="note-actions">
            ${meal ? `<a href="#meal/${meal.id}">${t('Dish', '菜品')}</a>` : ''}
            ${place ? `<a href="#map/${place.id}">${t('Place', '餐厅')}</a>
              <button type="button" class="textlink" data-report="${place.id}">${t('Report a change', '反馈变化')}</button>` : ''}
            ${note.photo ? `<button type="button" class="textlink" data-photo="${esc(note.id)}">${t('View photo', '查看照片')}</button>` : ''}
          </div>
        </div>
      </details>`;
  }

  async function renderFeed(container, { limit } = {}) {
    container.innerHTML = `
      <a class="add-note-link" href="#share">${t('Add a note', '写一条笔记')}</a>
      <div class="student-feed-list" aria-live="polite"><p>${t('Loading notes…', '正在加载笔记…')}</p></div>`;
    const feed = container.querySelector('.student-feed-list');
    const addNote = container.querySelector('.add-note-link');
    try {
      let notes = await loadApproved();
      if (!feed.isConnected) return;
      if (Number.isInteger(limit) && limit > 0) notes = notes.slice(0, limit);
      feed.innerHTML = notes.length
        ? notes.map(noteCard).join('')
        : `<p class="feed-empty">${t('No reviewed student notes yet. After your next lunch, share the dish, branch, price paid and one tip for the next student.', '还没有通过审核的同学笔记。下次用餐后，欢迎分享菜名、门店、实付价格，以及一条给下一位同学的小建议。')}</p>`;
      if (!notes.length) addNote.textContent = t('Share the first note', '分享第一条笔记');
      feed.onclick = event => {
        const photo = event.target.closest('[data-photo]');
        const report = event.target.closest('[data-report]');
        if (photo) {
          const note = notes.find(item => item.id === photo.dataset.photo);
          if (note) showPhoto(note.photo, note.credit);
        }
        if (report) openReport(report.dataset.report);
      };
    } catch {
      if (!feed.isConnected) return;
      feed.innerHTML = `<p class="feed-empty">${t('Student notes are temporarily unavailable.', '暂时无法加载同学笔记。')}</p>
        <button class="smallbutton" type="button">${t('Retry', '重试')}</button>`;
      feed.querySelector('button').addEventListener('click', () => renderFeed(container, { limit }));
    }
  }
  async function photoData(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw new Error(t('Choose a JPEG, PNG or WebP photo under 10 MB.','请选择小于10 MB的JPEG、PNG或WebP照片。'));
    const bitmap=await createImageBitmap(file);
    try{
      const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      for(const quality of [.78,.6,.42]){const data=canvas.toDataURL('image/jpeg',quality);if(data.length<340000)return data;}
      throw new Error(t('This photo is still too large. Please choose a smaller version.','照片仍然过大，请选择较小的版本。'));
    }finally{bitmap.close();}
  }
  function render(container){
    let draft=readDraft();
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    const requestedMeal=window.LUNCH_MEALS?.find(m=>m.id===params.get('meal'));
    const requestedPlace=window.LUNCH_PLACES?.find(p=>p.id===params.get('place'));
    if((requestedMeal&&draft.fields.mealId!==requestedMeal.id)||(requestedPlace&&draft.fields.placeId!==requestedPlace.id)){
      if(draft.fields.dish)try{localStorage.setItem(draftKey+'.previous',JSON.stringify(draft));}catch{}
      const linkedPlace=requestedPlace||window.LUNCH_PLACES?.find(p=>p.id===requestedMeal?.placeIds?.[0]);
      draft={id:newId(),fields:{diners:'1',photoKind:'food',credit:draft.fields.credit||'',mealId:requestedMeal?.id||'',dish:requestedMeal?.name||'',chineseName:requestedMeal?.cn||'',placeId:linkedPlace?.id||'',shop:linkedPlace?.name||'',directions:linkedPlace?.address||''}};
    }
    let noteId=draft.id;let photo=draft.photo||'';let photoConsent=draft.photoConsent===true;
    container.innerHTML=`<section class="lbe-community"><header class="usual-header"><p class="eyebrow">${t('A NOTE FOR THE NEXT STUDENT','给下一位同学的笔记')}</p><h1>${t('Share your usual.','分享你的常点菜。')}</h1><p>${t('Share something you actually ate: the shop, the total you paid, who shared it, and one useful tip.','分享你亲自吃过的一餐：餐厅、实际总价、分享人数和一个实用心得。')}</p></header><div class="usual-layout"><form class="usual-form"><fieldset class="usual-fields"><legend>${t('Your order','你的点单')}</legend><div class="usual-grid"><label>${t('Link a dish (optional)','关联菜品（选填）')}<select name="mealId">${select(window.LUNCH_MEALS||[],t('A different dish','其他菜品'))}</select></label><label>${t('Link a place (optional)','关联餐厅（选填）')}<select name="placeId">${select(window.LUNCH_PLACES||[],t('A different place','其他餐厅'))}</select></label><label>${t('Dish name','菜品名称')}<input name="dish" required maxlength="80"></label><label>${t('Chinese dish name (optional)','中文菜名（选填）')}<input name="chineseName" maxlength="80" lang="zh-CN"></label><label>${t('Total paid for this order (RMB)','这份点单的实付总价（元）')}<input name="price" type="number" required min="0.01" max="1000" step="0.01" inputmode="decimal"></label><label>${t('People sharing this order','分享这份点单的人数')}<input name="diners" type="number" min="1" max="20" required step="1" value="1"></label><label>${t('Date you paid','消费日期')}<input name="paidOn" type="date" required min="1900-01-01" max="${today()}"></label><label>${t('Public name / photo credit (optional without a photo)','公开署名／摄影署名（无照片可不填）')}<input name="credit" maxlength="80"></label></div></fieldset><fieldset class="usual-fields"><legend>${t('At the place','到店信息')}</legend><div class="usual-grid"><label class="usual-wide">${t('Shop or stall name','餐厅或摊位名称')}<input name="shop" maxlength="100" required></label><label class="usual-wide">${t('How to find it','如何找到它')}<input name="directions" maxlength="180" required placeholder="${t('Street, gate or nearby landmark','街道、校门或附近地标')}"></label><label class="usual-wide">${t('Your tip','你的心得')}<textarea name="tip" maxlength="420" rows="3" required></textarea></label><label class="usual-wide">${t('A sound to listen for (optional)','值得听听的声音（选填）')}<input name="sound" maxlength="180"></label></div></fieldset><fieldset class="usual-fields"><legend>${t('A real photograph (optional)','实拍照片（选填）')}</legend><p class="fineprint">${t('Food, entrance or a readable menu. Photos are resized on your device before sending; embedded location metadata is removed.','可以上传食物、入口或清晰菜单照片。照片会在设备上缩小并移除内嵌位置元数据后发送。')}</p><div class="usual-grid"><label>${t('Photo type','照片类型')}<select name="photoKind"><option value="food">${t('Food','食物')}</option><option value="storefront">${t('Storefront','店面')}</option><option value="menu">${t('Menu','菜单')}</option></select></label><label>${t('Choose photo','选择照片')}<input type="file" name="photoFile" accept="image/jpeg,image/png,image/webp"></label><label class="usual-wide usual-consent"><input name="photoConsent" type="checkbox">${t('I took this photo or have permission to publish it here with the credit above.','此照片由我拍摄，或我已获准以以上署名在此发布。')}</label></div><div class="usual-photo-preview"></div><p class="photo-message" role="status"></p></fieldset><div class="usual-actions"><button class="usual-submit" disabled type="submit">${t('Send for review','提交审核')}</button><button class="usual-download" type="button">${t('Download draft','下载草稿')}</button></div><p class="usual-message" role="status" aria-live="polite">${t('Checking the inbox…','正在连接投稿箱…')}</p><p class="fineprint">${t('Your name, note and photo will be public only after editor approval. No account is required.','署名、笔记和照片将在编辑审核后公开展示。无需注册账号。')}</p></form><aside class="usual-aside"><div class="usual-paper"><div class="usual-paper-top"><span>Lunch by Ear</span><span>${t('Field note','到店笔记')}</span></div><h2 data-note-dish></h2><p data-note-shop></p><div class="usual-total"><span>${t('Per person','每人')}</span><strong data-note-price></strong></div><p data-note-portion class="usual-paper-date"></p><p data-note-date class="usual-paper-date"></p></div><div class="usual-editorial"><h3>${t('What happens next?','接下来呢？')}</h3><p>${t('The editor reviews the price, location, photo and ordering details. Approved notes appear in Student notes.','编辑会审核价格、地点、照片和点单信息。通过后，投稿会出现在“学生笔记”中。')}</p><a href="#students">${t('Read student notes','阅读学生笔记')}</a></div></aside></div></section>`;
    const form=container.querySelector('form'),controls=form.elements,status=form.querySelector('.usual-message'),submit=form.querySelector('.usual-submit');
    for(const key of names)if(typeof draft.fields[key]==='string')controls.namedItem(key).value=draft.fields[key];
    controls.namedItem('photoConsent').checked=photoConsent;
    const fields=()=>Object.fromEntries(names.map(n=>[n,controls.namedItem(n).value.trim()]));
    const persist=()=>saveDraft({id:noteId,fields:fields(),photo,photoConsent:controls.namedItem('photoConsent').checked});
    function preview(){const f=fields();container.querySelector('[data-note-dish]').textContent=f.dish||t('Your lunch','你的一餐');container.querySelector('[data-note-shop]').textContent=f.shop||t('Your restaurant','你的餐厅');container.querySelector('[data-note-price]').textContent=Number(f.price)>0&&Number(f.diners)>0?money(Number(f.price)/Number(f.diners)):'¥ —';container.querySelector('[data-note-date]').textContent=f.paidOn?t('Paid ','消费日期 ')+f.paidOn:'';container.querySelector('[data-note-portion]').textContent=Number(f.diners)>1?t(`Total ${money(f.price)}, shared by ${f.diners}`,`总价${money(f.price)}，${f.diners}人分享`):t('One portion','单人份');}
    function photoPreview(){const target=form.querySelector('.usual-photo-preview');target.innerHTML=photo?`<img src="${esc(photo)}" alt="${t('Your selected photograph','你选择的照片')}"><button type="button" class="textlink">${t('Remove photo','移除照片')}</button>`:'';target.querySelector('button')?.addEventListener('click',()=>{photo='';controls.photoFile.value='';photoPreview();persist();});controls.credit.required=Boolean(photo);controls.photoConsent.required=Boolean(photo);}
    form.addEventListener('input',()=>{preview();persist();});
    controls.mealId.addEventListener('change',()=>{const meal=window.LUNCH_MEALS.find(m=>m.id===controls.mealId.value);if(meal){controls.dish.value=meal.name;controls.chineseName.value=meal.cn;}preview();persist();});
    controls.placeId.addEventListener('change',()=>{const place=window.LUNCH_PLACES.find(p=>p.id===controls.placeId.value);if(place){controls.shop.value=place.name;controls.directions.value=place.address;}preview();persist();});
    let processingPhoto=false;
    controls.photoFile.addEventListener('change',async()=>{const file=controls.photoFile.files[0];if(!file)return;const message=form.querySelector('.photo-message');processingPhoto=true;submit.disabled=true;message.textContent=t('Preparing photo…','正在处理照片…');try{photo=await photoData(file);controls.photoConsent.checked=false;photoPreview();persist();message.textContent=t('Photo ready. Add its credit and confirm permission.','照片已准备好，请填写署名并确认发布权限。');}catch(error){message.textContent=error.message;}finally{processingPhoto=false;submit.disabled=!canSubmit;}});
    preview();photoPreview();
    form.querySelector('.usual-download').onclick=()=>{persist();const blob=new Blob([JSON.stringify({fields:fields(),photo,photoConsent:controls.photoConsent.checked},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='lunch-by-ear-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
    let canSubmit=false,working=false;
    fetch('/api/community',{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).then(data=>{canSubmit=data?.accepting===true;submit.disabled=!canSubmit||processingPhoto;status.textContent=canSubmit?t('Ready to send to the editor.','可以提交给编辑审核。'):t('Inbox unavailable. Your draft stays on this device.','投稿箱暂不可用，草稿已保留在此设备。');}).catch(()=>{status.textContent=t('Inbox unavailable. Your draft stays on this device.','投稿箱暂不可用，草稿已保留在此设备。');});
    form.onsubmit=async event=>{event.preventDefault();if(!canSubmit||working||processingPhoto||!form.reportValidity())return;const values=fields();persist();working=true;Array.from(controls).forEach(c=>c.disabled=true);status.textContent=t('Sending…','正在发送…');try{await post({...values,id:noteId,priceFen:Math.round(Number(values.price)*100),diners:Number(values.diners),photo,photoConsent:controls.photoConsent.checked});clearDraft(noteId);form.innerHTML=`<div class="usual-confirm" role="status" tabindex="-1"><h2>${t('Your note is in.','投稿已收到。')}</h2><p>${t('It is waiting for editor review. It has not been published yet.','投稿正在等待编辑审核，尚未公开发布。')}</p><a href="#students">${t('Read student notes','阅读学生笔记')}</a></div>`;form.querySelector('.usual-confirm').focus();}catch(error){if(error.status===409){noteId=newId();persist();}status.textContent=error.message||t('Please try again. Your draft is saved.','请重试，草稿已保存。');Array.from(controls).forEach(c=>c.disabled=false);}finally{working=false;}};
  }
  function openReport(placeId){
    const place=window.LUNCH_PLACES?.find(p=>p.id===placeId);if(!place)return;
    const dlg=document.createElement('dialog');const focus=document.activeElement;const id=newId();
    dlg.innerHTML=`<form class="report-form"><h2>${t('What has changed?','哪些信息有变？')}</h2><p>${esc(window.LunchI18n?.lang==='zh'?place.cn:place.name)}</p><label>${t('Describe the change and when you noticed it','请说明变化及发现日期')}<textarea name="detail" required minlength="5" maxlength="500" rows="4"></textarea></label><p class="fineprint">${t('Your report goes to the editor; it is not published automatically.','反馈将交给编辑审核，不会自动公开。')}</p><div class="usual-actions"><button class="smallbutton" type="submit">${t('Send for review','提交审核')}</button><button class="textlink" type="button">${t('Cancel','取消')}</button></div><p role="status"></p></form>`;
    dlg.querySelector('[type=button]').onclick=()=>dlg.close();dlg.addEventListener('close',()=>{dlg.remove();if(focus?.isConnected)focus.focus();});
    dlg.querySelector('form').onsubmit=async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const submit=form.querySelector('[type=submit]'),status=form.querySelector('[role=status]');submit.disabled=true;try{await post({kind:'report',id,placeId,detail:form.elements.detail.value.trim()});form.innerHTML=`<h2>${t('Report received','反馈已收到')}</h2><p>${t('The editor will check the listing.','编辑将核查该条目。')}</p><button class="smallbutton" type="button">${t('Close','关闭')}</button>`;form.querySelector('button').onclick=()=>dlg.close();form.querySelector('button').focus();}catch(error){status.textContent=error.message;submit.disabled=false;}};
    document.body.append(dlg);dlg.showModal();dlg.querySelector('textarea').focus();
  }
  window.LunchCommunity={render,renderFeed,loadApproved,openReport};
})();

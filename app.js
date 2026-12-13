(async () => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const preview = parent !== window && new URLSearchParams(location.search).has('studio')
    && document.referrer.startsWith(location.origin+'/admin/');
  const draft = preview ? parent.getStudioDraft?.() : null;
  const data = KL.model(draft?.docs || await KL.load(),draft?.blobs);
  window.portfolio = data;
  const dialog = $('#case');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lang = 'en', filter = 'all', copyTimer, revealed = false;
  const checks = new Set();
  try { if (localStorage.getItem('kl.locale') === 'zh') lang = 'zh'; } catch {}
  if(draft) lang=draft.lang;
  const t = pair => pair[lang === 'en' ? 0 : 1];
  const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"','&quot;');
  const local = pair => esc(t(pair));
  const icons = {
    chevron: '<path d="m9 5 7 7-7 7"/>',
    out: '<path d="M6 18 18 6M7 6h11v11"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3.5q0 1 1 1h14q1 0 1-1V16"/>',
    turn: '<path d="M5 6h13a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8M8 3 5 6l3 3M5 18H3V9"/>',
    phone: '<path d="M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3.4a2 2 0 0 0-1.5-1.9l-3.5-1-2.8 2.5a15 15 0 0 1-5.5-5.5L10 8.2 9 4.5A2 2 0 0 0 7 3Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
    mail: '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="13" rx="2.5"/><path d="M15 5V4.8A2.3 2.3 0 0 0 12.7 2.5h-7A2.3 2.3 0 0 0 3.4 4.8V13a2.3 2.3 0 0 0 2.3 2.3"/>',
    check: '<path d="m4.5 13 4.5 4.5L20 6.5"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
    GitHub: '<path fill="currentColor" stroke="none" d="M12 .7A11.6 11.6 0 0 0 8.34 23.3c.58.1.79-.25.79-.56l-.01-2.16c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.03 1.78 2.72 1.27 3.38.97.1-.75.4-1.26.74-1.55-2.57-.3-5.28-1.29-5.28-5.74 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.07 0 0 .98-.32 3.19 1.19a11.1 11.1 0 0 1 5.8 0c2.21-1.51 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.07.75.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.07.79 2.16l-.01 3.16c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
    LinkedIn: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3 1.6h18a1.5 1.5 0 0 1 1.5 1.5v17.8a1.5 1.5 0 0 1-1.5 1.5H3a1.5 1.5 0 0 1-1.5-1.5V3.1A1.5 1.5 0 0 1 3 1.6Zm1.7 8h3.1v9.7H4.7ZM6.25 4.7a1.8 1.8 0 1 0 .01 3.6 1.8 1.8 0 0 0-.01-3.6ZM10 9.6h3v1.32c.56-.95 1.67-1.57 3-1.57 3 0 3.64 1.94 3.64 4.53v5.42h-3.1v-4.84c0-1.17-.02-2.57-1.61-2.57-1.63 0-1.83 1.25-1.83 2.48v4.93H10Z"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7">${icons[name]}</svg>`;
  const external = (url, label, html, className = '') => `<a class="${className}" aria-label="${esc(label)}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${html}</a>`;

  // Request the file only on a deliberate click. Keep the original link as
  // a fallback for local copies and browsers that cannot save a blob.
  async function downloadResume(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || location.protocol === 'file:') return;
    const link = event.currentTarget;
    if (!URL.createObjectURL || !('download' in link)) return;
    event.preventDefault();
    const a = document.createElement('a');
    a.download = link.download;
    a.href = link.href;
    try {
      const response = await fetch(link.href);
      if (response.ok && response.headers.get('content-type')?.includes('application/pdf')) {
        const url = URL.createObjectURL(await response.blob());
        a.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
    } catch { /* Fall back to the original same-origin download. */ }
    document.body.append(a);
    a.click();
    a.remove();
  }

  function renderObjects() {
    $('#objects').innerHTML = data.objects.map(item => {
      if (item.id === 'resume') {
        return `<div class="object resume">
          <a href="${esc(data.resume)}" download="Kingsley_Liu_Resume.pdf" class="resume-link" aria-label="${local(item.name)}" title="${local(item.name)}">
            <span class="cutout"></span><span class="download-badge">${icon('download')}</span>
          </a></div>`;
      }
      if (isViewer(item)) {
        const hint = item.gallery.length ? t(['View photos','查看相册']) : t(['Open atlas','打开漫游志']);
        return `<div class="object ${item.id}">
          <button class="front viewer-trigger" aria-haspopup="dialog" aria-controls="case"
            aria-label="${local(item.name)} · ${hint}"><span class="cutout"></span>
            <span class="viewer-label" aria-hidden="true">${hint} ${icon('out')}</span>
          </button></div>`;
      }
      const action = !item.target ? '' : item.target.startsWith('#')
        ? `<a href="${esc(item.target)}">${local(item.action)}</a>`
        : `<button data-open="${esc(item.target)}">${local(item.action)}</button>`;
      return `<div class="object ${item.id}">
        <button class="front" aria-label="${t(['Flip','翻看'])} ${local(item.name)}" aria-expanded="false" aria-controls="${item.id}-back"><span class="cutout"></span></button>
        <div id="${item.id}-back" class="reverse" inert>
          <button class="unflip" aria-label="${t(['Flip back','翻回正面'])}">${icon('close')}</button>
          <strong>${local(item.title)}</strong><p>${local(item.note)}</p>${action}
        </div>
      </div>`;
    }).join('');
    for(const item of data.objects) {
      if(!item.image) continue;
      const face=$('.'+item.id+' .cutout');
      face.style.background='center / contain no-repeat url('+JSON.stringify(item.image)+')';
    }
    $('.hint').hidden=!$('.object.photo');
  }

  // The front and back stay in the same place. Only the visible side can receive focus.
  function flip(obj, open, focus = true) {
    const back = $('.reverse', obj), front = $('.front', obj);
    obj.classList.toggle('flipped', open);
    back.inert = !open;
    front.inert = open;
    front.setAttribute('aria-expanded', open);
    if (focus) (open ? $('.unflip', obj) : front).focus({preventScroll:true});
  }
  function closeObject(focus) {
    const obj = $('.flipped');
    if (obj) flip(obj, false, focus);
  }

  // Seventeen individual ink strokes form each part of the two characters.
  function lineArt() {
    const bundle = draw => Array.from({length:17}, (_,i)=>`<path d="${draw((i-8)*4.5)}"/>`).join('');
    const glyph = (name,lines)=>`<svg class="${name}" viewBox="0 0 360 360" fill="none" stroke="currentColor" stroke-width="1.55">${lines}</svg>`;
    const ten = bundle(d=>`M8 ${166+d} H352 M${180+d} 6 V354`);
    const seven = bundle(d=>`M8 ${182+d} L335 ${108+d} M${141+d} 4 V246 Q${141+d} ${309-d} 204 ${309-d} H259 Q${309-d} ${309-d} ${309-d} 259 V224`);
    return glyph('ten',ten)+glyph('seven',seven);
  }
  const art = lineArt();
  $('.card-art').innerHTML = art;

  // Play only while deliberately previewing a product. Leave the static cover
  // in place until the browser has a playable frame.
  function setPreview(project, visible) {
    const play = visible && !reduced.matches && !dialog.open;
    project.classList.toggle('previewing',play);
    const clip = $('video',project);
    if (!clip) return;
    if (play) {
      clip.muted = true;
      clip.play().catch(()=>clip.classList.remove('playing'));
    } else {
      clip.classList.remove('playing');
      clip.pause();
    }
  }
  function stopPreviews() {
    $$('.project.previewing').forEach(p=>setPreview(p,false));
  }
  reduced.addEventListener('change',stopPreviews);
  document.addEventListener('visibilitychange',stopPreviews);

  function gallery() {
    stopPreviews();
    $('.projects').innerHTML = data.projects.filter(p => filter === 'all' || filter === p.type).map(p => {
      let visual = window.figure(p.id,lang);
      if (p.media) {
        const preview = p.video ? `<video muted loop playsinline preload="none" tabindex="-1" src="${esc(p.video)}"></video>` : '';
        const marker = p.id==='comms' ? `<span class="pin-target"><span>${t(['Window · VIP','VIP · 中路窗口'])}</span></span>` : '';
        visual = `<span class="screen"><span class="product-view"><img src="${esc(p.media)}" loading="lazy" alt="">${preview}${marker}</span></span>`;
      }
      if(!visual) visual=`<span class="type-cover">${local(p.title)}</span>`;
      const effect = ['comms','bonds','sentiment','fairway'].includes(p.id) ? p.id : 'custom-project';
      return `<button class="project ${effect}" data-open="${esc(p.id)}" aria-haspopup="dialog">
        <span class="cover" aria-hidden="true">${visual}</span>
        <span class="caption"><span><strong>${local(p.title)}</strong><span>${local(p.subtitle)}</span></span><span class="plus">${icon('plus')}</span></span>
      </button>`;
    }).join('');
    $$('.project').forEach(project => {
      const clip = $('video',project);
      if (clip) clip.onplaying = () => {
        if (project.classList.contains('previewing')) clip.classList.add('playing');
        else clip.pause();
      };
      project.onpointerenter = e => { if (e.pointerType === 'mouse') setPreview(project,true); };
      project.onpointerleave = () => setPreview(project,false);
      project.onfocus = () => { if (project.matches(':focus-visible')) setPreview(project,true); };
      project.onblur = () => setPreview(project,false);
    });
  }

  function timeline() {
    const expanded = $$('#timeline details').map(d => d.open);
    $('#timeline').innerHTML = data.experience.map((row, i) =>
      `<details${expanded[i] ? ' open' : ''}>
        <summary><span><strong>${local(row.title)}</strong><span>${local(row.role)}</span></span>
          <span class="when">${local(row.date)}<span>${local(row.place)}</span></span>
          <span class="plus">${icon('plus')}</span>
        </summary>
        <div class="details-text"><p>${local(row.detail)}</p>
        ${row.project ? `<button data-open="${esc(row.project)}">${t(data.projects.some(p=>p.id===row.project && p.type==='product')?['View product','查看产品']:['View research','查看研究'])}</button>` : ''}</div>
      </details>`).join('');
  }

  // The atlas stays on its own public host. Photos live in this portfolio.
  const atlasUrl = 'https://kingsley-travels.kingsleyliu518.chatgpt.site/';
  const atlasLink = () => atlasUrl+'?lang='+lang;
  const body = $('#case-body');
  const isViewer = item => item?.gallery?.length || item?.target==='#atlas';
  const jumpLink = item => {
    const label=local(item.action)+icon('out');
    if (item.target==='#atlas') return external(atlasLink(),t(item.action),label,'viewer-action');
    if (!item.target) return '';
    if (item.target.startsWith('#')) return `<a class="viewer-action" href="${esc(item.target)}">${label}</a>`;
    return `<button class="viewer-action" data-open="${esc(item.target)}">${label}</button>`;
  };
  let activeViewer=null;
  function clearViewer(){
    if(!activeViewer) return;
    activeViewer.abort();
    activeViewer=null;
    dialog.classList.remove('viewer','atlas-view','album-view');
    if(dialog.dataset.hash===location.hash) history.replaceState(null,'',location.pathname+location.search);
    delete dialog.dataset.hash;
  }
  function showViewer(item,trigger){
    if(!isViewer(item)) return;
    stopPreviews();
    closeObject(false);
    clearViewer();
    activeViewer=new AbortController();
    const {signal}=activeViewer;
    const photos=item.gallery;
    dialog.classList.add('viewer',photos.length?'album-view':'atlas-view');
    dialog.dataset.hash='#'+item.id;
    const rect=trigger.getBoundingClientRect();
    dialog.style.setProperty('--from-x',(rect.left+rect.width/2)/innerWidth*100+'%');
    dialog.style.setProperty('--from-y',(rect.top+rect.height/2)/innerHeight*100+'%');
    body.innerHTML=`<div class="viewer-heading">
      <div><h2 id="case-title">${local(item.title)}</h2>
      <span class="viewer-note">${local(item.note)}</span></div>${jumpLink(item)}
    </div>`;
    if(!photos.length){
      mountAtlas(item,signal);
    }else{
      mountPhotos(photos,signal);
    }
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    $('#close').focus({preventScroll:true});
  }

  function mountAtlas(item,signal){
    const src=atlasLink();
    body.insertAdjacentHTML('beforeend',`<div class="atlas-frame">
      <div class="atlas-status" role="status">
        <span>${t(['Opening the atlas…','正在打开漫游志…'])}</span>
        <button type="button" hidden>${t(['Try again','重试'])}</button>
      </div>
      <iframe title="${local(item.title)}" referrerpolicy="no-referrer" inert
        sandbox="allow-scripts allow-same-origin allow-downloads allow-popups" allow="fullscreen"></iframe></div>`);
    const frame=$('iframe',body),status=$('.atlas-status',body);
    const retry=$('button',status),message=$('span',status);
    const initial=message.textContent;
    let timer;
    // An iframe also fires 'load' on failed navigation. Wait for the journal
    // itself, and only accept its ready message from this particular frame.
    window.addEventListener('message',event=>{
      if(event.origin!==new URL(src).origin || event.source!==frame.contentWindow ||
         event.data!=='kingsley-atlas:ready') return;
      clearTimeout(timer);
      status.hidden=true;
      frame.inert=false;
      frame.classList.add('loaded');
    },{signal});
    signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
    function load(){
      retry.hidden=true;
      message.textContent=initial;
      timer=setTimeout(()=>{
        message.textContent=t(['Still waiting for the atlas. Try again or open the full site above.',
          '漫游志加载较慢，请重试或在右上角独立打开。']);
        retry.hidden=false;
      },10000);
      frame.src=src;
    }
    retry.onclick=load;
    load();
  }

  function mountPhotos(photos,signal){
    const total=photos.length;
    const num=n=>String(n).padStart(2,'0');
    const prev=t(['Previous photo','上一张']),next=t(['Next photo','下一张']);
    const thumbs=photos.map((p,i)=>`<button type="button" data-slide="${i}" aria-label="${i+1} · ${local(p.caption)}">
      <img src="${esc(p.src)}" alt=""></button>`).join('');
    body.insertAdjacentHTML('beforeend',`
      <div class="photo-stage">
        <div class="photo-mat"></div>
        ${total>1?`<button class="photo-arrow prev" aria-label="${prev}">${icon('chevron')}</button>
        <button class="photo-arrow next" aria-label="${next}">${icon('chevron')}</button>`:''}
      </div>
      <div class="photo-legend" role="status" aria-live="polite" aria-atomic="true">
        <span class="photo-caption"></span><span class="photo-index"></span>
      </div>
      ${total>1?`<div class="photo-strip" role="group" aria-label="${t(['Choose a photo','选择照片'])}">${thumbs}</div>`:''}`);
    const stage=$('.photo-stage',body),mat=$('.photo-mat',body),strip=$('.photo-strip',body);
    const tiles=$$('[data-slide]',body);
    let pos=0;
    function select(i,direction=0){
      pos=(i+total)%total;
      const photo=photos[pos];
      const img=new Image();
      img.alt=t(photo.caption);
      img.draggable=false;
      img.onload=()=>{
        if(signal.aborted||photos[pos]!==photo)return;
        mat.replaceChildren(img);
        if(!reduced.matches && direction) img.animate(
          [{opacity:.1,transform:'translateX('+direction*18+'px)'},{opacity:1,transform:'none'}],
          {duration:285,easing:'cubic-bezier(.23,1,.32,1)'});
      };
      img.onerror=()=>{
        if(!signal.aborted && photos[pos]===photo) mat.textContent=t(['Photo unavailable','图片暂时无法加载']);
      };
      img.src=photo.src;
      $('.photo-caption',body).textContent=t(photo.caption);
      $('.photo-index',body).textContent=num(pos+1)+' / '+num(total);
      tiles.forEach((tile,k)=>tile.setAttribute('aria-pressed',String(k===pos)));
      if(strip && direction){
        const tile=tiles[pos];
        strip.scrollTo({left:tile.offsetLeft+(tile.offsetWidth-strip.clientWidth)/2,behavior:reduced.matches?'instant':'smooth'});
      }
    }
    select(0);
    if(total<2) return;
    const step=d=>select(pos+d,d);
    tiles.forEach((tile,k)=>tile.onclick=()=>select(k,Math.sign(k-pos)));
    $('.prev',stage).onclick=()=>step(-1);
    $('.next',stage).onclick=()=>step(1);
    dialog.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        step(e.key==='ArrowLeft'?-1:1);
        if(e.target.closest('[data-slide]')) tiles[pos].focus({preventScroll:true});
      }
    },{signal});
    // A mobile browser may swallow the first click after a fling. Handle a
    // stationary finger once and leave drag, pinch, mouse and keyboard native.
    let tap;
    dialog.addEventListener('touchstart',e=>{
      const button=e.target.closest('.photo-arrow,[data-slide],#close');
      tap=button && e.touches.length===1 ? {button,point:e.touches[0]} : null;
    },{passive:true,signal});
    dialog.addEventListener('touchmove',e=>{
      if(!tap)return;
      const p=e.touches[0];
      if(e.touches.length!==1||Math.hypot(p.clientX-tap.point.clientX,p.clientY-tap.point.clientY)>10)tap=null;
    },{passive:true,signal});
    dialog.addEventListener('touchcancel',()=>tap=null,{signal});
    dialog.addEventListener('touchend',e=>{
      if(!tap)return;
      const {button,point}=tap;
      tap=null;
      const end=e.changedTouches[0];
      if(!e.cancelable || e.touches.length || point.identifier!==end.identifier ||
         Math.hypot(end.clientX-point.clientX,end.clientY-point.clientY)>10)return;
      e.preventDefault();
      button.click();
    },{passive:false,signal});

    let start;
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
      start={x:e.clientX,y:e.clientY,id:e.pointerId};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointercancel=()=>start=null;
    stage.onpointerup=e=>{
      if(!start||start.id!==e.pointerId)return;
      const dx=e.clientX-start.x, dy=e.clientY-start.y;
      start=null;
      if(Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1);
    };
  }
  function openFromHash(key){
    const item=data.objects.find(o=>o.id===key && isViewer(o));
    if(item && !dialog.open)showViewer(item,$('.object.'+item.id+' .front'));
  }

  function showProject(id, trigger) {
    const p = data.projects.find(item => item.id === id);
    if (!p) return;
    clearViewer();
    stopPreviews();
    let media = window.figure(p.id,lang);
    if (p.video) media = `<video controls playsinline preload="none" poster="${esc(p.media)}" aria-label="${local(p.caption)||local(p.title)}" src="${esc(p.video)}"></video>`;
    if (!p.video && p.media) media = `<img src="${esc(p.media)}" alt="${local(p.title)}">`;
    if (p.gallery) media = (p.video ? media : '') + `<img id="map" src="${esc(p.gallery[0].src)}" alt="${local(p.gallery[0].alt)}">
        <div class="map-options">${p.gallery.map((m,i) => `<button data-map="${i}" aria-pressed="${i===0}">${esc(m.name)}</button>`).join('')}</div>`;
    $('#case-body').innerHTML = `<p class="kind">${p.type === 'product' ? t(['Product','产品']) : t(['Research','研究'])}</p>
      <h2 id="case-title">${local(p.title)}</h2>
      <h3>${local(p.question)}</h3><p>${local(p.copy[0])}</p>
      ${media ? `<figure>${media}${t(p.caption) ? `<figcaption>${local(p.caption)}</figcaption>` : ''}</figure>` : ''}
      ${p.copy.slice(1).map(part=>`<p>${local(part)}</p>`).join('')}
      ${p.links ? `<div class="links">${p.links.map(l=>external(l.url,t(l.name),local(l.name),'pill secondary')).join('')}</div>` : ''}`;
    if (p.gallery) $$('.map-options button').forEach((button,i,group) => {
      button.onclick = () => {
        group.forEach(b => b.setAttribute('aria-pressed',b===button));
        $('#map').src = p.gallery[i].src;
        $('#map').alt = t(p.gallery[i].alt);
      };
    });
    const rect = trigger.getBoundingClientRect();
    dialog.style.setProperty('--from-x', rect.left + rect.width/2 > innerWidth/2 ? '75%' : '25%');
    if(!dialog.open) dialog.showModal();
    else $('#close').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('close', () => {
    if(dialog.open)return;
    clearViewer();
    body.replaceChildren();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('#close, a.viewer-action[href^="#"]')) dialog.close();
  });

  function updateCard() {
    const count = checks.size, total = data.conditions.length;
    const ready = count === total;
    const card = $('.business-card');
    card.classList.toggle('revealed',revealed);
    $('.card-front').inert = revealed;
    $('.card-back').inert = !revealed;
    $('#reveal').hidden = !ready;
    $('#progress').textContent = `${count} / ${total}`;
    $('.progress-lines').hidden = ready;
    $$('.progress-lines i').forEach((line,i)=>line.classList.toggle('filled',i<count));
    $('#reveal-status').textContent = revealed
      ? t(['My contact details are on the back.', '名片已翻面，可以直接联系我。'])
      : ready ? t(['Flip the card to see my details.', '翻开名片，查看联系方式。'])
      : t([`Check all ${total} to flip my card.`, `勾选全部 ${total} 项，翻开我的名片。`]);
  }
  $('#conditions').onchange = event => {
    const box = event.target;
    if (box.checked) checks.add(box.value);
    else checks.delete(box.value);
    revealed = checks.size === data.conditions.length;
    updateCard();
    if (revealed && $('.card-stage').getBoundingClientRect().bottom > innerHeight) {
      $('.card-stage').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
    }
  };
  $('#reset-card').onclick = () => {
    revealed = false;
    updateCard();
    $('#reveal').focus({preventScroll:true});
  };
  $('#reveal').onclick = () => {
    if (checks.size !== data.conditions.length) return;
    revealed = true;
    updateCard();
    $('#reset-card').focus({preventScroll:true});
  };

  function copyState(state='idle') {
    clearTimeout(copyTimer);
    const button = $('#copy');
    button.firstElementChild.innerHTML = icon(state === 'ok' ? 'check' : 'copy');
    button.lastElementChild.textContent = t({idle:['Copy email','复制邮箱'],ok:['Copied','已复制'],manual:['Select & copy','请手动复制']}[state]);
    if (state !== 'idle') copyTimer = setTimeout(()=>copyState(), 2100);
  }
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      copyState('ok');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('#email'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyState('manual');
    }
  };

  document.addEventListener('click', event => {
    const target = event.target;
    const obj = target.closest('.object');
    const opened = $('.flipped');
    if (opened && obj !== opened && !dialog.contains(target)) closeObject(false);
    const opener=target.closest('.viewer-trigger');
    if (opener) {
      const item=data.objects.find(o=>obj.classList.contains(o.id));
      showViewer(item,opener);
    } else if (target.closest('.front')) flip(obj, true);
    if (target.closest('.unflip') || (target.closest('.reverse') && !target.closest('a,button'))) flip(obj, false);
    if (target.closest('.reverse a')) closeObject(false);
    const project = target.closest('[data-open]');
    if (project) showProject(project.dataset.open, project);
    const tab = target.closest('[data-filter]');
    if (tab && filter !== tab.dataset.filter) {
      filter = tab.dataset.filter;
      $$('[data-filter]').forEach(el => el.setAttribute('aria-pressed',el===tab));
      gallery();
      if (!reduced.matches) $('.projects').animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key==='Escape' && !dialog.open) closeObject(true);
  });

  function updateTime() {
    const now = new Date();
    $('#clock').dateTime = now.toISOString();
    $('#clock').textContent = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
      timeZone:data.zone,hour:'numeric',minute:'2-digit',hour12:lang==='en'
    }).format(now);
  }
  function render() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hans';
    document.title = data.name + t([' — Products & Research', ' · 产品与研究']);
    $$('[data-en]').forEach(node => node.textContent = node.dataset[lang]);
    $('.language').setAttribute('aria-label', t(['切换中文','Switch to English']));
    $('.scroll').setAttribute('aria-label', t(['Scroll to selected work','往下查看作品']));
    $('#close').setAttribute('aria-label',t(['Close','关闭']));
    $('#copyright').textContent = `© ${new Date().getFullYear()} ${t(data.fullName)}`;
    $('#name').innerHTML=esc(data.first)+' <em>'+esc(data.last)+'</em>';
    $('.signature').innerHTML=esc(data.first)+' <i>'+esc(data.last)+'</i>';
    $('.logo').setAttribute('aria-label',data.name);
    $('.hello').textContent=t(data.greeting);
    $$('[data-city]').forEach(el=>el.textContent=t(data.city));
    $('.download').hidden = !data.resume;
    $('.download').href = data.resume;
    $('#phone').parentElement.hidden = !data.phone;
    $$('.social').forEach(row=>row.hidden = !Object.keys(data.social).length);
    $('#email span:last-child').textContent = data.email;
    $('#email').href = `mailto:${data.email}`;
    $('#phone span:last-child').textContent = data.phone;
    $('#phone').href = 'tel:' + data.phone.replace(/[^\d+]/g,'');
    $('#conditions').innerHTML = data.conditions.map((pair,i)=>
      `<label><input type="checkbox" value="${i}" ${checks.has(String(i))?'checked':''}><span>${icon('check')}</span>${local(pair)}</label>`).join('');
    $('.progress-lines').innerHTML = '<i></i>'.repeat(data.conditions.length);
    renderObjects();
    if (data.name!=='Kingsley Liu') {
      const heading=$('#name');
      heading.style.fontSize='';
      const width=heading.getBoundingClientRect().width;
      if (width>innerWidth*.88) heading.style.fontSize=parseFloat(getComputedStyle(heading).fontSize)*innerWidth*.88/width+'px';
    }
    $$('a[download]').forEach(link => link.onclick = downloadResume);
    gallery();
    timeline();
    updateTime();
    updateCard();
    copyState();
  }

  $('.language').onclick = () => {
    const anchor = $$('main > section').findLast(s => s.getBoundingClientRect().top < innerHeight * .45);
    const y = anchor?.getBoundingClientRect().top;
    lang = lang === 'en' ? 'zh' : 'en';
    if (!draft) try { localStorage.setItem('kl.locale',lang); } catch {}
    render();
    if (anchor && anchor.id !== 'top') window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
  };
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  $$('.social').forEach(row => {
    row.innerHTML = Object.entries(data.social).map(([label,url]) => external(url,label,
      (icons[label] ? icon(label) : '') + (row.classList.contains('with-text') || !icons[label] ? esc(label) : ''))).join('');
  });
  render();
  setInterval(updateTime,15000);
  const header = $('header');
  function updateNav() {
    header.classList.toggle('scrolled',scrollY>24);
    const current = $$('main > section').findLast(s=>s.getBoundingClientRect().top<innerHeight*.45);
    $$('nav a').forEach(link => {
      if (link.hash === '#'+current?.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  updateNav();
  const jump=document.getElementById(location.hash.slice(1));
  if (jump && jump.matches('main > section')) jump.scrollIntoView({behavior:'instant'});
  openFromHash(draft?.object || location.hash.slice(1));
  window.addEventListener('hashchange',()=>openFromHash(location.hash.slice(1)));
  if(draft?.project) {
    const trigger=$$('.project').find(el=>el.dataset.open===draft.project);
    if(trigger) showProject(draft.project,trigger);
  }
  document.body.dataset.ready='true';
  window.addEventListener('scroll',updateNav,{passive:true});
  window.addEventListener('resize',updateNav);
})().catch(error=>{
  console.error('Portfolio unavailable',error);
  const note=document.createElement('div');
  note.className='load-error';
  note.innerHTML='<span>Could not load this page · 内容暂时无法加载</span> <button>Retry / 重试</button>';
  note.querySelector('button').onclick=()=>location.reload();
  document.body.append(note);
});

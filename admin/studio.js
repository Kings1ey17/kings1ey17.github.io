'use strict';
const $ = (q, root=document) => root.querySelector(q);
const $$ = (q, root=document) => Array.from(root.querySelectorAll(q));
const esc = text => String(text ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const repo = 'Kings1ey17/kings1ey17.github.io';
const git = `https://github.com/${repo}`;
const publicSite='https://kings1ey17.github.io/';
let head=$('meta[name="local-commit"]')?.content;
let localKey='',sending=false;
if(head && location.hostname==='127.0.0.1'){
  const match=location.hash.match(/^#session=([a-f0-9]{64})$/);
  if(match){
    localKey=match[1];
    history.replaceState(null,'',location.pathname);
    try{sessionStorage.setItem('studio-session',localKey)}catch{}
  } else try{localKey=sessionStorage.getItem('studio-session')||''}catch{}
}
const home=localKey?publicSite:'../';
const shapes = {
  overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
  work:'M3 6h7l2 2h9v12H3zM3 6V4h8l2 2h7v2',
  experience:'M3 7h18v13H3zM9 7V4h6v3M3 11q9 5 18 0M12 12v3',
  objects:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M8 5l9 5',
  resume:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h5',
  contact:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M3 7l9 6 9-6',
  send:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
  download:'M12 3v13m-5-5 5 5 5-5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
  history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
  help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 2.8 0 1 1 5 2l-2 2v1M12 17v.2',
  desktop:'M2 4h20v13H2zM12 17v3m-4 0h8',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 18h2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  pen:'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5',
  eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  arrow:'M6 12h13m-6-6 6 6-6 6', open:'M5 19 19 5M6 5h13v13',
  next:'M9 6l6 6-6 6', close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',
  up:'M12 20V4m-6 6 6-6 6 6',down:'M12 4v16m6-6-6 6-6-6',
  remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  expand:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5'
};
const icon = n=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${shapes[n]}"/></svg>`;
const action=(op,text,ico='',style='pill',attrs='')=>`<button type="button" data-do="${op}" class="${style}" ${attrs}>${ico?icon(ico):''}${text}</button>`;
const mini=(op,ico,title,attrs='')=>action(op,'',ico,'icon-btn',`aria-label="${title}" title="${title}" ${attrs}`);
const outside=(url,text,style='link')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${style}">${text}${icon('open')}</a>`;
const view=$('#main'),editor=$('#editor'),preview=$('#preview'),info=$('#info');
const names={overview:'概览',work:'作品管理',experience:'个人经历',objects:'首页物件',resume:'简历下载',profile:'个人资料',contact:'联系名片',help:'使用指南'};
const english={overview:'Portfolio <i>Studio</i>',work:'Selected <i>work</i>',experience:'Experience',objects:'Personal <i>objects</i>',profile:'Profile',resume:'Résumé',contact:'Let’s <i>talk.</i>',help:'Studio <i>guide</i>'};
const anchors={experience:'#experience',contact:'#connect',work:'#work'};
const clone=structuredClone;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const readPath=(obj,path)=>path.split('.').reduce((o,k)=>o?.[k],obj);
function setPath(obj,path,value){
  const parts=path.split('.'),last=parts.pop();
  for(const key of parts) obj=obj[key]??={};
  if (value===undefined) delete obj[last]; else obj[last]=value;
}
let docs,baseline,schema,db,section='overview',edit=null;
let blobs={},files={},dirtyBase={},lang='en',device='desktop',saved=true;
const toastBox=$('#toast');
let toastTimer;
function toast(text){
  const box=toastBox;
  (document.querySelector('dialog[open]:last-of-type') || $$('dialog[open]').at(-1) || document.body).append(box);
  box.textContent=text;box.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,3100);
}
function notice(title,body){
  info.innerHTML=`<div class="toolbar"><h2 id="info-title">${esc(title)}</h2>${mini('close','close','关闭')}</div><div class="copy">${body}</div>`;
  if(!info.open) info.showModal();
  info.scrollTop=0;
}
async function confirmAction(text,ok){
  notice('确认操作',`<p>${esc(text)}</p>${action('confirm',ok,'','pill black')}${action('close','取消')}`);
  return new Promise(resolve=>{
    $('[data-do=confirm]',info).onclick=()=>info.close('yes');
    info.returnValue='';
    info.addEventListener('close',()=>resolve(info.returnValue==='yes'),{once:true});
  });
}
const changes=()=>KL.sections.filter(k=>!same(docs[k],baseline[k]));
const conflicts=()=>changes().filter(k=>dirtyBase[k] && !same(dirtyBase[k],baseline[k]));
function updateStatus(){
  const changed=changes();
  $('#save').textContent=!saved?'仅本次有效':changed.length?`${changed.length} 项草稿`:'与线上一致';
  $('#save').classList.toggle('draft',!!changed.length);
  $$('nav a').forEach(el=>el.toggleAttribute('data-dirty',changed.includes(el.hash.slice(1))));
}
// Only store the changed documents and their uploaded files, on this device.
function openStorage(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('kl-studio-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('local');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  });
}
function references(data) {
  const used=new Set();
  function visit(value){
    if(typeof value==='string'&&value.startsWith('/data/')) used.add(value);
    else if(value&&typeof value==='object') Object.values(value).forEach(visit);
  }
  visit(data);return used;
}
async function persist(){
  const changed=changes(),used=references(docs);
  for(const key of Object.keys(files)) if(!used.has(key)){
    URL.revokeObjectURL(blobs[key]); delete blobs[key];delete files[key];
  }
  const draft={docs:{},old:{},files};
  for(const key of KL.sections){
    if(changed.includes(key)){
      draft.docs[key]=docs[key];
      draft.old[key]=dirtyBase[key]??=clone(baseline[key]);
    }else delete dirtyBase[key];
  }
  try {
    await new Promise((ok,bad)=>{
      const tx=db.transaction('local','readwrite');
      const store=tx.objectStore('local');
      if(changed.length)store.put(draft,'draft');else store.delete('draft');
      tx.oncomplete=ok;tx.onabort=bad;
    });
    saved=true;
  } catch {saved=false;toast('浏览器无法保存草稿，关闭前请下载更新包。');}
  updateStatus();
}
async function restore(){
  try {
    db=await openStorage();
    const draft=await new Promise((resolve,reject)=>{
      const request=db.transaction('local').objectStore('local').get('draft');
      request.onsuccess=()=>resolve(request.result);request.onerror=reject;
    });
    if(draft){
      for(const key of KL.sections) if(draft.docs?.[key]&&!same(draft.docs[key],baseline[key])){
        docs[key]=draft.docs[key];dirtyBase[key]=draft.old[key];
      }
      files=draft.files||{};
      for(const [key,blob] of Object.entries(files)) blobs[key]=URL.createObjectURL(blob);
      await persist();
    }
  } catch {saved=false;}
}
const resolve=f=>f.component?{...schema.components[f.component],...f}:f;
const fields=k=>schema.content.find(f=>f.name===k).fields.map(resolve);
const listing=k=>['work','experience'].includes(k);
function scope(key,slot){
  if(listing(key)) return fields(key)[0].fields.map(resolve);
  if(key==='objects') return fields(key).find(f=>f.name===slot).fields.map(resolve);
  return fields(key);
}
const version=(url)=>blobs[url] || (/^\/(?:assets|data)\/[^?#]*\.(?:avif|png|webp|jpe?g|gif|pdf|mp4|webm)$/i.test(url)?url:'');
function state(){
  const copy=clone(docs);
  if(edit){
    if(listing(edit.key)) copy[edit.key].items[edit.slot]=edit.value;
    else if(edit.key==='objects') copy.objects[edit.slot]=edit.value;
    else copy[edit.key]=edit.value;
  }
  return copy;
}
window.getStudioDraft=()=>({docs:state(),blobs,lang,object:edit?.key==='objects'?edit.slot:null,project:edit?.key==='work'?edit.value.id:null});
const sizes={desktop:[1440,900],phone:[390,844]};
const resize=new ResizeObserver(entries=>{
  for(const {target,contentRect:r} of entries){
    const frame=$('iframe',target);if(!frame)continue;
    const [w,h]=sizes[frame.dataset.mode];
    frame.width=w;frame.height=h;
    frame.style.transform=`scale(${Math.min(r.width/w,r.height/h,1)})`;
  }
});
function switches(){
  return `<div class="row"><div class="switch">${['en','zh'].map(l=>action('lang',l==='en'?'EN':'中','','',`data-key="${l}" aria-pressed="${l===lang}"`)).join('')}</div>
    <div class="switch">${Object.keys(sizes).map(m=>mini('device',m,m==='desktop'?'电脑预览':'手机预览',`data-key="${m}" aria-pressed="${m===device}"`)).join('')}</div></div>`;
}
function loadFrame(target,anchor=''){
  const box=$(target);
  const frame=document.createElement('iframe');
  frame.title='网站预览';frame.dataset.mode=device;
  frame.tabIndex=target==='#dashboard-screen'?-1:0;
  frame.src='../index.html?studio=1'+anchor;
  resize.unobserve(box);box.replaceChildren(frame);resize.observe(box);
}
function showPreview(){
  preview.innerHTML=`<div class="toolbar"><h2>预览草稿</h2>${switches()}${mini('close','close','关闭预览')}</div><div class="canvas" id="full-screen"></div>`;
  if(!preview.open)preview.showModal();
  loadFrame('#full-screen',anchors[edit?.key||section]||'');
}
preview.onclose=()=>{resize.disconnect();preview.replaceChildren();if(section==='overview')paint()};
function navigation(){
  const nav=k=>`<a href="#${k}" ${section===k?'aria-current="page"':''}>${icon(k)}${names[k]}${listing(k)?`<b>${docs[k].items?.length||0}</b>`:''}</a>`;
  $('#nav').innerHTML=nav('overview')+'<small>内容管理</small>'+['work','experience','objects','resume'].map(nav).join('')+
    '<small>网站设置</small>'+nav('profile')+nav('contact')+`<span class="mobile">${nav('help')}</span>`;
  $('#section').textContent=names[section];
  const selected=$('nav a[aria-current]');
  if(selected && innerWidth<=930) $('aside').scrollLeft=selected.offsetLeft-90;
  updateStatus();
}
const prop=(id,src)=>version(src)?`<img src="${esc(version(src))}" alt="">`:`<span class="prop ${id}" aria-hidden="true"></span>`;
function art(p){
  const src=version(p.media)||version(p.gallery?.[0]?.src);
  const kind=['fairway','comms'].includes(p.id)?p.id:'';
  return `<span class="art ${kind}">${src?`<img src="${esc(src)}" alt="">`:window.figure(p.id,'en')||`<b>${esc(p.title?.en)}</b>`}</span>`;
}
const headline=(sub,right='')=>`<div class="spread headline"><div><h1>${english[section]}</h1><p>${sub}</p></div>${right}</div>`;
const editBtn=(title,key,slot='',ico='pen',style='pill black')=>action('edit',title,ico,style,`data-key="${key}" data-slot="${slot}"`);
function workTile(p,i,full=false){
  return `<button class="tile ${p.visible===false?'off':''}" data-do="edit" data-key="work" data-slot="${i}">
    ${art(p)}<span class="caption"><b>${esc(p.title?.en||p.title?.zh)}</b>${icon('pen')}</span>
    <small>${p.visible===false?'已隐藏 · ':''}${esc(full?p.subtitle?.zh:p.type==='research'?'研究':'产品')}</small></button>`;
}
function overview(){
  const quick=(id,title,note,key,slot)=>editBtn(`${prop(id)}<span><strong>${title}</strong><small>${note}</small></span>${icon('next')}`,key,slot,'','');
  return headline('管理作品、经历和个人资料。',outside(home,'访问网站','pill'))+
  `<div class="dashboard">
     <section class="box" style="position:relative">
      <div class="minihead"><span class="url">${icon('globe')}<span>${esc(localKey?'本机工作室':location.hostname)}</span></span>${switches()}</div>
      <div class="canvas" id="dashboard-screen"></div>
      <button data-do="preview" style="top:47px;height:calc(100% - 47px)" aria-label="放大预览"></button>
     </section>
     <section class="box quick"><h2>快速更新</h2>
      ${quick('golf','添加作品','新产品或研究项目','work','new')}
      ${quick('photo','新增经历','实习、教育或研究','experience','new')}
      ${quick('resume','更新简历','替换下载用的 PDF','resume','')}
     </section>
   </div>
   <div class="section-heading"><h2>我的作品</h2><a class="link" href="#work">管理全部 ${icon('arrow')}</a></div>
   <div class="grid">${docs.work.items.slice(0,4).map((p,i)=>workTile(p,i)).join('')}</div>
   <div class="section-heading"><h2>个人经历</h2><a class="link" href="#experience">管理全部 ${icon('arrow')}</a></div>
   <section class="box">${docs.experience.items.slice(0,3).map((p,i)=>job(p,i)).join('')}</section>`;
}
function actions(row,i){
  const attr=`data-slot="${i}"`,end=docs[section].items.length-1;
  return `<div class="entrybar">
    ${action('visibility',row.visible===false?'已隐藏':'显示中','eye','link',attr)}
    ${mini('up','up','上移',attr+(i?'':' disabled'))}${mini('down','down','下移',attr+(i===end?' disabled':''))}
    ${mini('delete','remove','删除',attr+(end===0?' disabled':''))}</div>`;
}
function job(row,i,full=false){
  return `<div class="lineitem"><button data-do="edit" data-key="experience" data-slot="${i}">
    <strong>${esc(row.title.en)}</strong><small>${esc(row.role.zh)} · ${esc(row.date.zh)}</small></button>
    ${full?actions(row,i):mini('edit','pen','编辑经历',`data-key="experience" data-slot="${i}"`)}</div>`;
}
function block(){
  if(section==='overview')return overview();
  if(listing(section)){
    const jobs=section==='experience';
    return headline('用箭头调整顺序，点击标题编辑。',editBtn(jobs?'新增经历':'新增作品',section,'new','plus'))+
      (jobs?`<section class="box">${docs.experience.items.map((p,i)=>job(p,i,true)).join('')}</section>`:
      `<div class="entrygrid">${docs.work.items.map((p,i)=>`<article class="box">${workTile(p,i,true)}${actions(p,i)}</article>`).join('')}</div>`);
  }
  if(section==='objects'){
    return headline('点击物件即可编辑相册、封面和跳转目标。')+`<div class="grid objects">${fields('objects').map(f=>{
      const o=docs.objects[f.name]||{};
      return editBtn(`<span class="art">${prop(f.name,o.image)}</span><span class="caption"><b>${esc(o.name?.zh||f.label)}</b>${icon('pen')}</span><small>${o.visible===false?'已隐藏':esc(o.title?.en)+(o.gallery?.length?' · '+o.gallery.length+' 张照片':o.target==='#atlas'?' · 旅行站':'')}</small>`,'objects',f.name,'','tile'+(o.visible===false?' off':''));
    }).join('')}</div><p class="muted helper">简历夹在「简历下载」中单独管理。</p>`;
  }
  if(section==='help')return headline('发布、隐私与域名设置。')+guide();
  const model=KL.model(docs,blobs);
  const {profile,contact,resume}=docs;
  const row=(title,desc)=>editBtn(`<span><small>${title}</small><strong>${esc(desc||'未设置')}</strong></span>${icon('next')}`,section,'','','property');
  const left=section==='resume'?`<div class="resume-cover">${prop('resume')}</div>`:
  `<div class="namecard"><img src="../assets/kl.svg" style="filter:invert(1)" alt="KL" width="37"><h2>${esc(profile.first)} <i>${esc(profile.last)}</i></h2><small>${esc(section==='profile'?profile.city.en:contact.email)}</small></div>`;
  let right;
  if(section==='profile')right=row('首页署名',model.name)+row('所在地',profile.city.zh)+row('问候语',profile.greeting.zh)+row('页脚署名',profile.fullName.zh);
  if(section==='contact')right=row('邮箱',contact.email)+row('电话',contact.phone)+row('LinkedIn',contact.LinkedIn)+row('GitHub',contact.GitHub)+row('翻面条件',contact.conditions.length+' 项');
  if(section==='resume')right=row('当前文件',resume.file.split('/').pop())+row('下载入口',resume.visible?'显示中':'已隐藏')+`<div class="property">${outside(version(resume.file),'查看 PDF','pill')}</div>`;
  return headline(names[section],editBtn('编辑'+names[section],section))+
    `<div class="cards"><section class="box">${left}</section><section class="box">${right}</section></div>
    <p class="helper muted">此处的改动先保存在当前浏览器。发布后，公开仓库中的文件和历史记录均可被访问。</p>`;
}
function paint(){
  resize.disconnect();navigation();
  view.innerHTML=block();
  if(section==='overview')loadFrame('#dashboard-screen');
}

// Render the editor from the same fields, components and constraints as Pages CMS.
const empty=f=>{
  if(f.list) return Array.from({length:f.list.min||0},()=>empty({...f,list:false}));
  if(f.type==='object')return defaults(f.fields.map(resolve));
  return f.default??'';
};
function defaults(fields){
  const out={};
  for(const f of fields){
    if(f.required||f.default!==undefined||f.list?.min)out[f.name]=empty(f);
  }
  return out;
}
function fieldsAt(path){
  let f={type:'object',fields:scope(edit.key,edit.slot)};
  for(const key of path.split('.')){
    if(f.list && /^\d+$/.test(key))f={...f,list:false};
    else f=resolve(f.fields.find(item=>item.name===key));
  }
  return f;
}
function inputFor(f,path,value){
  const attrs=`id="field-${path}" data-path="${path}"`;
  const label=`<label for="field-${path}">${esc(f.label)}</label>`;
  const hint=f.description?`<small>${esc(f.description)}</small>`:'';
  if(f.list){
    const entries=value||[];
    return `<div class="group" data-list="${path}"><div class="group-head spread"><span>${esc(f.label)}</span>${action('add-row','添加','plus','pill',`data-path="${path}" ${entries.length>=f.list.max?'disabled':''}`)}</div>
      ${entries.map((x,i)=>`<div class="subitem"><div class="spread"><small>${esc(f.label)} ${i+1}</small><div class="row">
        ${mini('row-up','up','向上移',`data-path="${path}" data-i="${i}" ${i===0?'disabled':''}`)}
        ${mini('row-down','down','向下移',`data-path="${path}" data-i="${i}" ${i===entries.length-1?'disabled':''}`)}
        ${mini('row-remove','remove','移除此项',`data-path="${path}" data-i="${i}" ${entries.length<=(f.list.min||0)?'disabled':''}`)}</div></div>
        ${inputFor({...f,list:false,label:'',required:true},`${path}.${i}`,x)}</div>`).join('')}${hint}</div>`;
  }
  if(f.type==='object'){
    const bilingual=f.component==='pair'||f.component==='paragraph';
    return `<fieldset>${f.label?`<legend>${esc(f.label)}</legend>`:''}<div class="${bilingual?'pair':''} ${f.component==='paragraph'?'long':''}">${f.fields.map(resolve).map(c=>inputFor(c,path+'.'+c.name,value?.[c.name])).join('')}</div>${hint}</fieldset>`;
  }
  if(f.type==='boolean')return `<div class="field"><label class="tick" for="field-${path}" style="display:flex">${esc(f.label)}<input type="checkbox" ${attrs} ${value!==false?'checked':''}></label>${hint}</div>`;
  if(['image','file'].includes(f.type)){
    const url=version(value);
    return `<div class="field">${label}<div class="upload">
      ${url&&f.type==='image'?`<img src="${esc(url)}" alt="">`:icon('send')}
      <span>${url?esc(value.split('/').pop())+'<br>点击替换':'选择文件或拖放到这里'}<br><small>${esc(f.options.extensions.join(' · ').toUpperCase())}</small></span>
      <input type="file" ${attrs} accept="${f.options.extensions.map(ext=>'.'+ext).join(',')}"></div>
      ${url?`<div class="row">${outside(url,'查看文件')}${!f.required?action('remove-file','移除','','link',`data-path="${path}"`):''}</div>`:''}
      ${hint}</div>`;
  }
  if(f.name==='target'||f.name==='project'||f.type==='select'){
    let options=f.options?.values;
    if(!options)options=[{value:'',label:'无关联'},...(f.name==='target'?['experience','work','connect','atlas'].map((name,i)=>({value:'#'+name,label:['经历板块','作品板块','联系板块','漫游志 · 旅行网站'][i]})):[]),
      ...docs.work.items.map(p=>({label:p.title.en+(p.visible===false?'（已隐藏）':''),value:p.id}))];
    return `<div class="field">${label}<select ${attrs}>${options.map(o=>`<option value="${esc(o.value)}" ${o.value===value?'selected':''}>${esc(o.label)}</option>`).join('')}</select></div>`;
  }
  const extra=f.name==='id'&&!edit.fresh?' readonly':'';
  const field=f.type==='text'?`<textarea ${attrs} rows="4">${esc(value)}</textarea>`:
    `<input ${attrs} type="${f.name==='email'?'email':f.pattern?.includes('https')?'url':'text'}" ${extra} value="${esc(value)}">`;
  return `<div class="field">${label}${field}${hint}</div>`;
}
function form(){
  const pos=editor.scrollTop;
  const {key,slot,value,fresh}=edit;
  const title=key==='objects'?fields('objects').find(f=>f.name===slot).label:({work:'作品',experience:'经历',resume:'简历'})[key]||names[key];
  editor.innerHTML=`<form novalidate>
    <div class="toolbar"><h2 id="sheet-title">${fresh?'新增':'编辑'}${title}</h2>${mini('quit','close','关闭编辑')}</div>
    <div class="sheet">${scope(key,slot).map(f=>inputFor(f,f.name,value[f.name])).join('')}</div>
    <div class="toolbar bottom"><small>保存在此浏览器</small><div class="row">${action('edit-preview','预览','eye')}${action('keep','保存草稿','','pill black')}</div></div>
    </form>`;
  $('form',editor).onsubmit=e=>{e.preventDefault();keep()};
  editor.scrollTop=pos;
}
function openEditor(key,id){
  const fresh=id==='new';
  const slot=listing(key)?(fresh?docs[key].items.length:Number(id)):id;
  const value=fresh?defaults(scope(key,slot)):clone(listing(key)?docs[key].items[slot]:key==='objects'?docs.objects[slot]:docs[key]);
  if(fresh&&key==='work')value.id='project-'+crypto.randomUUID().slice(0,8);
  edit={key,slot,value,initial:clone(value),fresh};
  form();editor.showModal();editor.scrollTop=0;
}
function checkField(f,path,value){
  const fail=msg=>{throw {path,message:msg||'请填写'+f.label}};
  if(f.list){
    const rows=value||[];
    if(!Array.isArray(rows)||rows.length<(f.list.min||0)||rows.length>(f.list.max||Infinity))fail('请检查数量');
    rows.forEach((r,i)=>checkField({...f,list:false,required:true},path+'.'+i,r));
  }else if(f.type==='object'){
    if(!f.required&&!value?.en?.trim()&&!value?.zh?.trim())return;
    f.fields.map(resolve).forEach(child=>checkField(child,path+'.'+child.name,value?.[child.name]));
  }else if(f.type!=='boolean'){
    const text=String(value??'').trim();
    if(!text&&f.required)fail();
    if(!text)return;
    if(f.pattern&&!new RegExp(f.pattern).test(text))fail(f.name==='id'?'请使用小写英文、数字和短横线':f.name==='email'?'请填写有效的邮箱':'请填写 https:// 开头的完整网址');
    if(['file','image'].includes(f.type)&&!version(text))fail('请选择支持的文件');
    if(f.pattern?.includes('https'))try{new URL(text)}catch{fail('请检查网址')}
    if(f.name==='timezone')try{new Intl.DateTimeFormat('en',{timeZone:text})}catch{fail('时区无效，请使用 America/Vancouver 这样的时区名称')}
    if(f.name==='id'&&value!==text)fail('标识中不能有空格');
    if(f.name==='id'&&docs.work.items.some((p,i)=>p.id===text&&i!==edit.slot))fail('该标识已经存在');
  }
}
function validate(){
  try{
    for(const f of scope(edit.key,edit.slot))checkField(f,f.name,edit.value[f.name]);
    if(edit.key==='work' && edit.value.video&&!edit.value.media&&!edit.value.gallery?.length)
      throw {path:'media',message:'请给视频选择封面'};
    return true;
  }catch(e){
    const el=document.getElementById('field-'+e.path);
    if(el){el.focus();el.scrollIntoView({block:'center'})}
    toast(e.message);return false;
  }
}
function unlinkProject(id){
  if(!id)return;
  for(const prop of Object.values(docs.objects)) if(prop.target===id)delete prop.target;
  for(const job of docs.experience.items) if(job.project===id)delete job.project;
}
async function keep(){
  if(!validate())return;
  const fresh=edit.fresh, key=edit.key;
  docs=state();edit=null;editor.close();
  await persist();
  if(fresh&&section!==key)location.hash=key;
  else paint();
  if(saved)toast(changes().length?'已保存本地草稿，尚未发布':'内容与线上一致');
}
async function quit(){
  if(!same(edit.initial,edit.value)&&!await confirmAction('放弃本次编辑？上次保存的草稿不会改变。','放弃更改'))return;
  edit=null;editor.close();await persist();
}
editor.addEventListener('cancel',e=>{e.preventDefault();quit()});
editor.addEventListener('input',e=>{
  const input=e.target;
  if(!input.dataset.path||input.type==='file')return;
  const value=input.type==='checkbox'?input.checked:input.value;
  setPath(edit.value,input.dataset.path,value);
  if(edit.fresh&&edit.key==='work'&&input.dataset.path==='id')edit.customId=true;
  if(edit.fresh&&edit.key==='work'&&input.dataset.path==='title.en'&&!edit.customId){
    const proposed=value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    if(proposed)document.getElementById('field-id').value=edit.value.id=proposed;
  }
});
editor.addEventListener('change',async e=>{
  const el=e.target,file=el.files?.[0];if(!file)return;
  const path=el.dataset.path,context=edit;
  const ext=file.name.split('.').pop().toLowerCase();
  if(!fieldsAt(path).options.extensions.includes(ext)||!file.size||file.size>25*1024*1024){
    el.value=''; toast('请使用指定格式，文件需小于 25 MB。');return;
  }
  if(ext==='pdf'&&!(await file.slice(0,5).text()).startsWith('%PDF-')){
    el.value='';toast('无法识别此 PDF 文件');return;
  }
  if(context!==edit)return;
  const stem=file.name.slice(0,-ext.length-1).replace(/[^a-z0-9_-]+/gi,'-').slice(0,45)||'media';
  const url=`/data/${stem}-${crypto.randomUUID().slice(0,10)}.${ext}`;
  files[url]=file;blobs[url]=URL.createObjectURL(file);
  setPath(edit.value,path,url);
  form();toast('已选择文件，保存草稿后将保存在此浏览器');
});
function subaction(op,btn){
  const {path,i}=btn.dataset;
  if(op==='remove-file') setPath(edit.value,path,undefined);
  else {
    const entries=readPath(edit.value,path)||[];
    const index=Number(i),other=index+(op==='row-up'?-1:1);
    if(op==='add-row')entries.push(empty({...fieldsAt(path),list:false}));
    else if(op==='row-remove') entries.splice(index,1);
    else [entries[index],entries[other]]=[entries[other],entries[index]];
    setPath(edit.value,path,entries.length?entries:undefined);
  }
  form();
  if(op==='add-row'){
    const list=$(`[data-list="${path}"]`,editor);
    const last=$$('.subitem',list).at(-1);$('input,textarea',last)?.focus();
  }
}
async function changeList(op,i){
  const rows=docs[section].items,row=rows[i];
  if(op==='delete'){
    if(!await confirmAction(`要从草稿中删除「${row.title.zh}」吗？${section==='work'?'指向该作品的关联也将清除。':''}`,'删除'))return;
    rows.splice(i,1);if(section==='work')unlinkProject(row.id);
  } else if(op==='visibility')row.visible=row.visible===false;
  else {
    const j=i+(op==='up'?-1:1);
    [rows[i],rows[j]]=[rows[j],rows[i]];
  }
  await persist();paint();
}

function guide(){
  return `<div class="box help">
    <details open><summary>如何更新一件作品？</summary><p>从「作品管理」打开作品，填写中英文内容，上传图片或演示视频。点击「预览」检查效果，再点「保存草稿」。更换简历时，从「简历下载」上传一份可以公开的 PDF。</p></details>
    <details open><summary>如何让别人看到改动？</summary><p>点击「发布」，下载更新包并解压。通过页面提供的链接进入 GitHub 的 data 文件夹，拖入解压后的所有文件，确认提交到 main。等 <a href="${git}/actions" target="_blank" rel="noopener">GitHub Pages 构建</a> 完成，回这里刷新查看。也可以把更新包交给有仓库写入权限的 AI 发布。</p></details>
    <details><summary>怎么更新键帽、公路车和行李箱？</summary><p>在「首页物件」选择键帽或公路车，向下找到「相册照片」。用「添加」上传照片并填写中英文说明，箭头可以调整顺序。行李箱通过「漫游志 · 旅行网站」打开独立旅行站，直接在旅行站管理照片即可。</p></details>
    <details><summary>能直接发布吗？</summary><p>在装有 Python 3 和已登录 GitHub CLI 的电脑上，可以使用 ${outside(git+'/blob/main/README.md#local','本机版')}。从本机版开始编辑，保存草稿后点击「发布 → 确认发布」。网页版和本机版的草稿各自保存在当前浏览器中。</p></details>
    <details><summary>谁能修改我的网站？</summary><p>网页版的访问者只能在自己的浏览器里试改。只有通过 GitHub 权限验证的人才能更改线上网站。草稿存在本机，浏览器清理数据后会丢失。隐藏条目不会从公开仓库或历史版本移除信息。</p></details>
    <details><summary>Pages CMS 和 GitHub Pages 有何区别？</summary><p>表单读取 Pages CMS 的 .pages.yml 配置，GitHub Pages 负责发布网站。当前使用 GitHub 自己的提交页面，没有给第三方账户级权限。此处的草稿不会同步到托管版 Pages CMS。</p></details>
    <details><summary>如何绑定自己的域名？</summary><p>注册域名后，先在 GitHub 个人设置的 Pages 验证域名，再到仓库的 <a href="${git}/settings/pages" target="_blank" rel="noopener">Pages 设置</a> 保存域名、配置 DNS、启用 HTTPS。<a href="${git}/blob/main/DOMAIN.md" target="_blank" rel="noopener">查看详细记录和步骤</a>。</p></details>
    <details><summary>如何查看历史版本？</summary><p>在 <a href="${git}/commits/main/" target="_blank" rel="noopener">Git 提交记录</a> 中查看每次改动。恢复旧版时请核对历史内容和公开信息。</p></details>
  </div>`;
}
async function publish(){
  const changed=changes();
  if(!changed.length){
    notice('发布到网站','<p>当前浏览器没有待发布的改动。修改内容并保存草稿后，再来这里确认。</p>'+outside(home,'查看线上网站','pill'));
    return;
  }
  notice('检查更新','<p>正在核对线上版本…</p>');
  try{
    const current=await KL.load();
    for(const key of KL.sections){
      if(!changed.includes(key))docs[key]=clone(current[key]);
    }
    baseline=current;
    await persist();paint();
  }catch{
    notice('暂时无法核对线上版本',`<p>请检查网络后重试，或先下载草稿备份。</p>${action('publish','重新检查','history','pill')}${action('backup','下载草稿备份','download','pill')}`);return;
  }
  const changesNow=changes(),stale=conflicts();
  if(!changesNow.length){notice('已更新','<p>线上内容与这份草稿一致。</p>');return}
  const uploads=Object.keys(files);
  const summary=`<p>本次将更新 <strong>${changesNow.map(k=>names[k]).join('、')}</strong>${uploads.length?`，包含 ${uploads.length} 个新文件`:''}。</p>`;
  if(stale.length){
    notice('线上已有更新',`<p>${stale.map(k=>names[k]).join('、')} 在你编辑期间有了新版本。为避免覆盖，请先备份草稿并核对差异。</p>${action('backup','下载草稿备份','download','pill')}${action('discard','放弃冲突板块的草稿','','pill')}`);return;
  }
  if(localKey){
    notice('发布到 GitHub',`${summary}
      <p>将通过本机 GitHub CLI 提交到 <b>${repo}</b> 的 main 分支。网站文件和历史版本均会公开，请先核对简历和联系方式。</p>
      ${action('commit','确认发布','send','pill black')}
      ${action('backup','下载更新包','download','pill')}
      ${action('discard','放弃草稿，恢复线上版本','','link delete')}`);
    return;
  }
  notice('发布到 GitHub',`${summary}
    <ol><li>下载更新包并解压。</li><li>登录 GitHub，打开下方的上传页。将解压后的<strong>所有文件</strong>拖进去，不要上传 ZIP 或外层文件夹。</li><li>确认仓库为 <b>${repo}</b>，提交到 <b>main</b> 分支，点击「Commit changes」。</li></ol>
    <p class="muted">提交后文件和历史版本会公开。请确认简历及联系方式适合分享。等待 GitHub Pages 部署完成后，回到这里刷新。</p>
    ${action('backup','1　下载更新包','download','pill black')}
    ${outside(git+'/upload/main/data','2　打开 GitHub 上传页','pill')}
    ${action('publish','检查是否已上线','history','pill')}
    <p class="muted helper">已在电脑上使用 GitHub CLI？${outside(git+'/blob/main/README.md#local','本机版可直接提交')}。</p>
    ${action('discard','放弃草稿，恢复线上版本','','link delete')}`);
}
async function buildPackage(){
  const bundle={};
  for(const key of changes())bundle[key+'.json']=fflate.strToU8(JSON.stringify(docs[key],null,2)+'\n');
  for(const [url,file] of Object.entries(files))bundle[url.split('/').pop()]=new Uint8Array(await file.arrayBuffer());
  return fflate.zipSync(bundle,{level:0});
}
info.addEventListener('cancel',e=>{if(sending)e.preventDefault()});
async function sendCommit(){
  if(!localKey||sending||conflicts().length||!changes().length)return;
  sending=true;
  info.innerHTML='<div class="copy" role="status">正在提交到 GitHub，请稍候…</div>';
  try{
    const response=await fetch('/publish',{method:'POST',redirect:'error',credentials:'omit',
      headers:{'X-Studio-Key':localKey,'If-Match':head,'Content-Type':'application/zip'},body:await buildPackage()});
    if(!response.ok)throw Error(response.status);
    const id=await response.text();
    if(!/^[a-f0-9]{40}$/.test(id))throw Error();
    head=id;
    baseline=clone(docs);dirtyBase={};
    for(const url of Object.values(blobs))URL.revokeObjectURL(url);
    files={};blobs={};
    await persist();paint();
    notice('已提交到 GitHub',`<p>GitHub Pages 正在部署。完成后访问网站查看更新。</p>
      ${outside(git+'/actions','查看部署进度','pill black')}${outside(git+'/commit/'+head,'查看这次改动','pill')}${outside(publicSite,'打开个人网站','pill')}`);
  }catch(e){
    const reason=e.message==='413'?'更新包超过 32 MB，请改用网页上传。':'仓库可能已有更新，或本机登录已失效。请检查 GitHub 的提交记录，下载备份后重新启动本机版。';
    notice('未能确认发布',`<p>${reason}</p>${outside(git+'/commits/main/','查看提交记录','pill')}${action('backup','下载草稿备份','download','pill black')}`);
  }finally{sending=false}
}
async function packageDraft(btn){
  btn.disabled=true;
  try{
    const zip=await buildPackage();
    const a=document.createElement('a');
    a.download='Kingsley-update-'+new Date().toISOString().slice(0,10)+'.zip';
    const url=URL.createObjectURL(new Blob([zip],{type:'application/zip'}));
    a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    toast('更新包已生成，尚未提交到 GitHub');
  } catch {toast('打包失败，请检查浏览器可用空间后重试。')}
  finally{btn.disabled=false}
}
async function discard(){
  const keys=conflicts().length?conflicts():changes();
  if(await confirmAction('放弃本机的以下草稿并恢复线上版本？'+keys.map(k=>names[k]).join('、'),'确认放弃')){
    for(const k of keys)docs[k]=clone(baseline[k]);
    await persist();paint();
  }
}
function route(){
  section=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'overview';
  paint();window.scrollTo(0,0);
}
async function boot(){
  if(localKey){
    $('.crumb a').textContent='本机工作室';
    $('.identity').href=publicSite;
  }
  const [base,response]=await Promise.all([KL.load(),fetch('../.pages.yml',{cache:'no-cache'})]);
  if(!response.ok)throw Error('Schema unavailable');
  schema=jsyaml.load(await response.text());
  baseline=base;
  docs=clone(base);
  await restore();
  $$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  window.addEventListener('hashchange',route);
  route();
  document.body.dataset.ready='true';
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-do]');
    if(!btn||btn.disabled)return;
    const {do:op,key,slot}=btn.dataset;
    switch(op){
      case 'help': location.hash='help';break;
      case 'edit': openEditor(key,slot);break;
      case 'close': btn.closest('dialog').close();break;
      case 'quit': quit();break;
      case 'keep': keep();break;
      case 'add-row':case 'row-up':case 'row-down':case 'row-remove':case 'remove-file':subaction(op,btn);break;
      case 'up':case 'down':case 'visibility':case 'delete':changeList(op,Number(slot));break;
      case 'edit-preview': if(validate())showPreview();break;
      case 'preview':showPreview();break;
      case 'lang':case 'device':
        if(op==='lang')lang=key;else device=key;
        if(preview.open)showPreview();else paint();
        break;
      case 'publish': publish();break;
      case 'commit':sendCommit();break;
      case 'backup':packageDraft(btn);break;
      case 'discard':discard();break;
    }
  });
  window.addEventListener('beforeunload',e=>{
    if(sending||(edit&&!same(edit.initial,edit.value))||(!saved&&changes().length)){e.preventDefault();e.returnValue=true}
  });
}
boot().catch(err=>{
  console.error(err);
  view.innerHTML='<h2>无法载入网站内容</h2><p>请联网后刷新，或从 GitHub Pages 打开管理页。</p><br><a class="pill" href="./">重试</a>';
});

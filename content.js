// Both the website and the editor read these same six Pages CMS documents.
(() => {
  const sections = ['profile','work','experience','objects','resume','contact'];
  const base = new URL('.',document.currentScript.src);
  const clean = value => typeof value==='string' ? value.trim() : '';
  const pair = o => [clean(o?.en)||clean(o?.zh),clean(o?.zh)||clean(o?.en)];
  const list = xs => Array.isArray(xs) ? xs.filter(x=>x && typeof x==='object') : [];
  const visible = value => value && value.visible!==false;
  const link = url => {
    try { const u=new URL(url); return u.protocol==='https:' ? u.href : ''; }
    catch { return ''; }
  };
  const media = (src,ext,blobs) => {
    try {
      const u = new URL(src,base);
      if(u.origin!==base.origin || !/^\/(assets|data)\//.test(u.pathname) || !ext.test(u.pathname)) return '';
      return blobs?.[src] || u.pathname;
    } catch { return ''; }
  };
  async function read(section) {
    const response=await fetch(new URL('data/'+section+'.json',base),{cache:'no-cache'});
    if (!response.ok) throw new Error(section);
    return response.json();
  }
  async function load() {
    return Object.fromEntries(await Promise.all(sections.map(async s=>[s,await read(s)])));
  }
  function model({profile,work,experience,objects,resume,contact},blobs={}) {
    const image = s=>media(s,/\.(webp|png|jpe?g|avif|gif)$/i,blobs);
    const seen = new Set();
    const projects=list(work.items).filter(visible).map((p,i)=>{
      const id = /^[a-z0-9][a-z0-9-]*$/.test(p.id||'') ? p.id : 'project-'+i;
      if (seen.has(id)) return null;
      seen.add(id);
      const gallery=list(p.gallery).map(g=>({src:image(g.src),name:clean(g.name),alt:pair(g.alt)})).filter(x=>x.src);
      const links=list(p.links).map(l=>({url:link(l.url),name:pair(l.name)})).filter(x=>x.url);
      const copy=list(p.copy).map(pair);
      return {id,type:p.type==='research'?'research':'product',title:pair(p.title),subtitle:pair(p.subtitle),
        question:pair(p.question),copy:copy.length?copy:[['','']],caption:pair(p.caption),
        media:image(p.media)||gallery[0]?.src,video:media(p.video,/\.(mp4|webm)$/i,blobs),
        gallery:gallery.length?gallery:null,links:links.length?links:null};
    }).filter(Boolean);
    const cv = visible(resume) ? media(resume.file,/\.pdf$/i,blobs) : '';
    const props = [];
    for(const id of ['photo','travel','calculator','keys','cycling','resume','golf']){
      if (id==='resume') {
        if(cv) props.push({id,name:['Download résumé (PDF)','下载简历（PDF）']});
        continue;
      }
      const o=objects[id];
      if (!visible(o)) continue;
      const target = seen.has(o.target)||['#connect','#experience','#work','#atlas'].includes(o.target) ? o.target : '';
      const gallery=list(o.gallery).map(g=>({src:image(g.src),caption:pair(g.caption)})).filter(g=>g.src);
      props.push({id,name:pair(o.name),title:pair(o.title),note:pair(o.note),target,image:image(o.image),gallery,
        action:pair(o.action)[0]?pair(o.action):['View','查看']});
    }
    let zone=profile.timezone;
    try { new Intl.DateTimeFormat('en',{timeZone:zone}); } catch { zone='America/Vancouver'; }
    const conditions=list(contact.conditions).map(pair);
    return {
      name:[profile.first,profile.last].join(' '),first:clean(profile.first),last:clean(profile.last),
      fullName:pair(profile.fullName),city:pair(profile.city),greeting:pair(profile.greeting),zone,
      email:clean(contact.email),phone:clean(contact.phone),resume:cv,
      social:Object.fromEntries(['LinkedIn','GitHub'].map(k=>[k,link(contact[k])]).filter(x=>x[1])),
      objects:props,projects,
      experience:list(experience.items).filter(visible).map(row=>({title:pair(row.title),place:pair(row.place),
        role:pair(row.role),date:pair(row.date),detail:pair(row.detail),project:seen.has(row.project)?row.project:''})),
      conditions:conditions.length?conditions:[['Let’s connect.','保持联系。']]
    };
  }
  window.KL={load,model,sections,read};
})();

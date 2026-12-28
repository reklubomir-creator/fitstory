(() => {
  'use strict';
  const root=document.getElementById('blogPosts');
  if(!root)return;
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const showError=()=>root.replaceChildren(make('p','muted card blog-empty','Příspěvky se nepodařilo načíst. Zkus obnovit stránku.'));
  const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));
  fetch('./blog-posts.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Blog '+r.status);return r.json()}).then(posts=>{
    if(!Array.isArray(posts))throw Error('Blog formát');
    const items=posts.filter(p=>p&&validDate(p.date)&&typeof p.title==='string'&&Array.isArray(p.paragraphs)).sort((a,b)=>b.date.localeCompare(a.date));
    if(!items.length){root.replaceChildren(make('p','muted card blog-empty','Příspěvky přibudou postupně.'));return}
    root.replaceChildren(...items.map(p=>{
      const article=make('article','card blog-post'),meta=make('div','blog-meta'),time=make('time','',new Date(p.date+'T12:00:00').toLocaleDateString('cs-CZ',{day:'numeric',month:'long',year:'numeric'}));time.dateTime=p.date;meta.append(time);
      if(Array.isArray(p.platforms)&&p.platforms.length)meta.append(make('span','pill',p.platforms.map(String).join(' · ')));
      article.append(meta,make('h2','',p.title));p.paragraphs.filter(q=>typeof q==='string').forEach(q=>article.append(make('p','',q)));
      const photos=Array.isArray(p.photos)?p.photos.filter(x=>x&&typeof x.src==='string'&&/^blog-images\/[a-zA-Z0-9._/-]+$/.test(x.src)&&!x.src.includes('..')):[];
      if(photos.length){const gallery=make('div','blog-photos');photos.forEach(x=>{const f=make('figure'),img=make('img');img.src='./'+x.src;img.alt=String(x.alt||'Fotografie z příspěvku');img.loading='lazy';img.decoding='async';f.append(img);if(x.caption)f.append(make('figcaption','',String(x.caption)));gallery.append(f)});article.append(gallery)}
      return article;
    }));
  }).catch(showError);
  window.addEventListener('hashchange',()=>{if(location.hash==='#blog')document.querySelector('#nav button[data-page="blog"]')?.click()});
})();

/* Lubarek.cz – in-app voluntary support, v1.0. Shared local UI, no remote scripts. */
(() => {
  'use strict';
  if (document.documentElement.hasAttribute('data-lr-support-dialog')) return;
  document.documentElement.setAttribute('data-lr-support-dialog','');
  const PAGE = 'https://lubarek.cz/podpora.html';
  const DATA = 'https://lubarek.cz/support-data.json';
  const keys = new Set(['general','score','nanakup','finance','gipf','sobek','chytlva','amytis','kresleni','minutka','letovice','fit','mars']);
  const style = `
    :host{all:initial;color-scheme:light dark}
    *{box-sizing:border-box}
    dialog{border:1px solid #53677d;border-radius:20px;padding:0;color:#f6f7fb;background:#1a293c;width:min(420px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:min(720px,calc(100vh - 28px));max-height:min(720px,calc(100dvh - 28px));overflow:auto;overscroll-behavior:contain;box-shadow:0 20px 70px #070d18aa;font:15px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;scrollbar-width:thin;margin:auto;position:fixed;inset:0}
    dialog::backdrop{background:#07101bd1;backdrop-filter:blur(4px)}
    .content{padding:18px 20px 20px;text-align:center;position:relative}
    .close{position:absolute;right:9px;top:9px;display:grid;place-items:center;background:transparent;border:0;border-radius:10px;color:#c5d3e2;width:44px;height:44px;font:29px/1 system-ui;cursor:pointer}
    .close:hover,.close:focus-visible{background:#30465c;color:#fff}
    .heart{color:#f4bad2;border-radius:13px;width:42px;height:42px;background:#f4bad219;display:grid;place-items:center;margin:0 auto 7px;border:1px solid #f4bad23e}
    .heart svg{width:24px;height:24px;display:block}
    .name{color:#f4d378;font-weight:720;font-size:13px;margin:0}
    h2{color:#f7f5eb;font:800 clamp(21px,5vw,25px)/1.15 system-ui;margin:4px 12px 9px;letter-spacing:-.03em}
    p{margin:0 0 10px}.intro{color:#c3d0dd;font-size:14px;max-width:335px;margin-inline:auto}
    .qr{display:block;width:min(184px,100%);height:auto;aspect-ratio:1;margin:13px auto 5px;background:#fff;border-radius:9px;image-rendering:pixelated}
    .caption{color:#f4d378;font-weight:750;font-size:13px;margin:0 0 11px}
    .details{border:1px solid #43566c;border-radius:12px;overflow:hidden;text-align:left;background:#101c2c75}
    .row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px}.row+.row{border-top:1px solid #43566c}
    .label{display:block;color:#a9bacd;font-size:11px}.value{font-size:14px;font-weight:750;display:block;color:#f7f5eb;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
    button.copy,.retry{background:#2c4056;border:1px solid #4f657c;color:#f6f7fb;border-radius:8px;padding:8px 10px;min-height:36px;font:650 12px/1.3 system-ui;cursor:pointer;flex:none}
    button:focus-visible,a:focus-visible{outline:2px solid #f4d378;outline-offset:2px}
    .status{font-size:12px;min-height:15px;color:#f4d378;margin:5px 0 6px}
    .note{font-size:12px;color:#bfcecb;line-height:1.45;margin:8px 0 0}
    .thanks{color:#d5e0ed;font-size:13px;margin:9px 0 0}.error{color:#e8c6ba;font-size:13px}.fallback{display:block;color:#f4d378;margin-top:8px;font-size:13px;text-decoration:underline}
    .pay[hidden],.retry[hidden],.fallback[hidden]{display:none!important}
    @media(max-width:350px){.content{padding-inline:13px}h2{font-size:21px}.row{padding-inline:7px}.value{font-size:13px}button.copy{padding-inline:7px}}
    @media(max-height:500px) and (orientation:landscape){dialog{width:min(610px,calc(100vw - 24px));max-height:calc(100dvh - 18px)}.content{padding:12px 17px}.heart{display:none}.intro{max-width:480px;margin-bottom:8px}.pay:not([hidden]){display:grid;grid-template-columns:175px 1fr;gap:3px 15px;align-items:center}.qr{width:min(165px,100%);margin:0 auto}.caption{grid-column:1;align-self:start;margin:0}.details{grid-column:2;grid-row:1/3;align-self:center}.status{grid-column:1/-1;margin:2px 0}.note,.thanks{margin-top:5px}}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
  `;
  let host, dialog, shadow, activeKey, sourceLink, generation = 0;
  const safe = (v,max) => typeof v==='string' && v.length>0 && v.length<=max;
  function ensure() {
    if (dialog) return;
    host=document.createElement('div');host.setAttribute('data-lr-support-host','');
    shadow=host.attachShadow({mode:'open'});
    const css=document.createElement('style');css.textContent=style;
    dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','lr-support-heading');
    dialog.innerHTML=`<div class="content"><button type="button" class="close" aria-label="Zavřít podporu">×</button><span class="heart" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 8.6c0 3.8-4.1 7.1-8.8 10.3C7.3 15.7 3.2 12.4 3.2 8.6a5.1 5.1 0 0 1 8.8-3.5 5.1 5.1 0 0 1 8.8 3.5Z"/></svg></span><p class="name"></p><h2 id="lr-support-heading"></h2><p class="intro"></p><div class="pay" hidden><img class="qr" width="328" height="328" alt="QR platba, částku zvolíš sám"><p class="caption">QR platba · libovolná částka</p><div class="details"><div class="row"><div><span class="label">Číslo účtu</span><strong class="value account"></strong></div><button type="button" class="copy" data-copy="account" aria-label="Zkopírovat číslo účtu">Kopírovat</button></div><div class="row"><div><span class="label">Zpráva pro příjemce</span><strong class="value message"></strong></div><button type="button" class="copy" data-copy="message" aria-label="Zkopírovat zprávu pro příjemce">Kopírovat</button></div></div></div><p class="status" role="status" aria-live="polite"></p><button class="retry" type="button" hidden>Zkusit znovu</button><a class="fallback" target="_blank" rel="noopener noreferrer" hidden>Otevřít stránku podpory</a><p class="note">Příspěvek je zcela dobrovolný. Aplikace zůstávají zdarma a podpora neodemyká žádné funkce.</p><p class="thanks">Díky, že moje projekty používáš! <strong>Lubomír Rek</strong></p></div>`;
    shadow.append(css,dialog);
    document.body.append(host);
    const get=s=>dialog.querySelector(s);
    get('.close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{generation++; if(sourceLink?.isConnected)sourceLink.focus({preventScroll:true});});
    get('.retry').addEventListener('click',()=>load(activeKey));
    for (const button of dialog.querySelectorAll('.copy')) button.addEventListener('click',async()=>{
      const value=get('.'+button.dataset.copy).textContent;
      try{await navigator.clipboard.writeText(value);get('.status').textContent='Zkopírováno.'}
      catch{get('.status').textContent='Údaj označ a zkopíruj ručně.'}
    });
  }
  async function load(key) {
    const run=++generation, get=s=>dialog.querySelector(s);
    get('.pay').hidden=true;get('.retry').hidden=true;get('.fallback').hidden=true;
    get('.status').textContent='Načítám QR platbu…';
    try {
      const response=await fetch(DATA,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!response.ok)throw Error('HTTP');
      const data=await response.json(), app=data?.apps?.[key];
      if(data?.schema!==1||!/^\d{1,6}-\d{2,10}\/\d{4}$|^\d{2,10}\/\d{4}$/.test(data.account)||!app||!safe(app.name,80)||!safe(app.message,80)||!safe(app.qr,20000)||!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(app.qr))throw Error('data');
      if(run!==generation||!dialog.open)return;
      get('.name').textContent=app.name;get('.account').textContent=data.account;get('.message').textContent=app.message;
      get('.qr').src=app.qr;get('.pay').hidden=false;get('.status').textContent='';
    } catch {if(run!==generation||!dialog.open)return;get('.status').textContent='QR platbu se nepodařilo načíst. Zkontroluj připojení.';get('.retry').hidden=false;get('.fallback').hidden=false;}
  }
  function open(key,link) {
    ensure();activeKey=key;sourceLink=link;
    const get=s=>dialog.querySelector(s);
    get('.name').textContent=key==='score'?'Score':'Lubarek.cz';
    get('h2').textContent=key==='score'?'Podpořit provoz aplikace':'Podpořit vývoj';
    get('.intro').textContent=key==='score'?'Score jsem vytvořil pro radost a pohodlnější hraní deskovek. Pokud ti slouží, můžeš přispět na jeho provoz a údržbu.':'Aplikace vytvářím ve volném čase. Pokud ti pomáhá nebo dělá radost, můžeš dobrovolně přispět na vývoj a provoz.';
    get('.fallback').href=PAGE+'?app='+encodeURIComponent(key);
    if(!dialog.open)dialog.showModal();get('.close').focus({preventScroll:true});load(key);
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const anchor=e.composedPath().find(el=>el instanceof HTMLAnchorElement);
    if(!anchor)return;
    let url;try{url=new URL(anchor.href,location.href)}catch{return}
    if(url.origin!=='https://lubarek.cz'||url.pathname!=='/podpora.html')return;
    const key=url.searchParams.get('app')||'general';if(!keys.has(key))return;
    e.preventDefault();e.stopImmediatePropagation();open(key,anchor);
  },true);
})();

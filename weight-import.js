/* RADAR HUBEŇOUR 0.4.43: explicit staged transfer from Radar 2027. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports){module.exports=api;return;}
  api.install(root);
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  function parseHash(hash){
    if(typeof hash!=='string'||!hash.startsWith('#weight-import?'))return null;
    const params=new URLSearchParams(hash.slice('#weight-import?'.length));
    if([...params.keys()].length!==2||params.getAll('date').length!==1||params.getAll('kg').length!==1)return null;
    const date=params.get('date'), raw=params.get('kg');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!/^\d{2,3}(?:\.\d)?$/.test(raw||''))return null;
    const stamp=Date.parse(date+'T12:00:00Z'),kg=Number(raw);
    if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==date||kg<30||kg>350)return null;
    return {date,kg};
  }
  function install(win){
    const doc=win.document, form=doc.getElementById('weightForm'), cloudStatus=doc.getElementById('cloudStatus');
    if(!form||!cloudStatus||typeof win.radarAdminSetOwner!=='function')return;
    let pending=null,owner=false,staged=false, guestNotice=null, weightNotice=null;
    const dateField=form.elements.date,kgField=form.elements.kg;
    const original=win.radarAdminSetOwner;
    function openPage(page){
      const b=doc.querySelector('#nav button[data-page="'+page+'"]')||doc.querySelector('button[data-page="'+page+'"]');
      if(b)b.click();
    }
    function makeNotice(anchor,before){
      const p=doc.createElement('div');p.className='card';p.style.margin='12px 0';p.setAttribute('role','status');
      before?anchor.before(p):anchor.after(p);return p;
    }
    function cancel(){
      if(staged&&pending&&dateField.value===pending.date&&Number(kgField.value)===pending.kg)kgField.value='';
      pending=null;staged=false;
      guestNotice?.remove();guestNotice=null;
      weightNotice?.remove();weightNotice=null;
    }
    function notice(p,text){
      const line=doc.createElement('p');line.textContent=text;
      const button=doc.createElement('button');button.type='button';button.className='secondary';
      button.textContent='Zrušit přenos';button.addEventListener('click',cancel);
      p.replaceChildren(line,button);
    }
    function present(){
      if(!pending)return;
      if(!owner){
        if(staged&&dateField.value===pending.date&&Number(kgField.value)===pending.kg)kgField.value='';
        staged=false;weightNotice?.remove();weightNotice=null;
        if(!guestNotice)guestNotice=makeNotice(cloudStatus,false);
        notice(guestNotice,'Radar 2027 připravil záznam váhy. Přihlas se jako vlastník Hubeňoura a záznam poté zkontroluj.');
        openPage('data');
        return;
      }
      guestNotice?.remove();guestNotice=null;
      if(staged)return;
      openPage('weight');
      dateField.value=pending.date;kgField.value=String(pending.kg);
      if(!weightNotice)weightNotice=makeNotice(form,true);
      notice(weightNotice,'Přenos z Radar 2027. Zkontroluj datum a váhu. Po stisknutí „Uložit váhu“ a potvrzení se záznam synchronizuje do Hubeňoura a zobrazí se v jeho veřejném přehledu. Zatím nebylo nic uloženo.');
      staged=true;
    }
    win.radarAdminSetOwner=function(isOwner){
      const result=original.apply(this,arguments);
      owner=!!isOwner;present();return result;
    };
    function capture(){
      if(!win.location.hash.startsWith('#weight-import'))return;
      win.radarWeightImportVisit=true;
      // A new fragment in an already measured public tab starts a fresh, unmeasured document.
      if(win.radarPublicAnalyticsStarted){win.location.reload();return;}
      const draft=parseHash(win.location.hash);
      win.history.replaceState(null,'',win.location.pathname+win.location.search);
      if(!draft)return;
      cancel();pending=draft;
      if(!doc.body.classList.contains('auth-pending')){
        present();
      }
    }
    form.addEventListener('submit',function(event){
      if(!pending||!staged||!owner)return;
      if(!win.confirm('Potvrzuješ uložení této váhy a její zveřejnění v přehledu Hubeňour?')){
        event.preventDefault();event.stopImmediatePropagation();return;
      }
      // The existing form handler validates, confirms a same-date replacement, and saves.
      // Only clear our draft if that handler cleared the kg field after accepting the record.
      Promise.resolve().then(function(){
        if(kgField.value!=='')return;
        pending=null;staged=false;
        if(weightNotice){
          weightNotice.textContent='Záznam byl předán stávajícímu ukládání Hubeňoura. Potvrzení synchronizace a zveřejnění najdeš v administraci.';
        }
      });
    },true);
    win.addEventListener('hashchange',capture);
    capture();
  }
  return {parseHash,install};
});

const assert=require('node:assert/strict');
const {parseHash,install}=require('./weight-import.js');
const cases=[
["#weight-import?date=2026-12-30&kg=126.8",{date:"2026-12-30",kg:126.8}],
["#weight-import?date=2028-02-29&kg=99",{date:"2028-02-29",kg:99}],
["#weight-import?date=2026-02-29&kg=126.8",null],
["#weight-import?date=2026-12-31&kg=351",null],
["#weight-import?date=2026-12-31&kg=29.9",null],
["#weight-import?date=2026-12-31&kg=126.87",null],
["#weight-import?date=2026-12-31&kg=126.8&kg=127",null],
["#weight-import?date=2026-12-31&kg=126.8&other=abc",null],
["#weight-import?date=2026-12-31&kg=1e2",null],
["#blog",null]];
for(const [input,expected] of cases)assert.deepEqual(parseHash(input),expected);
function fixture(hash){
  const flags=new Set(['guest','auth-pending']),listeners={},formListeners={},notices=[];
  const form={elements:{date:{value:'2027-01-01'},kg:{value:''}},before(n){notices.push(n)},addEventListener(key,fn){formListeners[key]=fn}};
  const cloudStatus={after(n){notices.push(n)}};let shown='',reloaded=0,confirm=false,saveCalls=0;
  const win={
   document:{getElementById:id=>id==='weightForm'?form:cloudStatus,querySelector(sel){return {click(){shown=sel.includes('weight')?'weight':'data'}}},body:{classList:{contains:k=>flags.has(k)}},createElement(){return {style:{},remove(){this.removed=true},setAttribute(){},addEventListener(k,fn){this[k]=fn},replaceChildren(...a){this.children=a}}}},
   radarAdminSetOwner(x){flags.delete('auth-pending');if(x)flags.delete('guest');else flags.add('guest')},
   location:{hash,pathname:'/',search:'',reload(){reloaded++}},history:{replaceState(){win.location.hash=''}},
   addEventListener(k,fn){listeners[k]=fn},confirm(){return confirm},
  };
  return {win,form,notices,get shown(){return shown},get reloaded(){return reloaded},set confirmation(v){confirm=v},submit(){let prevented=false;formListeners.submit({preventDefault(){prevented=true},stopImmediatePropagation(){}});if(!prevented){saveCalls++;form.elements.kg.value=''}return prevented},get saveCalls(){return saveCalls}};
}
(async()=>{
  const f=fixture(cases[0][0]);install(f.win);
  assert.equal(f.win.location.hash,'');assert.equal(f.win.radarWeightImportVisit,true);
  assert.equal(f.form.elements.kg.value,'');assert.equal(f.saveCalls,0);
  f.win.radarAdminSetOwner(false);assert.equal(f.shown,'data');assert.equal(f.form.elements.kg.value,'');
  f.win.radarAdminSetOwner(true);assert.equal(f.shown,'weight');assert.equal(f.form.elements.date.value,'2026-12-30');assert.equal(f.form.elements.kg.value,'126.8');assert.equal(f.saveCalls,0);
  assert.equal(f.submit(),true);assert.equal(f.saveCalls,0);assert.equal(f.form.elements.kg.value,'126.8');
  f.confirmation=true;assert.equal(f.submit(),false);await Promise.resolve();assert.equal(f.saveCalls,1);assert.equal(f.form.elements.kg.value,'');
  const g=fixture(cases[0][0]);install(g.win);g.win.radarAdminSetOwner(true);g.notices.at(-1).children[1].click();assert.equal(g.form.elements.kg.value,'');assert.equal(g.saveCalls,0);
  const h=fixture(cases[2][0]);install(h.win);h.win.radarAdminSetOwner(true);assert.equal(h.form.elements.kg.value,'');assert.equal(h.win.radarWeightImportVisit,true);
  const i=fixture(cases[0][0]);i.win.radarPublicAnalyticsStarted=true;install(i.win);assert.equal(i.reloaded,1);assert.equal(i.form.elements.kg.value,'');
  console.log('10 parse and 4 staged-transfer scenarios passed');
})().catch(err=>{console.error(err);process.exitCode=1});

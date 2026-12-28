const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../analytics.js'),'utf8');
function setup({guest=true,pending=false,eligible=true,host='fit.lubarek.cz',hash='#blog',search='',gpc=false,dnt='0'}={}){
 const appended=[],window={radarPublicAnalyticsEligible:eligible};
 const flags=new Set([...(guest?['guest']:[]),...(pending?['auth-pending']:[])]);
 const document={body:{classList:{contains:x=>flags.has(x)}},head:{appendChild:x=>appended.push(x)},createElement(){return {setAttribute(k,v){this[k]=v}}}};
 const sandbox={window,document,location:{hostname:host,pathname:'/',hash,search},navigator:{globalPrivacyControl:gpc,doNotTrack:dnt},URLSearchParams};
 vm.runInNewContext(source,sandbox);return {window,flags,appended};
}
test('one cookieless beacon on confirmed anonymous page, no SPA tracking',()=>{
 const h=setup();h.window.radarStartPublicAnalytics();assert.equal(h.appended.length,1);assert.equal(h.appended[0].src,'https://static.cloudflareinsights.com/beacon.min.js');assert.equal(JSON.parse(h.appended[0]['data-cf-beacon']).spa,false);
});
test('wait for initial auth resolution; skip owner, auth URLs, development and opt-outs',()=>{
 const late=setup({eligible:false,pending:true});assert.equal(late.appended.length,0);late.window.radarPublicAnalyticsEligible=true;late.flags.delete('auth-pending');late.window.radarStartPublicAnalytics();assert.equal(late.appended.length,1);
 for(const c of [{guest:false},{pending:true},{eligible:false},{host:'example.test'},{hash:'#settings'},{search:'?access_token=secret'},{search:'?code=secret'},{gpc:true},{dnt:'1'}])assert.equal(setup(c).appended.length,0,JSON.stringify(c));
});
test('GA tracking removed, disclosure and historic dashboard retained; owner reload before private handling',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
 const cloud=fs.readFileSync(require.resolve('../cloud-sync.js'),'utf8');
 assert.doesNotMatch(html,/id="analyticsConsent"|id="gaConnect"/);
 assert.doesNotMatch(source,/gtag|localStorage|sessionStorage|document\.cookie/);
 assert.match(html,/Soukromí a návštěvnost/);assert.match(html,/Historické statistiky Google Analytics/);
 assert.match(cloud,/if\(u\?\.uid===OWNER_UID&&window\.radarPublicAnalyticsStarted\)\{window\.location\.reload\(\);return\}/);
 assert.ok(cloud.indexOf('window.location.reload();return')<cloud.indexOf('window.radarAdminSetOwner?.(true)'));
 assert.match(cloud,/const publicInitialVisit=initialAnalyticsAuth&&!u;/);
});

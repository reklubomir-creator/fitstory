const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
test('accessible support link opens an in-app dialog with a private-referrer fallback',()=>{
 const header=html.match(/<header>[\s\S]*?<\/header>/)?.[0];
 const links=[...header.matchAll(/<a\b[^>]*class="brand-support"[^>]*>[\s\S]*?<\/a>/g)];
 assert.equal(links.length,1);
 const link=links[0][0];
 assert.match(link,/href="https:\/\/lubarek\.cz\/podpora\.html\?app=fit"/);
 assert.match(link,/target="_blank" rel="noopener noreferrer"/);
 assert.match(link,/aria-label="Podpořit vývoj"/);
 assert.match(link,/title="Podpořit vývoj"/);
 assert.match(link,/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
 assert.doesNotMatch(link,/data-page=|onclick=|<script/);
 assert.doesNotMatch(html,/SPD\*|CZ5963630000007756470135|7756470135\/6363|api\.qrserver\.com/);
 assert.match(html,/RADAR HUBEŇOUR 0\.4\.45 ·/);
 assert.match(html,/\.brand-support\{[^}]*width:44px;height:44px/);
});

test('support script is local and requests donation data only when its link is activated',()=>{
 const script=fs.readFileSync(require.resolve('../support-dialog.js'),'utf8');
 assert.match(html,/<script src="support-dialog\.js\?v=0\.4\.45" defer><\/script>/);
 assert.match(script,/const DATA = 'https:\/\/lubarek\.cz\/support-data\.json'/);
 assert.match(script,/async function load\(key\)/);
 assert.match(script,/fetch\(DATA,\{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'\}\)/);
 assert.match(script,/e\.preventDefault\(\);e\.stopImmediatePropagation\(\);open\(key,anchor\);/);
 assert.match(script,/dialog\.showModal\(\)/);
 assert.match(script,/host\.attachShadow\(\{mode:'open'\}\)/);
 assert.doesNotMatch(script,/localStorage|sessionStorage|document\.cookie|SPD\*|api\.qrserver\.com|<script/);
});

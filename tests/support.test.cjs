const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
test('unobtrusive accessible support link opens a separate private-referrer tab',()=>{
 const header=html.match(/<header>[\s\S]*?<\/header>/)?.[0];
 const links=[...header.matchAll(/<a\b[^>]*class="brand-support"[^>]*>[\s\S]*?<\/a>/g)];
 assert.equal(links.length,1);
 const link=links[0][0];
 assert.match(link,/href="https:\/\/lubarek\.cz\/podpora\.html\?app=fit"/);
 assert.match(link,/target="_blank" rel="noopener noreferrer"/);
 assert.match(link,/aria-label="Podpořit vývoj \(otevře se na nové kartě\)"/);
 assert.match(link,/title="Podpořit vývoj"/);
 assert.match(link,/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
 assert.doesNotMatch(link,/data-page=|onclick=|<script/);
 assert.doesNotMatch(html,/SPD\*|CZ5963630000007756470135|7756470135\/6363|api\.qrserver\.com/);
 assert.match(html,/RADAR HUBEŇOUR 0\.4\.44 ·/);
 assert.match(html,/\.brand-support\{[^}]*width:44px;height:44px/);
});

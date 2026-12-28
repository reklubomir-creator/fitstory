const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const rootDir=path.join(__dirname,'..');
function makeNode(tag){return {tag,className:'',textContent:'',children:[],append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items}}}
async function renderPosts(posts,ok=true){
 const root=makeNode('div'), window={addEventListener(){}};
 const env={document:{getElementById:()=>root,createElement:makeNode},window,fetch:async()=>({ok,status:ok?200:500,json:async()=>posts})};
 vm.runInNewContext(fs.readFileSync(path.join(rootDir,'blog.js'),'utf8'),env);
 await new Promise(resolve=>setImmediate(resolve));return root;
}
test('guest Blog visible, tab whitelists and direct link configured',()=>{
 const html=fs.readFileSync(path.join(rootDir,'index.html'),'utf8');
 assert.match(html,/data-page="blog">Blog<\/button>/);
 assert.match(html,/:not\(#labs\):not\(#blog\)/);
 assert.match(html,/:not\(\[data-page="labs"\]\):not\(\[data-page="blog"\]\)/);
 assert.equal((html.match(/\['overview','weight','data','strava','body','labs','blog'\]/g)||[]).length,3);
 assert.match(html,/location.hash==='#blog'\?'blog'/);
});
test('public posts sort by date with safe text rendering and local images',async()=>{
 const posts=[{date:'2026-10-27',title:'Old',paragraphs:['Old text']},{date:'2026-12-27',title:'<b>New</b>',paragraphs:['<script>untrusted</script>'],photos:[{src:'blog-images/a.jpg',alt:'Safe'},{src:'https://example.com/image.jpg'},{src:'blog-images/../private.jpg'}]}];
 const root=await renderPosts(posts);
 assert.equal(root.children.length,2);
 const newer=root.children[0];assert.equal(newer.children[1].textContent,'<b>New</b>');assert.equal(newer.children[2].textContent,'<script>untrusted</script>');
 assert.equal(newer.children[3].children.length,1);assert.equal(newer.children[3].children[0].children[0].src,'./blog-images/a.jpg');
 assert.equal(root.children[1].children[1].textContent,'Old');
});
test('empty blog and fetch error are handled',async()=>{
 assert.match((await renderPosts([])).children[0].textContent,/Příspěvky přibudou/);
 assert.match((await renderPosts([],false)).children[0].textContent,/nepodařilo načíst/);
});

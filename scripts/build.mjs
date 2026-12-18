import { readdir, readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { parse } from 'parse5';
const files=(await readdir('.')).filter(f=>f.endsWith('.html'));
await rm('dist',{recursive:true,force:true}); await mkdir('dist');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const items=[];
for(const file of files){
 const html=await readFile(file,'utf8'), tree=parse(html); const nodes=[];
 function walk(n){nodes.push(n); for(const c of n.childNodes||[])walk(c)} walk(tree);
 const attr=(n,k)=>n?.attrs?.find(a=>a.name===k)?.value;
 const title=nodes.find(n=>n.tagName==='title')?.childNodes?.[0]?.value;
 const meta=n=>attr(nodes.find(x=>x.tagName==='meta'&&attr(x,'name')===n),'content')||'';
 if(!title||!meta('description'))throw Error(`${file}: title と description が必要です`);
 let dates=[]; try{dates=execFileSync('git',['log','--follow','--format=%cs','--',file],{encoding:'utf8'}).trim().split('\n').filter(Boolean)}catch{}
 items.push({file,title,description:meta('description'),tags:meta('keywords').split(/[,、]/).map(x=>x.trim()).filter(Boolean),created:dates.at(-1)||'',updated:dates[0]||''});
 await cp(file,`dist/${file}`);
}
items.sort((a,b)=>b.created.localeCompare(a.created)||a.file.localeCompare(b.file));
const cards=items.map(i=>`<article data-created="${i.created}" data-updated="${i.updated}"><h2><a href="./${encodeURIComponent(i.file)}">${escape(i.title)}</a></h2><p>${escape(i.description)}</p><p>${i.tags.map(t=>`<button class="tag" type="button">${escape(t)}</button>`).join(' ')} <small>作成 ${i.created||'未記録'} / 更新 ${i.updated||'未記録'}</small></p></article>`).join('\n');
await writeFile('dist/index.html',`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>xtetsuji/tools</title><link href="./pagefind/pagefind-ui.css" rel="stylesheet"><style>body{font-family:system-ui,sans-serif;background:#f6f5ef;color:#222;max-width:900px;margin:auto;padding:2rem}h1{font-size:clamp(2rem,6vw,4rem);margin-bottom:0}header{border-bottom:2px solid #222;padding-bottom:1rem}article{background:white;border:1px solid #ddd;border-radius:12px;padding:1rem 1.4rem;margin:1rem 0}a{color:#075d61}.tag{border:0;border-radius:2rem;background:#dcefeb;padding:.3rem .7rem;cursor:pointer}small{color:#666}select{padding:.5rem}</style></head><body><header><p>道具箱 / TOOLBOX</p><h1>xtetsuji/tools</h1><p>小さな道具と、知識と、実験の置き場所。</p><a href="https://github.com/xtetsuji/tools">GitHub ↗</a></header><main><h2>探す</h2><div id="search"></div><h2>コンテンツ</h2><label>並び順 <select id="sort"><option value="created">新着順</option><option value="updated">更新順</option></select></label><div id="items">${cards}</div></main><script src="./pagefind/pagefind-ui.js"></script><script>new PagefindUI({element:'#search',showSubResults:true});const list=document.querySelector('#items');document.querySelector('#sort').onchange=e=>[...list.children].sort((a,b)=>b.dataset[e.target.value].localeCompare(a.dataset[e.target.value])).forEach(x=>list.append(x));document.querySelectorAll('.tag').forEach(b=>b.onclick=()=>{const q=document.querySelector('.pagefind-ui__search-input');q.value=b.textContent;q.dispatchEvent(new Event('input',{bubbles:true}));q.focus()});</script></body></html>`);
await writeFile('dist/manifest.json',JSON.stringify(items,null,2));

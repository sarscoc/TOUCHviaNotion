import {readFile,writeFile} from 'node:fs/promises';
const token=process.env.NOTION_TOKEN;if(!token)throw Error('NOTION_TOKEN missing');
const read=async p=>JSON.parse(await readFile(p,'utf8'));
async function notion(p){const r=await fetch('https://api.notion.com/v1'+p,{headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Notion '+r.status);return r.json()}
const target='archive/intro-data.json';let data={};try{data=await read(target)}catch{}
function value(p){if(p.type==='rich_text'||p.type==='title'){const v=p[p.type];return (Array.isArray(v)?v:[v]).map(x=>x?.plain_text??x?.text?.content??'').join('')}if(p.type==='formula')return String(p.formula?.[p.formula.type]??'');if(p.type==='rollup'&&p.rollup?.type==='array')return p.rollup.array.map(value).join('\n');throw Error('Unsupported intro type '+p.type)}
let ok=0;
for(const path of await read('characters/index.json')){try{
 const c=await read('characters/'+path),id=String(c.page||'').split(/[?#]/)[0].replace(/\/$/,'').replaceAll('-','').match(/[a-f0-9]{32}$/i)?.[0];if(!id)throw Error('Missing Notion page ID');
 const page=await notion('/pages/'+id),p=Object.entries(page.properties||{}).find(([k])=>k.normalize('NFKC').trim()==='イントロ')?.[1];
 if(!p){console.warn('FILE '+c.id+': イントロ not found; available: '+Object.keys(page.properties||{}).join(', '));continue}
 let intro=value(p);
 if(p.type==='rich_text'||p.type==='title'){let cursor;const parts=[];do{const r=await notion('/pages/'+page.id+'/properties/'+encodeURIComponent(p.id)+'?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));if(r.object!=='list'){parts.push(value(r));break}for(const item of r.results||[])parts.push(value(item));cursor=r.has_more?r.next_cursor:null}while(cursor);intro=parts.join('')}
 data[c.id]=intro;ok++;console.log('FILE '+c.id+': イントロ '+p.type+' / '+intro.length+' chars');
}catch(e){console.warn(path+': '+e.message)}}
if(!ok)throw Error('No イントロ properties retrieved');
await writeFile(target,JSON.stringify(data,null,2)+'\n');

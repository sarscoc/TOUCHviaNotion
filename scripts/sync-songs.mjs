import {readFile,writeFile} from 'node:fs/promises';
const token=process.env.NOTION_TOKEN;if(!token)throw Error('NOTION_TOKEN missing');
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const target='archive/song-data.json';let songs={};try{songs=await read(target)}catch{}
let ok=0;
for(const path of await read('characters/index.json'))try{
 const c=await read('characters/'+path),id=String(c.page||'').split(/[?#]/)[0].replace(/\/$/,'').replaceAll('-','').match(/[a-f0-9]{32}$/i)?.[0];if(!id)continue;
 const r=await fetch('https://api.notion.com/v1/pages/'+id,{headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Notion '+r.status);
 const page=await r.json(),p=Object.entries(page.properties||{}).find(([k])=>k.normalize('NFKC').replace(/[\s\p{Cf}]/gu,'').includes('イメソン'))?.[1];
 if(!p){console.warn('FILE '+c.id+': イメソン not found; properties: '+Object.entries(page.properties||{}).map(([k,v])=>k+' ('+v.type+')').join(', '));continue}
 const x=p[p.type];let values=p.type==='url'?[x]:p.type==='rich_text'||p.type==='title'?x.flatMap(v=>[v.href,v.text?.link?.url,v.plain_text]):p.type==='formula'?[x?.string]:[];
 const urls=values.flatMap(v=>String(v||'').match(/https:\/\/[^\s<>]+/g)||[]);let song='';for(const v of urls){try{const u=new URL(v);if(u.protocol==='https:'){song=u.href;break}}catch{}}
 songs[c.id]=song;ok++;console.log('FILE '+c.id+': '+(song?'song URL found':'empty'))
}catch(e){console.warn(path+': '+e.message)}
if(!ok)throw Error('No イメソン properties found');await writeFile(target,JSON.stringify(songs,null,2)+'\n');

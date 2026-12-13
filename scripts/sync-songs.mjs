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
 let parts=p[p.type];if(p.type==='rich_text'||p.type==='title'){const all=[];let cursor;do{const q=await fetch('https://api.notion.com/v1/pages/'+page.id+'/properties/'+encodeURIComponent(p.id)+'?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''),{headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11'},signal:AbortSignal.timeout(20000)});if(!q.ok)throw Error('Notion property '+q.status);const v=await q.json();if(v.object!=='list'){all.push(...(Array.isArray(v[p.type])?v[p.type]:[v[p.type]]));break}for(const item of v.results||[])all.push(...(Array.isArray(item[p.type])?item[p.type]:[item[p.type]]));cursor=v.has_more?v.next_cursor:null}while(cursor);parts=all}
 const values=p.type==='url'?[parts]:p.type==='rich_text'||p.type==='title'?(parts||[]).flatMap(v=>[v?.href,v?.text?.link?.url,v?.plain_text??v?.text?.content]):p.type==='formula'?[parts?.string]:[];
 const urls=values.flatMap(v=>String(v||'').match(/https:\/\/[^\s<>]+/g)||[]);const tracks=[],seen=new Set();for(const v of urls){try{const u=new URL(v);if(u.protocol!=='https:')continue;const h=u.hostname.toLowerCase();const video=h==='youtu.be'?u.pathname.split('/')[1]:['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com'].includes(h)?u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]:null;const key=/^[A-Za-z0-9_-]{11}$/.test(video||'')?'youtube:'+video:u.href;if(seen.has(key))continue;seen.add(key);let title='';if(key.startsWith('youtube:'))try{const r=await fetch('https://www.youtube.com/oembed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+video)+'&format=json',{signal:AbortSignal.timeout(8000)});if(r.ok)title=(await r.json()).title||''}catch{}tracks.push({url:u.href,title})}catch{}}
 songs[c.id]=tracks;ok++;console.log('FILE '+c.id+': '+tracks.length+' songs');
}catch(e){console.warn(path+': '+e.message)}
if(!ok)throw Error('No イメソン properties found');await writeFile(target,JSON.stringify(songs,null,2)+'\n');

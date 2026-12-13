import {readFile,writeFile,mkdir} from 'node:fs/promises';
const token=process.env.NOTION_TOKEN;if(!token)throw Error('NOTION_TOKEN missing');
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const canon=s=>String(s||'').replaceAll('-','').toLowerCase();
const title=p=>Object.values(p.properties||{}).find(v=>v.type==='title')?.title?.map(v=>v.plain_text??v.text?.content??'').join('')||'';
let last=0;
async function notion(path){for(let i=0;i<5;i++){await new Promise(r=>setTimeout(r,Math.max(0,360-(Date.now()-last))));last=Date.now();const r=await fetch('https://api.notion.com/v1'+path,{headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11'},signal:AbortSignal.timeout(20000)});if(r.status===429){await new Promise(r=>setTimeout(r,1000*(Number(r.headers.get('retry-after'))||3)));continue}if(!r.ok)throw Error('Notion '+r.status+' '+path);return r.json()}throw Error('Notion rate limit')}
const cache=new Map();async function page(id){const k=canon(id);if(!cache.has(k))cache.set(k,notion('/pages/'+id));return cache.get(k)}
async function all(path){let cursor,out=[];do{const v=await notion(path+(path.includes('?')?'&':'?')+'page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));out.push(...(v.results||[]));cursor=v.has_more?v.next_cursor:null}while(cursor);return out}
async function ids(p,v){if(v?.type!=='relation')return [];return v.has_more?(await all('/pages/'+p.id+'/properties/'+encodeURIComponent(v.id))).map(x=>x.relation?.id).filter(Boolean):(v.relation||[]).map(x=>x.id)}
const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return ''}};
const fileUrl=f=>safeUrl(f?.[f.type]?.url);
const imageDir='archive/report-images';await mkdir(imageDir,{recursive:true});
async function saveImage(f,id,index){const url=fileUrl(f);if(!url)return null;try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)return null;const type=(r.headers.get('content-type')||'').split(';')[0],ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif'}[type];if(!ext||Number(r.headers.get('content-length'))>15000000)return null;const b=Buffer.from(await r.arrayBuffer());if(b.length>15000000)return null;const name=canon(id)+'-'+index+'.'+ext;await writeFile(imageDir+'/'+name,b);return 'report-images/'+name}catch{return null}}
const roles=[['ᴋᴇᴇᴘᴇʀ','KEEPER'],['ᴘʟᴀʏᴇʀ','PLAYER'],['ɪɴᴠᴇꜱᴛɪɢᴀᴛᴏʀ','INVESTIGATOR'],['ᴄᴏɪɴᴠᴇꜱᴛɪɢᴀᴛᴏʀꜱ','CO-INVESTIGATORS']];
const roster={};for(const path of await read('characters/index.json'))try{const c=await read('characters/'+path);const id=canon(String(c.page||'').split(/[?#]/)[0].replace(/\/$/,'')).match(/[a-f0-9]{32}$/i)?.[0];if(id)roster[id]={id:String(c.id),name:c.name,image:c.menu?.icon?.image?'../characters/'+path.split('/').slice(0,-1).join('/')+'/'+c.menu.icon.image:c.image?'../characters/'+path.split('/').slice(0,-1).join('/')+'/'+c.image:''}}catch{}
const contentCache=new Map();
async function pageContent(p){
 const key=canon(p.id);if(contentCache.has(key))return contentCache.get(key);
 const work=(async()=>{
 const properties=[];for(const [name,v] of Object.entries(p.properties||{})){if(v.type==='title'||v.type==='relation'||v.type==='files')continue;const x=v[v.type];let value='';if(v.type==='rich_text')value=(x||[]).map(t=>t.plain_text??t.text?.content??'').join('');else if(v.type==='select'||v.type==='status')value=x?.name||'';else if(v.type==='multi_select'||v.type==='people')value=(x||[]).map(t=>t.name).filter(Boolean).join(' / ');else if(v.type==='date')value=x?.start||'';else if(v.type==='formula')value=String(x?.[x.type]??'');else if(['url','email','phone_number','number','checkbox'].includes(v.type))value=String(x??'');if(value)properties.push([name,value])}
 let n=0,failed=false;
 async function walk(id,depth=0){if(depth>6)return [];const out=[];for(const b of await all('/blocks/'+id+'/children')){if(n++>=500)break;const x=b[b.type]||{},item={type:b.type};if(x.rich_text)item.text=x.rich_text.map(t=>({text:t.plain_text??t.text?.content??'',url:safeUrl(t.href||t.text?.link?.url),bold:!!t.annotations?.bold,italic:!!t.annotations?.italic}));if(b.type==='image'){item.image=await saveImage(x,p.id,'block'+n);item.caption=(x.caption||[]).map(t=>t.plain_text||'').join('')}if(['bookmark','embed','link_preview','video','audio','file','pdf'].includes(b.type))item.url=safeUrl(x.url||x[x.type]?.url);if(b.type==='child_page')item.title=x.title;if(b.has_children&&b.type!=='child_page'&&b.type!=='child_database')try{item.children=await walk(b.id,depth+1)}catch{failed=true}out.push(item)}return out}
 let blocks=[];try{blocks=await walk(p.id)}catch(e){failed=true;console.warn('page content '+key+': '+e.message)}return {properties,blocks,partial:failed||n>=500}
 })();contentCache.set(key,work);return work
}
const portraits=new Map();
async function personDetails(q){
 const key=canon(q.id);if(portraits.has(key))return portraits.get(key);
 const props=q.properties||{},rel=Object.entries(props).find(([k])=>k.normalize('NFKC').replace(/[\s\p{Cf}]/gu,'')==='関係性')?.[1];
 let relationship='';if(rel?.type==='rich_text'||rel?.type==='title'){
  let parts=rel[rel.type]||[];
  try{const rows=await all('/pages/'+q.id+'/properties/'+encodeURIComponent(rel.id));if(rows.length)parts=rows.flatMap(x=>Array.isArray(x[rel.type])?x[rel.type]:[x[rel.type]]).filter(Boolean)}catch{}
  relationship=parts.map(x=>x.plain_text??x.text?.content??'').join('');
 }else if(rel?.type==='formula')relationship=String(rel.formula?.[rel.formula.type]??'');else if(rel?.type==='select')relationship=rel.select?.name||'';
 const candidates=[];if(q.cover)candidates.push(q.cover);
 for(const [k,v] of Object.entries(props))if(v.type==='files'&&/画像|写真|立ち絵|アイコン|portrait|image|icon|サムネ/i.test(k.normalize('NFKC')))candidates.push(...v.files);
 for(const v of Object.values(props))if(v.type==='files')candidates.push(...v.files);
 if(q.icon&&['file','external'].includes(q.icon.type))candidates.push(q.icon);
 if(!candidates.length)try{const bs=await all('/blocks/'+q.id+'/children');for(const b of bs){if(b.type==='image')candidates.push(b.image);if(b.has_children&&['column_list','column','toggle'].includes(b.type)){const sub=await all('/blocks/'+b.id+'/children');for(const c of sub){if(c.type==='image')candidates.push(c.image);if(c.type==='column'&&c.has_children)for(const d of await all('/blocks/'+c.id+'/children'))if(d.type==='image')candidates.push(d.image)}}if(candidates.length>=4)break}}catch(e){console.warn('person images '+key+': '+e.message)}
 let image='';for(const f of candidates.slice(0,6)){image=await saveImage(f,q.id,'portrait')||'';if(image)break}
 const result={relationship,image};portraits.set(key,result);return result
}
async function people(p,prop,role){const v=p.properties?.[prop];if(!v)return [];if(v.type==='relation'){const out=[];for(const id of await ids(p,v)){try{const q=await page(id),local=roster[canon(id)],name=title(q);if(name){const detail=/INVESTIGATOR|RELATED/.test(role)?await personDetails(q):{};out.push({id:canon(id),name,role,url:safeUrl(q.public_url||q.url),...(local?{characterId:local.id}:{}),image:detail.image||local?.image||'',relationship:detail.relationship||'',...(/INVESTIGATOR|RELATED/.test(role)?{content:await pageContent(q)}:{})})}}catch(e){console.warn('participant '+id+': '+e.message)}}return out}const x=v[v.type];const names=v.type==='rich_text'||v.type==='title'?[x.map(t=>t.plain_text).join('')]:v.type==='multi_select'||v.type==='people'?x.map(t=>t.name):v.type==='select'||v.type==='status'?[x?.name]:[];return names.filter(Boolean).map(name=>({name,role}))}
const reports=new Map();async function report(id){const key=canon(id);if(reports.has(key))return reports.get(key);const p=await page(id),props=p.properties||{};const participants=[];for(const [prop,role] of roles)participants.push(...await people(p,prop,role));for(const [k,v] of Object.entries(props))if(v.type==='relation'&&/関係者|関連人物|登場人物|NPC/i.test(k.normalize('NFKC'))&&!roles.some(r=>r[0]===k))participants.push(...await people(p,k,'RELATED'));const date=props['ᴅᴀᴛᴇ']?.date||props['ᴅᴀᴛᴇ']?.formula?.date;const candidates=[];if(p.cover)candidates.push(p.cover);
for(const v of Object.values(props))if(v.type==='files')candidates.push(...v.files);
async function blocks(blockId,depth=0){if(depth>3||candidates.length>=12)return;for(const b of await all('/blocks/'+blockId+'/children')){if(b.type==='image')candidates.push(b.image);if(b.has_children&&['toggle','column_list','column','callout'].includes(b.type))await blocks(b.id,depth+1);if(candidates.length>=12)break}}
try{await blocks(p.id)}catch(e){console.warn('report images '+id+': '+e.message)}
const images=[];let n=0;for(const f of candidates.slice(0,12)){const img=await saveImage(f,p.id,n++);if(img)images.push(img)}
const r={id:key,name:title(p),url:safeUrl(p.public_url||p.url),date:date?.start||'',images,participants,content:await pageContent(p)};reports.set(key,r);return r}
let old={};try{old=await read('archive/report-data.json')}catch{}let previousCS={};try{previousCS=await read('archive/cs-data.json')}catch{}let ok=0;
for(const [id,c] of Object.entries(roster)){try{const p=await page(id),rel=Object.entries(p.properties||{}).find(([k,v])=>k.normalize('NFKC').replace(/[\s\p{Cf}]/gu,'').includes('継続卓')&&v.type==='relation')?.[1];const fallback=Object.entries(p.properties||{}).find(([k,v])=>v.type==='relation'&&/継続.*シナリオ|^シナリオ$/.test(k))?.[1];const related=rel||fallback;const known=previousCS[c.id]?.scenarios;if(!related&&!Array.isArray(known)){console.warn('No known report source: '+c.id);continue}const reportIds=related?await ids(p,related):known.map(r=>r.id).filter(Boolean);if(!rel)console.warn('Using '+(fallback?'existing scenario relation':'cached related scenario IDs')+' for '+c.id);const out=[];for(const rid of new Set(reportIds))out.push(await report(rid));const relatedPeople=[];for(const [k,v] of Object.entries(p.properties||{}))if(v.type==='relation'&&/関係者|関連人物|登場人物|NPC/i.test(k.normalize('NFKC')))relatedPeople.push(...await people(p,k,'RELATED'));old[c.id]={selfId:id,relatedPeople,reports:out.filter(r=>r.name).sort((a,b)=>b.date.localeCompare(a.date))};ok++;console.log('FILE '+c.id+' reports '+out.length)}catch(e){console.warn(c.id+': '+e.message)}}
if(!ok)throw Error('No report relations retrieved');
await writeFile('archive/report-data.json',JSON.stringify(old,null,2)+'\n');

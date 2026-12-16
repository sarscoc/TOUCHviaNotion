import {readFile,writeFile} from 'node:fs/promises';
const token=process.env.NOTION_TOKEN;if(!token)throw Error('NOTION_TOKEN missing');
const read=async p=>JSON.parse(await readFile(p,'utf8'));
async function notion(p){const r=await fetch('https://api.notion.com/v1'+p,{headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Notion '+r.status);return r.json()}
const pattern=/https?:\/\/charasheet\.vampire-blood\.net\/([0-9]+|m[a-f0-9]+)(?:\.json|\.js)?(?=[/?#\s"'\\]|$)/gi;
function links(obj){return [...JSON.stringify(obj).matchAll(pattern)].map(m=>m[1])}
async function blocks(id,depth=0){if(depth>4)return [];let out=[],cursor;do{const p=await notion('/blocks/'+id+'/children?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));for(const b of p.results){out.push(...links(b[b.type]));if(b.has_children&&!['child_database','child_page'].includes(b.type))out.push(...await blocks(b.id,depth+1))}cursor=p.has_more?p.next_cursor:null}while(cursor);return out}
const groups={TB:['回避','キック','組みつき','こぶし','頭突き','投擲','マーシャルアーツ','拳銃','サブマシンガン','ショットガン','マシンガン','ライフル'],TF:['応急手当','鍵開け','隠す','隠れる','聞き耳','忍び歩き','写真術','精神分析','追跡','登攀','図書館','目星'],TA:['運転','機械修理','重機械操作','乗馬','水泳','制作','操縦','跳躍','電気修理','ナビゲート','変装'],TC:['言いくるめ','信用','説得','値切り','母国語'],TK:['医学','オカルト','化学','クトゥルフ神話','芸術','経理','考古学','コンピューター','心理学','人類学','生物学','地質学','電子工学','天文学','博物学','物理学','法律','薬学','歴史']};
function normalize(d){const stats={},ability={};['STR','CON','POW','DEX','APP','SIZ','INT','EDU'].forEach((k,i)=>{const n=i+1;ability[k]={other:d['NS'+n]??null,temporary:d['NM'+n]??null};stats[k]=d['NP'+n]??d['NA'+n]??null});stats.SAN=d.SAN_Left??null;stats.HP=d.NP9??d.NA9??null;stats.MP=d.NP10??d.NA10??null;const skills=[];for(const [g,names] of Object.entries(groups))names.forEach((name,i)=>{const v=d[g+'AP']?.[i];if(v!==undefined&&v!==''&&Number.isFinite(Number(v)))skills.push({name,category:g,value:Number(v),initial:d[g+'AD']?.[i]??null,occupation:d[g+'AS']?.[i]??null,interest:d[g+'AK']?.[i]??null,growth:d[g+'AA']?.[i]??null,other:d[g+'AO']?.[i]??null})});return {stats,ability,skills,sanMax:d.SAN_Max??null,profile:{name:d.pc_name,job:d.shuzoku,age:d.age,sex:d.sex},db:d.dmg_bonus??null,items:(Array.isArray(d.item_name)?d.item_name:[]).map((name,i)=>({name:String(name??'').trim(),quantity:d.item_num?.[i]??null,description:d.item_memo?.[i]??null})).filter(x=>x.name),weapons:(Array.isArray(d.arms_name)?d.arms_name:[]).map((name,i)=>({name:String(name??'').trim(),hit:d.arms_hit?.[i]??null,damage:d.arms_damage?.[i]??null,range:d.arms_range?.[i]??null,attacks:d.arms_attack_count?.[i]??null,capacity:d.arms_last_shot?.[i]??null,durability:d.arms_vitality?.[i]??null})).filter(x=>x.name),money:d.money??null,debt:d.debt??null}}
const plain=p=>(p?.[p.type]||[]).map?.(x=>x.plain_text??x.text?.content??'').join('')||'';
function propText(p){
 if(!p)return '';
 if(p.type==='select'||p.type==='status')return p[p.type]?.name||'';
 if(p.type==='multi_select')return (p.multi_select||[]).map(x=>x.name).join(' / ');
 if(p.type==='number')return p.number==null?'':String(p.number);
 if(p.type==='formula'){const f=p.formula;return String(f?.[f.type]??'')}
 return plain(p)
}
function frontProfile(page,old){
 const props=page.properties||{},key=s=>String(s).normalize('NFKC').replace(/[\s\p{Cf}]/gu,'').toLowerCase();
 const fields={status:['ステータス','status'],era:['時代','era'],job:['職業','job'],gender:['性別','gender','sex'],age:['年齢','age'],birth:['誕生日','birth','birthday'],mbti:['16Type','MBTI'],sign:['星座','sign'],area:['地理','area'],attr:['属性','attr','モチーフ'],color:['文字色','color']};
 const result={...Object.fromEntries(old?.record?.profile||[]),...old?.frontProfile};
 for(const [name,aliases] of Object.entries(fields)){const match=Object.entries(props).find(([k])=>aliases.some(a=>key(k)===key(a)));if(!match)continue;const p=match[1];let value=p.type==='date'?(p.date?.start||''):propText(p);if(name==='birth'&&/^\d{4}-\d{2}-\d{2}/.test(value))value=value.slice(5,7)+'月'+value.slice(8,10)+'日';if(name==='age'&&/^\d+$/.test(value))value+='歳';result[name]=value}
 return result
}
async function relationIds(page,rel){
 if(!rel?.has_more)return (rel?.relation||[]).map(x=>x.id);
 const ids=[];let cursor;do{const r=await notion('/pages/'+page.id+'/properties/'+encodeURIComponent(rel.id)+'?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));for(const x of r.results||[])if(x.relation?.id)ids.push(x.relation.id);cursor=r.has_more?r.next_cursor:null}while(cursor);return ids
}
async function firstSessions(page){
 const norm=k=>String(k).normalize('NFKC').replace(/[\s\p{Cf}]/gu,'');
 const entry=Object.entries(page.properties||{}).find(([k])=>norm(k)==='初卓');
 if(!entry){console.warn('初卓 property missing; available: '+Object.keys(page.properties||{}).join(', '));return undefined}
 const [key,v]=entry,out=[];
 if(v.type==='relation'){
  for(const id of new Set(await relationIds(page,v))){
   const p=await notion('/pages/'+id),props=p.properties||{};
   const scenario=Object.entries(props).find(([k])=>/^(シナリオ|シナリオ名)$/.test(norm(k)))?.[1];
   let name=propText(scenario)||plain(Object.values(props).find(x=>x.type==='title'));
   if(scenario?.type==='relation'){
    const titles=[];for(const sid of await relationIds(p,scenario)){const sp=await notion('/pages/'+sid);const t=plain(Object.values(sp.properties||{}).find(x=>x.type==='title'));if(t)titles.push(t)}if(titles.length)name=titles.join(' / ');
   }
   const hp=Object.entries(props).find(([k])=>/^(HO|ハンドアウト)$/i.test(norm(k)))?.[1];
   let ho=propText(hp);if(hp?.type==='relation'){const names=[];for(const hid of await relationIds(p,hp)){const p=await notion('/pages/'+hid);const t=plain(Object.values(p.properties||{}).find(x=>x.type==='title'));if(t)names.push(t)}ho=names.join(' / ')}
   if(name)out.push({id,name,url:p.public_url||p.url,...(ho?{ho}:{})});
  }
 }else if(v.type==='multi_select'){for(const t of v.multi_select||[])if(t.name)out.push({id:t.id||t.name,name:t.name})}
 else if(['rich_text','title','select','status','formula'].includes(v.type)){const name=propText(v).trim();if(name)out.push({id:'text',name})}
 else {console.warn('初卓 unsupported type '+v.type);return undefined}
 console.log('初卓 '+page.id+' '+v.type+': '+out.length);return out;
}
async function ongoingScenarios(page){
 const rel=Object.entries(page.properties||{}).find(([k,v])=>k.trim()==='継続卓'&&v.type==='relation')?.[1];
 if(!rel)throw Error('継続卓 relation not found; source must be identified');
 const out=[];
 for(const id of new Set(await relationIds(page,rel))){
  const p=await notion('/pages/'+id),props=p.properties||{};
  const scenario=Object.entries(props).find(([k])=>/^(シナリオ|シナリオ名)$/u.test(k.trim()))?.[1];
  let name=propText(scenario)||plain(Object.values(props).find(v=>v.type==='title'));
  if(scenario?.type==='relation'){
   const titles=[];for(const sid of await relationIds(p,scenario)){const sp=await notion('/pages/'+sid);const title=plain(Object.values(sp.properties||{}).find(v=>v.type==='title'));if(title)titles.push(title)}
   if(titles.length)name=titles.join(' / ')
  }
  const hoProp=Object.entries(props).find(([k])=>/^(HO|ハンドアウト)$/i.test(k.trim()))?.[1];
  let ho=propText(hoProp);
  if(hoProp?.type==='relation'){const names=[];for(const hid of await relationIds(p,hoProp)){const hp=await notion('/pages/'+hid);const title=plain(Object.values(hp.properties||{}).find(v=>v.type==='title'));if(title)names.push(title)}ho=names.join(' / ')}
  if(name)out.push({id,name,url:p.public_url||p.url,...(ho?{ho}:{})})
 }
 console.log('継続卓:',out.length);return out
}
async function metadata(page){const props=page.properties||{};const eng=props.Eng;const englishName=typeof eng?.[eng.type]==='string'?eng[eng.type]:eng?.type==='select'?eng.select?.name||'':plain(eng);const rel=props['タグ']?.type==='relation'?props['タグ']:props['エンサイクロペディア'];const ids=(rel?.relation||[]).map(x=>x.id);if(rel?.has_more){let cursor;ids.length=0;do{const r=await notion('/pages/'+page.id+'/properties/'+encodeURIComponent(rel.id)+'?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));for(const x of r.results||[])if(x.relation?.id)ids.push(x.relation.id);cursor=r.has_more?r.next_cursor:null}while(cursor)}console.log('Related tags:',ids.length);const traits=[],eras=[],publicTags=[];const eraMap={'中世':'Medieval','パラレル':'Alternate Timeline','清代':'Qing Dynasty','ガスライト':'Gaslight','近世':'Early Modern','大正':'Taisho','現代':'Modern','未来':'Future','1920s':'1920s','昭和':'Showa'};for(const id of new Set(ids)){const p=await notion('/pages/'+id);const values=Object.values(p.properties||{});const titleName=plain(values.find(x=>x.type==='title')).trim();if(titleName&&typeof p.public_url==='string'&&p.public_url.startsWith('https://'))publicTags.push({name:titleName});if(values.some(x=>x.type==='multi_select'&&x.multi_select.some(t=>t.name.trim()==='時代'))&&eraMap[titleName])eras.push(eraMap[titleName]);const match=values.some(x=>x.type==='multi_select'&&x.multi_select.some(t=>t.name.trim()==='特徴表'));if(match){const name=plain(values.find(x=>x.type==='title'));if(name)traits.push({name})}}console.log('Matched traits:',traits.length);let scenarios;
try{scenarios=await ongoingScenarios(page)}catch(e){console.warn('継続卓 retained: '+e.message)}
return {englishName,traits,eras,scenarios,...(rel?{publicTags}:{})}}
async function syncRecord(page,record){
 const root='3b34fddb0aaa80ddb575d7d169841a7e';
 if(!record||page.id.replaceAll('-','')!=='2f24fddb0aaa80fcac93feb439799cae')return record;
 const next=structuredClone(record);
 const props=page.properties||{};
 for(const row of next.profile){
   const p=Object.entries(props).find(([name])=>name.toLowerCase().replace(/\s/g,'')===row[0])?.[1];
   if(!p)continue;
   const value=p.select?.name??p.status?.name??p.multi_select?.map(x=>x.name).join('、')??p.number??p.rich_text?.map(x=>x.plain_text).join('');
   if(value!=null&&String(value).trim())row[1]=String(value)
 }
 let count=0,requests=0;
 const text=b=>(b[b.type]?.rich_text||[]).map(t=>t.plain_text).join('').trim();
 const clean=s=>s.replace(/^[^一-龠ぁ-んァ-ンA-Za-z0-9]+/u,'').replace(/\s/g,'');
 async function visit(id,depth=0,section=null){
   if(depth>8)return;
   let cursor,list=[];
   do{
    if(++requests>80)throw Error('record block limit');
    await new Promise(r=>setTimeout(r,360));
    const p=await notion('/blocks/'+id+'/children?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));
    list.push(...p.results);cursor=p.has_more?p.next_cursor:null
   }while(cursor);
   let field=null,lines=[];
   function flush(){if(field&&lines.length){field[1]=lines.join('\n');count++}field=null;lines=[]}
   for(const b of list){
    const t=text(b),key=clean(t);
    if(['child_page','child_database','synced_block','link_to_page'].includes(b.type)){flush();continue}
    const title=next.sections.find(([label])=>clean(label)===key);
    if(title){flush();section=title}
    else if(b.type.startsWith('heading_')){flush();section=null}
    else if(b.type==='callout'||b.type==='toggle'||section?.[1].some(([label])=>clean(label)===key)){
     flush();field=section?.[1].find(([label])=>clean(label)===key);
    }else if(field&&['paragraph','bulleted_list_item','numbered_list_item'].includes(b.type)){
      if(t)lines.push(t)
    }else if(t||b.has_children)flush();
    if(b.has_children)await visit(b.id,depth+1,section)
   }
   flush()
 }
 await visit(root);
 console.log('Matched record fields:',count);
 return next
}
let old={};try{old=await read('archive/cs-data.json')}catch{}
let ok=0,profiles=0;for(const p of await read('characters/index.json')){try{const c=await read('characters/'+p);const id=String(c.page||'').match(/[a-f0-9]{32}(?=$|[?#])/i)?.[0];if(!id)throw Error('Notion page ID missing');const page=await notion('/pages/'+id);const fp=frontProfile(page,old[c.id]);let first=old[c.id]?.firstSessions;try{first=(await firstSessions(page))??first}catch(e){console.warn('初卓 retained '+c.id+': '+e.message)}old[c.id]={...old[c.id],frontProfile:fp,firstSessions:first};profiles++;let ids=links(page.properties);if(!ids.length)ids=await blocks(id);ids=[...new Set(ids)];if(ids.length!==1)throw Error('CS link count '+ids.length);const r=await fetch('https://charasheet.vampire-blood.net/'+ids[0]+'.json',{signal:AbortSignal.timeout(20000),redirect:'error'});if(!r.ok)throw Error('CS '+r.status);const d=await r.json();if(!d.pc_name||d.NA1==null)throw Error('Unsupported CS');let meta={englishName:old[c.id]?.englishName||'',traits:old[c.id]?.traits||[]};try{meta=await metadata(page)}catch(e){console.warn('Metadata '+c.id+': '+e.message)}let record=old[c.id]?.record;
if(record)try{record=await syncRecord(page,record)}catch(e){console.warn('Record retained:',e.message)}
const introProp=Object.entries(page.properties||{}).find(([k])=>k.trim()==='イントロ')?.[1];const intro=introProp?propText(introProp):old[c.id]?.intro;old[c.id]={record,...normalize(d),...meta,publicTags:meta.publicTags??old[c.id]?.publicTags,frontProfile:fp,firstSessions:first,intro,scenarios:meta.scenarios??old[c.id]?.scenarios??[],sourceUrl:'https://charasheet.vampire-blood.net/'+ids[0]};ok++;console.log('Synced '+c.id)}catch(e){console.warn(p+': '+e.message)}await new Promise(r=>setTimeout(r,400))}
if(!ok&&!profiles)throw Error('No sheets or profiles synced; previous data preserved');await writeFile('archive/cs-data.json',JSON.stringify(old,null,2)+'\n');

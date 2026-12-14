/* Transparent photographic materials: recolor only the background, never the label. */
(()=>{const cache=new Map(),images=new Map(),valid=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
window.archiveMaterial=function(el,name,color,opts={}){
 const list=window.archiveMaterials||[],a=list.find(a=>a.name===name);if(!a)return false;
 const key=a.name+':'+(valid(color)?color:'original');let uri=cache.get(key);
 if(!uri){uri=a.uri;if(valid(color)){const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255),mat=rgb.map(c=>[.2126*c/.85,.7152*c/.85,.0722*c/.85,0,.035*(1-c)].join(' ')).join(' ')+' 0 0 0 1 0';const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+a.width+'" height="'+a.height+'" viewBox="0 0 '+a.width+' '+a.height+'"><filter id="c" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+mat+'"/></filter><image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="'+a.uri+'" width="'+a.width+'" height="'+a.height+'" filter="url(#c)"/></svg>';uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}cache.set(key,uri)}
 el.dataset.materialKey=key;el.dataset.materialName=a.name;
 for(const [k,v] of Object.entries({'background-color':'transparent','background-image':'url("'+uri+'")','background-size':'100% 100%','background-position':'center','background-repeat':'no-repeat','border-color':'transparent','box-shadow':'none'}))el.style.setProperty(k,v,'important');
 if(opts.text&&valid(color)){const n=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));el.style.color=(.2126*n[0]+.7152*n[1]+.0722*n[2])<125?'#fff':'#242424'}
 if(!images.has(key)){const im=new Image();im.src=uri;images.set(key,im)}return true
};window.archiveMaterialImage=el=>images.get(el.dataset.materialKey);
window.archiveNoteMaterial=(el,v={},fallback='masking_02',color='#e8dca9')=>{const allowed=(window.archiveMaterials||[]).find(a=>a.name===v.material&&['memo','masking','blacktape'].includes(a.category));const id=allowed?.name||fallback;window.archiveMaterial(el,id,v.original?null:(v.color||color),{text:true});if(v.original&&id.startsWith('blacktape'))el.style.color='#fff';};
})();
(()=>{window.archiveFront=function(c,d={},l={}){const f=document.createElement('div');const page=document.createElement('div');
page.className='archive-front';page.dataset.reportMaterial=JSON.stringify(l['report-tab']||{});page.dataset.personMaterial=JSON.stringify(l['person-note']||{});
f.className='af-sheet';
Object.assign(f.style,{left:'-8.45%',top:'-4.45%',width:'115%',height:'109%',containerType:'inline-size'});
page.append(f);f.style.background='white url("archive-sheet.svg#svgView(preserveAspectRatio(none))") center / 100% 100% no-repeat';const add=(cls,t,p=f)=>{const e=document.createElement('div');e.className=cls;Object.assign(e.style,{position:'absolute',boxSizing:'border-box'});e.textContent=t||'';p.append(e);return e};const field=(el,key,val)=>{const span=document.createElement('span');span.className='entry-text';span.textContent=val;el.append(key+'　',span)};
const number=add('af-file',String(c.id??''));Object.assign(number.style,{left:'20%',right:'33%',border:'none',color:'#151515',overflow:'hidden'});const hasProfile=true;
const bounds={left:10.5,right:91.2,center:50.85,gap:3};
if(hasProfile){
 const profile={job:d.profile?.job||'',gender:d.profile?.sex||'',age:d.profile?.age||'',...Object.fromEntries(d.record?.profile||[]),...d.frontProfile};
 const row=(cls,top)=>{const e=add(cls);Object.assign(e.style,{left:bounds.left+'%',right:(100-bounds.right)+'%',top:(top+1.5)+'%',height:'1.95%',font:'1.65cqw/1.35 Lato,Arial,sans-serif',letterSpacing:'0',whiteSpace:'nowrap',overflow:'hidden',display:'grid',gridTemplateColumns:'24% 26% 26% 24%',alignItems:'center'});return e};
 const group=(e,key,val,col,span=1)=>{const cell=document.createElement('span');Object.assign(cell.style,{gridColumn:col+' / span '+span,paddingLeft:col===3?'1.5cqw':'0',minWidth:'0',whiteSpace:'nowrap',overflow:'hidden',display:'grid',gridTemplateColumns:'6.7cqw minmax(0,1fr)',alignItems:'baseline'});const label=document.createElement('span');label.textContent=key.toUpperCase();const value=document.createElement('span');value.className='entry-text';value.textContent=val||'—';value.style.cssText='min-width:0;overflow:hidden';cell.append(label,value);e.append(cell);return value};
 const name=row('af-name',16.8);
 const fullName=String(d.profile?.name||c.name||'').replace(/[（(]([^）)]+)[）)]\s*$/,' / $1');
 group(name,'NAME',fullName,1,4);
 const color=profile.color||(String(c.id)==='143'?'#E95464':'');page.dataset.characterColor=/^#[0-9a-f]{6}$/i.test(color)?color:'';
 const status=row('af-id',18.75);group(status,'status',profile.status,1);group(status,'era',profile.era,2);group(status,'job',profile.job,3);group(status,'gender',profile.gender,4);
 const details=row('af-registration',20.7);group(details,'age',profile.age,1);group(details,'birth',profile.birth,2);group(details,'attr',profile.attr,3,2);
 const labels=[['color',color],['mbti',profile.mbti],['sign',profile.sign],['area',profile.area]];
 for(const [j,[key,value]] of labels.entries()){
  const note=add('af-note af-profile-note','');note.dataset.layoutKey='profile:'+key;
  const def={x:49+(j%2)*20,y:61+Math.floor(j/2)*5,w:18,h:3.9},v={...def,...l[note.dataset.layoutKey]};
  const validColor=key==='color'&&/^#[0-9a-f]{6}$/i.test(value||'');
  Object.assign(note.style,{left:v.x+'%',top:v.y+'%',width:v.w+'%',height:v.h+'%',background:v.color||'#f4f4f1',fontSize:'1.65cqw',lineHeight:'1.2',padding:'.65cqw',zIndex:'7',whiteSpace:'nowrap',overflow:'hidden'});
  if(validColor){const sw=document.createElement('span');sw.style.cssText='display:inline-block;width:1.4cqw;height:1.4cqw;vertical-align:middle;margin-right:.65cqw;background:'+value;note.append(sw)}
  if(Number.isFinite(v.rotation))note.style.transform='rotate('+v.rotation+'deg)';note.append(key.toUpperCase()+'　'+(value||'—'));window.archiveNoteMaterial(note,v,'masking_02','#f4f4f1');
 }

}else{field(add('af-name'),'NAME',(c.name||'')+' / '+(d.englishName||''));field(add('af-id'),'ID',c.id);field(add('af-registration'),'REGISTRATION DAY',d.registrationDay||'—');}const grid=add('af-figure','');
const half=(bounds.right-bounds.left-bounds.gap)/2;
const photoHeight=29,photoWidth=photoHeight*(109/115)*(310/220)*(4/5);
const gridWidth=hasProfile?half:39;
// Center the two objects together in the visible sheet, with a fixed middle gap.
const pairWidth=gridWidth+bounds.gap+photoWidth;
const visibleCenter=(50+8.45)/1.15;
const pairLeft=visibleCenter-pairWidth/2;
const frame={x:pairLeft,y:hasProfile?28.5:27,w:gridWidth,h:55};
const photoFrame={x:pairLeft+gridWidth+bounds.gap,y:frame.y,w:photoWidth,h:photoHeight};
Object.assign(grid.style,{left:frame.x+'%',top:frame.y+'%',width:frame.w+'%',height:frame.h+'%',pointerEvents:'none'});
const pic=add('af-figure','');
Object.assign(pic.style,{background:'none',border:'1px solid transparent'});
const im=document.createElement('img');im.draggable=false;im.src=c.imageUrl||'';pic.append(im);const face=add('af-face','');if(c.csIconUrl){const i=document.createElement('img');i.src=c.csIconUrl;face.append(i)}const info=add('af-info af-intro-memo');Object.assign(info.style,{right:'auto',whiteSpace:'normal',overflow:'visible',padding:'0',border:'1px solid #d3d3d3',background:'repeating-linear-gradient(to bottom,#fff 0,#fff 1.64cqw,#d5d9d7 1.64cqw,#d5d9d7 1.73cqw)',boxShadow:'1px 2px 3px #0002',transform:'rotate(-1deg)',zIndex:'6'});
const tape=document.createElement('span');tape.setAttribute('aria-hidden','true');tape.style.cssText='position:absolute;left:33%;top:-.75cqw;width:34%;height:1.65cqw;background:#c9c6bb60;transform:rotate(-4deg);pointer-events:none';info.append(tape);window.archiveMaterial(tape,'masking_02',null);
const intro=document.createElement('span');intro.className='entry-text intro-memo-text';intro.textContent=d.intro||'プロフィール';intro.style.cssText='display:block;position:relative;padding:1.73cqw 1.5cqw .9cqw;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.73cqw;font-size:1.15cqw;color:#242424;pointer-events:none';info.title=d.intro||'プロフィール';info.append(intro);if(!d.intro&&!d.record?.sections?.length)info.style.visibility='hidden';const place=(e,k,def)=>{const v={...def,...l[k]};Object.assign(e.style,{left:v.x+'%',top:v.y+'%',width:v.w+'%',height:v.h+'%'});e.dataset.layoutKey=k};place(pic,'figure',frame);place(face,'face',photoFrame);const faceLayout={...photoFrame,...l.face};place(info,'intro',{x:faceLayout.x-1.4,y:faceLayout.y+faceLayout.h-2,w:Math.min(faceLayout.w+3,91.5-faceLayout.x),h:18});if(!Number.isFinite(l.intro?.h))info.style.height='auto';if(Number.isFinite(l.intro?.rotation))info.style.transform='rotate('+l.intro.rotation+'deg)';window.archiveNoteMaterial(info,l.intro||{},'memo_02','#f4f4f1');intro.style.color='inherit';(d.firstSessions||[]).forEach((v,i)=>{const k='scenario:'+v.id,e=add('af-note','');const t=document.createElement('span');t.textContent=v.name;t.style.cssText='display:block;white-space:normal';e.append(t);if(v.ho){const ho=document.createElement('span');ho.textContent=v.ho;ho.style.cssText='display:block;font-size:.82em;line-height:1.15;white-space:normal';t.append(ho)}place(e,k,{x:8+(i%2)*38,y:65+Math.floor(i/2)*6,w:35,h:5.5});e.style.background=l[k]?.color||'#e8dca9';if(Number.isFinite(l[k]?.rotation))e.style.transform='rotate('+l[k].rotation+'deg)';window.archiveNoteMaterial(e,l[k]||{},'masking_01','#e8dca9');e.dataset.url=v.url||''});for(const [k,v] of Object.entries(l)){if(!k.startsWith('decoration:')||!v||typeof v!=='object')continue;const a=(window.archiveMaterials||[]).find(a=>a.name===v.material);if(!a)continue;const e=add('af-decoration', ['memo','masking','blacktape'].includes(a.category)?String(v.text||''):'');place(e,k,{x:55,y:43,w:18,h:12});Object.assign(e.style,{zIndex:'8',font:'1.8cqw/1.3 sans-serif',padding:'1.1cqw',whiteSpace:'pre-wrap',overflowWrap:'anywhere',overflow:'hidden',transform:'rotate('+(Number(v.rotation)||0)+'deg)',pointerEvents:'none'});window.archiveMaterial(e,a.name,v.original?null:v.color,{text:!!e.textContent})}(l.stamps||[]).forEach((v,i)=>{const e=add('af-stamp',v.text);place(e,'stamp:'+i,{x:v.x??55,y:v.y??75,w:v.w??35,h:v.h??8});e.style.color=v.color||'#a32b2b'});return page};})();
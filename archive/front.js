(()=>{window.archiveFront=function(c,d={},l={}){const f=document.createElement('div');const page=document.createElement('div');
page.className='archive-front';
f.className='af-sheet';
Object.assign(f.style,{left:'-8.45%',top:'-4.45%',width:'115%',height:'109%',containerType:'inline-size'});
page.append(f);f.style.background='white url("archive-sheet.svg#svgView(preserveAspectRatio(none))") center / 100% 100% no-repeat';const add=(cls,t,p=f)=>{const e=document.createElement('div');e.className=cls;Object.assign(e.style,{position:'absolute',boxSizing:'border-box'});e.textContent=t||'';p.append(e);return e};const field=(el,key,val)=>{const span=document.createElement('span');span.className='entry-text';span.textContent=val;el.append(key+'　',span)};
const number=add('af-file',String(c.id??''));Object.assign(number.style,{left:'20%',right:'33%',border:'none',color:'#151515',overflow:'hidden'});const hasProfile=Array.isArray(d.record?.profile)&&d.record.profile.length>0;
const bounds={left:10.5,right:91.2,center:50.85,gap:3};
if(hasProfile){
 const profile=Object.fromEntries(d.record.profile);
 const row=(cls,top)=>{const e=add(cls);Object.assign(e.style,{left:bounds.left+'%',right:(100-bounds.right)+'%',top:top+'%',height:'1.95%',font:'1.48cqw/1.35 Arial,sans-serif',letterSpacing:'0',whiteSpace:'nowrap',overflow:'hidden',display:'grid',gridTemplateColumns:'24% 26% 26% 24%',alignItems:'center'});return e};
 const group=(e,key,val,col,span=1)=>{const cell=document.createElement('span');Object.assign(cell.style,{gridColumn:col+' / span '+span,paddingLeft:col===3?'1.5cqw':'0',minWidth:'0',whiteSpace:'nowrap',overflow:'hidden'});field(cell,key.toUpperCase(),val||'—');e.append(cell);return cell};
 const name=row('af-name',16.8);
 const fullName=String(d.profile?.name||c.name||'').replace(/[（(]([^）)]+)[）)]\s*$/,' / $1');
 group(name,'NAME',fullName,1,3);
 if(String(c.id)==='143'){const color=document.createElement('span');color.style.cssText='grid-column:4;color:#151515';color.append('COLOR　');const hex=document.createElement('span');hex.textContent='#E95464';hex.style.cssText='color:#e95464;font-weight:bold';color.append(hex);name.append(color)}
 const status=row('af-id',18.75);group(status,'status',profile.status,1);group(status,'era',profile.era,2);group(status,'job',profile.job,3);group(status,'gender',profile.gender,4);
 const details=row('af-registration',20.7);for(const [j,k] of ['age','birth','mbti','sign'].entries())group(details,k,profile[k],j+1);
 const last=row('af-registration',22.65);group(last,'attr',profile.attr,1,4);
}else{field(add('af-name'),'NAME',(c.name||'')+' / '+(d.englishName||''));field(add('af-id'),'ID',c.id);field(add('af-registration'),'REGISTRATION DAY',d.registrationDay||'—');}const grid=add('af-figure','');
const half=(bounds.right-bounds.left-bounds.gap)/2;
const frame=hasProfile?{x:bounds.left,y:26.4,w:half,h:55}:{x:13,y:26.4,w:39,h:55};
Object.assign(grid.style,{left:frame.x+'%',top:frame.y+'%',width:frame.w+'%',height:frame.h+'%',pointerEvents:'none'});
const pic=add('af-figure','');
Object.assign(pic.style,{background:'none',border:'1px solid transparent'});
const im=document.createElement('img');im.draggable=false;im.src=c.imageUrl||'';pic.append(im);const face=add('af-face','');if(c.csIconUrl){const i=document.createElement('img');i.src=c.csIconUrl;face.append(i)}const info=add('af-info');if(hasProfile)Object.assign(info.style,{left:(bounds.center+bounds.gap/2)+'%',right:(100-bounds.right)+'%'});field(info,'AGE',d.profile?.age||'—');info.append('\n');field(info,'SEX',d.profile?.sex||'—');info.append('\n');field(info,'PERIOD',(d.eras||[]).join(' / '));const place=(e,k,def)=>{const v={...def,...l[k]};Object.assign(e.style,{left:v.x+'%',top:v.y+'%',width:v.w+'%',height:v.h+'%'});e.dataset.layoutKey=k};place(pic,'figure',frame);place(face,'face',hasProfile?{x:bounds.center+bounds.gap/2,y:27,w:half,h:29}:{x:55,y:27,w:37,h:29});(d.scenarios||[]).forEach((v,i)=>{const k='scenario:'+v.id,e=add('af-note','');const noteText=document.createElement('span');noteText.textContent=v.name;noteText.style.cssText='display:block;white-space:normal';e.append(noteText);if(v.ho){const ho=document.createElement('span');ho.textContent=v.ho;ho.style.cssText='display:block;font-size:.82em;line-height:1.15;white-space:normal';noteText.append(ho)}place(e,k,{x:8+(i%3)*27,y:65+Math.floor(i/3)*5,w:30,h:5});e.style.background=l[k]?.color||'#e8dca9';e.dataset.url=v.url||''});(l.stamps||[]).forEach((v,i)=>{const e=add('af-stamp',v.text);place(e,'stamp:'+i,{x:v.x??55,y:v.y??75,w:v.w??35,h:v.h??8});e.style.color=v.color||'#a32b2b'});return page};})();
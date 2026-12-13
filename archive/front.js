(()=>{window.archiveFront=function(c,d={},l={}){const f=document.createElement('div');const page=document.createElement('div');
page.className='archive-front';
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
 group(name,'NAME',fullName,1,3);
 {const color=profile.color||(String(c.id)==='143'?'#E95464':'');const hex=group(name,'color',color,4);if(/^#[0-9a-f]{6}$/i.test(color)){hex.style.color=color;hex.style.fontWeight='bold'}}
 const status=row('af-id',18.75);group(status,'status',profile.status,1);group(status,'era',profile.era,2);group(status,'job',profile.job,3);group(status,'gender',profile.gender,4);
 const details=row('af-registration',20.7);for(const [j,k] of ['age','birth','mbti','sign'].entries())group(details,k,profile[k],j+1);
 const last=row('af-registration',22.65);group(last,'area',profile.area,1);group(last,'attr',profile.attr,2,3);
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
const im=document.createElement('img');im.draggable=false;im.src=c.imageUrl||'';pic.append(im);const face=add('af-face','');if(c.csIconUrl){const i=document.createElement('img');i.src=c.csIconUrl;face.append(i)}const info=add('af-info af-intro-memo');Object.assign(info.style,{right:'auto',whiteSpace:'normal',overflow:'visible',padding:'0',border:'0',background:'none',boxShadow:'none',transform:'rotate(-9deg)',zIndex:'6'});
for(let n=3;n>=0;n--){const sheet=document.createElement('span');sheet.setAttribute('aria-hidden','true');sheet.style.cssText='position:absolute;inset:0;display:block;border:1px solid #c8c8c5;background:repeating-linear-gradient(to bottom,#fff 0,#fff 1.25cqw,#d6d8d7 1.25cqw,#d6d8d7 1.4cqw);box-shadow:0 .3cqw .45cqw #0002;pointer-events:none;transform:translate('+(-n*.35)+'cqw,'+(n*.55)+'cqw) rotate('+(-n*1.4)+'deg);transform-origin:50% 12%';info.append(sheet)}
const intro=document.createElement('span');intro.className='entry-text intro-memo-text';intro.textContent=d.intro||'プロフィール';intro.style.cssText='position:absolute;inset:7% 9% 10%;display:block;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4;font-size:.95cqw;color:#242424;pointer-events:none';info.title=d.intro||'プロフィール';info.append(intro);
const hint=document.createElement('span');hint.className='intro-memo-hint';hint.textContent='↗';hint.style.cssText='position:absolute;right:5%;bottom:3%;font:700 1.1cqw/1 Lato,Arial,sans-serif;color:#555;pointer-events:none';info.append(hint);if(!d.intro&&!d.record?.sections?.length)info.style.visibility='hidden';const place=(e,k,def)=>{const v={...def,...l[k]};Object.assign(e.style,{left:v.x+'%',top:v.y+'%',width:v.w+'%',height:v.h+'%'});e.dataset.layoutKey=k};place(pic,'figure',frame);place(face,'face',photoFrame);const faceLayout={...photoFrame,...l.face};place(info,'intro',{x:Math.min(84,faceLayout.x+faceLayout.w-10),y:faceLayout.y+faceLayout.h-5.5,w:12.5,h:7.5});(d.scenarios||[]).forEach((v,i)=>{const k='scenario:'+v.id,e=add('af-note','');const noteText=document.createElement('span');noteText.textContent=v.name;noteText.style.cssText='display:block;white-space:normal';e.append(noteText);if(v.ho){const ho=document.createElement('span');ho.textContent=v.ho;ho.style.cssText='display:block;font-size:.82em;line-height:1.15;white-space:normal';noteText.append(ho)}place(e,k,{x:8+(i%2)*38,y:65+Math.floor(i/2)*6,w:35,h:5.5});e.style.background=l[k]?.color||'#e8dca9';e.dataset.url=v.url||''});(l.stamps||[]).forEach((v,i)=>{const e=add('af-stamp',v.text);place(e,'stamp:'+i,{x:v.x??55,y:v.y??75,w:v.w??35,h:v.h??8});e.style.color=v.color||'#a32b2b'});return page};})();
(()=>{window.archiveFront=function(c,d={},l={}){const f=document.createElement('div');const page=document.createElement('div');
page.className='archive-front';
f.className='af-sheet';
Object.assign(f.style,{left:'-8.45%',top:'-4.45%',width:'115%',height:'109%',containerType:'inline-size'});
page.append(f);f.style.background='white url("archive-sheet.svg#svgView(preserveAspectRatio(none))") center / 100% 100% no-repeat';const add=(cls,t,p=f)=>{const e=document.createElement('div');e.className=cls;Object.assign(e.style,{position:'absolute',boxSizing:'border-box'});e.textContent=t||'';p.append(e);return e};const field=(el,key,val)=>{const span=document.createElement('span');span.className='entry-text';span.textContent=val;el.append(key+'　',span)};
const number=add('af-file',String(c.id??''));Object.assign(number.style,{left:'20%',right:'33%',border:'none',color:'#151515',overflow:'hidden'});if(Array.isArray(d.record?.profile)&&d.record.profile.length){
 const profile=Object.fromEntries(d.record.profile);
 const row=(cls,top)=>{const e=add(cls);Object.assign(e.style,{top:top+'%',height:'1.95%',font:'1.48cqw/1.45 Arial,sans-serif',letterSpacing:'0',whiteSpace:'nowrap',overflow:'hidden'});return e};
 const group=(e,key,val)=>{if(e.childNodes.length)e.append('　');field(e,key.toUpperCase(),val||'—')};
 const name=row('af-name',16.8);group(name,'NAME',d.profile?.name||c.name);
 if(d.sourceUrl){const cs=document.createElement('span');cs.className='af-profile-cs';cs.dataset.csUrl=d.sourceUrl;cs.textContent='CS ↗ '+d.sourceUrl.split('/').pop();cs.title='キャラクターシートを開く';cs.style.cssText='margin-left:1.2cqw;text-decoration:underline;cursor:pointer';name.append(cs)}
 if(String(c.id)==='143'){const color=document.createElement('span');color.textContent='#E95464';color.style.cssText='margin-left:1.2cqw;color:#e95464;font-weight:bold';name.append(color)}
 const id=row('af-id',18.75);group(id,'ID',String(c.id));group(id,'REGISTRATION DAY',d.registrationDay||'—');for(const k of ['status','era'])group(id,k,profile[k]);
 const details=row('af-registration',20.7);for(const k of ['job','gender','age','birth','mbti'])group(details,k,profile[k]);
 const last=row('af-registration',22.65);for(const k of ['sign','area','attr'])group(last,k,profile[k]);
}else{field(add('af-name'),'NAME',(c.name||'')+' / '+(d.englishName||''));field(add('af-id'),'ID',c.id);field(add('af-registration'),'REGISTRATION DAY',d.registrationDay||'—');}const grid=add('af-figure','');
const frame={x:13,y:26.4,w:39,h:55};
Object.assign(grid.style,{left:frame.x+'%',top:frame.y+'%',width:frame.w+'%',height:frame.h+'%',pointerEvents:'none'});
const pic=add('af-figure','');
Object.assign(pic.style,{background:'none',border:'1px solid transparent'});
const im=document.createElement('img');im.draggable=false;im.src=c.imageUrl||'';pic.append(im);const face=add('af-face','');if(c.csIconUrl){const i=document.createElement('img');i.src=c.csIconUrl;face.append(i)}const info=add('af-info');field(info,'AGE',d.profile?.age||'—');info.append('\n');field(info,'SEX',d.profile?.sex||'—');info.append('\n');field(info,'PERIOD',(d.eras||[]).join(' / '));const place=(e,k,def)=>{const v={...def,...l[k]};Object.assign(e.style,{left:v.x+'%',top:v.y+'%',width:v.w+'%',height:v.h+'%'});e.dataset.layoutKey=k};place(pic,'figure',frame);place(face,'face',{x:55,y:27,w:37,h:29});(d.scenarios||[]).forEach((v,i)=>{const k='scenario:'+v.id,e=add('af-note',v.name);place(e,k,{x:8+(i%3)*27,y:65+Math.floor(i/3)*5,w:30,h:5});e.style.background=l[k]?.color||'#e8dca9';e.dataset.url=v.url||''});(l.stamps||[]).forEach((v,i)=>{const e=add('af-stamp',v.text);place(e,'stamp:'+i,{x:v.x??55,y:v.y??75,w:v.w??35,h:v.h??8});e.style.color=v.color||'#a32b2b'});return page};})();
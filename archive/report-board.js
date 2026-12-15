window.archiveRenderReportBoard=function({body,card,reportData,character,openArchivePage=()=>{},applyReportNoteGeometry=()=>{},settings={}}){
 const reports=reportData?.reports||[];
 const el=(tag,text,parent=body,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
 const link=(parent,text,url)=>{const a=el('a',text,parent);try{const u=new URL(url,location.href);if(url&&['http:','https:'].includes(u.protocol)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'}}catch{}return a};
 const empty=text=>el('p',text);
 const itemSettings=key=>settings[key]||{};
 const globalSettings=itemSettings('_board');
 const keyFor=node=>node.dataset.reportEditKey;
 const val=(node,k,d)=>num(itemSettings(keyFor(node))[k],d);
 const sizeNode=(node,px,w)=>{const v=itemSettings(keyFor(node));node.style.width=(v.width!=null?Math.max(2,Math.min(90,num(v.width,20)))*w/100:px)+'px';};
 const angleNode=(node,a)=>val(node,'rotation',a);
 const moveNode=(node,x,y,w,h)=>({x:val(node,'x',x/w*100)*w/100,y:val(node,'y',y/h*100)*h/100});

 const num=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
 const applyText=(node,key)=>{const v=itemSettings(key);node.dataset.reportEditKey=key;const t=node.classList.contains('case-news-clipping')?node.querySelector('.case-news-articles'):node.querySelector('.case-name');if(t){t.style.setProperty('--report-text-scale',String(num(v.textScale,100)/100));t.style.position='relative';t.style.left=num(v.textX,0)+'%';t.style.top=num(v.textY,0)+'%';t.style.rotate=num(v.textRotation,0)+'deg';t.classList.add('report-adjusted-text');if(!node.classList.contains('case-news-clipping'))t.style.fontSize='calc(11px * var(--case-font-scale,1) * var(--report-text-scale,1))';}if(node.classList.contains('case-news-clipping')&&v.width)node.style.setProperty('width',Math.max(25,Math.min(90,num(v.width,30)))+'%','important');};

  if(!reports.length&&!(reportData?.relatedPeople||[]).length&&!(card._scenarioTitles||[]).length){empty('関連卓・関係者のデータがありません。');return}
  body.classList.add('case-board-body');
  const own=character.name||'FILE '+card.dataset.characterId;
  const safeImage=src=>typeof src==='string'&&(/^(?:report-images\/[a-f0-9]+-(?:\d+|portrait)\.(?:png|jpg|webp|gif|avif)|\.\.\/characters\/[\w./-]+)$/i.test(src));
  function photo(parent,src,name,person){
   const frame=el('div',null,parent,'case-photo');
   if(safeImage(src)){const im=el('img',null,frame);im.src=src;im.alt=name;im.loading='lazy';im.onerror=()=>{im.remove();fallback()}}
   else fallback();
   function fallback(){const holder=el('div',null,frame,'case-placeholder');if(person){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 80 80');svg.setAttribute('aria-hidden','true');const head=document.createElementNS(ns,'circle');head.setAttribute('cx','40');head.setAttribute('cy','25');head.setAttribute('r','14');const shoulders=document.createElementNS(ns,'path');shoulders.setAttribute('d','M10 74 Q10 45 40 45 Q70 45 70 74Z');svg.append(head,shoulders);holder.append(svg)}else el('span','NO IMAGE',holder)}
   return frame
  }
  function paperCard(parent,name,url,src,person,meta,data){const item=el('div',null,parent,person?'case-person':'case-event');if(person){const p=Object.fromEntries(data?.content?.properties||[]);const color=p['文字色']||data?.textColor||data?.color||(!data?card.querySelector('.archive-front')?.dataset.characterColor:'');if(/^#[0-9a-f]{6}$/i.test(color||''))item.style.setProperty('--case-person-color',color)}photo(item,src,name,person);item.setAttribute('aria-label',name);item.title=name;const cap=el('div',null,item,'case-name');if(url){link(cap,name,url);const photo=item.querySelector('.case-photo');const a=link(item,'',url);a.className='case-photo-link';a.setAttribute('aria-label',name+'のページを開く');a.append(photo);item.prepend(a);if(data)for(const anchor of item.querySelectorAll('a'))anchor.onclick=e=>{e.preventDefault();e.stopPropagation();openArchivePage(card,data,person?'PERSON':'REPORT')}}else el('span',name,cap);if(person&&item.querySelector('.case-placeholder')){const v=JSON.parse(card.querySelector('.archive-front')?.dataset.personMaterial||'{}');if(v.material)window.archiveNoteMaterial?.(item,v,'memo_02','#f3e7b3');applyReportNoteGeometry(item,v);window.archiveRotateText(cap,v);cap.style.setProperty('color','inherit','important')}return item}
  const self=reports.flatMap(r=>r.participants||[]).find(p=>p.id===reportData?.selfId||p.characterId===card.dataset.characterId);
  const board=el('section',null,body,'case-board case-network'),stage=el('div',null,board,'case-stage');
  const origin=paperCard(stage,own,'','',true,'FILE '+card.dataset.characterId);origin.classList.add('case-origin');
  const standing=card.querySelector('[data-layout-key="figure"] img');const cropped=card.querySelector('.af-face img');
  if(standing?.src){const frame=origin.querySelector('.case-photo');frame.replaceChildren();const img=el('img',null,frame);img.src=cropped?.src||standing.src;img.alt=own}
  else if(self?.image){const frame=origin.querySelector('.case-photo');frame.replaceChildren();const img=el('img',null,frame);img.src=self.image;img.alt=own}
  const events=[],persons=new Map(),edges=[];
  function addPerson(p,event){if(!p.name||p.id===reportData?.selfId||p.characterId===card.dataset.characterId)return;const key=p.id||p.name;let node=persons.get(key);if(!node){node={...p,events:[],card:paperCard(stage,p.name,p.url,p.standingImage||p.image,true,'',p)};node.card.classList.add('case-network-person');persons.set(key,node)}if(p.relationship&&!node.relationship)node.relationship=p.relationship;if(event&&!node.events.includes(event))node.events.push(event)}
  const dateKey=r=>{const t=Date.parse(r.date||'');return Number.isFinite(t)?t:Infinity};
  const chronological=[...reports].sort((a,b)=>dateKey(a)-dateKey(b));
  const titleList=el('div',null,stage,'case-notebook-titles case-news-stack');
  const seenTitles=new Set();
  let clipping=null,clippingSize=0,clippingIndex=0;
  const newsVariants=['step-right','column','step-left','wide','corner','digest'];
  let newsSeed=2166136261;for(const ch of String(card.dataset.characterId||character.id||own))newsSeed=Math.imul(newsSeed^ch.charCodeAt(0),16777619);
  for(let j=newsVariants.length-1;j>0;j--){newsSeed=(Math.imul(newsSeed,1664525)+1013904223)>>>0;const k=newsSeed%(j+1);[newsVariants[j],newsVariants[k]]=[newsVariants[k],newsVariants[j]]}
  function addClippingEntry(r){
   const name=String(r.name||'').trim();if(!name||seenTitles.has(name))return;seenTitles.add(name);
   if(!clipping||clippingSize>=5){
    clipping=el('div',null,titleList,'case-news-clipping');
    const variant=itemSettings('news:'+clippingIndex).cut||newsVariants[clippingIndex%newsVariants.length];clippingIndex++;
    clipping.dataset.newsCut=variant;
    el('div','CASE CHRONICLE',clipping,'case-news-masthead');
    el('div','SESSION INDEX',clipping,'case-news-kicker');
    el('div',null,clipping,'case-news-articles');
    clippingSize=0;
   }
   clippingSize++;
   const row=el('div',null,clipping.querySelector('.case-news-articles'),'case-notebook-title');
   const date=String(r.date||'').trim();
   if(date)el('time',date.replace(/-/g,'.'),row,'case-news-date');
   el('span',name,row,'case-news-name');
   const props=Object.fromEntries(r.content?.properties||[]);
   const report=String(props.report||'');
   const participants=r.participants||[];
   const unique=arr=>[...new Set(arr.map(v=>String(v||'').trim()).filter(Boolean))];
   const details=el('div',null,row,'case-news-details');
   const addMeta=(label,value)=>{if(!value)return;const line=el('span',null,details,'case-news-meta');el('b',label+' ',line);el('span',value,line)};
   const author=report.match(/(?:^|\n)\s*作者(?:様)?\s*[:：]\s*([^\n]+)/)?.[1]?.trim();
   const kp=unique(participants.filter(p=>p.role==='KEEPER').map(p=>p.name));
   const kpText=report.match(/(?:^|\n)\s*(?:KP|ᴋᴘ)\s*[┈─:：]+\s*([^\n]+)/i)?.[1]?.trim();
   const pc=unique(participants.filter(p=>/INVESTIGATOR/.test(p.role||'')).map(p=>p.name));
   const pl=unique(participants.filter(p=>p.role==='PLAYER').map(p=>p.name));
   const pairs=unique(report.split(/\r?\n/).filter(line=>line.includes('⸝')&&!/(?:PL|ᴘʟ)\s*⸝\s*(?:PC|ᴘᴄ)/i.test(line)).map(line=>line.trim()));
   addMeta('AUTHOR',author);
   addMeta('KP',kpText||kp.join(' / '));
   addMeta('HO',String(props.HO||'').trim());
   if(pairs.length){const roster=el('span',null,details,'case-news-roster');el('b','PL / PC ',roster);for(const pair of pairs)el('span',pair,roster,'case-news-pair')}
   else{addMeta('PC',pc.join(' / '));addMeta('PL',pl.join(' / '))}
  }
  for(const r of chronological)addClippingEntry(r);
  for(const note of card._scenarioTitles||[])addClippingEntry(note);

  for(const r of chronological){const item=paperCard(stage,r.name,r.url,r.images?.[0],false,r.date||'',r);item.classList.add('case-main');const clip=el('span',null,item,'case-clip');window.archiveMaterial?.(clip,'paperclip_'+String(events.length%7+1).padStart(2,'0'),null);clip.classList.add('real-case-clip');const event={r,card:item};events.push(event);for(const p of r.participants||[])if(/INVESTIGATOR|RELATED/.test(p.role))addPerson(p,event)}
  for(const p of reportData?.relatedPeople||[])addPerson(p,null);
  // Red thread denotes explicit interpersonal relationships only; keep all reports and portraits.
  for(const p of persons.values()){
   const label=String(p.relationship||'').trim();
   if(label)edges.push({a:origin,b:p.card,label,relation:true,meetings:p.events.length});
  }
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('case-threads');svg.setAttribute('aria-hidden','true');stage.prepend(svg);
  const threadPatternId='case-thread-'+Math.random().toString(36).slice(2);
  const defs=document.createElementNS(ns,'defs'),pattern=document.createElementNS(ns,'pattern'),threadImage=document.createElementNS(ns,'image');
  pattern.setAttribute('id',threadPatternId);pattern.setAttribute('patternUnits','userSpaceOnUse');pattern.setAttribute('width','30');pattern.setAttribute('height','2');
  threadImage.setAttribute('href','data:image/webp;base64,UklGRkQBAABXRUJQVlA4WAoAAAAQAAAAYwAABQAAQUxQSEUAAAARP0CogRnV4ealgRJERGjwuGAUSVIkLDAOKAtjoXHA4IC1sP7jvt8R/c/0ABsrgOUzrAywguM+/5QkVanF3ohlWveoOgIAVlA4INgAAADwBQCdASpkAAYAPulorVCpJaQipIwBIB0JR80WrBKvpVAV7M0smjndXqTrbU1LT6UUU6ptQPFGIAD+H9+bLJ8llMxlqrBNvrs7BzEH/ye0dhvMEdhmr+VXyZB+E6q1KfHJPDpp5TB0VOlwH/z7gVfHri6prMgaH6peUUqTvV6wQ8kYKryvaP1Y45M0fBIRfILmigXBEx6xcL98h2PBXLF1Bz64Ru+VDcqklMEAzrEUvPttER26THoicWgdbyMbwYFlqfT10PRCFA5wnle1uKhdK3Ea2DD+AAA=');threadImage.setAttribute('width','30');threadImage.setAttribute('height','2');threadImage.setAttribute('preserveAspectRatio','none');pattern.append(threadImage);defs.append(pattern);svg.prepend(defs);
  // Connect actual paper pins; no floating endpoints or pre-drawn polygons.
  const pinLimit=n=>Math.max(0,Math.min(40,Math.round(n)));
  const threadNodes=[origin,...events.map(e=>e.card),...Array.from(persons.values(),p=>p.card)];
  origin.dataset.reportEditKey='self';for(const e of events)e.card.dataset.reportEditKey='report:'+String(e.r.id||e.r.url||e.r.name);for(const [k,p] of persons)p.card.dataset.reportEditKey='person:'+k;
  const pins=new Map(),decorativePaths=[],used=new Set();
  const pairKey=(a,b)=>[threadNodes.indexOf(a),threadNodes.indexOf(b)].sort((x,y)=>x-y).join(':');
  for(const e of edges)used.add(pairKey(e.a,e.b));
  function ensurePin(node){
   if(pins.has(node))return;
   const pin=el('span',null,node,'case-thread-pin');pin.dataset.reportPin=keyFor(node);pin.dataset.autoPlaced=modified(node)&&!itemSettings(keyFor(node)).pinAutoPlaced?'0':'1';pin.setAttribute('aria-hidden','true');
   const defaultX=38+pinRank(node)*38,v=itemSettings(keyFor(node));pin.style.left=num(v.pinX,defaultX)+'%';pin.style.top=num(v.pinY,0)+'%';pin.style.width=pin.style.height=num(v.pinSize,7)+'px';if(v.pinColor&&/^#[0-9a-f]{6}$/i.test(v.pinColor))pin.style.background=v.pinColor;pin.style.visibility=v.pinHidden?'hidden':'';pins.set(node,pin);
  }
  function pinRank(node){let h=2166136261;for(const c of String(character.id)+'|'+keyFor(node))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
  const stablePair=(a,b)=>JSON.stringify([keyFor(a),keyFor(b)].sort());
  const removed=new Set(globalSettings.removedThreads||[]);
  const threadInfo=[];
  const registerThread=(path,a,b,kind)=>{const id=stablePair(a,b);path.dataset.threadId=id;threadInfo.push({id,kind,a:keyFor(a),b:keyFor(b),label:(a.title||keyFor(a))+' ↔ '+(b.title||keyFor(b)),hidden:removed.has(id)});path.dataset.threadRemoved=removed.has(id)?'1':'0';};
  function addDecor(a,b,kind='auto'){
   if(a===b||used.has(pairKey(a,b)))return false;
   used.add(pairKey(a,b));ensurePin(a);ensurePin(b);
   const path=document.createElementNS(ns,'path');path.classList.add('case-decor-thread');svg.append(path);registerThread(path,a,b,kind);decorativePaths.push({path,a,b});return true;
  }
  // Explicit pins and manually joined pins take priority over the automatic fill.
  const byKey=new Map(threadNodes.map(n=>[keyFor(n),n]));
  const available=n=>{const v=itemSettings(keyFor(n));return v.pinEnabled!==false&&!v.pinHidden};
  const modified=n=>{const v=itemSettings(keyFor(n));return v.pinEnabled===true||['pinX','pinY','pinSize','pinColor'].some(k=>v[k]!=null)};
  for(const n of threadNodes)if(available(n)&&modified(n))ensurePin(n);
  const manual=(globalSettings.connections||[]).map(([a,b])=>[byKey.get(a),byKey.get(b)]).filter(([a,b])=>a&&b&&a!==b&&available(a)&&available(b));
  for(const [a,b] of manual){ensurePin(a);ensurePin(b)}
  const autoCount=pinLimit(num(globalSettings.autoPinCount,3));
  const autoNodes=threadNodes.filter(n=>available(n)&&!pins.has(n)).sort((a,b)=>pinRank(a)-pinRank(b));
  for(const n of autoNodes.slice(0,Math.max(0,autoCount-[...pins.keys()].filter(n=>itemSettings(keyFor(n)).pinAutoPlaced).length)))ensurePin(n);
  for(const [a,b] of manual){used.delete(pairKey(a,b));addDecor(a,b,'manual')}
  const candidates=[];
  const selected=threadNodes.filter(n=>pins.has(n));
  for(let j=0;j<selected.length;j++)for(let k=j+1;k<selected.length;k++){
   const a=selected[j],b=selected[k];if(!used.has(pairKey(a,b)))candidates.push({a,b,rank:pinRank(a)+pinRank(b)+Math.abs(pinRank(a)-pinRank(b))*.38});
  }
  candidates.sort((a,b)=>a.rank-b.rank);
  const target=pinLimit(num(globalSettings.threadCount,Math.max(2,Math.min(8,Math.round(selected.length*.7)+1))));
  if(!globalSettings.autoThreadsHidden){let count=0;for(const {a,b} of candidates){if(count>=target)break;if(addDecor(a,b))count++}}
  const manualKeys=new Set(manual.map(([a,b])=>pairKey(a,b)));
  for(const edge of edges){if(!edge.noThread&&pins.has(edge.a)&&pins.has(edge.b)&&!manualKeys.has(pairKey(edge.a,edge.b))){edge.line=document.createElementNS(ns,'path');if(edge.shared)edge.line.classList.add('case-shared-thread');if(edge.relation)edge.line.style.strokeWidth=String(Math.min(5,1+Math.max(0,(edge.meetings||0)-1)*.85));svg.append(edge.line);registerThread(edge.line,edge.a,edge.b,'relation')}if(edge.label)edge.tag=el('div',edge.label,stage,'case-edge-label case-network-label')}
  // Stable variation per character and individual photo, across reloads and resizing.
  const jitter=new Map();
  function variation(node,key){
   const seed=String(card.dataset.characterId||character.id||character.name)+'|'+key;
   let hash=2166136261;
   for(const ch of seed){hash=Math.imul(hash^ch.charCodeAt(0),16777619)}
   function rand(){hash=(hash+0x6D2B79F5)|0;let t=hash;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}
   jitter.set(node,{x:rand(),y:rand(),angle:(rand()-.5)*9});
  }
  const frameSlots={portrait:0,wide:0};
  const framePools={portrait:['instant-mini','print','instant','borderless','taped','matte','clipped'],wide:['film','instant-wide','print','slide','borderless','taped','matte','clipped']};
  let frameSeed=2166136261;for(const ch of String(card.dataset.characterId||character.id||own))frameSeed=Math.imul(frameSeed^ch.charCodeAt(0),16777619);
  // Shuffle each pool once and cycle through it, so adjacent photos do not all look alike.
  for(const pool of Object.values(framePools))for(let j=pool.length-1;j>0;j--){frameSeed=(Math.imul(frameSeed,1664525)+1013904223)>>>0;const k=frameSeed%(j+1);[pool[j],pool[k]]=[pool[k],pool[j]]}
  function assignPhotoFrame(node,key,person){
   const img=node.querySelector('.case-photo img');if(!img)return;
   const slot=frameSlots[person?'portrait':'wide']++;
   const choose=()=>{
    const ratio=img.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:(person?.8:1.6);
    const options=framePools[ratio<.95?'portrait':ratio>1.25?'wide':person?'portrait':'wide'];
    node.dataset.photoFrame=itemSettings(keyFor(node)).frame||options[slot%options.length];
    node.style.setProperty('--photo-ratio',String(Math.max(.65,Math.min(2.05,ratio))));
   };
   choose();if(!img.complete)img.addEventListener('load',()=>{choose();requestAnimationFrame(layout)},{once:true});
  }
  variation(origin,'self');assignPhotoFrame(origin,'self',true);applyText(origin,'self');
  for(const e of events){const key='report:'+String(e.r.id||e.r.url||e.r.name);variation(e.card,key);assignPhotoFrame(e.card,key,false);applyText(e.card,key)}
  for(const [key,p] of persons){variation(p.card,'person:'+key);assignPhotoFrame(p.card,'person:'+key,true);applyText(p.card,'person:'+key)}
  const newsScraps=Array.from(titleList.querySelectorAll('.case-news-clipping'));
  newsScraps.forEach((node,j)=>applyText(node,'news:'+j));
  const newsHeight=()=>newsScraps.length?Math.max(...newsScraps.map(n=>n.offsetHeight+22),Math.ceil(newsScraps.reduce((sum,n)=>sum+n.offsetHeight+10,0)*.56)):0;
  function placeNewspapers(w,height,photoBoxes){
   titleList.style.width=w+'px';titleList.style.height=height+'px';
   const placed=[],obstacles=Array.from(photoBoxes.values()),laneCount=[0,0,0];
   const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.hx,b.x+b.hx)-Math.max(a.x-a.hx,b.x-b.hx))*Math.max(0,Math.min(a.y+a.hy,b.y+b.hy)-Math.max(a.y-a.hy,b.y-b.hy));
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   newsScraps.forEach((paper,i)=>{
    const pw=paper.offsetWidth,ph=paper.offsetHeight;if(!pw||!ph)return;
    const cut=paper.dataset.newsCut;
    if(cut==='step-left'||cut==='step-right'){
     const rows=paper.querySelectorAll('.case-notebook-title'),third=rows[2];
     if(third){const y=Math.max(0,Math.min(ph,third.offsetTop));paper.style.setProperty('--news-cut',cut==='step-right'?'polygon(0 0,100% 0,100% '+y+'px,72% '+y+'px,72% 100%,0 100%)':'polygon(0 0,100% 0,100% 100%,29% 100%,29% '+y+'px,0 '+y+'px)');}
     else paper.style.setProperty('--news-cut','polygon(0 0,100% 0,100% 100%,0 100%)');
    }
    const hx=pw/2+ph*.025,hy=ph/2+pw*.025,area=4*hx*hy;
    const minX=hx-12,maxX=Math.max(minX,w-hx+12),minY=hy+5,maxY=Math.max(minY,height-hy-5);
    const preferredY=minY+(maxY-minY)*(i+.5)/newsScraps.length;
    const xs=Array.from({length:15},(_,j)=>minX+(maxX-minX)*j/14);
    const samples=Math.max(4,Math.min(90,Math.ceil(height/10)));
    const candidatesY=[preferredY,...Array.from({length:samples},(_,j)=>minY+(maxY-minY)*j/(samples-1))];
    for(const b of obstacles){
     for(const sign of [-1,1]){xs.push(clamp(b.x+sign*(b.hx+hx*.55),minX,maxX));candidatesY.push(clamp(b.y+sign*(b.hy+hy*.45),minY,maxY))}
    }
    let best=null;
    for(const x of xs)for(const y of candidatesY){
     const box={x,y,hx,hy},lane=Math.min(2,Math.max(0,Math.floor(x/w*3)));
     const covers=obstacles.map(b=>overlap(box,b)/area);
     const cover=Math.min(1,covers.reduce((a,b)=>a+b,0)),largest=Math.max(0,...covers);
     const newsCover=placed.reduce((sum,b)=>sum+overlap(box,b)/Math.min(area,4*b.hx*b.hy),0);
     const desired=obstacles.length?.24:0;
     const edgePenalty=(Math.max(0,hx-x)+Math.max(0,x+hx-w))/Math.max(1,pw);
     const cost=Math.abs(cover-desired)*12+Math.max(0,cover-.42)*45+Math.max(0,.10-largest)*5+Math.max(0,newsCover-.07)*75+laneCount[lane]*.24+edgePenalty*2+Math.abs(y-preferredY)/Math.max(1,height)*1.0;
     if(!best||cost<best.cost)best={...box,lane,cost};
    }
    if(!best)return;
    const m=moveNode(paper,best.x,best.y,w,height);paper.style.left=(m.x-pw/2)+'px';paper.style.top=(m.y-ph/2)+'px';if(itemSettings(keyFor(paper)).rotation!=null)paper.style.setProperty('--news-angle',angleNode(paper,0)+'deg');laneCount[best.lane]++;placed.push({...best,...m});
   });
  }
  const layout=()=>{
   if(!stage.isConnected||!stage.clientWidth)return;
   titleList.style.width=stage.clientWidth+'px';
   const w=stage.clientWidth,available=Math.max(300,body.clientHeight||card.offsetHeight-82),n=events.length;
   const nodes=Array.from(persons.values()),left=nodes.filter((p,k)=>k%2===0),right=nodes.filter((p,k)=>k%2===1);
   const count=n+nodes.length;
   // Crowded files: stagger the dated reports across the sheet, then find open
   // spaces for portraits. The scrollable sheet bounds the entire composition.
   const participantCount=e=>new Set((e.r.participants||[]).filter(p=>/INVESTIGATOR|RELATED/.test(p.role)).map(p=>p.id||p.name).filter(Boolean)).size;
   const reportWeight=e=>Math.min(1.42,.82+.13*Math.sqrt(Math.max(1,participantCount(e)))+.045*Math.max(0,participantCount(e)-2));
   const dense=n>=6||count>=14;
   body.classList.toggle('case-dense',dense);
   if(dense){
    const clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
    const cols=w>=300?3:2,rows=Math.max(1,Math.ceil(n/cols));
    const ew=Math.max(54,Math.min(132,w/(cols+1.95))*.84);
    const pw=Math.max(26,Math.min(50,w*.087,Math.sqrt(w*available/Math.max(1,count))*.44)*.85);
    sizeNode(origin,pw*1.65,w);
    for(const e of events)sizeNode(e.card,ew*reportWeight(e),w);
    for(const p of nodes)sizeNode(p.card,pw,w);
    for(const node of [origin,...events.map(e=>e.card),...nodes.map(p=>p.card)]){
     node.style.padding=node===origin?'4px':'3px';node.style.setProperty('--case-font-scale',String(node===origin?.90:Math.max(.63,Math.min(.95,node.offsetWidth/92))));
    }
    const boxes=new Map(),sizes=new Map();
    const extent=node=>{if(sizes.has(node))return sizes.get(node);const r=angleNode(node,jitter.get(node).angle*.72)*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r)),v={hx:(node.offsetWidth*c+node.offsetHeight*s)/2,hy:(node.offsetWidth*s+node.offsetHeight*c)/2};sizes.set(node,v);return v};
    function put(node,x,y){({x,y}=moveNode(node,x,y,w,height));node.style.left=x+'px';node.style.top=y+'px';node.style.transform='translate(-50%,-50%) rotate('+angleNode(node,jitter.get(node).angle*.72)+'deg)';boxes.set(node,{x,y,...extent(node)})}
    const originSize=extent(origin),rowGap=Math.max(40,pw*1.02),selfBand=originSize.hy*2+Math.max(12,pw*.32);
    const maxPersonH=Math.max(0,...nodes.map(p=>extent(p.card).hy*2));
    const rowInfo=Array.from({length:rows},(_,j)=>{const items=events.slice(j*cols,(j+1)*cols);return {items,h:Math.max(20,...items.map(e=>extent(e.card).hy*2))+rowGap}});
    const rowTotal=rowInfo.reduce((sum,row)=>sum+row.h,0);
    const height=Math.ceil(Math.max(available,newsHeight(),rowTotal+selfBand+22,nodes.length*(maxPersonH+8)/4+32));
    stage.style.height=height+'px';
    const extra=Math.max(0,(height-selfBand-22-rowTotal)/rows),split=Math.ceil(rows/2);
    let cursor=11,cy=height/2;
    for(let row=0;row<rows;row++){
     if(row===split){cy=cursor+selfBand/2;cursor+=selfBand}
     const info=rowInfo[row],rowH=info.h+extra,items=info.items;
     const widths=items.map(e=>extent(e.card).hx*2),total=widths.reduce((a,b)=>a+b,0),free=Math.max(0,w-total-24);
     const gap=items.length>1?Math.min(35,free/(items.length-1)*.65):0;
     let xCursor=(w-total-gap*Math.max(0,items.length-1))/2;
     const drift=(jitter.get(items[0]?.card||origin).x-.5)*Math.min(42,Math.max(0,w-total-gap*Math.max(0,items.length-1)-18));
     items.forEach((e,col)=>{const a=extent(e.card),r=jitter.get(e.card),x=clamp(xCursor+a.hx+drift+(r.x-.5)*Math.min(10,gap*.4),a.hx+3,w-a.hx-9);const y=cursor+rowH/2+(col-(items.length-1)/2)*Math.min(10,rowGap*.24);put(e.card,x,y);xCursor+=widths[col]+gap});
     cursor+=rowH;
    }
    if(split===rows)cy=cursor+selfBand/2;
    put(origin,clamp(w/2+(jitter.get(origin).x-.5)*w*.10,originSize.hx+4,w-originSize.hx-12),cy);
    function collision(node,x,y){const a=extent(node);let score=0;for(const b of boxes.values()){
     const dx=Math.max(0,Math.min(x+a.hx,b.x+b.hx)-Math.max(x-a.hx,b.x-b.hx)),dy=Math.max(0,Math.min(y+a.hy,b.y+b.hy)-Math.max(y-a.hy,b.y-b.hy));
     if(dx&&dy){const r=dx*dy/Math.max(1,Math.min(4*a.hx*a.hy,4*b.hx*b.hy));score+=r*r*400000+r*2500}
     const nearX=Math.max(0,a.hx+b.hx+7-Math.abs(x-b.x)),nearY=Math.max(0,a.hy+b.hy+7-Math.abs(y-b.y));score+=nearX*nearY*.35;
    }return score}
    // Spread people over the whole page, not just the central empty band.
    const personalBoxes=[];
    const anchorFor=p=>{
     const direct=String(p.relationship||'').trim();
     if(direct)return [boxes.get(origin)];
     return p.events.map(e=>boxes.get(e.card)).filter(Boolean);
    };
    const peopleOrder=[...nodes].sort((a,b)=>Number(!!String(a.relationship||'').trim())-Number(!!String(b.relationship||'').trim())||a.events.length-b.events.length||jitter.get(a.card).y-jitter.get(b.card).y);
    for(const p of peopleOrder){
     const a=extent(p.card),r=jitter.get(p.card),anchors=anchorFor(p);
     const minX=Math.max(a.hx-10,0),maxX=Math.max(minX,w-a.hx-13),minY=a.hy+5,maxY=Math.max(minY,height-a.hy-5);
     const ax=anchors.length?anchors.reduce((sum,b)=>sum+b.x,0)/anchors.length:w*(.15+.7*r.x);
     const ay=anchors.length?anchors.reduce((sum,b)=>sum+b.y,0)/anchors.length:height*(.10+.8*r.y);
     const angle=r.x*Math.PI*2,reach=anchors.length===1?Math.max(anchors[0].hx,anchors[0].hy)+Math.max(a.hx,a.hy)+12:pw*.85;
     const targetX=clamp(ax+Math.cos(angle)*reach,minX,maxX),targetY=clamp(ay+Math.sin(angle)*reach,minY,maxY);
     let best={x:targetX,y:targetY,cost:Infinity};
     const xs=[targetX,...Array.from({length:31},(_,j)=>minX+(maxX-minX)*j/30)];
     const samples=Math.max(30,Math.ceil(height/11)),ys=[targetY,...Array.from({length:samples},(_,j)=>minY+(maxY-minY)*j/(samples-1))];
     for(const x of xs)for(const y of ys){
      let spread=0,proximity=0;
      for(const b of personalBoxes){const d=Math.hypot(x-b.x,y-b.y);spread+=Math.max(0,pw*2.1-d)**2*.6}
      if(anchors.length){
       for(const b of anchors){const dx=Math.max(0,Math.abs(x-b.x)-b.hx-a.hx),dy=Math.max(0,Math.abs(y-b.y)-b.hy-a.hy);proximity+=dx*dx+dy*dy}
       proximity/=anchors.length;
      }
      const cost=collision(p.card,x,y)+proximity*.65+.09*(x-targetX)**2+.09*(y-targetY)**2+spread;
      if(cost<best.cost)best={x,y,cost};
     }
     put(p.card,best.x,best.y);personalBoxes.push(boxes.get(p.card));
    }
    placeNewspapers(w,height,boxes);drawThreads(w,height,true);return;
   }
   const density=Math.max(.48,Math.min(1.55,Math.sqrt(7/Math.max(1,count))));
   let pw=Math.max(29,Math.min(120,78*density,w*.17*density,w/(Math.sqrt(count+1)*1.95))*.85);
   let ew=Math.max(55,Math.min(320,210*density,w*.45*density,(available-90-Math.max(0,n-1)*8)/Math.max(1,n)/.85,nodes.length?w-2*pw-40:w*.76)*.85);
   let gap=Math.max(5,Math.min(23,15*density)),oh,heights,sideH,centralH;
   const measure=()=>{
    sizeNode(origin,pw*1.1,w);for(const e of events)sizeNode(e.card,Math.min(w*.60,ew*reportWeight(e)),w);for(const p of nodes)sizeNode(p.card,pw,w);
    const fontScale=Math.max(.68,Math.min(1.2,density));for(const item of [origin,...events.map(e=>e.card),...nodes.map(p=>p.card)]){item.style.setProperty('--case-font-scale',String(fontScale));item.style.padding=Math.max(3,5*density)+'px'}
    oh=origin.offsetHeight||pw*1.5;heights=events.map(e=>e.card.offsetHeight||ew*.625+36);
    sideH=Math.max(pw*1.35+25*density,...nodes.map(p=>p.card.offsetHeight||0));
    centralH=heights.reduce((a,b)=>a+b,0)+oh+Math.max(0,n)*gap;
   };
   measure();
   // First reduce photo sizes to fit the notebook; extremely crowded boards may still extend.
   for(let j=0;j<8;j++){const required=Math.max(centralH+24,Math.max(left.length,right.length)*(sideH+8)+20);if(required<=available+12)break;const factor=Math.max(.8,Math.min(.96,Math.sqrt(available/required)));const nextP=Math.max(29,pw*factor),nextE=Math.max(55,ew*factor);if(nextP===pw&&nextE===ew)break;pw=nextP;ew=nextE;gap=Math.max(5,gap*factor);measure()}
   const height=Math.max(available,newsHeight(),centralH+24,Math.max(left.length,right.length)*(sideH+8)+20);
   stage.style.height=height+'px';
   const cx=w/2,positions=new Map();
   function extent(node){const rad=angleNode(node,jitter.get(node).angle)*Math.PI/180;const c=Math.abs(Math.cos(rad)),s=Math.abs(Math.sin(rad));return {hx:(node.offsetWidth*c+node.offsetHeight*s)/2,hy:(node.offsetWidth*s+node.offsetHeight*c)/2}}
   function place(node,x,y){({x,y}=moveNode(node,x,y,w,height));node.style.left=x+'px';node.style.top=y+'px';node.style.transform='translate(-50%,-50%) rotate('+angleNode(node,jitter.get(node).angle)+'deg)';positions.set(node,{x,y,...extent(node)})}
   const clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
   function penalty(node,x,y){const a=extent(node);let cost=0;for(const [other,b] of positions){if(other===node)continue;const dx=Math.max(0,Math.min(x+a.hx,b.x+b.hx)-Math.max(x-a.hx,b.x-b.hx)),dy=Math.max(0,Math.min(y+a.hy,b.y+b.hy)-Math.max(y-a.hy,b.y-b.hy));if(dx&&dy){const ratio=dx*dy/Math.max(1,Math.min(4*a.hx*a.hy,4*b.hx*b.hy));cost+=ratio*ratio*180000+ratio*1200}}return cost}
   let y=(height-centralH)/2,cy=height/2;
   const originAfter=Math.ceil(n/2);
   for(let j=0;j<=n;j++){
    if(j===originAfter){cy=y+oh/2;place(origin,cx+(jitter.get(origin).x-.5)*w*.10,cy);y+=oh+gap}
    if(j<n){const e=events[j],halfW=e.card.offsetWidth/2;place(e.card,clamp(cx+(jitter.get(e.card).x-.5)*w*.19,halfW+12,w-halfW-20),y+heights[j]/2);y+=heights[j]+gap}
   }
   // Place session-only participants around their own reports first, then direct contacts.
   const peopleOrder=[...nodes].sort((a,b)=>Number(!!String(a.relationship||'').trim())-Number(!!String(b.relationship||'').trim())||a.events.length-b.events.length||jitter.get(a.card).y-jitter.get(b.card).y);
   for(const p of peopleOrder){
    const a=extent(p.card),r=jitter.get(p.card),direct=String(p.relationship||'').trim();
    const anchors=direct?[positions.get(origin)]:p.events.map(e=>positions.get(e.card)).filter(Boolean);
    const ax=anchors.length?anchors.reduce((sum,b)=>sum+b.x,0)/anchors.length:w*(.15+.7*r.x);
    const ay=anchors.length?anchors.reduce((sum,b)=>sum+b.y,0)/anchors.length:height*(.1+.8*r.y);
    const minX=Math.max(0,a.hx-16),maxX=w-a.hx-13,minY=a.hy+7,maxY=height-a.hy-7;
    const angle=r.x*Math.PI*2,reach=anchors.length===1?Math.max(anchors[0].hx,anchors[0].hy)+Math.max(a.hx,a.hy)+10:pw*.8;
    const px=clamp(ax+Math.cos(angle)*reach,minX,maxX),py=clamp(ay+Math.sin(angle)*reach,minY,maxY);
    let best={x:px,y:py,cost:Infinity};
    for(const xx of [px,...Array.from({length:25},(_,j)=>minX+(maxX-minX)*j/24)])for(const yy of [py,...Array.from({length:31},(_,j)=>minY+(maxY-minY)*j/30)]){
     const x=clamp(xx,minX,maxX),y=clamp(yy,minY,maxY);
     let proximity=0;for(const b of anchors){const dx=Math.max(0,Math.abs(x-b.x)-a.hx-b.hx),dy=Math.max(0,Math.abs(y-b.y)-a.hy-b.hy);proximity+=dx*dx+dy*dy}
     proximity/=Math.max(1,anchors.length);
     const cost=penalty(p.card,x,y)+proximity*.7+.08*(x-px)**2+.08*(y-py)**2;
     if(cost<best.cost)best={x,y,cost};
    }
    place(p.card,best.x,best.y);
   }
   // Rebalance the larger report photos horizontally after the people have been placed.
   for(const e of events){
    const old=positions.get(e.card),a=extent(e.card),minX=Math.max(a.hx+8,cx-w*.23),maxX=Math.min(w-a.hx-16,cx+w*.23);
    let best={x:old.x,cost:Infinity};
    for(const xx of [old.x,...Array.from({length:25},(_,j)=>minX+(maxX-minX)*j/24)]){
     const x=clamp(xx,minX,maxX),cost=penalty(e.card,x,old.y)+.8*(x-old.x)**2;
     if(cost<best.cost)best={x,cost};
    }
    place(e.card,best.x,old.y);
   }
   placeNewspapers(w,height,positions);drawThreads(w,height,false);
  };
  function drawThreads(w,height,dense){
   board._redrawReportThreads=()=>drawThreads(w,height,dense);
   svg.setAttribute('viewBox','0 0 '+w+' '+height);
   const matrix=svg.getScreenCTM();
   if(!matrix)return;
   let inverse;try{inverse=matrix.inverse()}catch{return}
   const pinPoint=node=>{const pin=pins.get(node);if(!pin)return null;const r=pin.getBoundingClientRect();const p=new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(inverse);return Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null};
   const draw=(line,a,b)=>{if(!a||!b)return;
    line.setAttribute('d','M '+a.x+' '+a.y+' L '+b.x+' '+b.y);
    const decorative=line.classList.contains('case-decor-thread'),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(!line._material){const rect=document.createElementNS(ns,'rect');rect.setAttribute('fill','url(#'+threadPatternId+')');rect.setAttribute('stroke','none');line.before(rect);line._material=rect;line.style.strokeOpacity='0'}
    const material=line._material;material.style.display=line.dataset.threadRemoved==='1'?'none':'';material.dataset.threadId=line.dataset.threadId||'';const style=globalSettings.threadStyles?.[line.dataset.threadId]||{},color=style.color??globalSettings.threadColor;const thickness=(decorative?1.5:Math.max(2,parseFloat(line.style.strokeWidth)||2))*num(style.width??globalSettings.threadWidth,100)/100;material.setAttribute('fill',/^#[0-9a-f]{6}$/i.test(color||'')?color:'url(#'+threadPatternId+')');
    material.setAttribute('x','0');material.setAttribute('y',String(-thickness/2));material.setAttribute('width',String(len));material.setAttribute('height',String(thickness));
    material.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+')');material.setAttribute('opacity',String((decorative?.70:.95)*num(style.opacity??globalSettings.threadOpacity,100)/100));
   };
   svg.style.visibility=globalSettings.hideThreads?'hidden':'';for(const {path,a,b} of decorativePaths)draw(path,pinPoint(a),pinPoint(b));
   for(const edge of edges){
    const center=n=>{const r=n.getBoundingClientRect();return new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(inverse)};const a=pinPoint(edge.a)||center(edge.a),b=pinPoint(edge.b)||center(edge.b);
    if(edge.line)draw(edge.line,a,b);
    if(edge.tag){edge.tag.style.left=((a.x+b.x)/2)+'px';edge.tag.style.top=((a.y+b.y)/2)+'px'}
   }
  }
  board._reportThreads=threadInfo;board._reportLayout=layout;const ro=new ResizeObserver(layout);ro.observe(stage);board._threadCleanup=()=>ro.disconnect();requestAnimationFrame(layout);return board;
 };
const eraLabels={Modern:'現代',Medieval:'中世','Alternate Timeline':'パラレル','Qing Dynasty':'清代',Gaslight:'ガスライト','Early Modern':'近世',Taisho:'大正',Future:'未来',Showa:'昭和','1920s':'1920s'};
export const tagKey=value=>String(value??'').normalize('NFKC').trim().toLocaleLowerCase('ja');
export function tagsFor(data={}){
  const list=[...(Array.isArray(data.publicTags)?data.publicTags:[]),...(Array.isArray(data.traits)?data.traits:[]),...(Array.isArray(data.eras)?data.eras.map(x=>eraLabels[x]||x):[])];
  const unique=new Map();
  for(const t of list){
    const name=(typeof t==='string'?t:t?.name)?.trim();
    if(name&&!unique.has(tagKey(name)))unique.set(tagKey(name),name);
  }
  return unique;
}
export function collectTags(cards){
  const map=new Map();
  for(const card of cards)for(const [id,label] of card.tags){
    const entry=map.get(id)||{id,label,count:0};entry.count++;map.set(id,entry);
  }
  return [...map.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'ja'));
}
export function selectCards(cards,tag){return tag?cards.filter(c=>c.tags.has(tag)):cards}
function element(type,text,cls){const e=document.createElement(type);if(text)e.textContent=text;if(cls)e.className=cls;return e}
async function json(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function start(){
  const $=id=>document.getElementById(id), status=$('status'), index=$('tags'), cardsNode=$('cards'), search=$('search'), clear=$('clear');
  const root=new URL('../../characters/',location.href);
  const [paths,data]=await Promise.all([json(new URL('index.json',root)),json('../cs-data.json')]);
  if(!Array.isArray(paths))throw Error('キャラクター索引を読めません。');
  const settled=await Promise.allSettled(paths.filter(p=>/^\d+\/\d+\.json$/.test(p)).map(async p=>{
    const url=new URL(p,root), c=await json(url), base=new URL('.',url);
    if(!/^\d+$/.test(String(c.id)))throw Error('ファイル番号なし');
    const img=typeof c.image==='string'&&/^[^/\\]+\.(webp|png|jpe?g|avif)$/i.test(c.image)?new URL(c.image,base).href:'';
    return {id:String(c.id),name:String(c.name||c.id),img,tags:tagsFor(data[c.id])};
  }));
  const cards=[...new Map(settled.filter(x=>x.status==='fulfilled').map(x=>[x.value.id,x.value])).values()];
  const choices=collectTags(cards);
  let active=tagKey(new URLSearchParams(location.search).get('tag'));
  function toggle(id){
    active=active===id?'':id;
    const href=new URL(location.href), choice=choices.find(c=>c.id===active);
    if(choice)href.searchParams.set('tag',choice.label);else href.searchParams.delete('tag');
    history.replaceState(null,'',href);
    render();
  }
  function button(t){
    const b=element('button',t.label);b.type='button';b.setAttribute('aria-pressed',String(active===t.id));b.onclick=()=>toggle(t.id);return b;
  }
  function render(){
    const query=tagKey(search.value);
    const filtered=choices.filter(t=>!query||t.id.includes(query));
    const previous=document.activeElement?.dataset?.tagButton;
    index.replaceChildren();
    for(const t of filtered){
      const b=button(t);b.dataset.tagButton=t.id;
      b.append(element('small',String(t.count),'tag-count'));index.append(b);
      if(previous===t.id)b.focus({preventScroll:true});
    }
    if(!filtered.length)index.append(element('span',query?'一致するタグはありません。':'タグの登録がまだありません。'));
    clear.disabled=!active;
    const rows=selectCards(cards,active);
    const label=choices.find(c=>c.id===active)?.label;
    status.textContent=(active?'「'+(label||new URLSearchParams(location.search).get('tag')||active)+'」：':'')+rows.length+'件'+(settled.some(x=>x.status==='rejected')?'（読み込めない資料は除外）':'');
    cardsNode.replaceChildren();
    if(!rows.length)cardsNode.append(element('p','該当するキャラクターがいません。'));
    for(const c of rows){
      const card=element('article',null,'card'), link=element('a');
      link.href='../?character='+encodeURIComponent(c.id);
      const pic=element('div','FILE '+c.id,'portrait');
      if(c.img){const img=element('img');img.alt='';img.loading='lazy';img.src=c.img;img.onerror=()=>img.remove();pic.replaceChildren(img)}
      link.append(pic,element('small','FILE '+c.id),element('h2',c.name));
      const chips=element('div',null,'chips');
      for(const [id,label] of c.tags)chips.append(button({id,label}));
      card.append(link,chips);cardsNode.append(card);
    }
  }
  search.disabled=false;search.addEventListener('input',render);
  clear.onclick=()=>toggle(active);
  window.addEventListener('popstate',()=>{active=tagKey(new URLSearchParams(location.search).get('tag'));render()});
  render();
}
if(typeof document!=='undefined')start().catch(()=>{document.getElementById('status').textContent='一覧を読み込めませんでした。ページを再読み込みしてください。'});

// Line drawings on a 24-unit dial, shared by pins, legends and layer controls.
const wrGlyphs={
'law':'M12 2l3 5h6l-3 5 3 5h-6l-3 5-3-5H3l3-5-3-5h6z M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
'doctor':'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
'hospital':'M3 21V8l9-6 9 6v13z M8 13h8m-4-4v8',
'coach':'M2 14h20L18 5H5z M3 5h17M9 6v8m5-8v8M4 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
'hotel':'M2 19V5m20 14v-7H2m0 4h20M4 9h4m3 2V8h8l2 4',
'post':'M2 5h20v14H2z M2 6l10 8L22 6M2 19l7-7m6 0 7 7',
'bank':'M2 9l10-6 10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
'stable':'M5 21c7-6 7-9 5-10l-5 4-3-3 6-7V2l4 2q9 0 8 17zM9 8h1m4-1q4 4 3 9',
'rail':'M6 4h12v13H6zM4 4h16M9 8h6M9 20h6M4 22l3-5m13 5-3-5M10 13a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
'grocer':'M2 10l3-6h14l3 6q-3 4-5 0-3 4-5 0-3 4-5 0-2 4-5 0M4 13v7h16v-7m-10 7v-5h4v5',
'saloon':'M4 6h12v14H4zM16 9h4v6l-4 2M8 10v6m4-6v6M4 6q1-6 5-2 3-4 7 2',
'gunsmith':'M2 7h20v3h-9l-3 3H8l-2 7H2l3-10H2zM9 12q5 6 5-2M6 7V4',
'fish':'M2 12Q8 2 17 10l5-4v12l-5-4Q8 22 2 12zM7 11h.5M11 8q-3 4 0 8',
'mine':'M5 21L17 4M6 4Q17 1 21 14L14 7z',
'forge':'M2 7h8V5h12v5l-7 2v3l4 4H7l4-4v-3Q5 12 2 7z',
'tanning':'M4 3q8 6 16 0l2 5q-7 4 0 8l-2 5q-8-6-16 0l-2-5q7-4 0-8zM12 8v8',
'workbench':'M2 16L15 5l7 6-4 5-3-2-2 3-2-1-2 3-2-1-2 2zM15 9l3 2',
'papers':'M5 3h11l3 3v15H5zM8 8h8m-8 4h6m-6 4h4',
'foreman':'M3 8h18v12H3zM9 8V4h6v4M3 12l9 2 9-2m-9 1v3',
'barber':'M5 4l12 13M19 4L7 17M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0m12 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
'butcher':'M3 11l8-8 9 9-3 3-5-3-7 8-2-2 6-7zM11 7h.5',
'wagon':'M3 5l3 9h14l2-8H4M2 4h2M7 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0m8 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
'trapper':'M2 3q-1 8 8 9l2 9 2-9q9-1 8-9M6 4v7m12-7v7M8 15h8',
'legendary-trapper':'M2 6q0 7 8 7l2 8 2-8q8 0 8-7M12 2l3 4-3 4-3-4z',
'wood':'M12 2l7 9h-3l5 6H3l5-6H5zM12 17v5',
'ranch':'M3 21V10l4-6h10l4 6v11zM8 21V11h8v10m-8-9 8 8m-8 0 8-8M11 7h2',
'smelt':'M13 2q0 7-6 10L6 8Q0 21 12 21T18 7l-2 4zM9 20l3-6 3 6',
'bath':'M2 11h20l-4 7H6zM6 18l-1 3m13-3 1 3M5 10V5q2-4 5 0',
'balloon':'M9 16C-7-2 31-2 15 16zM12 3q-5 7 0 13 5-6 0-13M10 19h4v3h-4z',
'balloon_hire':'M9 14C-6-2 30-2 15 14zM10 17h4v4h-4zM8 8h8m-4-4v8',
'boatyard':'M2 15h20l-5 5H7zM11 15V2l8 10h-8M8 7l-5 5h5z',
'tobacco_rack':'M4 21V3m16 0v18M2 6h20M8 7v9m4-9v12m4-12v8',
'tobacco_bench':'M2 14h20M5 14v7m14-7v7M7 10Q6 1 18 3q-1 10-11 7l7-5',
'petshop':'M6 17q6-14 12 0 2 6-6 3-8 3-6-3M4 9v2M9 4v3m6-3v3m5 2v2',
'cards':'M5 2h14v20H5zM12 6l4 6-4 6-4-6z',
'newspaper':'M5 3h16v17H4q-2 0-2-2V7h3zM8 7h10M8 11h4v5H8zM15 11h3m-3 4h3',
'tobacco_buyer':'M5 21L18 5M6 18Q0 1 21 3q0 20-15 15M11 13V8m0 5h5',
'cigar_shop':'M2 9l11-5q4-1 5 2t-2 5L5 16q-3 0-3-3zM13 4q2 3 3 7M8 6.500q2 3 3 7M19 4q3-1 2-3M4 21h16',
'race':'M7 21H3q1-3 0-8Q2 3 12 3t9 10q-1 5 0 8h-4q0-4 0-8 0-6-5-6t-5 6q0 4 0 8zM5 13h.5M8 6.500h.5m7 0h.5m2.500 6.500h.5',
'livestock':'M9 7Q1 8 2 3l5 2h10l5-2q1 5-7 4M6 7l2 12q4 4 8 0l2-12M10 10h.2M14 10h.2M8 16q4-3 8 0M11 18h2',
'tower':'M4 6l8-4 8 4v8H4zM4 7h16M7 14l-2 8m12-8 2 8M7 14l10 7M7 21l10-7',
'depot':'M2 10l10-8 10 8M4 11v10h16V11M8 21v-9h8v9M9 15h6',
'switch':'M6 22V2m6 20V2m0 11 8-9M6 19L19 5M4 6h10M4 17h10'
};
// END ICONS

// No player positions in the serialized view or in the web build.
function mountAtlas(content,pinId){
 const S=sayWR,M=data.cartography,P=data.locations.map(p=>({...p})),by=new Map(P.map(p=>[p.id,p]));
 const root=el('section',undefined,'wr-map'),bar=el('div',undefined,'wm-bar'),body=el('div',undefined,'wm-body'),
 panel=el('aside',undefined,'wm-panel'),canvas=el('div',undefined,'wm-canvas'),detail=el('div',undefined,'wm-detail'),
 hud=el('div',undefined,'wm-hud'),status=el('span'),clock=el('span'),scale=el('span',undefined,'wm-scale'),
 results=el('div',undefined,'wm-results'),options=el('div',undefined,'wm-options'),aside=el('div',undefined,'wm-notes');
 const btn=(label,fn,tip=label)=>{let b=button(label,fn,tip);b.title=tip;return b};
 const row=(...nodes)=>{let a=el('div',undefined,'wm-row');a.append(...nodes);return a};
 const note=v=>el('p',v,'wm-note'),press=(b,v)=>b.setAttribute('aria-pressed',String(!!v));
 const pick=(title,choices,val,fn)=>{
   let a=picker(choices,val,title);a.title=title;a.addEventListener('change',()=>fn(a.value));return a;
 };
 const names={all:S('Всички места','All places'),trade:S('Търговия','Trade'),rail:S('Железници','Railways'),coach:S('Дилижанс','Stagecoach'),
   mine:S('Миньорство','Mining'),plant:S('Растения','Plants'),hunt:S('Лов','Hunting'),fish:S('Риболов','Fishing')};
 const rail={heart:[S('Централна','Central'),'#8d2418'],south:[S('Южна','Southern'),'#205e63'],west:[S('Западна','Western'),'#613562']};
 const bounds=data.mapBounds,A=data.mapImageBounds||bounds,world=A.maxX-A.minX,height=A.maxY-A.minY;
 let selected=by.get(pinId),origin,player,time,disposed=false,mode='all',cats=[],region='',fav=false,grid=false,
     current='',action='all',line='',count=1,sort='name',zoom=1,cx=(A.minX+A.maxX)/2,cy=(A.minY+A.maxY)/2,
     w=0,h=0,k=1,frame,measure,active=[],zones=[],fan='',plantKind='';
 const plantKinds={
   herb:[S('Билки и растения','Herbs and plants'),'#29603a'],
   fruit:[S('Диви плодове','Wild fruit'),'#a73532'],
   fungi:[S('Гъби','Mushrooms'),'#734120'],
   flower:[S('Цветя','Flowers'),'#753783']
 };
 function kind(id){
   if(/boletus|chanterell|mushroom|rams_head/.test(id))return 'fungi';
   if(/berry|current|currant|agarita/.test(id))return 'fruit';
   if(/flower|daisy|poppy|snowdrop|bonnet|feverfew/.test(id))return 'flower';
   return 'herb';
 }
 const plants=()=>data.items.filter(i=>i.plant?.towns&&(!plantKind||kind(i.id)===plantKind));
 const stars=new Set(stored('fav-places',[])),initial=stored('atlas-view-v1',null);
 if(!pinId&&initial&&[initial.x,initial.y,initial.z].every(Number.isFinite)){
   cx=initial.x;cy=initial.y;zoom=initial.z;grid=!!initial.grid;
 }
 const money=n=>'$'+n.toFixed(2),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const dist=d=>d<1000?Math.round(d)+S(' м',' m'):(d/1000).toFixed(2)+S(' км',' km');
 const pinName=p=>tr(p.label).replace(/ · \d\d:\d\d–\d\d:\d\d$/,'');
 const normal=v=>roman(String(v).toLowerCase().trim().replace(/ё/g,'е'));
 const search=el('input');search.type='search';search.placeholder=S('Място или предмет…','Place or item…');search.setAttribute('aria-label',search.placeholder);
 const suggestions=el('div',undefined,'wm-suggest'),searchBox=el('div',undefined,'wm-search');searchBox.append(search,suggestions);
 const drawer=btn('☰',()=>{root.classList.toggle('fold');press(drawer,!root.classList.contains('fold'))},S('Списък и филтри','List and filters'));
 const tab=pick(S('Слой','Layer'),Object.entries(names),mode,v=>change(v));
 const full=btn('⛶',()=>{const big=root.classList.toggle('large');press(full,big);
   // Keep the map independent of the configured NUI window scale.
   (big?document.body:content).append(root);full.focus({preventScroll:true})},S('Цял екран','Full screen'));
 const exit=btn('×',()=>root.classList.contains('large')?full.click():backFromPage(),S('Назад','Back'));
 const nearby=btn(S('Наблизо','Nearby'),async()=>{
   if(nui&&(!origin||origin===player))await locate();
   if(disposed)return;
   if(!origin){root.classList.remove('fold');options.querySelector('.wm-origin .pick-face')?.focus();status.textContent=S('Избери начално място','Choose a starting point');return}
   sort='near';refresh();if(active.length)choose(active[0]);
 });
 bar.append(drawer,searchBox,tab,nearby,full,exit);
 const svg=svgElement('svg',{role:'group','aria-label':t('map'),tabindex:0});
 const paper=svgElement('image',{href:data.mapImageUrl,preserveAspectRatio:'none'});
 const under=svgElement('g',{}),markers=svgElement('g',{});
 svg.append(paper,under,markers);
 const tip=el('div',undefined,'wm-tip');canvas.append(tip);
 svg.addEventListener('pointerover',e=>{
   const id=e.target.closest('[data-id]')?.dataset.id;
   const box=svg.getBoundingClientRect();
   tip.textContent=id&&by.has(id)?pinName(by.get(id)):'';
   tip.style.left=Math.max(8,Math.min(box.width-185,e.clientX-box.left-70))+'px';
   tip.style.top=Math.max(8,e.clientY-box.top-58)+'px'
 });
 svg.onpointerleave=()=>{tip.textContent=''};
 const controls=el('div',undefined,'wm-controls');
 controls.append(btn('+',()=>magnify(1.6),t('zoomIn')),btn('−',()=>magnify(1/1.6),t('zoomOut')),
  btn('⌂',()=>{cx=(A.minX+A.maxX)/2;cy=(A.minY+A.maxY)/2;zoom=1;fan='';paint()},t('reset')));
 const lattice=btn('▦',()=>{grid=!grid;press(lattice,grid);paint()},S('Координатна мрежа','Coordinate grid'));press(lattice,grid);controls.append(lattice);
 if(nui)controls.append(btn('◎',locate,S('Покажи ме','Locate me')),btn('⚑×',()=>changeWaypoint(null,status),t('clearWaypoint')));
 const compass=el('div',S('С','N'),'wm-compass');
 status.setAttribute('role','status');hud.append(scale,status,clock);canvas.append(svg,compass,controls,detail,hud);
 panel.append(options,aside,results);body.append(panel,canvas);root.append(bar,body);content.append(root);
 if(innerWidth<720)root.classList.add('fold');
 const publicPins=P.slice().sort((a,b)=>pinName(a).localeCompare(pinName(b),lang));
 const trades=new Map(P.map(p=>[p.id,[]]));
 const shopPins=new Map(P.map(p=>[p.id.substring(p.category.length+1),p.id]));
 for(const o of data.prices)trades.get(o.pin||shopPins.get(o.shop?.toLowerCase().replace(/[^a-z0-9]/g,'')))?.push(o);
 function quote(item,price,category,extra={}){
  for(const p of P)if(p.category===category&&!trades.get(p.id).some(o=>o.item===item&&o.mode==='buyback'))
   trades.get(p.id).push({item,price,mode:'buyback',variable:true,...extra});
 }
 for(const o of M.quotes)quote(o.item,o.price,o.category,o.category==='livestock'?{limit:M.dairyLimit}:{});
 for(const o of data.oreBuyback)quote(o.item,o.price,'forge',{limit:data.trades.ore});
 for(const r of data.recipes)if(r.price?.price)quote(r.out.item,r.price.price,craftAt[stations(r)[0]]?.[3],{limit:data.trades.caps[stations(r)[0]]||data.trades.goods});
 const related=(p,item,kind)=>trades.get(p.id).filter(o=>o.item===item&&(!kind||o.mode===kind));
 const rank=p=>Math.max(0,...related(p,current,'buyback').map(o=>o.price));
 const type=o=>o.mode==='sale'?S('Купи','Buy'):S('Продай','Sell');
 function priceText(o){return type(o)+' · '+(o.variable?'≈ ':'')+money(o.price)+(count>1&&current===o.item?' × '+count+' = '+money(count*o.price):'')+
  (o.limit?S(' · лимит/ден ',' · daily cap ')+money(o.limit):'')+(o.limited?S(' · ограничено',' · limited'):'')}
 function hours(p){
  if(!p.hours)return '';
  let [a,b]=p.hours;
  if((a===0&&b===24)||a===b)return S('Денонощно','24 hours');
  const label=[a,b].map(n=>String(n).padStart(2,'0')+':00').join('–');
  if(time==null)return label;
  const left=(b*60-time+1440)%1440,open=a<b?time>=a*60&&time<b*60:time>=a*60||time<b*60;
  return label+' · '+(open?(left<=60?S('Затваря скоро','Closing soon'):S('Отворено','Open')):((a*60-time+1440)%1440<=60?S('Отваря скоро','Opens soon'):S('Затворено','Closed')));
 }
 const searchable=data.items.map(i=>[i.id,normal([i.label.bg,i.label.en,i.id,i.id==='honey_comb'?'мед honey':''].join(' '))]);
 function suggest(){
   suggestions.replaceChildren();let v=normal(search.value);if(!v)return;
   for(const p of publicPins.filter(p=>normal(p.label.bg+' '+p.label.en).includes(v)).slice(0,5))
     suggestions.append(btn('⌖ '+pinName(p),()=>{change('all');choose(p)}));
   for(const [id,title] of Object.entries(data.categories)){
     const synonyms={forge:'ковач smith blacksmith',mine:'мини миньор mining',law:'полиция закон police',doctor:'доктор медик medic',rail:'влак влакове train',grocer:'храна food'};
     if(normal(title.bg+' '+title.en+' '+(synonyms[id]||'')).includes(v))suggestions.append(btn('≡ '+tr(title),()=>{change('all');cats=[id];refresh(true)}));
   }
   const hits=searchable.filter(a=>a[1].includes(v)).sort((a,b)=>a[1].indexOf(v)-b[1].indexOf(v));
   for(const [id] of hits.slice(0,35))suggestions.append(btn('◇ '+itemName(id),()=>change('trade',id)));
   if(!suggestions.children.length)suggestions.append(note(t('noResults')));
 }
 search.oninput=suggest;search.onfocus=suggest;search.onkeydown=e=>{if(e.code==='Enter')suggestions.querySelector('button')?.click()};
 root.addEventListener('pointerdown',e=>{if(!searchBox.contains(e.target))suggestions.replaceChildren()});
 function change(m,id=''){
    mode=m;tab.value=m;selected=null;detail.replaceChildren();search.value='';suggestions.replaceChildren();
    line='';plantKind='';current=id;count=1;action='all';sort=origin?'near':'name';region='';fav=false;cats=[];fan='';
    root.classList.remove('fold');press(drawer,true);refresh(true);
 }
 function choose(p,pan=true){
    selected=p;if(pan){cx=p.x;cy=p.y;zoom=Math.max(zoom,24);fan=''}
    if(innerWidth<720)root.classList.add('fold');
    card();paint();
    for(const n of results.children)n.classList.toggle('chosen',n.dataset.pin===p.id);
 }
 function card(){
   detail.replaceChildren();const p=selected;if(!p)return;
   const star=btn(stars.has(p.id)?'★':'☆',()=>{if(!stars.delete(p.id))stars.add(p.id);remember('fav-places',[...stars]);refresh()},S('Любимо място','Favourite'));
   const close=btn('×',()=>{selected=null;card();paint();for(const n of results.children)n.classList.remove('chosen')},S('Затвори','Close'));
   detail.append(row(star,el('strong',pinName(p)),close));
   if(hours(p)){const a=note(hours(p));a.classList.add('wm-hours');detail.append(a)}
   if(origin)detail.append(note(S('По права линия · ','Straight line · ')+dist(distance(origin,p))));
   if(measure)detail.append(row(note(pinName(measure)+' → '+dist(distance(p,measure))),btn('×',()=>{measure=null;card();paint()})));
   const actions=row(link(p.chapter,t('goChapter')),btn(S('Мери оттук','Measure from here'),()=>{measure=p;card();paint()}));
   if(nui)actions.append(btn(t('waypoint'),()=>changeWaypoint(p.id,status)));
   const coords=[p.x,p.y,p.z].map(n=>n.toFixed(2)).join(', ');
   actions.append(btn(t('copy'),()=>copyValue(coords,detail,'copied'),t('coordinates')));
   detail.append(note(coords),actions);
   if(p.category==='livestock'&&!nui)detail.append(note(S('Място по подразбиране. В играта търговецът може да е преместен.','Default location. The trader may have moved in game.')));
   if(p.category==='rail'){
     if(M.desks.includes(p.id))detail.append(note(S('Билет на гарата · ','Station ticket · ')+money(M.ticket)));
     for(const [k,ids] of Object.entries(M.routes))if(ids.includes(p.id))
       detail.append(btn(rail[k][0],()=>{change('rail');line=k;refresh(true)}));
   }
   const rows=trades.get(p.id);
   if(current)for(const o of related(p,current))detail.append(note(itemName(o.item)+' · '+priceText(o)));
   if(rows.length){
     const list=el('details');list.append(el('summary',t('prices')+' · '+rows.length));
     list.ontoggle=()=>{if(list.open&&list.childElementCount===1)for(const o of rows)
       list.append(row(link('items',itemName(o.item),o.item),el('span',priceText(o))))};
     detail.append(list);
   }
 }
 function layers(){
   options.replaceChildren();aside.replaceChildren();
   const control=(label,entries,val,fn)=>pick(label,[[ '',label],...entries],val,fn);
   const from=control(S('Начална точка','Starting point'),[...(player?[['me',S('Моят герой','My character')]]:[]),...publicPins.map(p=>[p.id,pinName(p)])],origin?.id||'',v=>{
     origin=v==='me'?player:by.get(v);sort=origin?'near':'name';refresh();if(origin){cx=origin.x;cy=origin.y;zoom=5;paint()}
   });
   from.classList.add('wm-origin');options.append(from);
   if(nui)options.append(btn(S('◎ Покажи ме','◎ Locate me'),locate));
   if(mode==='all'||mode==='trade'){
     const regionSelect=control(t('region'),Object.entries(data.regions).map(([k,v])=>[k,tr(v)]),region,v=>{region=v;refresh(true)});
     const favs=btn(S('★ Любими','★ Favourites'),()=>{fav=!fav;refresh(true)});press(favs,fav);options.append(row(regionSelect,favs));
   }
   if(mode==='all'){
     const toggles=el('details');toggles.append(el('summary',t('category')+' · '+(cats.length||Object.keys(data.categories).length)));
     for(const [k,v] of Object.entries(data.categories)){
       const c=el('input');c.type='checkbox';c.checked=cats.includes(k);const l=el('label',tr(v));l.prepend(c);toggles.append(l);
       c.onchange=()=>{cats=c.checked?[...cats,k]:cats.filter(a=>a!==k);refresh(true);options.querySelector('details').open=true};
     }
     options.append(toggles);if(cats.length)options.append(btn(t('reset'),()=>change('all')));
   }
   if(mode==='trade'){
     options.append(control(S('Избери предмет','Select item'),data.items.map(i=>[i.id,tr(i.label)]).sort((a,b)=>a[1].localeCompare(b[1],lang)),current,v=>change('trade',v)));
     const amount=el('input');amount.type='number';amount.min=1;amount.max=9999;amount.value=count;amount.title=S('Количество','Quantity');amount.setAttribute('aria-label',amount.title);
     amount.onchange=()=>{count=Math.max(1,Math.min(9999,Math.floor(+amount.value)||1));refresh()};
     options.append(row(pick(S('Действие','Action'),[['all',t('all')],['sale',S('Купи','Buy')],['buyback',S('Продай','Sell')],['source',S('Добий','Gather')],['craft',S('Преработи','Process')]],action,v=>{action=v;sort=v==='buyback'?'best':origin?'near':'name';refresh(true)}),amount));
     if(current){
       const i=itemById.get(current);
       aside.append(link('items',itemName(current),current));
       for(const entry of [...(i.guide?.buyers||[]),...(i.guide?.sources||[]),...(i.plant?.sources||[])])aside.append(note(tr(entry)));
       if(i.plant?.towns)aside.append(btn(S('Райони за бране','Gathering areas'),()=>change('plant',current)));
       if(M.ores.includes(current))aside.append(btn(S('Мини','Mines'),()=>change('mine',current)));
       for(const r of recipesFor(current))aside.append(link('recipes',itemName(r.out.item)+' ↗',r.id));
     }
     aside.append(note(S('Базови цени. Провери наличностите, качеството и лимитите при търговеца.','Base prices. Check stock, quality and limits with the trader.')));
   }
   if(mode==='rail'){
     options.append(control(S('Всички линии','All lines'),Object.entries(rail).map(([k,v])=>[k,v[0]]),line,v=>{line=v;refresh(true)}));
     for(const [id,ids] of Object.entries(M.routes))if(!line||id===line){
       let l=el('details');l.open=!!line;const s=el('summary',rail[id][0]+' · '+ids.length);s.style.borderLeft='5px solid '+rail[id][1];l.append(s);
       ids.forEach((v,n)=>l.append(btn((n+1)+'. '+pinName(by.get(v)),()=>choose(by.get(v)))));
       aside.append(l);
     }
     aside.append(note(S('Последователност по трасето. Билет на каса ','Track order. Station ticket ')+money(M.ticket)+S('. Кулите са за вода, депата за ремонт.','. Towers supply water, depots handle repairs.')));
   }
   if(mode==='coach')aside.append(note(S('Схематични връзки, без завоите на пътя.','Schematic connections, not road geometry.')));
   if(mode==='plant'||mode==='mine'||mode==='fish'||mode==='hunt'){
     const relatedTopic={mine:'work_mining',plant:'work_farming',fish:'work_fishing',hunt:'work_hunting'}[mode];
     aside.append(link(relatedTopic,title(relatedTopic)));
     if(mode==='plant'){
       options.append(control(S('Всички растения','All plants'),Object.entries(plantKinds).map(([id,[label]])=>[id,label]),plantKind,v=>{plantKind=v;current='';refresh(true)}));
       const key=kind(current),tag=el('span',!current&&!plantKind?S('Всички райони','All areas'):plantKinds[plantKind||key][0]);
       tag.style.borderLeft='12px solid '+plantKinds[plantKind||key][1];tag.style.paddingLeft='6px';aside.append(tag);
     }
     let list=mode==='hunt'?Object.entries(M.wildlife).map(([k,v])=>[k,tr(v)]):
       data.items.filter(i=>mode==='plant'?i.plant?.towns&&(!plantKind||kind(i.id)===plantKind):mode==='mine'?M.ores.includes(i.id):M.areas.some(z=>z.fish.includes(i.id))).map(i=>[i.id,tr(i.label)]);
     options.append(control(t('all'),list.sort((a,b)=>a[1].localeCompare(b[1],lang)),current,v=>{current=v;refresh(true)}));
     if(mode==='plant')aside.append(note(S('Пунктир · ориентир за бране до 2 км от града. Плътен червен контур · забранено засаждане. Извън него провери терена и достъпа.','Dashed · gathering within 2 km of town. Solid red · planting prohibited. Other terrain rules still apply.')));
     if(mode==='mine')aside.append(link('items',itemName(M.pick),M.pick),note(S('Охра · зони за копаене. Маркери за топилня и ковачница.','Ochre · mining zones. Pins for smelters and forges.')));
     if(mode==='hunt'||mode==='fish')aside.append(note(S('Ориентировъчни райони за търсене. Няма гарантирано появяване.','Suggested search areas. Encounters are not guaranteed.')));
     if(current&&mode!=='hunt'){
       aside.append(link('items',itemName(current),current),btn(S('Цени и места','Prices and places'),()=>change('trade',current)));
       if(mode==='mine')for(const r of recipesFor(current))aside.append(link('recipes',itemName(r.out.item),r.id));
       if(mode==='fish')aside.append(btn(S('Къде да продам улова','Sell this catch'),()=>{change('trade',current);action='buyback';sort='best';refresh(true)}));
       if(mode==='fish')for(const s of itemById.get(current)?.guide?.sources||[]){
          aside.append(note(tr(s)));for(const k of s.links||[])aside.append(link('items',itemName(k),k));
       }
     }
     if(mode==='plant'){
       const rules=el('details');rules.append(el('summary',S('Забранени зони за сеене','No-plant zones')),link('work_farming',title('work_farming')));
       M.exclusions.forEach(z=>{
         const closest=publicPins.filter(p=>p.town&&data.cities[p.town]).sort((a,b)=>distance(a,z)-distance(b,z))[0];
         rules.append(btn((distance(z,closest)<400?tr(data.cities[closest.town]):Math.round(z.x)+', '+Math.round(z.y))+' · '+dist(z.r),()=>{
           cx=z.x;cy=z.y;zoom=22;paint();if(innerWidth<720)root.classList.add('fold')
         }));
       });aside.append(rules)
     }
     if(mode==='hunt'&&current){
       aside.append(note(['rabbit','duck','turkeywild'].includes(current)?S('За дребен дивеч опитай с малокалибрена пушка.','Try a varmint rifle for small game.'):S('За едър дивеч опитай с ловна пушка.','Try a hunting rifle for big game.')),note(S('Възможни находки при одиране','Possible skinning rewards')));
       for(const id of M.wildlife[current].items)aside.append(btn(itemName(id)+' ↗',()=>change('trade',id)));
     }
     for(const z of zones.filter(z=>z.bg))aside.append(btn(tr(z),()=>{cx=z.x;cy=z.y;zoom=Math.min(15,world/z.r/4);paint();if(innerWidth<720)root.classList.add('fold')}));
   }
 }

 function recipesFor(id){return data.recipes.filter(r=>r.inputs.some(i=>(i.any||[i.item]).includes(id)))}
 function refresh(fit=false){
   const item=itemById.get(current),places=new Set(),sources=new Set(),targets=new Set();
   zones=[];
   if(mode==='trade'&&item){
     for(const r of recipesFor(current))for(const s of stations(r))places.add(craftAt[s]?.[3]);
     for(const a of item.guide?.sources||[]){sources.add(a.place);for(const id of a.pins||[])targets.add(id)}
     if(M.ores.includes(current))sources.add('mine');
   }
   if(mode==='plant'||(mode==='trade'&&['source','all'].includes(action)&&item?.plant?.towns)){
     const towns=item?.plant?.towns||[...new Set(plants().flatMap(i=>i.plant.towns))];
     for(const city of towns){
       const p=P.find(p=>p.category==='grocer'&&p.town===city);
       if(p)zones.push({...data.cities[city],x:p.x,y:p.y,r:2000,color:plantKinds[plantKind||kind(current)][1]});
     }
     if(mode==='plant')zones.push(...M.exclusions.map(z=>({...z,color:'#ae2117',banned:true})));
   }
   if(mode==='mine')zones=P.filter(p=>p.category==='mine').map(p=>({...p,r:p.radius,color:'#95570b'}));
   if(mode==='hunt'||mode==='fish'){
     const key=mode==='hunt'?'game':'fish';
     zones=M.areas.filter(z=>current?z[key].includes(current):z[key].length).map(z=>({...z,color:mode==='hunt'?'#964626':'#196882'}));
   }
   active=P.filter(p=>{
     if((fav&&!stars.has(p.id))||(region&&p.region!==region))return false;
     const c=p.category;
     if(mode==='rail')return c==='rail'?(!line||M.routes[line].includes(p.id)):['switch','tower','depot'].includes(c)&&(!line||data.tracks[line].some(([x,y])=>Math.hypot(p.x-x,p.y-y)<180));
     if(mode==='coach')return c==='coach';
     if(mode==='plant')return false;
     if(mode==='hunt')return ['butcher','trapper'].includes(c);
     if(mode==='fish')return c==='fish';
     if(mode==='mine')return ['mine','smelt','forge'].includes(c);
     if(mode==='trade'){
       if(!item)return trades.get(p.id).some(o=>action==='all'||o.mode===action);
       const src=sources.has(c)||targets.has(p.id);
       if(action==='source')return src;
       if(action==='craft')return places.has(c);
       if(action==='all')return related(p,current).length||places.has(c)||src;
       return related(p,current,action).length>0;
     }
     return !cats.length||cats.includes(c);
   });
   if(!active.includes(selected))selected=null;
   if(fit){
     fan='';const group=active.concat(zones.filter(z=>!z.banned));
     if(group.length){
       const limits=['x','y'].map(a=>[Math.min(...group.map(p=>p[a]-(p.r||0))),Math.max(...group.map(p=>p[a]+(p.r||0)))]);
       cx=(limits[0][0]+limits[0][1])/2;cy=(limits[1][0]+limits[1][1])/2;
       zoom=Math.min(24,.81*Math.min((w||800)/(limits[0][1]-limits[0][0]||1),(h||600)/(limits[1][1]-limits[1][0]||1))/base());
     }
   }
   layers();card();results.replaceChildren();
   const orders=[['name',S('По име','By name')]];
   if(origin)orders.push(['near',S('Най-близо','Nearest')]);
   if(mode==='trade'&&current&&['all','buyback'].includes(action))orders.push(['best',S('Най-висока изкупна цена','Highest buyback')]);
   if(!orders.some(o=>o[0]===sort))sort='name';
   if(mode!=='plant')results.append(row(el('b',String(active.length)),pick(S('Подреди','Sort'),orders,sort,s=>{sort=s;refresh()})));
   const best=Math.max(0,...active.map(rank));
   active.sort((a,b)=>(sort==='near'?distance(origin,a)-distance(origin,b):sort==='best'?rank(b)-rank(a):0)||pinName(a).localeCompare(pinName(b),lang));
   if(!active.length&&mode!=='plant'&&!zones.length)results.append(note(S('Няма потвърдена точка за този избор.','No verified location for this selection.')));
   for(const p of active){
     const b=btn(pinName(p),()=>choose(p));b.dataset.pin=p.id;b.classList.toggle('chosen',p===selected);
     if(origin)b.append(el('small',dist(distance(origin,p))+' · '+S('по права линия','straight line')));
     if(hours(p))b.append(el('small',hours(p),'wm-hours'));
     if(mode==='trade'&&current){
       const rows=related(p,current,['buyback','sale'].includes(action)?action:null);
       if(['all','source'].includes(action)&&(sources.has(p.category)||targets.has(p.id)))b.append(el('small',S('Получаване','Source')));
       if(['all','craft'].includes(action)&&places.has(p.category))b.append(el('small',S('Преработка','Processing')));
       if(['all','buyback','sale'].includes(action))for(const o of rows)
         b.append(el('small',(o.mode==='buyback'&&best===o.price?'★ ':'')+priceText(o)));
     }
     results.append(b);
   }
   paint();
 }
 const base=()=>Math.min((w||800)/world,(h||600)/height);
 function pos(p){return [(p.x-cx)*k+w/2,(cy-p.y)*k+h/2]}
 function magnify(r,x=w/2,y=h/2){
   const old=zoom;zoom=Math.min(120,Math.max(.55,zoom*r));cx+=(x-w/2)/k*(1-old/zoom);cy-=(y-h/2)/k*(1-old/zoom);fan='';paint()
 }
 function paint(){if(!frame&&!disposed)frame=requestAnimationFrame(draw)}
 function draw(){
   frame=0;if(disposed)return;tip.textContent='';
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
   zoom=Math.min(120,Math.max(.55,zoom));k=base()*zoom;
   cx=Math.max(A.minX,Math.min(A.maxX,cx));cy=Math.max(Math.min(A.minY,...P.map(p=>p.y)),Math.min(A.maxY,cy));
   svg.setAttribute('viewBox','0 0 '+w+' '+h);
   const [x,y]=pos({x:A.minX,y:A.maxY});
   for(const [attr,v] of Object.entries({x,y,width:world*k,height:height*k}))paper.setAttribute(attr,v);
   under.replaceChildren();markers.replaceChildren();
   const put=(tag,attrs,parent=under)=>{let a=svgElement(tag,attrs);parent.append(a);return a};
   const text=(x,y,v,c='')=>{let a=put('text',{x,y,class:c});a.textContent=v};
   const segment=(a,b)=>{const [x1,y1]=pos(a),[x2,y2]=pos(b);put('line',{x1,y1,x2,y2,stroke:'#94271b','stroke-width':2,'stroke-dasharray':'7 5'})};
   const unit=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000].find(n=>n*k>=48)||10000;
   scale.style.width=unit*k+'px';scale.textContent=dist(unit);
   if(grid){
     const step=unit*2;
     for(let i=Math.ceil((cx-w/2/k)/step)*step;i<=cx+w/2/k;i+=step){const px=pos({x:i,y:0})[0];put('path',{d:'M'+px+' 0v'+h,class:'gridline'});text(px+4,18,i)}
     for(let i=Math.ceil((cy-h/2/k)/step)*step;i<=cy+h/2/k;i+=step){const py=pos({x:0,y:i})[1];put('path',{d:'M0 '+py+'h'+w,class:'gridline'});text(4,py-4,i)}
   }
   for(const z of zones){
     const [a,b]=pos(z),r=z.r*k;
     put('circle',{cx:a,cy:b,r,fill:z.color,'fill-opacity':z.banned?.39:.13,stroke:z.color,'stroke-dasharray':z.banned?'':'6 4'});
     if(z.bg&&r>50&&mode!=='plant')text(a,b,tr(z),'town');
   }
   if(mode==='rail')for(const [id,path] of Object.entries(data.tracks)){
     if(line&&line!==id)continue;
     const points=path.map(([x,y])=>pos({x,y}).map(n=>n.toFixed(1)).join(',')).join(' ');
     const trace=(stroke,width,dash='none')=>put('polyline',{points,stroke,'stroke-width':width,'stroke-dasharray':dash,fill:'none'});
     if(k>.32){trace('#43291c',10,'1.6 6');trace(rail[id][1],6);trace('#edd9a5',2.4)}
     else{trace('#ecd99f',5);trace(rail[id][1],2.7,'none')}
   }
   if(mode==='coach'&&active.length)for(const p of active)segment(selected||active[0],p);
   if(measure&&selected)segment(measure,selected);
   if(mode==='rail'&&!line){
     // Shared track stays legible when lines coincide.
     for(const [id,path] of Object.entries(data.tracks)){
       if(id!=='heart')continue;
       put('polyline',{points:path.map(([x,y])=>pos({x,y}).join(',')).join(' '),fill:'none',stroke:rail[id][1],'stroke-width':2,'stroke-dasharray':'7 8'})
     }
   }
   if(cy<A.minY||pos({x:0,y:A.minY})[1]<h-120)text(w/2,pos({x:0,y:A.minY})[1]+50,S('Гуарма · схематично','Guarma · schematic'),'town');
   for(const [city,name] of Object.entries(data.cities)){
     let p=P.find(a=>a.town===city&&a.category==='grocer');if(!p)continue;
     const [u,v]=pos(p);if(zoom>1.3||!['valentine','strawberry','blackwater'].includes(city))text(u,v-27,tr(name),'town')
   }
   const groups=[];
   for(const p of active){
     let [x,y]=pos(p);if(x< -18||y< -18||x>w+18||y>h+18)continue;
     const a=groups.find(a=>Math.hypot(a.x-x,a.y-y)<34);
     if(a)a.p.push(p);else groups.push({x,y,p:[p]});
   }
   function stamp(x,y,p,n,id,on){
     const g=put('g',{transform:'translate('+x+' '+y+')',class:'stamp'+(on?' on':'')+(n?' cluster':''),'data-id':id},markers);
     put('title',{},g).textContent=n?S('Места · ','Places · ')+n:pinName(p);
     put('circle',{r:on?17:15},g);
     if(n)put('text',{y:4,'text-anchor':'middle'},g).textContent=n;
     else put('path',{d:wrGlyphs[p.category],transform:'translate(-10 -10) scale(.83)'},g)
   }
   for(const g of groups){
     const {x,y,p}=g,n=p.length,key='+'+p.map(a=>a.id).join(',');
     if(n===1){stamp(x,y,p[0],0,p[0].id,p[0]===selected);continue}
     if(fan!==key&&!(p.includes(selected)&&zoom>=10)){stamp(x,y,null,n,key,p.includes(selected));continue}
     const r=Math.max(37,n*6.2),u=Math.min(w-r-19,Math.max(r+19,x)),v=Math.min(h-r-19,Math.max(r+19,y));
     p.forEach((pin,i)=>{
       const a=i*2*Math.PI/n,s=u+r*Math.cos(a),t=v+r*Math.sin(a),[x1,y1]=pos(pin);
       put('line',{x1,y1,x2:s,y2:t,stroke:'#592e1a','stroke-width':1.4});
       stamp(s,t,pin,0,pin.id,pin===selected);
     });
   }
   if(origin){
     const [x,y]=pos(origin);
     put('path',{d:origin===player?'M0 -16L10 11 0 6 -10 11Z':'M0 -8L8 0 0 8 -8 0Z',fill:'#14627c',stroke:'white','stroke-width':2,transform:'translate('+x+' '+y+') rotate('+(-(origin.heading||0))+')','pointer-events':'none'},markers)
   }
 }
 const fingers=new Map();let moved=false,hit='',gap=0;
 svg.onwheel=e=>{e.preventDefault();const r=svg.getBoundingClientRect();magnify(Math.exp(-Math.sign(e.deltaY)*.24),e.clientX-r.left,e.clientY-r.top)};
 svg.onpointerdown=e=>{
  if(e.button!==0)return;
  hit=e.target.closest('[data-id]')?.dataset.id||'';moved=fingers.size>0;fingers.set(e.pointerId,[e.clientX,e.clientY]);gap=0;svg.setPointerCapture(e.pointerId)
 };
 svg.onpointermove=e=>{
   const prev=fingers.get(e.pointerId);if(!prev)return;
   const dx=e.clientX-prev[0],dy=e.clientY-prev[1];if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(fingers.size>1){
    const [[a,b],[c,d]]=[...fingers.values()],next=Math.hypot(a-c,b-d),r=svg.getBoundingClientRect();
    if(gap)magnify(next/gap,(a+c)/2-r.left,(b+d)/2-r.top);gap=next;
   }else{cx-=dx/k;cy+=dy/k;paint()}
 };
 svg.onpointercancel=e=>{fingers.delete(e.pointerId);moved=true};
 svg.onpointerup=e=>{
   fingers.delete(e.pointerId);if(moved)return;
   if(hit.startsWith('+')){
      let pins=hit.slice(1).split(',').map(id=>by.get(id)),first=pins[0];
      if(zoom>=100||Math.max(...pins.map(p=>distance(first,p)))<48){fan=hit;selected=null;card();}
      else{cx=first.x;cy=first.y;zoom=Math.min(120,zoom*3);fan=''}
      paint();
   }else if(hit)choose(by.get(hit),false);
   else{fan='';selected=null;card();paint()}
 };
 svg.onkeydown=e=>{
    const xy={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];
    if(xy){e.preventDefault();cx+=xy[0]*80/k;cy+=xy[1]*80/k;paint()}
    if(e.code==='Equal'||e.code==='Minus')magnify(e.code==='Equal'?1.5:1/1.5)
 };
 async function context(position=false){
   const r=await post('mapContext',{position}).catch(()=>null);
   if(disposed||!r?.ok)return;
   for(const p of P)if(p.category==='livestock'){
     const v=r.desks?.[p.id]||data.locations.find(a=>a.id===p.id);
     if(v.x!==p.x||v.y!==p.y||v.z!==p.z){
       if(p===selected&&cx===p.x&&cy===p.y){cx=v.x;cy=v.y}
       Object.assign(p,{x:v.x,y:v.y,z:v.z});paint();if(selected===p)card()
     }
   }
   time=r.minutes;clock.textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
   for(const a of root.querySelectorAll('.wm-hours')){const p=by.get(a.parentNode.dataset.pin)||selected;if(p)a.textContent=hours(p)}
   return r
 }
 async function locate(){
   const r=await context(true);
   if(disposed)return;
   if(!Number.isFinite(r?.x)||!Number.isFinite(r?.y)){status.textContent=S('Няма позиция','No position');return}
   origin=player={id:'me',x:r.x,y:r.y,heading:r.heading};cx=r.x;cy=r.y;zoom=14;sort='near';refresh()
 }
 let timer;if(nui){context();timer=setInterval(async()=>{
   const r=await context(!!player);
   if(player&&Number.isFinite(r?.x)&&Number.isFinite(r?.y)){
     const moved=distance(player,r)>4;Object.assign(player,{x:r.x,y:r.y,heading:r.heading});
     if(moved&&origin===player)refresh();else paint()
   }
 },3000)}
 const resize=new ResizeObserver(paint);resize.observe(canvas);
 if(selected){cx=selected.x;cy=selected.y;zoom=24}
 refresh();
 return ()=>{disposed=true;clearInterval(timer);resize.disconnect();cancelAnimationFrame(frame);
   if(!player&&!pinId)remember('atlas-view-v1',{x:cx,y:cy,z:zoom,grid});
   root.remove()}
}

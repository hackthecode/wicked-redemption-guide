'use strict';
// Extra reader tools. All lookups use the current (already filtered) edition.
const sayWR=(bg,en)=>lang==='bg'?bg:en;
const toolsWR={
 plan:['План за изработка','Craft planner','I'],cargo:['Къде да продам?','Sell my cargo','II'],
 careers:['Път на професията','Career paths','III'],farm:['Стопански дневник','Farm journal','IV']
};
function wrIcon(id){
 const i=el('span',undefined,'wr-icon'), cell=itemById.get(id)?.iconCell;
 i.setAttribute('aria-hidden','true');
 if(cell!=null)i.style.backgroundPosition=-(cell%32)*48+'px '+(-Math.floor(cell/32)*48)+'px';
 else i.style.backgroundImage='none',i.textContent='✦';
 return i;
}
function wrItem(id,n=''){
 const a=link('items',n+itemName(id),id);a.className='wr-item';a.prepend(wrIcon(id));return a;
}
function wrLinks(box,small=false){
 const links=el('div',undefined,small?'wr-small':'wr-grid');
 for(const [id,[bg,en,num]] of Object.entries(toolsWR)){
  const a=link(id,sayWR(bg,en));a.prepend(el('small',num));if(readHash()[0]===id)a.setAttribute('aria-current','page');links.append(a);
 }
 box.append(links);
}
function choice(label,opts,value,change){
 const wrap=el('label',label,'wr-field'),s=el('select');
 for(const [key,name] of opts)s.add(new Option(name,key));
 if(value!=null)s.value=value;
 s.onchange=()=>change(s.value);wrap.append(s);return wrap;
}
function amount(label,n,fn,min=1,max=9999){
 const wrap=el('label',label,'wr-field'),q=el('input');Object.assign(q,{type:'number',min,max,value:n,step:1});
 q.onchange=()=>{q.value=Math.max(min,Math.min(max,Math.floor(+q.value||0)));fn(+q.value)};
 wrap.append(q);return wrap;
}
const wrSort=rows=>rows.sort((a,b)=>a[1].localeCompare(b[1],lang));
function wrRow(...parts){const row=el('div',undefined,'wr-row');row.append(...parts.filter(x=>x!=='').map(x=>x instanceof Node?x:el('span',String(x))));return row}
function wrNote(s){return el('p',s,'summary')}
function wrOffers(id,buy=false){
 const rows=data.prices.filter(o=>o.item===id&&o.mode===(buy?'sale':'buyback')).map(o=>({...o}));
 if(!buy){
  const ore=data.oreBuyback.find(o=>o.item===id);
  if(ore)rows.push({...ore,station:'blacksmith'});
  for(const r of data.recipes)if(r.out.item===id&&r.price?.price)rows.push({price:r.price.price,station:stations(r)[0]});
 }
 return rows.sort((a,b)=>buy?a.price-b.price:b.price-a.price);
}
function wrBuyer(o){
 if(!o.station)return offerPlace(o);
 const [,,topic,place]=craftAt[o.station]||[];
 const pin=place&&data.locations.find(p=>p.category===place);
 return pin?link('map',stationLabel(o.station),pin.id):link(topic||'work_trades',stationLabel(o.station));
}
function wrPlan(box,pin){
 const recs=data.recipes,recipe=recs.find(r=>r.id===pin)||recs.find(r=>r.id==='wr_honey_toast')||recs[0];
 let count=1;const use={},have={},out=el('div');
 const picker=choice(sayWR('Рецепта','Recipe'),wrSort(recs.map(r=>[r.id,itemName(r.out.item)+' · '+stations(r).map(stationLabel).join('/')])),recipe.id,id=>route('plan',id));
 box.append(wrRow(picker,amount(sayWR('Желани бройки','Units needed'),count,n=>{count=n;draw()})),out);
 function draw(){
  const raw=new Map(),remaining={...have},tools=new Map(),opts=new Map(),steps=[],extra=new Map(),tree=el('ul',undefined,'wr-tree');
  let seconds=0;
  function branch(id,qty,path,index,force){
   const li=el('li'),children=el('ul');
   const stock=force?0:Math.min(qty,remaining[id]||0);
   remaining[id]=(remaining[id]||0)-stock;
   li.append(wrItem(id,qty+' × '));
   if(stock)li.append(el('small',' − '+stock+sayWR(' налични',' available')));
   qty-=stock;
   if(!force&&recs.some(x=>x.out.item===id))opts.set('stock:'+id,amount(sayWR('Имам · ','On hand · ')+itemName(id),have[id]||0,n=>{have[id]=n;draw()},0,999999));
   if(!qty)return li;
   const possible=recs.filter(r=>r.out.item===id);
   let r=force;
   if(!force&&possible.length&&!path.includes(id)){
    const key='make:'+id, val=use[key]??possible[0].id;
    opts.set(key,choice(itemName(id),[...possible.map(x=>[x.id,stations(x).map(stationLabel).join(' / ')+' · '+x.out.amount+' ×']),['raw',sayWR('Купи или добий','Buy or gather')]],val,v=>{use[key]=v;draw()}));
    r=possible.find(x=>x.id===val);
   }
   if(!r){raw.set(id,(raw.get(id)||0)+qty);return li}
   const runs=Math.ceil(qty/r.out.amount),left=runs*r.out.amount-qty;
   seconds+=runs*r.seconds;
   if(r.book)tools.set(r.book,1);
   for(const tool of r.tools||[])tools.set(tool.item,Math.max(tools.get(tool.item)||0,tool.amount||1));
   li.append(el('small',' · '+runs+' × '+stations(r).map(stationLabel).join(' / ')));
   r.inputs.forEach((p,i)=>{
    const key=r.id+':'+i,child=use[key]||p.any?.[0]||p.item;
    if(p.any)opts.set(key,choice(partName(p),p.any.map(k=>[k,itemName(k)]),child,v=>{use[key]=v;draw()}));
    children.append(branch(child,runs*p.amount,[...path,id],i));
   });
   if(left){remaining[id]+=left;extra.set(id,true)}
   steps.push([wrItem(id,runs*r.out.amount+' × '),stations(r).map(stationLabel).join(' / '),recipeNeeds(r),number(runs*r.seconds)+' '+t('seconds')]);
   li.append(children);return li;
  }
  tree.append(branch(recipe.out.item,count,[],0,recipe));
  out.replaceChildren();
  out.append(wrRow(...opts.values()),tree,el('h2',sayWR('Списък за набавяне','Shopping list')));
  let total=0,missing=false;
  for(const id of new Set([...raw.keys(),...Object.keys(have).filter(k=>!opts.has('stock:'+k))])){
   const qty=raw.get(id)||0,o=wrOffers(id,true)[0];
   if(qty&&!o)missing=true;
   total+=qty*(o?.price||0);
   out.append(wrRow(wrItem(id,qty+' × '),opts.has('stock:'+id)?'':amount(sayWR('Имам','On hand'),have[id]||0,n=>{have[id]=n;draw()},0,999999),
    o?wrBuyer(o):link('items',sayWR('Виж източници','Sources'),id),o?cash(o.price*qty):'—'));
  }
  if(tools.size)out.append(wrRow(el('strong',sayWR('Книги и инструменти','Books and tools')),...Array.from(tools,([id,n])=>wrItem(id,n+' × '))));
  for(const id of extra.keys())if(remaining[id])out.append(wrNote(sayWR('Остатък','Surplus')+' · '+remaining[id]+' × '+itemName(id)));
  const buyer=wrOffers(recipe.out.item)[0],gross=buyer?.price*count;
  out.append(el('h2',sayWR('Ред на изработка','Production order')));
  table(out,[t('item'),sayWR('Място','Station'),t('requirement'),sayWR('Време','Time')],steps);
  out.append(wrRow(el('b',number(seconds/60)+' '+sayWR('мин','min')),el('b',sayWR('Покупки','Purchases')+' '+cash(total)+(missing?' + ?':'')),
   buyer?wrBuyer(buyer):sayWR('Без известна оферта','No known buyer'),buyer?cash(gross):'',
   buyer&&!missing?sayWR('Разлика ','Margin ')+cash(gross-total):''));
  if(buyer?.station){
   const cap=data.trades.caps[buyer.station]??data.trades.goods;
   out.append(wrNote(sayWR('Дневен лимит на майстора · ','Daily sales cap · ')+cash(cap)));
  }
  out.append(wrNote(sayWR('Последователна изработка без бонуси. Сметката е за желаните бройки по най-добри каталожни цени, без труд, инструменти и път. „?“ означава липсваща цена. Първата алтернатива е предварително избрана.','Sequential batches without bonuses. Best listed prices for requested units, excluding labour, tools and travel. “?” indicates missing prices. The first alternative is preselected.')));
 }
 draw();
}
function wrCargo(box,pin){
 const bag=new Map(Object.entries(stored('cargo',{})||{}).filter(([id,n])=>itemById.has(id)&&Number.isInteger(n)&&n>0));
 let item=itemById.has(pin)?pin:data.items[0].id,n=1;
 const out=el('div'),fields=wrRow(choice(t('item'),wrSort(data.items.map(i=>[i.id,tr(i.label)])),item,k=>item=k),
 amount(sayWR('Брой','Quantity'),n,k=>n=k),button(sayWR('Добави','Add'),()=>{bag.set(item,Math.min(9999,n+(bag.get(item)||0)));draw()}));
 box.append(fields,out);
 function draw(){
  remember('cargo',Object.fromEntries(bag));out.replaceChildren();
  let total=0;const shops=new Map();
  for(const [k,q] of bag){
   const offers=wrOffers(k),best=offers[0];
   const row=wrRow(wrItem(k),amount(sayWR('Брой','Units'),q,x=>{bag.set(k,x);draw()}),
    best?wrBuyer(best):sayWR('Няма известен купувач','No known buyer'),best?cash(q*best.price):'',
    button('×',()=>{bag.delete(k);draw()},sayWR('Премахни ','Remove ')+itemName(k)));
   out.append(row);if(!best)continue;total+=q*best.price;
   for(const o of offers){
    const id=o.shop||o.pin||o.station||tr(o.town);
    if(!shops.has(id))shops.set(id,{o,sum:0,items:new Set()});
    const v=shops.get(id);if(v.items.has(k))continue;v.sum+=q*o.price;v.items.add(k);
   }
  }
  if(!bag.size){out.append(wrNote(sayWR('Избери предмет и количество, после добави още стоки за сравнение.','Choose an item and quantity, then add other goods to compare.')));return}
  out.append(el('h2',sayWR('Най-добри оферти общо · ','Best offers combined · ')+cash(total)),wrNote(t('priceHelp')+' · '+data.catalogDate),
  wrNote(sayWR('За стоките с цена. Всяка спирка отдолу е отделен вариант за същия товар. Провери дневните лимити.','Priced goods only. Each stop below is an alternative for the same cargo. Check daily caps.')));
  if([...shops.values()].some(s=>s.o.station))out.append(wrNote(sayWR('Дневни лимити · руда ','Daily limits · ore ')+cash(data.trades.ore)+sayWR(', изделия ',', goods ')+cash(data.trades.goods)));
  for(const s of [...shops.values()].sort((a,b)=>b.sum-a.sum))out.append(wrRow(wrBuyer(s.o),el('b',cash(s.sum)),el('b',s.items.size+'/'+bag.size),[...s.items].map(itemName).join(', ')));
 }
 draw();
}
function wrCareers(box,pin){
 const job=data.jobs.find(j=>j.id===pin)||data.jobs[0];
 const nodes=Object.values(data.worldTree.nodes).filter(v=>v.jobs.some(x=>x.id===job.id));
 const topic=nodes[0]?.chapter||({governor:'jobs_government',mayor:'jobs_government',herbalist:'jobs_herbalist',newspaper:'world_events',engineer:'work_train',unemployed:'jobs_civilian',marshal:'law_marshals',judge:'jobs_government',lawyer:'jobs_law'})[job.id]||'jobs_how';
 const readings=new Set([topic,'jobs_how',...nodes.flatMap(v=>v.related)]);
 box.append(choice(t('job'),wrSort(data.jobs.map(j=>[j.id,tr(j.label)])),job.id,v=>route('careers',v)),el('h2',tr(job.label)));
 for(const node of nodes)if(node.summary)box.append(wrNote(tr(node.summary)));
 box.append(wrRow(...[...readings].filter(k=>topics.has(k)).map(k=>link(k,title(k)))));
 if(topics.has(topic))box.append(el('p',tr(topics.get(topic).text),'text'));
 box.append(wrNote(t('job-indexHelp').replace('{minutes}',data.paycheckMinutes)));
 const ranks=el('div',undefined,'wr-ranks');
 for(const g of job.grades)ranks.append(wrRow(el('b',g.id+' · '+tr(g.label)),cash(g.payment)));
 box.append(ranks);
 if(['blacksmith','carpenter','tanner'].includes(job.id)){
  box.append(el('h3',sayWR('Занаятчийски опит','Trade experience')));
  for(const g of data.trades.ranks)box.append(wrRow(t('level')+' '+g.level,g.xp+' '+t('xp'),tr(job.grades.find(v=>Number(v.id)===g.grade)?.label)));
  box.append(wrNote(sayWR('Дневен лимит за изработени стоки · ','Daily goods cap · ')+cash(data.trades.caps[job.id]??data.trades.goods)));
 }
 const ids=new Set(nodes.flatMap(v=>v.locations)),items=new Set(nodes.flatMap(v=>v.items));
 if(items.size)box.append(wrRow(...[...items].map(k=>wrItem(k))));
 for(const p of data.locations)if(ids.has(p.id))box.append(wrRow(link('map',tr(p.label),p.id)));
 const recipes=data.recipes.filter(r=>r.job===job.id||stations(r).includes(job.id)||nodes.some(v=>v.recipes.includes(r.id)));
 if(recipes.length){
  box.append(el('h2',t('recipes')),wrNote(sayWR('Нивото в рецептата е отделно от служебния ранг.','Recipe level is independent of employment rank.')));
  for(const r of recipes.sort((a,b)=>(a.rank||0)-(b.rank||0)))box.append(wrRow(wrItem(r.out.item),recipeNeeds(r),link('plan',t('plan'),r.id)));
 }
 box.append(link('cargo',t('cargo')));
}
function wrFarm(box,pin){
 const f=data.farm,b=f.bees,S=sayWR,h=S(' ч',' h'),m=S(' мин',' min');
 const names={cow:['Крава','Cow'],goat:['Коза','Goat'],chicken:['Кокошка','Chicken'],rabbit:['Заек','Rabbit'],pig:['Прасе','Pig'],sheep:['Овца','Sheep']};
 box.append(wrRow(...['work_animals','work_farming','work_bees'].map(id=>link('farm',title(id),id))));
 const page=['work_animals','work_farming','work_bees'].includes(pin)?pin:'work_animals';
 box.append(el('h2',title(page)),link(page,S('Пълно ръководство →','Full article →')));
 if(page==='work_animals'){
  box.append(wrNote(S('Цени за възрастни животни. Грижи през ','Adult prices. Care interval ')+number(f.tick/60)+m));
  box.append(wrNote(S('Основен лимит · ','Base limit · ')+f.limit+S(' животни. Натрупване до ',' animals. Up to ')+f.storage+S(' единици на животно. Ситост −',' units per animal. Hunger −')+f.hunger+S(' и вода −',' and water −')+f.thirst+S(' на цикъл. За продукция и двете трябва да са над ',' per cycle. Production needs both above ')+f.threshold+S('%. За развъждане · здраве поне ','%. Breeding requires health of at least ')+f.adult+'%.'));
  box.append(wrNote(S('Основен двор · ','Main yard · ')+f.area.join('–')+S(' м². Площта е за целия двор.',' m² for the whole yard.')));
  for(const [id,a] of Object.entries(f.animals)){
   const r=f.breeding[id];
   box.append(el('h3',S(...names[id])),wrRow(S('Покупка ','Buy ')+cash(a.price),S('Препродажба ','Resale ')+cash(a.resale),
   a.product?wrItem(a.product):'',a.hours?number(a.hours)+h+S(' за единица',' per unit'):'',
   a.finishedResale?cash(a.finishedResale)+S(' след угояване · ',' after feeding · ')+a.feedingHours+h:'',
   r?S('Развъждане / растеж · ','Breeding / growth · ')+r.hours+h+' / '+r.grow+h:''));
  }
 }else if(page==='work_farming'){
  box.append(wrNote(S('Базов разход в точки за минута · вода ','Base points per minute · water ')+number(f.water)+S(', тор ',', fertiliser ')+number(f.fert)+S('. От пълно здраве до изсъхване · ','. Full health to dry · ')+f.dry+m),
  wrNote(S('Първата реколта включва растеж и плододаване. Сезонът, грижите и бонусите променят времето. Избери продукция за рецепти и цени.','First yield includes growth and fruiting. Weather, care and bonuses change timing. Select produce for recipes and prices.')));
  const search=el('input'),result=el('div');search.placeholder=t('filter');search.type='search';box.append(search,result);
  search.oninput=()=>{result.replaceChildren();
   for(const c of f.crops)if(matches(search.value,itemName(c.seed),...c.harvest.map(v=>itemName(v.item))))
    result.append(wrRow(wrItem(c.seed),number(c.minutes+(c.fruit||0))+m,c.fruit?S('следваща · ','next · ')+c.fruit+m:'',...c.harvest.map(v=>wrItem(v.item,v.min!=null?v.min+'–'+v.max+' × ':''))));
  };search.oninput();
 }else{
  const out=el('div');
  function calc(n){
   const ticks=Math.ceil(100/b.step), food=Math.ceil(n*Math.ceil(ticks/b.every)*b.food/b.portion);
   const rev=n*(b.comb*wrOffers('honey_comb')[0]?.price+b.wax*wrOffers('beeswax')[0]?.price),cost=food*wrOffers('beefood',true)[0]?.price;
   out.replaceChildren(wrRow(number(ticks*b.interval/60)+m,wrItem('honey_comb',n*b.comb+' × '),wrItem('beeswax',n*b.wax+' × ')),
    wrRow(wrItem('beefood',food+' × '),S('Храна ','Food ')+cash(cost),S('Приход ','Revenue ')+cash(rev),el('b',S('След храната ','After feed ')+cash(rev-cost))));
  }
  box.append(amount(S('Активни кошери','Active hives'),1,calc,1,b.max),out,wrNote(S('Един цикъл от 0 до 100% при пълна популация, достатъчно храна и вода. Само разход за изядената храна, без оборудване, вода и път.','One cycle from 0 to 100% with full population, food and water. Feed consumed only, before equipment, water and travel.')),link('plan',t('plan'),'beefood'));calc(1);
 }
 box.append(el('p',tr(topics.get(page)?.text),'text'));
}
const translit={ж:'zh',ч:'ch',ш:'sh',щ:'sht',ю:'yu',я:'ya',ц:'ts',х:'h',ъ:'a',й:'y',ь:'y'};
[...'абвгдезиклмнопрстуф'].forEach((v,i)=>translit[v]='abvgdeziklmnoprstuf'[i]);
const roman=s=>s.replace(/[а-я]/g,c=>translit[c]||c);
const wordCache=new Map();
function wrMatch(query,values){
 if(!query)return true;
 const key=values.join(' ');
 if(!wordCache.has(key)){
  if(wordCache.size>14000)wordCache.clear();
  const text=tokens(key).join(' ');wordCache.set(key,text+' '+roman(text));
 }
 const hay=wordCache.get(key);
 return tokens(query).every(w=>hay.includes(w)||synonyms.some(g=>g.includes(w)&&g.some(a=>hay.includes(a))));
}
function wrSuggest(box,target){
 if(target.length<4||target.length>50)return;
 const near=(a,b)=>{
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,n=0;
  while(i<a.length&&j<b.length){
   if(a[i]===b[j]){i++;j++;continue}
   if(++n>1)return false;
   if(a.length>=b.length)i++;if(b.length>=a.length)j++;
  }return n+a.length-i+b.length-j===1;
 };
 const names=[...data.items.map(i=>tr(i.label)),...[...topics.keys()].map(title),...synonyms.flat()];
 const hit=names.find(v=>near(target,norm(v)));
 if(hit)box.append(link('search',t('didYouMean')+' · '+hit,hit));
}
function wrHistory(){
 const q=$('search'),panel=el('div',undefined,'wr-history');
 q.after(panel);
 function show(){
  panel.replaceChildren();
  if(!q.value)for(const value of stored('recent-search',[]))panel.append(link('search',value,value));
  if(panel.childElementCount)panel.append(button(sayWR('Изчисти','Clear'),()=>{remember('recent-search',[]);show()}));
 }
 q.addEventListener('focus',show);q.addEventListener('input',show);
 document.addEventListener('click',e=>{if(e.target!==q)panel.replaceChildren()});
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&!book.hidden){
   e.preventDefault();$('sidebar').classList.add('visible');$('toc-toggle').setAttribute('aria-expanded','true');q.focus();q.select();
  }
 });
}
let loadingWR;
async function loadWR(){
 if(!data.bundle)return;
 if(!loadingWR)loadingWR=Promise.all(data.bundle.map(async url=>{
  const r=await fetch(url);if(!r.ok)throw Error('catalog');return r.json();
 })).then(rows=>{
  for(const row of rows)Object.assign(data,row);
  for(const i of data.items)itemById.set(i.id,i);
  delete data.bundle;
 }).catch(e=>{loadingWR=null;throw e});
 return loadingWR;
}
function installWR(){
 if(!document.documentElement.classList.contains('web')||!('serviceWorker' in navigator)||location.protocol==='file:')return;
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  function notify(){
   if(!reg.waiting||!navigator.serviceWorker.controller||document.querySelector('.wr-update'))return;
   const update=button(sayWR('Обнови книгата','Update guide'),()=>{
    navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
    reg.waiting?.postMessage('activate');
   });
   update.className='wr-update';document.body.append(update);
  }
  notify();reg.onupdatefound=()=>{const worker=reg.installing;if(worker)worker.onstatechange=()=>{if(worker.state==='installed')setTimeout(notify,100)}};
 }).catch(()=>{});
}

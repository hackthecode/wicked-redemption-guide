'use strict';
// Extra reader tools. All lookups use the current (already filtered) edition.
const sayWR=(bg,en)=>lang==='bg'?bg:en;
const toolsWR={
 bag:['Какво да правя с това?','What can I do with this?','I'],animals:['Животни и лов','Animals and hunting','II'],
 careers:['Път на професията','Career paths','III'],farm:['Стопански дневник','Farm journal','IV']
};
// A list drawn inside the page. The browser's own <select> opens outside of it and can crash RedM (2026-12-31).
let openPicker=null;
document.addEventListener('pointerdown',e=>{if(openPicker&&!openPicker.contains(e.target))openPicker.shut()},true);
function picker(options,value,label){
 const root=el('span',undefined,'pick'),face=el('button',undefined,'pick-face'),box=el('div',undefined,'pick-box'),list=el('div',undefined,'pick-list');
 let rows=options.map(([id,name])=>[String(id),name]),now=value==null?null:String(value),find=null;
 face.type='button';face.setAttribute('aria-haspopup','listbox');box.hidden=true;list.setAttribute('role','listbox');
 const name=()=>rows.find(r=>r[0]===now)?.[1]??sayWR('Избери','Choose');
 const show=()=>{face.textContent=name();face.setAttribute('aria-label',(label?label+' · ':'')+name());face.setAttribute('aria-expanded',String(!box.hidden))};
 root.shut=back=>{box.hidden=true;openPicker=null;show();if(back)face.focus()};
 const fill=()=>{
  const q=find?.value||'',hits=rows.filter(r=>matches(q,r[1]));
  list.replaceChildren(...hits.slice(0,60).map(([id,text])=>{
   const o=el('button',text,'pick-option');o.type='button';o.setAttribute('role','option');o.setAttribute('aria-selected',String(id===now));
   o.onclick=()=>{const other=id!==now;now=id;root.shut(true);if(other)root.dispatchEvent(new Event('change'))};return o;}));
  if(!hits.length)list.append(el('p',t('noResults'),'summary'));
  else if(hits.length>60)list.append(el('p',sayWR('Напиши част от името, за да видиш останалите.','Type part of the name to see the rest.'),'summary'));
 };
 const open=()=>{
  openPicker?.shut();
  if(rows.length>12&&!find){
   find=el('input');find.type='search';find.placeholder=t('filter');find.setAttribute('aria-label',t('filter'));find.oninput=e=>{e.stopPropagation();fill()};
   find.addEventListener('change',e=>e.stopPropagation());box.prepend(find);
  }
  if(find)find.value='';
  fill();box.hidden=false;openPicker=root;show();
  box.classList.remove('up','right');
  const place=box.getBoundingClientRect(),frame=(nui?$('page'):document.documentElement).getBoundingClientRect();
  const bottom=nui?frame.bottom:innerHeight,right=nui?frame.right:document.documentElement.clientWidth,at=face.getBoundingClientRect();
  if(place.bottom>bottom&&at.top-place.height>(nui?frame.top:0))box.classList.add('up');
  if(place.right>right)box.classList.add('right');
  (find||list.querySelector('[aria-selected=true]')||list.firstElementChild)?.focus({preventScroll:true});
  list.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});
 };
 face.onclick=()=>box.hidden?open():root.shut(true);
 root.addEventListener('keydown',e=>{
  if(box.hidden){if(e.code==='ArrowDown'&&e.target===face){e.preventDefault();open()}return}
  if(e.code==='Escape'){e.preventDefault();e.stopPropagation();root.shut(true);return}
  if(e.code==='Tab'){root.shut();return}
  if(e.code!=='ArrowDown'&&e.code!=='ArrowUp')return;
  e.preventDefault();
  const all=[...list.querySelectorAll('.pick-option')],i=all.indexOf(document.activeElement),next=i+(e.code==='ArrowDown'?1:-1);
  if(next<0&&find)find.focus();else all[Math.max(0,Math.min(all.length-1,next))]?.focus();
 });
 Object.defineProperty(root,'value',{get:()=>now??'',set:v=>{now=v==null?null:String(v);show()}});
 root.rename=next=>{label=next;show()};
 root.setOptions=next=>{rows=next.map(([id,text])=>[String(id),text]);show()};
 box.append(list);root.append(face,box);show();return root;
}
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
 const wrap=el('div',label,'wr-field'),s=picker(opts,value,label);
 s.addEventListener('change',()=>change(s.value));wrap.append(s);return wrap;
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
 const recs=data.recipes,recipe=recs.find(r=>r.id===pin);
 let count=1;const use={},have={},out=el('div');
 const picker=choice(sayWR('Рецепта','Recipe'),wrSort(recs.map(r=>[r.id,itemName(r.out.item)+' · '+stations(r).map(stationLabel).join('/')])),recipe.id,id=>route('recipes',id));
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
// What the reader carries: one list, kept between visits, for "What can I do with this?" and for the prices.
function wrBagEditor(box,changed){
 const bag=new Map(Object.entries(stored('cargo',{})||{}).filter(([id,n])=>itemById.has(id)&&Number.isInteger(n)&&n>0));
 let item='',n=1;
 const list=el('div'),note=el('p',undefined,'summary');
 const what=choice(t('item'),wrSort(data.items.map(i=>[i.id,tr(i.label)])),null,k=>item=k);
 const fields=wrRow(what,amount(sayWR('Брой','Quantity'),n,k=>n=k),
  button(sayWR('Добави','Add'),()=>{if(!item)return;bag.set(item,Math.min(9999,n+(bag.get(item)||0)));draw()}));
 if(nui)fields.append(button(sayWR('Вземи от инвентара ми','Take from my inventory'),async()=>{
  const reply=await post('myItems').catch(()=>null);
  const rows=(Array.isArray(reply?.items)?reply.items:[]).filter(r=>itemById.has(r.name)&&r.amount>0);
  note.textContent=rows.length?'':sayWR('Няма какво да се вземе от инвентара.','There is nothing to take from the inventory.');
  if(!rows.length)return;
  bag.clear();for(const r of rows)bag.set(r.name,Math.min(9999,(bag.get(r.name)||0)+Math.floor(r.amount)));draw();
 }));
 fields.append(button(sayWR('Изчисти','Clear'),()=>{bag.clear();draw()}));
 box.append(fields,note,list);
 function draw(){
  remember('cargo',Object.fromEntries(bag));list.replaceChildren();
  for(const [k,q] of bag)list.append(wrRow(wrItem(k),amount(sayWR('Брой','Units'),q,x=>{bag.set(k,x);draw()}),
   button('×',()=>{bag.delete(k);draw()},sayWR('Премахни ','Remove ')+itemName(k))));
  changed(bag);
 }
 return {bag,draw};
}
function wrBag(box,pin){
 box.append(wrNote(sayWR('Добави какво носиш и виж какво можеш да направиш от него, за какво още служи и кой плаща най-много.','Add what you carry to see what you can make from it, what else it is for and who pays the most.')));
 const out=el('div');
 const held=(bag,p)=>(p.any||[p.item]).reduce((sum,k)=>sum+(bag.get(k)||0),0);
 const short=(p,n)=>n+' × '+(p.any?partName(p):itemName(p.item));
 function recipeRow(r,bag,missing){
  const times=Math.min(...r.inputs.map(p=>Math.floor(held(bag,p)/p.amount)));
  const tools=[r.book&&{item:r.book,amount:1},...(r.tools||[])].filter(p=>p&&(bag.get(p.item)||0)<(p.amount||1));
  const row=wrRow(wrItem(r.out.item,r.out.amount+' × '),stations(r).map(stationLabel).join(' / ')+(recipeNeeds(r)?' · '+recipeNeeds(r):''));
  if(!missing)row.append(el('b',times>1?sayWR('стига за ','enough for ')+times+sayWR(' пъти',' times'):sayWR('стига за веднъж','enough for one')));
  else row.append(el('b',sayWR('липсва: ','missing: ')+missing.map(p=>short(p,p.amount-held(bag,p))).join(', ')));
  if(tools.length)row.append(el('small',sayWR('нужно е и: ','also needed: ')+tools.map(p=>itemName(p.item)).join(', ')));
  const best=itemById.get(r.out.item)?.facts?.sell;
  if(best)row.append(el('small',sayWR('носи ','brings ')+cash(best.price*r.out.amount)));
  row.append(link('recipes',sayWR('Сметни','Work it out'),r.id));
  return row;
 }
 const worth=r=>(itemById.get(r.out.item)?.facts?.sell?.price||0)*r.out.amount;
 const editor=wrBagEditor(box,bag=>{
  out.replaceChildren();
  if(!bag.size)return;
  const ready=[],near=[];
  for(const r of data.recipes){
   if(!r.inputs.length||!r.inputs.some(p=>held(bag,p)>0))continue;
   const missing=r.inputs.filter(p=>held(bag,p)<p.amount);
   if(!missing.length)ready.push([r]);else if(missing.length<=2&&missing.length<r.inputs.length||r.inputs.length===1)near.push([r,missing]);
  }
  ready.sort((a,b)=>worth(b[0])-worth(a[0]));
  near.sort((a,b)=>a[1].length-b[1].length||worth(b[0])-worth(a[0]));
  const part=(name,rows,empty)=>{
   out.append(el('h2',name+(rows.length?' ('+rows.length+')':'')));
   if(!rows.length)out.append(wrNote(empty));
   else filterList(out,rows,(where,subset)=>where.append(...subset.map(([r,missing])=>recipeRow(r,bag,missing))),20);
  };
  part(sayWR('Можеш да направиш сега','You can make now'),ready,sayWR('Още нищо. Виж отдолу какво малко ти липсва.','Nothing yet. See below what little is missing.'));
  part(sayWR('Липсва ти малко','Almost there'),near,sayWR('Няма рецепта, за която да ти липсват само една-две съставки.','No recipe is only one or two ingredients away.'));
  out.append(el('h2',sayWR('За какво още служи','What else it is for')));
  let other=0;
  for(const k of bag.keys()){
   const uses=[...(itemById.get(k).guide?.uses||[]),...(itemById.get(k).plant?.uses||[])];
   if(!uses.length)continue;
   other++;out.append(wrRow(wrItem(k),el('span',uses.slice(0,3).map(u=>excerpt(tr(u),110)).join(' · '))));
  }
  if(!other)out.append(wrNote(sayWR('Само за рецептите и продажбата.','Only for the recipes and for sale.')));
  let total=0;out.append(el('h2',sayWR('Къде се продава най-скъпо','Where it sells best')));
  for(const [k,q] of bag){
   const best=itemById.get(k).facts?.sell;if(best)total+=best.price*q;
   out.append(wrRow(wrItem(k,q+' × '),best?tr(best):itemById.get(k).guide?.buyers?.length?excerpt(tr(itemById.get(k).guide.buyers[0]),110):sayWR('никой търговец не го купува','no vendor buys it'),best?el('b',cash(best.price*q)):''));
  }
  out.append(wrRow(el('b',sayWR('Общо до ','Up to ')+cash(total)),link('prices',sayWR('Сравни търговците един по един','Compare the vendors one by one'))),
   wrNote(sayWR('Базови цени. Търговците имат дневни лимити.','Base prices. Vendors have daily caps.')));
 });
 box.append(out);
 if(itemById.has(pin)&&!editor.bag.has(pin))editor.bag.set(pin,1);
 editor.draw();
}
// The page of prices: first the reader's own goods against every vendor, then the whole list.
function wrSellMine(box){
 const fold=el('details',undefined,'chapter-details'),out=el('div');
 fold.append(el('summary',sayWR('Къде да продам моята стока? Сравни търговците','Where do I sell my goods? Compare the vendors')));
 fold.open=Object.keys(stored('cargo',{})||{}).length>0;
 const editor=wrBagEditor(fold,bag=>{
  out.replaceChildren();
  if(!bag.size){out.append(wrNote(sayWR('Избери предмет и количество, после добави още стоки за сравнение.','Choose an item and quantity, then add other goods to compare.')));return}
  let total=0;const shops=new Map();
  for(const [k,q] of bag){
   const offers=wrOffers(k),best=offers[0];
   if(!best)continue;total+=q*best.price;
   for(const o of offers){
    const id=o.shop||o.pin||o.station||tr(o.town);
    if(!shops.has(id))shops.set(id,{o,sum:0,items:new Set()});
    const v=shops.get(id);if(v.items.has(k))continue;v.sum+=q*o.price;v.items.add(k);
   }
  }
  out.append(el('h3',sayWR('Най-добри оферти общо · ','Best offers combined · ')+cash(total)),
   wrNote(sayWR('Всеки ред е отделна спирка за същата стока. Провери дневните лимити.','Each row is a separate stop for the same goods. Check daily caps.')));
  if([...shops.values()].some(s=>s.o.station))out.append(wrNote(sayWR('Дневни лимити · руда ','Daily limits · ore ')+cash(data.trades.ore)+sayWR(', изделия ',', goods ')+cash(data.trades.goods)));
  const rows=[...shops.values()].sort((a,b)=>b.sum-a.sum);
  if(rows.length)filterList(out,rows,(where,subset)=>where.append(...subset.map(s=>wrRow(wrBuyer(s.o),el('b',cash(s.sum)),el('b',s.items.size+'/'+bag.size),[...s.items].map(itemName).join(', ')))),12);
  else out.append(wrNote(sayWR('Никой магазин не купува тези неща. Виж страницата на предмета за други купувачи.','No shop buys these things. See the page of the item for other buyers.')));
 });
 fold.append(out);box.append(fold);editor.draw();
}
const animalById=()=>new Map((data.animals||[]).map(a=>[a.id,a]));
const animalIcon=a=>a.drops.find(k=>itemById.get(k)?.iconCell!=null)||data.meatItem;
function wrAnimals(box,pin){
 const S=sayWR,a=animalById().get(pin);
 const places=a=>a.regions.map(r=>tr(data.regions[r])).join(', ');
 if(a){
  const facts=el('dl',undefined,'item-facts'),add=(k,v)=>{if(v)facts.append(el('dt',k),el('dd',v))};
  add(S('Живее в','Lives in'),places(a));
  add(S('Терен','Terrain'),tr(a.where));
  add(S('С какво се ловува','How to hunt it'),tr(a.weapon));
  add(S('Сурово месо','Raw meat'),a.meat?a.meat[0]+(a.meat[1]>a.meat[0]?'–'+a.meat[1]:'')+S(' бр.',' pcs'):'');
  add(S('Цял при месаря','Whole at the butcher'),a.pay?cash(a.pay[0])+'–'+cash(a.pay[1])+S(' според качеството',' by quality'):'');
  add(S('Носене','Carrying'),a.large?S('Твърде голямо за носене: одира се на място или се товари на ловна каруца.','Too large to carry: skin it on the spot or load it on a hunting cart.'):
   a.whole?S('Не се дере: влиза цяло в чантата и се продава на трапер.','It is not skinned: it goes into the satchel whole and is sold to a trapper.'):S('На рамо или завързано на коня ти.','Over the shoulder or tied to your horse.'));
  box.append(facts);
  if(a.tip)box.append(el('p',tr(a.tip),'text'));
  box.append(el('h2',S('Какво дава','What it gives')));
  const rows=[...a.drops,...(a.meat?[data.meatItem]:[])];
  if(rows.length)table(box,[t('item'),S('Продава се до','Sells for up to'),S('Къде','Where')],rows.map(k=>{
   const best=itemById.get(k)?.facts?.sell;return [wrItem(k),best?cash(best.price):'—',best?tr(best):''];}));
  else box.append(wrNote(S('Няма кожа или трофей.','No pelt or trophy.')));
  box.append(wrRow(link('work_hunting',title('work_hunting')),link('animals',S('Всички животни','All animals'))));
  return;
 }
 const about=el('details',undefined,'chapter-details');
 about.append(el('summary',S('Качество на трупа, дране и носене','Carcass quality, skinning and carrying')),...tr(data.animalNotes).split('\n').filter(Boolean).map(line=>el('p',line)));
 const query=el('input'),out=el('div');query.type='search';query.placeholder=S('Име на животно, кожа или област','Animal, pelt or region');query.setAttribute('aria-label',query.placeholder);
 const kind=field(S('Вид','Kind'),data.animalGroups.map(g=>[g.id,tr(g.title)]));
 const region=field(S('Област','Region'),Object.entries(data.regions).filter(([key])=>data.animals.some(x=>x.regions.includes(key))).map(([key,v])=>[key,tr(v)]));
 const filters=el('div',undefined,'filters');filters.append(kind.wrap,region.wrap);
 const draw=()=>{
  const rows=data.animals.filter(x=>(!kind.control.value||x.group===kind.control.value)&&(!region.control.value||x.regions.includes(region.control.value))&&
   matches(query.value,x.name.bg,x.name.en,tr(x.where),places(x),...x.drops.map(itemName))).sort((x,y)=>tr(x.name).localeCompare(tr(y.name),lang));
  out.replaceChildren(el('p',rows.length?rows.length+' '+t('entries'):t('noResults'),'summary'));
  if(rows.length)table(out,[S('Животно','Animal'),S('Живее в','Lives in'),S('Най-ценно от него','Its most valuable part'),S('Месо','Meat')],rows.map(x=>{
   const name=link('animals',tr(x.name),x.id);name.className='wr-item';name.prepend(wrIcon(animalIcon(x)));
   const top=[...x.drops].sort((p,q)=>(itemById.get(q).facts?.sell?.price||0)-(itemById.get(p).facts?.sell?.price||0))[0];
   const best=top&&itemById.get(top).facts?.sell;
   return [name,places(x),top?wrItemLine(top,best):'—',x.meat?String(x.meat[1]):'—'];}));
 };
 query.oninput=draw;for(const f of [kind,region])f.control.addEventListener('change',draw);
 box.append(about,query,filters,out);draw();
}
function wrItemLine(id,best){const s=el('span');s.append(link('items',itemName(id),id),best?' · '+cash(best.price):'');return s}
function wrCareers(box,pin){
 const job=data.jobs.find(j=>j.id===pin)||data.jobs[0];
 const nodes=data.careers[job.id]||[];
 const topic=nodes[0]?.chapter||({governor:'jobs_government',mayor:'jobs_government',herbalist:'jobs_herbalist',newspaper:'world_events',engineer:'work_train',unemployed:'jobs_civilian',marshal:'law_marshals',judge:'jobs_government',lawyer:'jobs_law'})[job.id]||'jobs_how';
 const readings=new Set([topic,'jobs_how',...nodes.flatMap(v=>v.related||[])]);
 box.append(choice(t('job'),wrSort(data.jobs.map(j=>[j.id,tr(j.label)])),job.id,v=>route('careers',v)),el('h2',tr(job.label)));
 for(const node of nodes)if(node.summary)box.append(wrNote(tr(node.summary)));
 box.append(wrRow(...[...readings].filter(k=>topics.has(k)).map(k=>link(k,title(k)))));
 if(topics.has(topic))prose(box,tr(topics.get(topic).text));
 box.append(wrNote(t('job-indexHelp').replace('{minutes}',data.paycheckMinutes)));
 const ranks=el('div',undefined,'wr-ranks');
 for(const g of job.grades)ranks.append(wrRow(el('b',g.id+' · '+tr(g.label)),cash(g.payment)));
 box.append(ranks);
 if(['blacksmith','carpenter','tanner'].includes(job.id)){
  box.append(el('h3',sayWR('Занаятчийски опит','Trade experience')));
  for(const g of data.trades.ranks)box.append(wrRow(t('level')+' '+g.level,g.xp+' '+t('xp'),tr(job.grades.find(v=>Number(v.id)===g.grade)?.label)));
  box.append(wrNote(sayWR('Дневен лимит за изработени стоки · ','Daily goods cap · ')+cash(data.trades.caps[job.id]??data.trades.goods)));
 }
 const ids=new Set(nodes.flatMap(v=>v.locations||[])),items=new Set(nodes.flatMap(v=>v.items||[]));
 if(items.size)box.append(wrRow(...[...items].map(k=>wrItem(k))));
 for(const p of data.locations)if(ids.has(p.id))box.append(wrRow(link('map',tr(p.label),p.id)));
 const recipes=data.recipes.filter(r=>r.job===job.id||stations(r).includes(job.id)||nodes.some(v=>v.recipes?.includes(r.id)));
 if(recipes.length){
  box.append(el('h2',t('recipes')),wrNote(sayWR('Нивото в рецептата е отделно от служебния ранг.','Recipe level is independent of employment rank.')));
  for(const r of recipes.sort((a,b)=>(a.rank||0)-(b.rank||0)))box.append(wrRow(wrItem(r.out.item),recipeNeeds(r),link('recipes',sayWR('Сметни материалите','Work out the materials'),r.id)));
 }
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
  box.append(amount(S('Активни кошери','Active hives'),1,calc,1,b.max),out,wrNote(S('Един цикъл от 0 до 100% при пълна популация, достатъчно храна и вода. Само разход за изядената храна, без оборудване, вода и път.','One cycle from 0 to 100% with full population, food and water. Feed consumed only, before equipment, water and travel.')),link('recipes',sayWR('Сметни материалите','Work out the materials'),'beefood'));calc(1);
 }
 if(topics.has(page))prose(box,tr(topics.get(page).text));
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

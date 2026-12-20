'use strict';

const data = window.WICKED_WIKI;
const nui = typeof GetParentResourceName === 'function';
const $ = id => document.getElementById(id);
const book = $('book');
const page = $('page');
const worldTreeId = 'world-tree';
const indexPages = [...Object.keys(toolsWR),...(data.worldTree ? [worldTreeId] : []), 'map', 'cities', 'command-index', 'items', 'recipes', 'prices', 'job-index', 'bookmarks', 'activity',
    ...(data.changelog?.length ? ['changelog'] : []), ...(data.resources.length ? ['resources'] : [])];
const itemById = new Map(data.items.map(item => [item.id, item]));
const itemName = id => tr(itemById.get(id)?.label) || id;
// an ingredient: one item, or any of a kind ("feathers") under the name of the kind
const partName = part => tr(part.name) || (part.any || [part.item]).map(itemName).join(' / ');
// Reader-facing structure (tools/wiki/navigation.json): parts → sections → topics. Older data without nav gets one part per source section.
const nav = data.nav || { start: [], parts: [{ id: 'part_all', title: { bg: 'Съдържание', en: 'Contents' }, sections: [
    ...data.sections.map(s => ({ id: s.id, title: s.title, summary: s.summary, topics: s.entries.map(e => e.id) })),
    ...indexPages.filter(id => id !== 'command-index').map(id => ({ id, page: true })),
] }] };
const entries = new Map(data.sections.flatMap(section => section.entries.map(topic => [topic.id, topic])));
const parts = new Map(nav.parts.map(part => [part.id, part]));
const sections = new Map();
const topics = new Map();
const order = data.worldTree ? [worldTreeId] : [];
for (const part of nav.parts) {
    for (const section of part.sections) {
        sections.set(section.id, { ...section, part });
        if (section.page) { order.push(section.id); continue; }
        for (const id of section.topics) {
            topics.set(id, { ...entries.get(id), section: sections.get(section.id) });
            order.push(id);
        }
    }
}
// old section IDs (links from locations, resources and earlier bookmarks) open the section that now holds their first topic
const aliases = { 'command-index': 'commands' };
for (const s of data.sections) if (!sections.has(s.id) && topics.has(s.entries[0]?.id)) aliases[s.id] = topics.get(s.entries[0].id).section.id;
const messages = {
    bg: {
        'world-tree': 'Структура и връзки',
        bookmarks: 'Отметки', bookmark: 'Добави отметка', unbookmark: 'Премахни отметката',
        continueReading: 'Продължи от последната страница', noBookmarks: 'Запази полезна страница с „Добави отметка“.',
        textSize: 'Размер на текста', standard: 'Стандартен текст', large: 'Едър текст', extra: 'Много едър текст',
        activity: 'Стъпки по задача', activities: 'Какво искаш да направиш?',
        goodExample: 'Допустимо', badExample: 'Нарушение', copyLink: 'Копирай връзка към правилото', linkCopied: 'Връзката е копирана.',
        waypoint: 'Отбележи на картата', clearWaypoint: 'Премахни маркера', waypointSet: 'Маркерът е добавен на картата в играта.',
        waypointCleared: 'Маркерът е премахнат.', waypointFailed: 'Маркерът не може да бъде променен сега.',
        wantBuy: 'Купувам', wantSell: 'Продавам', priceOrder: 'Подреждане', lowFirst: 'Най-ниска цена', highFirst: 'Най-висока цена',
        cityTrade: 'Покупка и продажба', buyHere: 'Какво можеш да купиш', sellHere: 'Къде да продадеш',
        didYouMean: 'Може би търсиш', visualExample: 'Пример от менюто',
        cities: 'Градове и услуги', citiesShort: 'Услуги по градове и първа обиколка във Валънтайн.',
        activityShort: 'Първи пари, лекар, продажба на добив и първи кон.',
        firstRoute: 'Първите 30 минути във Валънтайн', coordinates: 'Координати', locations: 'Места', moreDetails: 'Цени, условия и още подробности',
        singleItem: 'Справка за предмета', madeBy: 'Как се получава', usedBy: 'В какво се използва',
        noBuyer: 'В справката няма потвърден NPC купувач за този предмет.',
        dynamicPrice: 'Според наличностите и ловните бонуси',
        huntingSales: 'Къде се продава уловът',
        huntingBuyers: 'Ловни купувачи',
        buyerType: 'Вид купувач',
        storeBuyer: 'Магазин',
        huntItemSearch: 'Потърси кожа, месо, перо или трофей',
        huntingInventory: 'При кожаря (трапера) задръж ALT и избери „Продай предмети“. Добави кожи, части от животни или месо от инвентара в кошницата и потвърди продажбата. Крайната цена зависи от наличностите в конкретния магазин и ловните ти бонуси.',
        huntingCarcass: 'Насочи се към месаря (касапина), задръж ALT и избери неговата опция за взаимодействие. Носи целия труп на рамо или го докарай вързан за коня си. Ако използваш кон, той трябва да е на не повече от 6 м от теб. Качеството на трупа влияе на плащането.',
        huntingLegendary: 'За легендарни кожи и трофеи говори с легендарния кожар във Валънтайн. Той има собствен изкупен списък.',
        fromHunt: 'Одиране на животно',
        fromCarcass: 'Предаване на цяло животно на месар',
        fromLegendary: 'Одиране на легендарно животно',
        noSources: 'Няма потвърден публичен начин за получаване. Присъствието в каталога не гарантира наличност в играта.',
        catalogDate: 'Каталог към', checkStock: 'Провери наличността в играта.',
        sheriff: 'Наръчник на шерифа', staffDenied: 'Достъпът е за служители на смяна.', loading: 'Зареждане…',
        subtitle: 'Ръководство за играчи', contents: 'Съдържание', search: 'Търси в книгата', placeholder: 'Команда, предмет, място…',
        close: 'Затвори', home: 'Начало', back: 'Назад', previous: 'Предишна глава', next: 'Следваща глава', related: 'Свързани теми',
        map: 'Локации и карта', items: 'Предмети', recipes: 'Рецепти', prices: 'Магазинни цени', 'job-index': 'Работи и рангове', resources: 'Индекс на ресурсите',
        'command-index': 'Указател на командите', 'command-indexHelp': 'Избери команда за подробности, включително нужните права и условия, когато са посочени в главата.',
        searchResults: 'Резултати от търсенето', noResults: 'Няма съвпадения.', category: 'Категория', region: 'Регион', all: 'Всички',
        copy: 'Копирай координати', copied: 'Координатите са копирани.', copyFallback: 'Избраните координати могат да се копират.',
        zoomIn: 'Приближи', zoomOut: 'Отдалечи', reset: 'Цялата карта', mapHelp: 'Плъзни за преместване. Превърти или използвай + и − за мащаб. Стрелките местят картата, когато е на фокус.',
        marker: 'Покажи на картата', goChapter: 'Към главата', name: 'Име', type: 'Вид', weight: 'Тегло', item: 'Предмет',
        basePrice: 'Базова цена', town: 'Град', mode: 'Оферта', sale: 'Магазинът продава', buyback: 'Магазинът изкупува',
        priceHelp: 'Цените са последната публична снимка на NPC каталога. Наличностите, репутацията и отстъпките в играта могат да ги променят.',
        job: 'Работа', rank: 'Ранг', wage: 'На плащане', source: 'Ресурс', filter: 'Филтрирай', entries: 'записа',
        'job-indexHelp': 'Плащането зависи от смяната и ранга. Интервалът за заплата е {minutes} минути.',
        ingredient: 'Продукти и материали', requirement: 'Изисквания', seconds: 'сек.', level: 'Ниво / ранг', offer: 'Изкупуване', xp: 'опит',
        recipesHelp: 'Рецептите са за готвене, занаяти, билкарство, тютюн и дестилация. Показаните изкупни цени за изделия са базови, преди надбавката за качество.',
        resourcesHelp: 'Индекс на ресурсите, които се зареждат от конфигурацията. Библиотеките и картите са описани според ролята им.',
        itemsHelp: 'Търси по име, дейност или търговец. Избери предмет за източници, употреба и продажба. Натисни съставка, за да проследиш как се набавя.',
        openGuide: 'Отвори книгата', language: 'Език', showMore: 'Покажи още', query: 'Търсене',
        startHere: 'Започни оттук', browseParts: 'Раздели на ръководството', partOverview: 'Преглед на разделите', chapters: 'глави', inSection: 'Глави в раздела', allCommands: 'Всички команди',
        mapShort: 'Банки, лекари, магазини, гари и още - с координати.', itemsShort: 'Каталог на предметите с тегло.',
        recipesShort: 'Какво се готви и изработва и от какво.', pricesShort: 'Какво продават и изкупуват магазините.',
        'job-indexShort': 'Рангове и заплати на службите.', resourcesShort: 'Какво е включено на сървъра.',
        changelog: 'Промени по сървъра', changelogShort: 'Какво е добавено, поправено и променено напоследък.',
        changelogHelp: 'Какво е добавено, поправено и променено по сървъра, от най-новото към по-старото. В играта се отваря и с /changelog.',
        change_added: 'Добавено', change_fixed: 'Поправено', change_changed: 'Променено', changeNew: 'ново', changeKinds: 'Вид промяна',
        latestChanges: 'Последни промени', allChanges: 'Всички промени',
    },
    en: {
        'world-tree': 'World structure and connections',
        bookmarks: 'Bookmarks', bookmark: 'Add bookmark', unbookmark: 'Remove bookmark',
        continueReading: 'Continue from the last page', noBookmarks: 'Use Add bookmark to save a useful page.',
        textSize: 'Text size', standard: 'Standard text', large: 'Large text', extra: 'Extra-large text',
        activity: 'Task walkthrough', activities: 'What would you like to do?',
        goodExample: 'Allowed', badExample: 'Violation', copyLink: 'Copy link to this rule', linkCopied: 'Link copied.',
        waypoint: 'Mark on the game map', clearWaypoint: 'Remove game marker', waypointSet: 'Marker added to the game map.',
        waypointCleared: 'Game marker removed.', waypointFailed: 'The game marker could not be changed.',
        wantBuy: 'I want to buy', wantSell: 'I want to sell', priceOrder: 'Sort order', lowFirst: 'Lowest price', highFirst: 'Highest price',
        cityTrade: 'Buying and selling', buyHere: 'What to buy', sellHere: 'Where to sell',
        didYouMean: 'Did you mean', visualExample: 'Menu example',
        cities: 'Towns and services', citiesShort: 'Services by town and a first tour of Valentine.',
        activityShort: 'First earnings, a doctor, selling supplies and getting a horse.',
        firstRoute: 'Your first 30 minutes in Valentine', coordinates: 'Coordinates', locations: 'Places', moreDetails: 'Prices, requirements and further details',
        singleItem: 'Item reference', madeBy: 'How to obtain it', usedBy: 'Where it is used',
        noBuyer: 'This reference has no confirmed NPC buyer for this item.',
        dynamicPrice: 'Varies with stock and hunting bonuses',
        huntingSales: 'Where to sell hunting loot',
        huntingBuyers: 'Hunting buyers',
        buyerType: 'Buyer type',
        storeBuyer: 'Store',
        huntItemSearch: 'Find a pelt, meat, feather or trophy',
        huntingInventory: 'Hold ALT at a trapper and choose Sell Items. Add pelts, animal parts or meat from your inventory to the basket, then confirm the sale. Actual prices depend on local stock and your hunting bonuses.',
        huntingCarcass: 'Hold ALT at a butcher and select the butcher interaction. Carry a whole carcass over your shoulder or bring it strapped to your horse. If you use a horse, keep it within 6 m. Carcass quality affects the payout.',
        huntingLegendary: 'Take legendary pelts and trophies to the legendary trapper in Valentine. This vendor has a separate buyback list.',
        fromHunt: 'Skin an animal',
        fromCarcass: 'Deliver a whole carcass to a butcher',
        fromLegendary: 'Skin a legendary animal',
        noSources: 'No public source is confirmed. A catalog entry does not guarantee availability in play.',
        catalogDate: 'Catalog as of', checkStock: 'Check availability in game.',
        sheriff: 'Sheriff handbook', staffDenied: 'Only officers on duty have access.', loading: 'Loading…',
        subtitle: 'Player Guide', contents: 'Contents', search: 'Search the book', placeholder: 'Command, item, place…',
        close: 'Close', home: 'Home', back: 'Back', previous: 'Previous chapter', next: 'Next chapter', related: 'Related topics',
        map: 'Places and map', items: 'Items', recipes: 'Recipes', prices: 'Shop prices', 'job-index': 'Jobs and ranks', resources: 'Resource index',
        'command-index': 'Command index', 'command-indexHelp': 'Select a command for details, including any permissions or requirements documented in its chapter.',
        searchResults: 'Search results', noResults: 'No matches.', category: 'Category', region: 'Region', all: 'All',
        copy: 'Copy coordinates', copied: 'Coordinates copied.', copyFallback: 'The selected coordinates are ready to copy.',
        zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Fit map', mapHelp: 'Drag to pan. Scroll or use + and − to zoom. Use arrow keys when the map is focused.',
        marker: 'Show on map', goChapter: 'Read chapter', name: 'Name', type: 'Type', weight: 'Weight', item: 'Item',
        basePrice: 'Base price', town: 'Town', mode: 'Offer', sale: 'Shop sells', buyback: 'Shop buys',
        priceHelp: 'Prices come from the latest snapshot of the public NPC catalog. Stock, standing and discounts can change offers in game.',
        job: 'Job', rank: 'Rank', wage: 'Per paycheck', source: 'Resource', filter: 'Filter', entries: 'entries',
        'job-indexHelp': 'Pay depends on duty and rank. The paycheck interval is {minutes} minutes.',
        ingredient: 'Ingredients and materials', requirement: 'Requirements', seconds: 'sec', level: 'Level / rank', offer: 'Buyback', xp: 'XP',
        recipesHelp: 'Recipes cover cooking, crafts, herbalism, tobacco and distilling. Listed workshop buybacks are base prices before workmanship bonuses.',
        resourcesHelp: 'Index of resources enabled in the server configuration. Libraries and maps are listed with their purpose.',
        itemsHelp: 'Search by item, activity or vendor. Open an item for sources, uses and buyers. Select any ingredient to trace its origins.',
        openGuide: 'Open the book', language: 'Language', showMore: 'Show more', query: 'Search',
        startHere: 'Start here', browseParts: 'Browse the guide', partOverview: 'Section overview', chapters: 'chapters', inSection: 'Chapters in this section', allCommands: 'All commands',
        mapShort: 'Banks, doctors, shops, stations and more, with coordinates.', itemsShort: 'Item catalog with weights.',
        recipesShort: 'What you can cook and craft, and from what.', pricesShort: 'What the shops sell and buy.',
        'job-indexShort': 'Ranks and pay for every post.', resourcesShort: 'What the server runs.',
        changelog: 'Server changes', changelogShort: 'What was added, fixed and changed lately.',
        changelogHelp: 'What was added, fixed and changed on the server, newest first. In game it also opens with /changelog.',
        change_added: 'Added', change_fixed: 'Fixed', change_changed: 'Changed', changeNew: 'new', changeKinds: 'Kind of change',
        latestChanges: 'Latest changes', allChanges: 'All changes',
    },
};

let lang = 'bg';
try { if (!nui && localStorage.getItem('wr-wiki-language') === 'en') lang = 'en'; } catch {}
const t = key => toolsWR[key]?.[lang==='bg'?0:1] || messages[lang][key] || key;
const tr = value => typeof value === 'string' ? value : value?.[lang] || value?.en || value?.bg || '';
const number = value => new Intl.NumberFormat(lang === 'bg' ? 'bg-BG' : 'en', { maximumFractionDigits: 2 }).format(value);
const cash = value => '$' + Number(value).toFixed(2);
const norm = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const tokens = value => norm(value).match(/[\p{L}\p{N}]+/gu) || [];
const synonyms = (data.editorial?.synonyms || []).map(group => group.map(value => tokens(value).join(' ')));
synonyms.push(['куче','кучета','dog','hound'],['бинт','бандаж','bandage'],['каруца','каруци','wagon'],['мед','пита','honey'],['пари','доходи','работа','money']);
const matches=(q,...values)=>wrMatch(q,values);
const hash = (id, pin) => '#' + encodeURIComponent(id) + (pin ? '/' + encodeURIComponent(pin) : '');
const readHash = () => {
    try { return location.hash.slice(1).split('/').map(decodeURIComponent); } catch { return []; }
};

function el(tag, value, cls) {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = value;
    if (cls) element.className = cls;
    return element;
}

function link(id, label, pin) {
    const a = el('a', label);
    a.href = hash(id, pin);
    return a;
}

function button(label, click, accessible) {
    const b = el('button', label);
    b.type = 'button';
    b.addEventListener('click', click);
    if (accessible) b.setAttribute('aria-label', accessible);
    return b;
}

function route(id, pin) {
    go(hash(id, pin));
}

function go(target) {
    if (location.hash !== target) {
        history.replaceState({ ...history.state, scroll: readerScroll() }, '');
        history.pushState({ depth: depth() + 1 }, '', target);
    }
    $('search').value = readHash()[0] === 'search' ? readHash()[1] || '' : '';
    render();
}

function title(id) {
    return tr(parts.get(id)?.title || topics.get(id)?.title || sections.get(id)?.title) || t(id);
}

function stored(key, fallback) {
    try { return JSON.parse(localStorage.getItem('wr-wiki-' + key)) ?? fallback; } catch { return fallback; }
}

function remember(key, value) {
    try { localStorage.setItem('wr-wiki-' + key, JSON.stringify(value)); } catch {}
}

let bookmarks = stored('bookmarks', []);
if (!Array.isArray(bookmarks)) bookmarks = [];
let lastPage = stored('last-page', '');
const readerScroll = () => nui ? page.scrollTop : window.scrollY;
function scrollReader(top) {
    if (nui) page.scrollTop = top;
    else window.scrollTo(0, top);
}

function savedLink(value) {
    if (typeof value !== 'string' || !value.startsWith('#')) return null;
    let id, pin;
    try { [id, pin] = value.slice(1).split('/').map(decodeURIComponent); } catch { return null; }
    if (!parts.has(id) && !topics.has(id) && !sections.has(id) && !indexPages.includes(id)) return null;
    if (id === 'bookmarks') return null;
    const label = {
        map: () => tr(data.locations.find(point => point.id === pin)?.label),
        cities: () => tr(data.cities[pin]),
        items: () => itemById.has(pin) ? itemName(pin) : '',
        plan:()=>itemName(data.recipes.find(r=>r.id===pin)?.out.item)||'',
        careers:()=>tr(data.jobs.find(j=>j.id===pin)?.label),
        recipes: () => itemById.has(data.recipes.find(recipe => recipe.id === pin)?.out.item) ?
            itemName(data.recipes.find(recipe => recipe.id === pin).out.item) : '',
        activity: () => tr(data.editorial.activities[pin]?.title),
        [worldTreeId]: () => tr(data.worldTree?.nodes[pin]?.title || data.worldTree?.branches.find(row => row.id === pin)?.title)
            || (data.worldTree?.nodes[pin] && title(data.worldTree.nodes[pin].chapter)),
    }[id]?.();
    return link(id, label || title(id), pin);
}

function cards(where, rows, cls) {
    const grid = el('div', undefined, 'cards' + (cls ? ' ' + cls : ''));
    for (const row of rows) {
        const article = el('article', undefined, 'card');
        const h = el('h2');
        h.append(link(row.id, row.label || title(row.id), row.pin));
        article.append(h);
        if (row.detail) article.append(el('p', row.detail, 'summary'));
        if (row.list) {
            const ul = el('ul', undefined, 'card-links');
            for (const id of row.list) { const li = el('li'); li.append(link(id, title(id))); ul.append(li); }
            article.append(ul);
        }
        grid.append(article);
    }
    where.append(grid);
}

function excerpt(text, max = 150) {
    const line = text.split('\n')[0];
    if (line.length <= max) return line;
    const cut = line.slice(0, max);
    return cut.slice(0, Math.max(cut.lastIndexOf(' '), max * .6)).replace(/[\s,.;:–—-]+$/, '') + '…';
}

const sectionOf = id => sections.has(id) ? sections.get(id) : topics.get(id)?.section;
const sectionDetail = s => s.page ? t(s.id + 'Short') : tr(s.summary);

function navigation(current) {
    const toc = $('toc');
    toc.replaceChildren();
    const home = link('home', t('home'));
    if (current === 'home') home.setAttribute('aria-current', 'page');
    toc.append(home);
    if (data.worldTree) {
        const tree = link(worldTreeId, t(worldTreeId));
        tree.className = 'toc-tree';
        if (current === worldTreeId) tree.setAttribute('aria-current', 'page');
        toc.append(tree);
    }
    if (data.changelog?.length) {
        wrLinks(toc,true);
        const news = link('changelog', t('changelog'));
        news.className = 'toc-tree';
        if (current === 'changelog') news.setAttribute('aria-current', 'page');
        toc.append(news);
    }
    const activeSection = sectionOf(current);
    const activePart = parts.get(current) || activeSection?.part;
    for (const part of nav.parts) {
        const group = el('details', undefined, 'toc-part');
        group.open = part === activePart;
        const heading = el('summary', tr(part.title));
        group.append(heading);
        heading.addEventListener('click', event => {
            event.preventDefault();
            const wasOpen = group.open;
            toc.querySelectorAll('.toc-part[open]').forEach(other => { other.open = false; });
            group.open = !wasOpen;
        });
        const overview = link(part.id, t('partOverview'));
        overview.className = 'toc-overview';
        if (part.id === current) overview.setAttribute('aria-current', 'page');
        group.append(overview);
        for (const section of part.sections) {
            const a = link(section.id, title(section.id));
            a.className = 'toc-section';
            if (section.id === current) a.setAttribute('aria-current', 'page');
            else if (section.id === activeSection?.id) a.classList.add('open');
            group.append(a);
            if (section.id === activeSection?.id && topics.has(current)) {
                const sub = el('div', undefined, 'toc-sub');
                const neighbours = section.groups?.find(block => block.topics.includes(current))?.topics || section.topics;
                for (const id of neighbours) {
                    const ta = link(id, title(id));
                    if (id === current) ta.setAttribute('aria-current', 'page');
                    sub.append(ta);
                }
                group.append(sub);
            }
        }
        toc.append(group);
    }
    toc.querySelector('.toc-sub [aria-current]')?.scrollIntoView({ block: 'nearest' });
}

function chaptersIn(content, ids) {
    const list = el('ul', undefined, 'chapter-list');
    for (const key of ids) {
        const li = el('li');
        li.append(link(key, title(key)), el('span', excerpt(tr(topics.get(key).text)), 'secondary'));
        list.append(li);
    }
    content.append(list);
}

function referenceLinks(content, ids) {
    const block = el('section', undefined, 'related');
    block.append(el('h2', t('related')));
    const links = el('ul', undefined, 'reference-links');
    for (const id of ids) {
        const row = el('li');
        row.append(link(id, title(id)));
        links.append(row);
    }
    block.append(links);
    content.append(block);
}

let rendered;
let staffGeneration = 0;
let staffOpen = false;
const mapMemory = new Map();
history.replaceState({ depth: 0 }, '');
if (readHash()[0] === 'search') $('search').value = readHash()[1] || '';

function backFromPage() {
    if (depth() > 0) {
        history.replaceState({ ...history.state, scroll: readerScroll() }, '');
        history.back();
    }
    else route('home');
}

function depth() {
    return history.state?.depth ?? 0;
}

function render(restoreScroll = false) {
    staffOpen = false;
    staffGeneration++;
    const [asked, pin] = readHash();
    const requested = aliases[asked] || asked;
    const known = parts.has(requested) || sections.has(requested) || topics.has(requested) || indexPages.includes(requested);
    const id = known ? requested : 'home';
    const content = $('content');
    const crumbs = $('crumbs');
    const pager = $('pager');
    const search = asked === 'search' ? pin?.trim() : '';
    book.classList.toggle('tree-reading', id === worldTreeId && !search);
    navigation(id);
    content.replaceChildren();
    crumbs.replaceChildren(link('home', t('home')));
    pager.replaceChildren();
    const routeKey = search ? hash('search', pin) : hash(id, pin);
    if (routeKey !== rendered) {
        scrollReader(0);
        rendered = routeKey;
    }
    if(data.bundle && (search||['bookmarks','cargo','plan','farm','recipes','items','prices','cities','careers','work_hunting','map','world-tree'].includes(id))){
        content.append(wrNote(sayWR('Зареждане на каталога…','Loading catalogue…')));
        loadWR().then(()=>render(restoreScroll)).catch(()=>content.replaceChildren(button(sayWR('Опитай пак','Retry'),()=>render())));
        return;
    }
    if (search) {
        showSearch(content, search);
        if (restoreScroll) scrollReader(history.state?.scroll || 0);
        return;
    }
    if(!nui)document.title=(id==='home'?t('subtitle'):id==='items'&&itemById.has(pin)?itemName(pin):title(id))+' · Wicked Redemption';
    const topic = topics.get(id);
    const home = sectionOf(id);
    if (home) crumbs.append(el('span', '›'), link(home.part.id, title(home.part.id)));
    if (topic) crumbs.append(el('span', '›'), link(topic.section.id, title(topic.section.id)));
    if (id !== 'home') crumbs.append(el('span', '›'), el('span', title(id)));
    const entryLabel = id==='plan'&&data.recipes.some(r=>r.id===pin)?itemName(data.recipes.find(r=>r.id===pin).out.item):id==='careers'&&data.jobs.some(j=>j.id===pin)?tr(data.jobs.find(j=>j.id===pin).label):id === 'items' && itemById.has(pin) ? itemName(pin) :
        id === 'cities' && data.cities[pin] ? tr(data.cities[pin]) : null;
    if(entryLabel&&!nui)document.title=entryLabel+' · Wicked Redemption';
    if (entryLabel) crumbs.append(el('span', '›'), el('span', entryLabel));
    content.append(el('h1', entryLabel || (id === 'home' ? t('subtitle') : title(id))));
    if (id !== 'home' && id !== 'bookmarks') {
        lastPage = hash(id, pin);
        remember('last-page', lastPage);
    }
    if (id !== 'home' && id !== 'bookmarks' && id !== worldTreeId) {
        const actions = el('div', undefined, 'buttons reader-actions');
        const key = lastPage;
        const toggle = button(t(bookmarks.includes(key) ? 'unbookmark' : 'bookmark'), () => {
            const active = !bookmarks.includes(key);
            bookmarks = active ? [...bookmarks, key] : bookmarks.filter(value => value !== key);
            remember('bookmarks', bookmarks);
            toggle.textContent = t(active ? 'unbookmark' : 'bookmark');
            toggle.setAttribute('aria-pressed', String(active));
        });
        toggle.setAttribute('aria-pressed', String(bookmarks.includes(key)));
        actions.append(toggle);
        if (data.editorial.rules[id] || (id === 'items' && entryLabel) || (toolsWR[id] && pin)) actions.append(button(id === 'items' ? tr({bg: 'Копирай връзка към предмета', en: 'Copy item link'}) : toolsWR[id]?sayWR('Копирай връзка','Copy link'):t('copyLink'), () => {
            const current = nui ? data.editorial.publicUrl + hash(id, pin) : location.href;
            copyValue(current, actions, 'linkCopied');
        }));
        content.append(actions);
    }
    if(toolsWR[id]){
        ({plan:wrPlan,cargo:wrCargo,careers:wrCareers,farm:wrFarm})[id](content,pin);
    } else if (id === 'home') {
        wrLinks(content);
        if(onlineEdition){
            const site=el('a',sayWR('Към сайта на сървъра','Server website'));
            site.href='/wicked-redemption/';
            const catalog=el('a',sayWR('Каталог по категории','Browse catalogue'));catalog.href='catalog.html';
            content.append(wrRow(site,catalog,wrNote(sayWR('Цени към ','Price snapshot ')+data.catalogDate)));
        }
        content.append(wrRow(link('map',t('map')),link('items',t('items')),link('recipes',t('recipes')),link('prices',t('prices')),link('changelog',t('changelog'))));
        content.append(el('p', tr(data.intro), 'text'));
        const resume = savedLink(lastPage);
        if (resume) {
            const paragraph = el('p', t('continueReading') + ' · ');
            paragraph.append(resume);
            content.append(paragraph);
        }
        if (nav.start.length) {
            const start = el('section', undefined, 'start-here');
            start.append(el('h2', t('startHere')));
            const row = el('ol');
            for (const key of nav.start) { const li = el('li'); li.append(link(key, title(key))); row.append(li); }
            start.append(row);
            content.append(start);
        }
        showLatestChanges(content);
        content.append(el('h2', t('browseParts'), 'section-gap'));
        cards(content, nav.parts.map(part => ({ id: part.id, detail: tr(part.summary) })), 'part-index');
    } else if (parts.has(id)) {
        const part = parts.get(id);
        content.append(el('p', tr(part.summary), 'summary'));
        cards(content, part.sections.map(s => ({ id: s.id, detail: sectionDetail(s) })), 'part-index');
    } else if (sections.has(id) && !sections.get(id).page) {
        const section = sections.get(id);
        content.append(el('p', tr(section.summary), 'summary'));
        if (id === 'commands') {
            content.append(el('h2', t('allCommands')));
            showIndex(content, 'command-index', pin);
            content.append(el('h2', t('inSection'), 'section-gap'));
        }
        if (section.groups?.length) {
            for (const group of section.groups) {
                content.append(el('h2', tr(group.title), 'chapter-group'));
                chaptersIn(content, group.topics);
            }
        } else {
            chaptersIn(content, section.topics);
        }
        if (section.links?.length) referenceLinks(content, section.links);
    } else if (topic) {
        const body = el('article', undefined, 'text');
        for (const block of topic.practical || []) {
            body.append(el('h2', tr(block.title)), el('p', tr(block.text)));
        }
        const details = topic.practical ? el('details', undefined, 'chapter-details') : body;
        if (topic.practical) details.append(el('summary', t('moreDetails')));
        for (const line of tr(topic.text).split('\n').filter(Boolean)) details.append(el('p', line));
        if (topic.practical) body.append(details);
        content.append(body);
        if (data.editorial.rules[id]) showRule(content, data.editorial.rules[id]);
        for (const image of data.editorial.images[id] || []) {
            const figure = el('figure', undefined, 'guide-figure text');
            const img = el('img');
            Object.assign(img, { src: image.file, alt: tr(image.alt), loading: 'lazy', width: image.width, height: image.height });
            figure.append(img, el('figcaption', t('visualExample') + ' · ' + tr(image.caption), 'summary'));
            content.append(figure);
        }
        if (id === 'work_hunting') showHuntingSales(content);
        const places = data.locations.filter(pin => pin.chapter === id);
        if (places.length) {
            content.append(el('h2', t('locations')));
            filterList(content, places.map(pin => ({ id: 'map', pin: pin.id, label: tr(pin.label) })), cards);
        }
        if (topic.related?.length) referenceLinks(content, topic.related);
    } else if (id === worldTreeId) {
        window.WikiWorldTree?.(content, pin, {
            data, el, link, button, tr, title, itemName, excerpt, lang, crumbs, svgElement, route, nui, closeBook,
        });
    } else if (id === 'map') {
        showMap(content, pin);
    } else if (id === 'cities') {
        showCities(content, pin);
    } else if (id === 'activity') {
        showActivities(content, pin);
    } else if (id === 'bookmarks') {
        showBookmarks(content);
    } else if (id === 'changelog') {
        showChangelog(content, pin);
    } else if (id === 'items' && itemById.has(pin)) {
        showItem(content, pin);
    } else {
        showIndex(content, id, pin);
    }
    const back = button(t('back'), backFromPage);
    back.disabled = depth() === 0 && id === 'home';
    pager.append(back);
    // reading order follows navigation.json; home and section pages lead into their first chapter
    const steps = el('div', undefined, 'buttons');
    const step = (key, label, cls, caption = title(key)) => {
        if (!key) return;
        const a = link(key, caption);
        a.className = 'step ' + cls;
        a.prepend(el('small', label));
        steps.append(a);
    };
    const i = order.indexOf(id);
    if (i >= 0) {
        step(order[i - 1] || (id === worldTreeId ? 'home' : null), t('previous'), 'prev');
        step(order[i + 1], t('next'), 'next',
            id === worldTreeId ? tr(sectionOf(order[i + 1])?.part.title) || title(order[i + 1]) : undefined);
    } else if (id === 'home') step(order[0], t('next'), 'next');
    else if (parts.has(id)) step(parts.get(id).sections[0]?.id, t('next'), 'next');
    else if (sections.has(id)) step(sections.get(id).topics[0], t('next'), 'next');
    pager.append(steps);
    if (restoreScroll) scrollReader(history.state?.scroll || 0);
}

function showActivities(content, id) {
    const activities = data.editorial.activities;
    if (!activities[id]) {
        cards(content, Object.entries(activities).map(([pin, task]) => ({
            id: 'activity', pin, label: tr(task.title), detail: tr(task.intro),
        })));
        return;
    }
    const task = activities[id];
    content.append(el('h2', tr(task.title)), el('p', tr(task.intro), 'summary'));
    const list = el('ol', undefined, 'guide-steps text');
    for (const step of task.steps) {
        const row = el('li', tr(step.text) + ' ');
        if (step.link) row.append(savedLink(step.link));
        list.append(row);
    }
    content.append(list, link('activity', t('activities')));
}

// Server changes (data.changelog, written with tools/changelog/changelog.py). Three kinds, each with its own colour
// and a word label; entries newer than the reader's last visit carry a "new" mark.
const changeTypes = ['added', 'fixed', 'changed'];
let changeFilter = 'all';
let changesSeen = stored('changelog-seen', null);
const changeDate = value => new Intl.DateTimeFormat(lang === 'bg' ? 'bg-BG' : 'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'));

function changeRow(entry, fresh) {
    const row = el('li', undefined, 'change change-' + entry.type);
    row.id = 'change-' + entry.id;
    const body = el('span', undefined, 'change-text');
    if (fresh) body.append(el('span', t('changeNew'), 'change-new'), ' ');
    body.append(tr(entry.text));
    if (entry.topic) {
        const more = link(entry.topic, title(entry.topic));
        more.className = 'change-more';
        body.append(' ', more);
    }
    row.append(el('span', t('change_' + entry.type), 'change-tag'), body);
    return row;
}

function showChangelog(content, pin) {
    const all = data.changelog || [];
    content.append(el('p', t('changelogHelp'), 'summary'));
    if (!all.length) { content.append(el('p', t('noResults'))); return; }
    const known = all.findIndex(entry => entry.id === changesSeen);
    const fresh = new Set(known > 0 ? all.slice(0, known).map(entry => entry.id) : []);
    if (all.some(entry => entry.id === pin)) changeFilter = 'all';
    const filters = el('div', undefined, 'buttons change-filter');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', t('changeKinds'));
    const output = el('div');
    const draw = () => {
        output.replaceChildren();
        let day, list;
        for (const entry of all) {
            if (changeFilter !== 'all' && entry.type !== changeFilter) continue;
            if (entry.date !== day) {
                day = entry.date;
                list = el('ul', undefined, 'changes');
                output.append(el('h2', changeDate(day), 'change-day'), list);
            }
            list.append(changeRow(entry, fresh.has(entry.id)));
        }
        for (const control of filters.children) control.setAttribute('aria-pressed', String(control.dataset.kind === changeFilter));
    };
    for (const kind of ['all', ...changeTypes]) {
        const count = kind === 'all' ? all.length : all.filter(entry => entry.type === kind).length;
        const control = button(t(kind === 'all' ? 'all' : 'change_' + kind) + ' (' + count + ')', () => { changeFilter = kind; draw(); });
        control.dataset.kind = kind;
        if (kind !== 'all') control.className = 'change-' + kind;
        filters.append(control);
    }
    content.append(filters, output);
    draw();
    const chosen = pin && document.getElementById('change-' + pin);
    if (chosen) {
        chosen.classList.add('selected');
        chosen.scrollIntoView({ block: 'center' });
    }
    // the next visit marks only what was added after this one; in the game the login notice counts from here too
    remember('changelog-seen', all[0].id);
    if (nui) post('changelogSeen', { id: all[0].id }).catch(() => {});
}

function showLatestChanges(content) {
    const all = data.changelog || [];
    if (!all.length) return;
    const block = el('section', undefined, 'latest-changes');
    const list = el('ul', undefined, 'changes');
    for (const entry of all.slice(0, 4)) list.append(changeRow(entry, false));
    const more = link('changelog', t('allChanges') + ' (' + all.length + ')');
    block.append(el('h2', t('latestChanges') + ' · ' + changeDate(all[0].date)), list, more);
    content.append(block);
}

function showBookmarks(content) {
    const list = el('ul', undefined, 'guide-steps');
    for (const key of bookmarks) {
        const anchor = savedLink(key);
        if (!anchor) continue;
        const row = el('li');
        row.append(anchor, document.createTextNode(' '), button(t('unbookmark'), () => {
            bookmarks = bookmarks.filter(value => value !== key);
            remember('bookmarks', bookmarks);
            render();
        }));
        list.append(row);
    }
    content.append(list.childElementCount ? list : el('p', t('noBookmarks')));
}

function showRule(content, examples) {
    const block = el('div', undefined, 'rule-examples text');
    for (const [label, text] of [['goodExample', examples.allowed], ['badExample', examples.violation]]) {
        const article = el('article');
        article.append(el('h3', t(label)), el('p', tr(text)));
        block.append(article);
    }
    content.append(block);
}

function filterList(where, rows, renderItem) {
    let limit = 80;
    const result = el('div');
    function draw() {
        result.replaceChildren();
        renderItem(result, rows.slice(0, limit));
        if (rows.length > limit) result.append(button(t('showMore'), () => { limit += 80; draw(); }));
    }
    where.append(result);
    draw();
}

function table(where, headers, rows) {
    const wrap = el('div', undefined, 'table-scroll');
    const table = el('table');
    const header = table.createTHead().insertRow();
    for (const label of headers) { const th = el('th', label); th.scope = 'col'; header.append(th); }
    for(const [index,th] of [...header.cells].entries()){
        th.tabIndex=0;
        th.onclick=()=>{
            const dir=th.ariaSort==='ascending'?-1:1;
            for(const h of header.cells)h.removeAttribute('aria-sort');
            th.setAttribute('aria-sort',dir===1?'ascending':'descending');
            const val=r=>r.cells[index].textContent.trim();
            const sorted=[...body.rows].sort((a,b)=>{
                const x=val(a),y=val(b);
                return dir*(x.startsWith('$')&&y.startsWith('$') ? parseFloat(x.slice(1))-parseFloat(y.slice(1)) : x.localeCompare(y,lang,{numeric:true}));
            });
            body.append(...sorted);
        };
        th.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();th.click()}};
    }
    const body = table.createTBody();
    for (const row of rows) {
        const tr = body.insertRow();
        for (const value of row) {
            const td = tr.insertCell();
            if (value instanceof Node) td.append(value); else td.textContent = value;
        }
    }
    wrap.append(table);
    where.append(wrap);
}

function priceTitle(content) {
    const date = data.catalogDate;
    if (date) content.append(el('p', t('catalogDate') + ' ' + date + '. ' + t('checkStock'), 'summary'));
}

function offerPlace(offer) {
    const id = offer.shop?.replace(/[^a-z\d]/gi, '').toLowerCase();
    const pin = data.locations.find(point => point.id === offer.pin ||
        id && (point.id === 'grocer-' + id || point.id === 'gunsmith-' + id || point.id === 'saloon-' + id));
    return pin ? link('map', tr(pin.label), pin.id) : tr(offer.town);
}

function offerMode(offer) {
    return t(offer.mode) + (offer.mode === 'sale' && offer.limited ? ' · ' + t('checkStock') : '');
}

function offerPrice(offer) {
    return cash(offer.price) + (offer.variable ? ' · ' + t('dynamicPrice') : '');
}

function showHuntingSales(content) {
    content.append(el('h2', t('huntingSales')));
    for (const note of ['huntingInventory', 'huntingCarcass', 'huntingLegendary']) {
        content.append(el('p', t(note), 'text'));
    }
    content.append(link('prices', t('huntingBuyers'), ':buyback:hunting'));
    const itemIds = [...new Set(Object.values(data.huntingDrops).flat())];
    const buyerItems = new Set(data.prices.filter(offer => offer.mode === 'buyback').map(offer => offer.item));
    const query = el('input');
    query.type = 'search';
    query.placeholder = t('huntItemSearch');
    query.setAttribute('aria-label', query.placeholder);
    const output = el('div');
    content.append(query, output);
    itemIds.sort((a, b) => itemName(a).localeCompare(itemName(b), lang));
    const draw = () => {
        output.replaceChildren();
        const rows = itemIds.filter(id => matches(query.value, id, itemName(id))).map(id => [
            link('items', itemName(id), id), buyerItems.has(id) || itemById.get(id)?.guide?.buyers?.length ? link('items', t('sellHere'), id) : t('noBuyer'),
        ]);
        if (rows.length) filterList(output, rows, (where, subset) => table(where, [t('item'), t('sellHere')], subset));
        else output.append(el('p', t('noResults'), 'summary'));
    };
    query.addEventListener('input', draw);
    draw();
}

const craftAt = {
    gunsmith: ['Оръжейник','Gunsmith','work_gunsmith','gunsmith'],
    all: ['Печка или огън', 'Stove or campfire', 'world_cooking'],
    stove: ['Печка', 'Stove', 'world_cooking'], campfire: ['Лагерен огън', 'Campfire', 'work_camp'],
    blacksmith: ['Ковачница', 'Forge', 'work_trades', 'forge'], tanner: ['Кожарница', 'Tannery', 'work_trades', 'tanning'],
    carpenter: ['Дърводелница', 'Carpentry workshop', 'work_trades', 'workbench'],
    herbalism: ['Билкарство', 'Herbalism', 'work_herbalbook'], mortar: ['Хаванче', 'Mortar and pestle', 'jobs_herbalist'],
    'crafting-book': ['Книга за изработка', 'Crafting book', 'world_equipment'],
    smelter: ['Топилня', 'Smelter', 'work_mining', 'smelt'],
    tobacco: ['Тютюнева маса', 'Tobacco bench', 'work_tobacco', 'tobacco_bench'],
    still: ['Казан', 'Still', 'outlaw_moonshine'],
};
const stationLabel = key => craftAt[key]?.[lang === 'bg' ? 0 : 1] || key;
const stations = recipe => [recipe.station].flat();
function recipeNeeds(r) {
    return [r.rank ? t('level') + ' ' + r.rank : '', r.xp !== undefined ? r.xp + ' ' + t('xp') : '',
        number(r.seconds) + ' ' + t('seconds'), r.job || ''].filter(Boolean).join(' · ');
}
function itemTerms(item) {
    return Object.values(item.guide || {}).flat().map(tr).join(' ') + ' ' +
        [...(item.plant?.sources || []), ...(item.plant?.uses || [])].map(tr).join(' ');
}
function itemLinks(parent, ids) {
    for (const id of ids) parent.append(link('items', itemName(id), id));
}
function showItem(content, id) {
    const item = itemById.get(id), practical = data.practical?.[id], guide = item.guide || {};
    content.append(wrRow(wrItem(id),link('cargo',t('cargo'),id)));
    const outputs = data.recipes.filter(r => r.out.item === id);
    const inputs = data.recipes.filter(r => r.book === id || [...r.inputs, ...(r.tools || [])].some(p => (p.any || [p.item]).includes(id)));
    const offers = data.prices.filter(o => o.item === id);
    const sales = offers.filter(o => o.mode === 'sale'), buyback = offers.filter(o => o.mode === 'buyback');
    const hunts = [['skinning', 'fromHunt'], ['carcass', 'fromCarcass'], ['legendary', 'fromLegendary']]
        .filter(([key]) => data.huntingDrops[key].includes(id));
    const places = new Set(), related = new Set(practical?.related || []);
    const say = (bg, en) => tr({bg, en});
    function fact(parent, text) {
        const card = el('div', undefined, 'item-route');
        card.append(el('div', text));
        parent.append(card);
        return card;
    }
    function routes(rows) {
        for (const row of rows || []) {
            const card = fact(content, tr(row));
            if (row.topic) related.add(row.topic);
            if (row.place) places.add(row.place);
            if (row.pins) {
                const pins = el('div', undefined, 'item-links');
                for (const point of data.locations.filter(p => row.pins.includes(p.id)))
                    pins.append(link('map', tr(point.label), point.id));
                card.append(pins);
            }
            if (row.links?.length) {
                const links = el('div', undefined, 'item-links');
                itemLinks(links, row.links);
                card.append(links);
            }
        }
    }
    function recipes(rows) {
        for (const r of rows) {
            const card = fact(content, stations(r).map(stationLabel).join(' / ') + ' · ' + recipeNeeds(r));
            card.append(link('plan',t('plan'),r.id));
            for (const key of stations(r)) {
                const [, , topic, place] = craftAt[key] || [];
                if (topic) related.add(topic);
                if (place) places.add(place);
            }
            const result = el('strong');
            const label = r.out.amount + ' × ' + itemName(r.out.item);
            result.append(id === r.out.item ? label : link('items', label, r.out.item));
            card.prepend(result);
            const parts = el('div', undefined, 'item-links');
            for (const p of r.inputs) {
                if (p.any) {
                    const choices = el('details');
                    choices.append(el('summary', p.amount + ' × ' + (tr(p.name) || say('По избор', 'Any one'))));
                    itemLinks(choices, p.any);
                    parts.append(choices);
                } else parts.append(p.item === id ? el('strong', p.amount + ' × ' + itemName(id)) :
                    link('items', p.amount + ' × ' + itemName(p.item), p.item));
            }
            if (r.book || r.tools?.length) {
                parts.append(el('span', t('requirement')));
                itemLinks(parts, [r.book, ...(r.tools || []).map(p => p.item)].filter(Boolean));
            }
            card.append(parts);
        }
    }
    content.append(el('p', [tr(data.itemCategories?.[item.category]) || item.category, number(item.weight) + say(' г', ' g')].join(' · '), 'secondary'));
    const description = tr(item.description);
    if (description && !/полезно е да го имаш|useful item to have around/i.test(description))
        content.append(el('p', description, 'text'));
    if (practical?.note && (inputs.length || guide.uses?.length || item.plant?.uses?.length))
        content.append(el('p', tr(practical.note), 'text'));
    const jumps = el('div', undefined, 'buttons item-jumps');
    content.append(jumps);
    function section(label) {
        const heading = el('h2', label);
        content.append(heading);
        jumps.append(button(label, () => heading.scrollIntoView({block:'start'})));
    }
    section(t('madeBy'));
    routes(guide.sources);
    routes(item.plant?.sources);
    for (const [, label] of hunts) {
        const note = el('p');
        note.append(link('work_hunting', t(label)));
        content.append(note);
    }
    recipes(outputs);
    if (sales.length) table(content, [t('name'), t('mode'), t('basePrice')],
        sales.map(o => [offerPlace(o), offerMode(o), offerPrice(o)]));
    if (!sales.length && !outputs.length && !hunts.length && !item.plant?.sources?.length && !guide.sources?.length)
        content.append(el('p', t('noSources'), 'summary'));
    section(t('usedBy'));
    routes(guide.uses);
    routes(item.plant?.uses);
    recipes(inputs);
    if (!inputs.length && !guide.uses?.length && !item.plant?.uses?.length)
        content.append(el('p', tr(practical?.note) || (buyback.length || guide.buyers?.length ?
            say('Можеш да продадеш предмета. Няма записана рецепта с него.', 'You can sell this item. No recipe lists it as an ingredient.') :
            say('Няма потвърдена допълнителна употреба в справката.', 'No additional use is confirmed in this guide.')), 'summary'));
    section(t('sellHere'));
    routes(guide.buyers);
    if (buyback.length) {
        priceTitle(content);
        table(content, [t('name'), t('basePrice')], buyback.map(o => [offerPlace(o), offerPrice(o)]));
    } else if (!guide.buyers?.length) content.append(el('p', t('noBuyer'), 'summary'));
    if (places.size) {
        section(t('locations'));
        for (const group of places) {
            const pins = data.locations.filter(p => p.category === group);
            const links = el('div', undefined, 'item-links');
            for (const pin of pins) links.append(link('map', tr(pin.label), pin.id));
            content.append(links);
        }
    }
    if (related.size) {
        content.append(el('h2', t('related')));
        cards(content, [...related].map(id => ({ id })));
    }
    const technical = el('details');
    technical.append(el('summary', say('Код на предмета', 'Item ID')), el('code', id));
    content.append(technical, link('items', t('items')));
}

function showCities(content, id) {
    if (!data.cities[id]) {
        cards(content, Object.entries(data.cities).map(([pin, label]) => ({ id: 'cities', pin, label: tr(label) }))
            .sort((a, b) => a.label.localeCompare(b.label, lang)));
        return;
    }
    const pins = data.locations.filter(point => point.town === id);
    if (id === 'valentine') {
        content.append(el('h2', t('firstRoute')));
        const list = el('ol', undefined, 'chapter-list');
        const tour = [
            ['foreman', { bg: 'Попитай за първата си надница.', en: 'Ask for your first odd job.' }],
            ['grocer', { bg: 'Осигури си вода, храна и сечиво за избраната работа.', en: 'Get water, food and a tool for your chosen work.' }],
            ['bank', { bg: 'Научи къде да оставиш спечеленото.', en: 'Find where to deposit your earnings.' }],
            ['doctor', { bg: 'Виж къде да потърсиш помощ, ако се нараниш.', en: 'Find where to get help if you are injured.' }],
        ];
        for (const [category, direction] of tour) {
            const pin = pins.find(point => point.category === category);
            if (!pin) continue;
            const item = el('li');
            item.append(link('map', tr(pin.label), pin.id), el('span', tr(direction), 'secondary'));
            list.append(item);
        }
        content.append(list);
    }
    content.append(el('h2', t('cityTrade')));
    const foreman = pins.find(pin => pin.category === 'foreman');
    if (foreman) {
        const label = tr({
            bg: 'Поръчки за храна с 25% надбавка при надзирателя.',
            en: 'Food orders at the foreman pay a 25% bonus.',
        });
        const note = el('p', label + ' ');
        note.append(link('map', tr(foreman.label), foreman.id), document.createTextNode(' · '),
            link('work_sellfood', title('work_sellfood')));
        content.append(note);
    }
    for (const [mode, label, itemIds] of [
        ['sale', 'buyHere', ['pickaxe', 'axe', 'weapon_fishingrod', 'canteen']],
        ['buyback', 'sellHere', ['raw_meat', 'cooked_meat', 'bread_sour']],
    ]) {
        const paragraph = el('p', t(label) + ' · ');
        paragraph.append(link('prices', t(mode === 'sale' ? 'wantBuy' : 'wantSell'), [id, mode].join(':')));
        content.append(paragraph);
        const rows = data.prices.filter(offer => offer.city === id && offer.mode === mode && itemIds.includes(offer.item));
        if (rows.length) table(content, [t('item'), t('name'), t('basePrice')], rows.map(offer => [
            link('items', itemName(offer.item), offer.item), offerPlace(offer), offerPrice(offer),
        ]));
    }
    if (pins.some(pin => pin.category === 'forge') && data.oreBuyback.length) {
        const forge = pins.find(pin => pin.category === 'forge');
        content.append(link('map', tr(forge.label), forge.id), el('p', tr(data.editorial.oreIntro), 'summary'));
        table(content, [t('item'), t('basePrice')], data.oreBuyback.map(offer => [
            link('items', itemName(offer.item), offer.item), cash(offer.price),
        ]));
    }
    content.append(el('h2', t('locations')));
    table(content, [t('name'), t('category'), t('related')], pins.map(pin => [
        link('map', tr(pin.label), pin.id), tr(data.categories[pin.category]), link(pin.chapter, title(pin.chapter)),
    ]));
    content.append(link('cities', t('cities')));
}

function showIndex(content, id, initialFilter) {
    const query = el('input');
    query.type = 'search';
    query.placeholder = t('placeholder');
    query.setAttribute('aria-label', t('filter'));
    query.value = id === 'prices' ? '' : initialFilter || '';
    const output = el('div');
    const note = messages[lang][id + 'Help'];
    if (note) content.append(el('p', note.replace('{minutes}', data.paycheckMinutes), 'summary'));
    content.append(query, output);
    let town, mode, sort, buyer, availability;
    const known = new Set([...Object.values(data.huntingDrops).flat(), ...data.recipes.map(r => r.out.item)]);
    const buyers = new Set();
    if (id === 'items') {
        for (const o of data.prices) (o.mode === 'sale' ? known : buyers).add(o.item);
        for (const i of data.items) {
            if (i.guide?.sources?.length || i.plant?.sources?.length) known.add(i.id);
            if (i.guide?.buyers?.length) buyers.add(i.id);
        }
        const label = (bg, en) => tr({bg, en});
        availability = field(t('filter'), [
            ['source', label('С потвърден източник', 'Known source')],
            ['buyer', label('С купувач', 'Has buyer')],
            ['unknown', label('Без потвърден източник', 'Unconfirmed source')],
        ]);
        const filters = el('div', undefined, 'filters');
        filters.append(availability.wrap);
        output.before(filters);
        availability.control.addEventListener('change', draw);
    }
    if (id === 'prices') {
        priceTitle(content);
        town = field(t('town'), Object.entries(data.cities).map(([key, value]) => [key, tr(value)]));
        mode = field(t('mode'), [['sale', t('wantBuy')], ['buyback', t('wantSell')]]);
        sort = field(t('priceOrder'), [['asc', t('lowFirst')], ['desc', t('highFirst')]]);
        buyer = field(t('buyerType'), [
            ['hunting', t('huntingBuyers')], ['trapper', tr(data.categories.trapper)],
            ['legendary-trapper', tr(data.categories['legendary-trapper'])], ['store', t('storeBuyer')],
        ]);
        const [city, kind, vendorType] = (initialFilter || '').split(':');
        if (data.cities[city]) town.control.value = city;
        if (['sale', 'buyback'].includes(kind)) mode.control.value = kind;
        const filters = el('div', undefined, 'filters');
        if (vendorType) buyer.control.value = vendorType;
        filters.append(town.wrap, mode.wrap, buyer.wrap, sort.wrap);
        output.before(filters);
        for (const filter of [town, mode, buyer, sort]) filter.control.addEventListener('change', draw);
    }
    function draw() {
        const q = query.value;
        const selectors = {
            'command-index': () => [
                [title('commands'), t('related')],
                data.commands.filter(cmd => matches(q, '/' + cmd.id, title(cmd.chapter))).map(cmd =>
                    [link(cmd.chapter, '/' + cmd.id), title(cmd.chapter)]),
            ],
            resources: () => [
                [t('source'), t('type'), t('related')],
                data.resources.filter(r => matches(q, r.id, r.group, tr(r.description))).map(r =>
                    [r.id, tr(r.description), link(r.chapter, title(r.chapter))]),
            ],
            items: () => [
                [t('name'), t('category'), t('weight'), t('madeBy'), t('sellHere')],
                data.items.filter(r =>
                    (!availability.control.value || (availability.control.value === 'buyer' ? buyers.has(r.id) :
                        known.has(r.id) === (availability.control.value === 'source'))) && matches(q, r.id, tr(r.label), tr(r.description), r.category, tr(data.itemCategories?.[r.category]), itemTerms(r))).map(r =>
                    [wrItem(r.id), tr(data.itemCategories?.[r.category]) || r.category, number(r.weight) + tr({bg:' г', en:' g'}),
                     known.has(r.id) ? link('items', tr({bg:'Виж източника',en:'View source'}), r.id) : '—',
                     buyers.has(r.id) ? link('items', tr({bg:'Виж купувача',en:'View buyer'}), r.id) : '—']),
            ],
            'job-index': () => [
                [t('job'), t('rank'), t('wage')],
                data.jobs.flatMap(r => r.grades.filter(g => matches(q, r.id, tr(r.label), tr(g.label))).map(g =>
                    [link('careers',tr(r.label),r.id), tr(g.label), cash(g.payment)])),
            ],
            prices: () => [
                [t('item'), t('town'), t('mode'), t('basePrice')],
                data.prices.filter(r => (!town.control.value || town.control.value === r.city) &&
                    (!mode.control.value || mode.control.value === r.mode) &&
                    (!buyer.control.value || (buyer.control.value === 'hunting'
                        ? ['trapper', 'legendary-trapper'].includes(r.buyer) : buyer.control.value === (r.buyer || 'store'))) &&
                    matches(q, r.item, itemName(r.item), tr(r.town), tr(data.categories[r.buyer]), t(r.mode))).sort((a, b) =>
                    sort.control.value === 'asc' ? a.price - b.price : sort.control.value === 'desc' ? b.price - a.price : 0).map(r =>
                    [link('items', itemName(r.item), r.item), offerPlace(r), offerMode(r), offerPrice(r)]),
            ],
            recipes: () => [
                [t('item'), t('ingredient'), t('requirement'), t('offer')],
                data.recipes.filter(r => matches(q, r.id, r.out.item, itemName(r.out.item), r.book || '', r.book ? itemName(r.book) : '',
                    ...(Array.isArray(r.station) ? r.station : [r.station]).map(stationLabel),
                    ...r.inputs.flatMap(input => input.any || [input.item]).map(itemName))).map(r => [
                    link('plan', r.out.amount + ' × ' + itemName(r.out.item), r.id),
                    r.inputs.map(input => input.amount + ' × ' + partName(input)).join(', '),
                    [r.rank ? t('level') + ' ' + r.rank : '', r.xp !== undefined ? r.xp + ' ' + t('xp') : '',
                        r.seconds + ' ' + t('seconds'),
                        (Array.isArray(r.station) ? r.station : [r.station]).map(stationLabel).join(' / '),
                        r.book ? itemName(r.book) : '', r.job || '',
                        ...(r.tools || []).map(tool => (tool.amount || 1) + ' × ' + itemName(tool.item))].filter(Boolean).join(' · '),
                    r.price?.price ? cash(r.price.price) + (r.out.amount > 1 ? ' × ' + r.out.amount + ' = ' + cash(r.price.price * r.out.amount) : '') : '—',
                ]),
            ],
        };
        const [headers, rows] = selectors[id]();
        output.replaceChildren(el('p', rows.length ? rows.length + ' ' + t('entries') : t('noResults'), 'summary'));
        if (rows.length) filterList(output, rows, (where, subset) => table(where, headers, subset));
    }
    query.addEventListener('input', draw);
    draw();
}

function showSearch(content, query) {
    const original=query;
    const goal=[
        [/изкарам пари|спечеля пари|доходи|печалба|earn money|make money/i,['start_ladder','start_oddjobs','start_money']],
        [/къщ|жилищ|наем|rent a house|housing/i,['world_housing']],
        [/куче|кучета|dog/i,['work_huntdog']],
        [/ковач|kovach|blacksmith/i,['careers/blacksmith','work_trades','work_mining']],
        [/бинт|бандаж|bandage/i,['items/bandage','jobs_medic']],
        [/как да продам|къде да продам|where to sell/i,['cargo','start_shops']],
        [/пчел|кошер|hive|beefood/i,['farm/work_bees','work_bees']],
    ].find(([test])=>test.test(query))?.[1]||[];
    query=query.replace(/^как (да )?(си )?(изкарам|спечеля) пари.*$/i,'доходи').replace(/^как (да )?(си )?(купя|наема) къща.*$/i,'жилища');
    const target = tokens(query).join(' ');
    const groups = new Map();
    clearTimeout(wrTimer);
    wrTimer=setTimeout(()=>{if(readHash()[0]==='search')remember('recent-search',[original,...stored('recent-search',[]).filter(s=>s!==original)].slice(0,5))},600);
    const add = (group, row, key, ...terms) => {
        const display = row.label || title(row.id);
        const exact = [key, display].some(value => tokens(value).join(' ') === target);
        if (!target || !matches(query, key, display, ...terms)) return;
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push({ ...row, score: exact ? 2 : (matches(query, key, display) ? 1 : 0) });
    };
    for (const cmd of data.commands) add('commands', { id: cmd.chapter, label: '/' + cmd.id, detail: title(cmd.chapter) }, cmd.id, title(cmd.chapter));
    for (const row of topics.values()) add('contents', { id: row.id, detail: tr(row.section.title) }, row.id,row.title?.bg,row.title?.en,tr(row.text),
        ...(row.practical || []).flatMap(block => [tr(block.title), tr(block.text)]));
    for (const part of parts.values()) add('contents', { id: part.id, detail: tr(part.summary) }, part.id, tr(part.summary));
    for (const section of sections.values()) {
        if (!section.page) add('contents', { id: section.id, detail: tr(section.part.title) }, section.id, tr(section.summary));
    }
    for (const id of indexPages) if (id !== worldTreeId) add('contents', { id }, id);
    if (data.worldTree) {
        add('contents', { id: worldTreeId, label: t(worldTreeId) }, worldTreeId, 'дърво на света връзки схема world dependency gameplay tree');
        for (const branch of data.worldTree.branches)
            add(worldTreeId, { id: worldTreeId, pin: branch.id, label: tr(branch.title) }, branch.id);
        for (const node of Object.values(data.worldTree.nodes))
            add(worldTreeId, { id: worldTreeId, pin: node.id, label: tr(node.title) || title(node.chapter), detail: t(worldTreeId) },
                node.id, node.branch, ...node.items.map(itemName));
    }
    for (const pin of data.locations) add('locations', { id: 'map', pin: pin.id, label: tr(pin.label), detail: tr(data.categories[pin.category]) },
        pin.id, tr(data.regions[pin.region]), tr(data.categories[pin.category]), tr(data.cities[pin.town]));
    for (const [pin, label] of Object.entries(data.cities)) add('cities', { id: 'cities', pin, label: tr(label) }, pin);
    for (const entry of data.changelog || []) add('changelog', { id: 'changelog', pin: entry.id, label: excerpt(tr(entry.text), 90),
        detail: changeDate(entry.date) + ' · ' + t('change_' + entry.type) }, entry.id, tr(entry.text), t('change_' + entry.type));
    for (const r of data.resources) add('resources', { id: r.chapter, label: r.id, detail: tr(r.description) }, r.id, tr(r.description));
    for (const item of data.items) add('items', { id: 'items', pin: item.id, label: tr(item.label), detail: item.id }, item.id, item.label.bg,item.label.en,tr(item.description), itemTerms(item));
    for (const r of data.recipes) add('recipes', { id: 'recipes', pin: r.id, label: itemName(r.out.item), detail: r.id }, r.id, r.out.item,
        ...r.inputs.flatMap(input => input.any || [input.item]).flatMap(id => [id, itemName(id)]));
    content.append(el('h1', t('searchResults')));
    content.append(button(t('back'), backFromPage));
    if(goal.length){
        const picks=wrRow(el('b',sayWR('Започни тук','Start here')));
        for(const ref of goal){
            const [id,pin]=ref.split('/');
            if(id==='items'&&!itemById.has(pin))continue;
            picks.append(link(id,id==='items'?itemName(pin):id==='careers'?tr(data.jobs.find(j=>j.id===pin)?.label):title(id),pin));
        }
        content.append(picks);
    }
    if (!groups.size) {
        if(!goal.length)content.append(el('p', t('noResults')));
        const correction = data.editorial.corrections[target];
        if(!correction)wrSuggest(content,target);
        if (correction) content.append(link('search', t('didYouMean') + ': ' + correction, correction));
        return;
    }
    const sorted = [...groups].map(([group, hits]) => [group, hits.sort((a, b) => b.score - a.score)])
        .sort((a, b) => b[1][0].score - a[1][0].score);
    const results = el('div', undefined, 'search-results');
    for (const [group, hits] of sorted) {
        const section = el('section');
        section.append(el('h2', title(group)));
        filterList(section, hits, cards);
        results.append(section);
    }
    content.append(results);
}

function field(label, options) {
    const wrap = el('label', label);
    const control = el('select');
    for (const [value, text] of [['', t('all')], ...options]) {
        const option = el('option', text);
        option.value = value;
        control.append(option);
    }
    wrap.append(control);
    return { wrap, control };
}

async function copyValue(value, parent, success) {
    try {
        await navigator.clipboard.writeText(value);
        $('status').textContent = t(success);
    } catch {
        const input = el('input');
        input.value = value;
        input.readOnly = true;
        parent.append(input);
        input.select();
        if (document.execCommand('copy')) {
            input.remove();
            $('status').textContent = t(success);
        } else {
            input.setAttribute('aria-label', t('copyFallback'));
        }
    }
}

function svgElement(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
}

function showMap(content, pinId) {
    content.append(el('p', t('mapHelp'), 'summary'));
    const markerStatus = el('p', undefined, 'summary');
    if (nui) {
        markerStatus.setAttribute('role', 'status');
        content.append(button(t('clearWaypoint'), () => changeWaypoint(null, markerStatus)), markerStatus);
    }
    const selectedPin = data.locations.find(pin => pin.id === pinId);
    const category = field(t('category'), Object.entries(data.categories).map(([key, value]) => [key, tr(value)]));
    const region = field(t('region'), Object.entries(data.regions).map(([key, value]) => [key, tr(value)]));
    const filters = el('div', undefined, 'filters');
    filters.append(category.wrap, region.wrap);
    const layout = el('div', undefined, 'map-layout');
    const shell = el('div', undefined, 'map-shell');
    const list = el('ul', undefined, 'map-list');
    const svg = svgElement('svg', { tabindex: '0', role: 'img', 'aria-label': t('map') });
    const tools = el('div', undefined, 'buttons');
    shell.append(svg, tools);
    layout.append(shell, list);
    content.append(filters, layout);

    const key = selectedPin?.id || '';
    const saved = mapMemory.get(key);
    let pins = [], selected = saved?.selected || selectedPin?.id;
    category.control.value = saved?.category || '';
    region.control.value = saved?.region || '';
    const S=sayWR, cats=new Set(saved?.cats||[]), favourites=new Set(stored('fav-places',[]));
    const layers=el('details'), switches=el('div',undefined,'wr-switches'), info=el('div'), measure=el('div');
    let favOnly=false, start=null, lineName='', clusters=[];
    layers.append(el('summary',S('Няколко категории','Multiple categories')),switches);
    for(const [id,name] of Object.entries(data.categories)){
        const c=el('input');c.type='checkbox';c.checked=cats.has(id);
        c.onchange=()=>{category.control.value='';if(c.checked)cats.add(id);else cats.delete(id);draw()};
        const l=el('label',tr(name));l.prepend(c);switches.append(l);
    }
    function clearCats(){cats.clear();for(const c of switches.querySelectorAll('input'))c.checked=false}
    const fav=button(S('☆ Любими','☆ Favourites'),()=>{favOnly=!favOnly;fav.setAttribute('aria-pressed',String(favOnly));draw()});
    const linePicker=choice(S('Транспорт','Transport'),[['',t('all')],['coach',S('Дилижанс','Stagecoach')],['heart',S('Централна линия','Central rail')],['west',S('Западна линия','Western rail')],['south',S('Южна линия','Southern rail')]],'',v=>{
        lineName=v;clearCats();category.control.value='';region.control.value='';draw();
    });
    filters.append(linePicker,fav);
    layout.before(layers,measure,info);
    function detail(){
        const p=pins.find(v=>v.id===selected);info.replaceChildren();
        if(!p)return;
        const star=button(favourites.has(p.id)?'★':'☆',()=>{
            if(favourites.has(p.id))favourites.delete(p.id);else favourites.add(p.id);
            remember('fav-places',[...favourites]);draw();
        },S('Любимо място','Favourite place'));
        const details=wrRow(star,el('b',tr(p.label)),link(p.chapter,title(p.chapter)),button(S('Мери оттук','Measure from here'),()=>{start=p;paint();detail()}));
        if(start){
            const metres=Math.hypot(start.x-p.x,start.y-p.y);
            details.append(el('span',tr(start.label)+' → '+number(metres/1000)+S(' км по права линия',' km straight line')),button('×',()=>{start=null;paint();detail()},S('Спри измерването','Stop measuring')));
        }
        const offers=data.prices.filter(o=>o.pin===p.id||o.shop&&p.id===p.category+'-'+o.shop.replace(/[^a-z0-9]/gi,'').toLowerCase());
        info.append(details);
        if(offers.length){
            const catalog=el('details');catalog.append(el('summary',t('prices')+' · '+offers.length));
            table(catalog,[t('item'),t('type'),t('basePrice')],offers.map(o=>[link('items',itemName(o.item),o.item),offerMode(o),offerPrice(o)]));info.append(catalog);
        }
    }
    function plot(){
        clusters=[];
        const routePins=lineName==='coach'?pins.filter(p=>p.category==='coach'):[];
        const segment=(a,b,color)=>svg.append(svgElement('line',{x1:a.x,y1:-a.y,x2:b.x,y2:-b.y,stroke:color,'stroke-width':view.w/350,'stroke-dasharray':view.w/120,'pointer-events':'none'}));
        const first=routePins.find(p=>p.id===selected)||routePins[0];
        if(first)for(const p of routePins)if(first!==p)segment(first,p,'#882e20');
        if(data.tracks[lineName]){
            const points=data.tracks[lineName].map(([x,y])=>x+','+(-y)).join(' ');
            svg.append(svgElement('polyline',{points,stroke:'#6f251a','stroke-width':3,fill:'none','vector-effect':'non-scaling-stroke','pointer-events':'none'}));
        }
        const current=pins.find(p=>p.id===selected);
        if(start&&current)segment(start,current,'#a42d26');
        const radius=view.w/Math.max(14,svg.clientWidth/24);
        for(const pin of pins){
            const near=view.w>400&&pin!==current&&clusters.find(c=>c[0]!==current&&Math.hypot(c[0].x-pin.x,c[0].y-pin.y)<radius);
            if(near)near.push(pin);else clusters.push([pin]);
        }
        for(const [i,c] of clusters.entries()){
            if(c.length<2)continue;
            const p=c[0],x=p.x,y=-p.y,r=view.w/47;
            svg.append(svgElement('circle',{cx:x,cy:y,r,fill:'#51201c',stroke:'#f9e3aa','stroke-width':r/8,'data-group':i}));
            const text=svgElement('text',{x,y:y+r*.36,'text-anchor':'middle','pointer-events':'none','font-size':r*1.1,fill:'#ffe9b1'});
            text.textContent=c.length;svg.append(text);
        }
        return clusters.filter(c=>c.length===1).map(c=>c[0]).sort((a,b)=>Number(a===current)-Number(b===current));
    }
    const bounds = data.mapBounds;
    const baseWidth = bounds.maxX - bounds.minX;
    const baseHeight = bounds.maxY - bounds.minY;
    const worldWidth = Math.max(baseWidth, baseHeight * 750 / 540);
    const worldHeight = worldWidth * 540 / 750;
    const midX = (bounds.minX + bounds.maxX) / 2;
    const midY = -(bounds.minY + bounds.maxY) / 2;
    let view;
    const reset = () => { view = { x: midX - worldWidth / 2, y: midY - worldHeight / 2, w: worldWidth, h: worldHeight }; };
    if (saved) view = { ...saved.view };
    else reset();

    // the picture is created once and re-attached on every paint, so panning does not reload it
    const area = data.mapImageBounds || bounds;
    const picture = data.mapImageUrl && /^(?:\.\/)?[\w/-]+\.(?:png|webp|jpe?g)$/i.test(data.mapImageUrl)
        ? svgElement('image', { href: data.mapImageUrl, x: area.minX, y: -area.maxY, width: area.maxX - area.minX, height: area.maxY - area.minY, preserveAspectRatio: 'none' })
        : null;
    const grid = picture ? { stroke: '#3a2a1a', opacity: .22, text: '#3a2a1a', textOpacity: .55 } : { stroke: '#6e5437', opacity: 1, text: '#c1a477', textOpacity: 1 };

    function paint() {
        mapMemory.set(key, { cats:[...cats],selected, view: { ...view }, category: category.control.value,
            region: region.control.value, scroll: list.scrollTop });
        svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' '));
        svg.replaceChildren();
        if (picture) svg.append(picture);
        const step = view.w > 7000 ? 1000 : view.w > 2400 ? 500 : 100;
        const line = d => svgElement('path', { d, stroke: grid.stroke, 'stroke-opacity': grid.opacity, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' });
        const label = (x, y, value) => {
            const node = svgElement('text', { x, y, fill: grid.text, 'fill-opacity': grid.textOpacity, 'font-size': view.w / 58 });
            node.textContent = value;
            return node;
        };
        for (let x = Math.ceil(view.x / step) * step; x < view.x + view.w; x += step) {
            svg.append(line('M' + x + ' ' + view.y + 'v' + view.h), label(x + view.w / 220, view.y + view.h / 18, x));
        }
        for (let y = Math.ceil(view.y / step) * step; y < view.y + view.h; y += step) {
            svg.append(line('M' + view.x + ' ' + y + 'h' + view.w), label(view.x + view.w / 150, y - view.h / 120, -y));
        }
        for (const pin of plot()) {
            const on = pin.id === selected;
            const dot = svgElement('circle', { cx: pin.x, cy: -pin.y, r: view.w / (on ? 72 : 105), fill: on ? '#ffe27a' : '#b8321f', stroke: on ? '#1a0f0a' : '#fff4dc', 'stroke-width': on ? 2.5 : 1.5, 'vector-effect': 'non-scaling-stroke', 'data-pin': pin.id });
            const tooltip = svgElement('title');
            tooltip.textContent = tr(pin.label);
            dot.append(tooltip);
            svg.append(dot);
        }
    }

    function select(pin, pan) {
        selected = pin.id;
        if (pan) {
            view.w = Math.min(view.w, worldWidth / 5);
            view.h = view.w * 540 / 750;
            view.x = pin.x - view.w / 2;
            view.y = -pin.y - view.h / 2;
        }
        paint();
        detail();
        for (const row of list.children) row.classList.toggle('selected', row.dataset.id === selected);
    }

    function draw() {
        measure.textContent=lineName==='coach'?sayWR('Схематични връзки между спирки. Линиите не следват завоите на релсите и пътищата.','Schematic links between stops, not track or road geometry.'):'';
        pins = data.locations.filter(pin => (!favOnly||favourites.has(pin.id))&&(!cats.size||cats.has(pin.category))&&
            (!lineName||(lineName==='coach'?pin.category==='coach':[data.rail[pin.id]].flat().includes(lineName)))&& (!category.control.value || category.control.value === pin.category)
            && (!region.control.value || region.control.value === pin.region));
        detail();list.replaceChildren();
        if (!pins.length) list.append(el('li', t('noResults')));
        for (const pin of pins) {
            const row = el('li');
            row.dataset.id = pin.id;
            row.classList.toggle('selected', pin.id === selected);
            const coordinates = [pin.x, pin.y, pin.z].map(n => n.toFixed(2)).join(', ');
            const actions = el('div', undefined, 'buttons');
            actions.append(button(t('marker'), () => select(pin, true)), link(pin.chapter, t('goChapter')));
            if (nui) actions.append(button(t('waypoint'), () => changeWaypoint(pin.id, markerStatus)));
            const details = el('details');
            details.append(el('summary', t('coordinates')), el('code', coordinates, 'coords'),
                button(t('copy'), () => copyValue(coordinates, details, 'copied')));
            row.append(el('h3', tr(pin.label)), el('div', tr(data.regions[pin.region]) + ' · ' + tr(data.categories[pin.category]), 'secondary'),
                actions, details);
            list.append(row);
        }
        paint();
    }

    function zoom(factor, x = .5, y = .5) {
        const width = Math.min(worldWidth * 1.35, Math.max(190, view.w * factor));
        const height = width * 540 / 750;
        view = { x: view.x + (view.w - width) * x, y: view.y + (view.h - height) * y, w: width, h: height };
        paint();
    }
    tools.append(button('+', () => zoom(.72), t('zoomIn')), button('−', () => zoom(1.38), t('zoomOut')), button(t('reset'), () => { reset(); paint(); }));
    svg.addEventListener('wheel', event => {
        event.preventDefault();
        const rect = svg.getBoundingClientRect();
        zoom(event.deltaY < 0 ? .86 : 1.16, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
    }, { passive: false });
    svg.addEventListener('keydown', event => {
        const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (moves[event.key]) {
            const [x, y] = moves[event.key];
            view.x += x * view.w / 8;
            view.y += y * view.h / 8;
            paint();
        } else if (event.key === '+') zoom(.72);
        else if (event.key === '-') zoom(1.38);
        else return;
        event.preventDefault();
    });
    let drag;
    svg.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        drag = { x: event.clientX, y: event.clientY, id: event.pointerId, group:event.target.dataset.group,pin: event.target.dataset.pin, moved: false };
        svg.setPointerCapture(event.pointerId);
    });
    svg.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 3) return;
        const rect = svg.getBoundingClientRect();
        view.x -= dx * view.w / rect.width;
        view.y -= dy * view.h / rect.height;
        Object.assign(drag, { x: event.clientX, y: event.clientY, moved: true });
        paint();
    });
    svg.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        if(!drag.moved && drag.group!=null){
            const p=clusters[+drag.group][0];view.w=Math.max(300,view.w*.36);view.h=view.w*540/750;
            view.x=p.x-view.w/2;view.y=-p.y-view.h/2;paint();
        }
        const pin = data.locations.find(row => row.id === drag.pin);
        if (pin && !drag.moved) {
            select(pin, false);
            list.querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
        }
        drag = undefined;
    });
    svg.addEventListener('pointercancel', () => { drag = undefined; });
    category.control.addEventListener('change', ()=>{clearCats();draw()});
    region.control.addEventListener('change', draw);
    list.addEventListener('scroll', () => { mapMemory.get(key).scroll = list.scrollTop; });
    draw();
    if (saved) list.scrollTop = saved.scroll;
    else if (selectedPin) {
        select(selectedPin, true);
        const row = list.querySelector('.selected');
        if (row) list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
}

function localize() {
    document.documentElement.lang = lang;
    $('language').value = lang;
    $('subtitle').textContent = t('subtitle');
    $('toc-toggle').textContent = t('contents');
    $('search-label').textContent = t('search');
    $('search').placeholder = t('placeholder');
    $('close').textContent = t('close');
    $('sheriff').textContent = t('sheriff');
    $('language-label').textContent = t('language');
    $('saved').textContent = t('bookmarks');
    const size = $('text-size');
    size.setAttribute('aria-label', t('textSize'));
    size.replaceChildren(...['standard', 'large', 'extra'].map(key => {
        const option = el('option', t(key));
        option.value = key;
        return option;
    }));
    size.value = document.documentElement.dataset.text || 'standard';
}

function post(action, data = {}) {
    return fetch('https://' + GetParentResourceName() + '/' + action, {
        method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(data),
    }).then(response => response.json());
}

async function changeWaypoint(id, status) {
    const response = await post('waypoint', id ? { id } : { clear: true }).catch(() => null);
    status.textContent = t(response?.ok ? id ? 'waypointSet' : 'waypointCleared' : 'waypointFailed');
}

function setTextSize(value) {
    document.documentElement.dataset.text = ['large', 'extra'].includes(value) ? value : 'standard';
}

let heartbeat, nuiSession = 0;
function officerAccess(allowed) {
    $('sheriff').hidden = !allowed;
    if (!allowed && staffOpen) render();
}

async function openSheriff() {
    if (!nui || $('sheriff').hidden || book.hidden) return;
    const generation = ++staffGeneration;
    staffOpen = true;
    const content = $('content');
    $('search').value = '';
    $('pager').replaceChildren(button(t('back'), render));
    $('crumbs').replaceChildren(link('home', t('home')), el('span', '›'), el('span', t('sheriff')));
    content.replaceChildren(el('h1', t('sheriff')), el('p', t('loading')));
    const response = await post('sheriff').catch(() => null);
    if (generation !== staffGeneration || book.hidden) return;
    content.lastChild.remove();
    if (!response?.ok || !Array.isArray(response.chapters)) {
        content.append(el('p', t('staffDenied')));
        return;
    }
    for (const topic of response.chapters) {
        const details = el('details', undefined, 'staff-topic');
        details.append(el('summary', tr(topic.title)));
        for (const line of tr(topic.text).split('\n').filter(Boolean)) details.append(el('p', line));
        content.append(details);
    }
}

function hideBook() {
    nuiSession++;
    clearInterval(heartbeat);
    book.hidden = true;
    document.body.classList.remove('active');
    officerAccess(false);
}

function closeBook() {
    hideBook();
    post('close').catch(() => { /* Lua watchdog releases focus if callbacks stop. */ });
}

document.body.classList.toggle('nui', nui);
$('close').hidden = !nui;
$('close').addEventListener('click', closeBook);
$('sheriff').addEventListener('click', openSheriff);
setTextSize(stored('text-size', 'standard'));
$('text-size').addEventListener('change', event => {
    setTextSize(event.target.value);
    remember('text-size', event.target.value);
});
let wrTimer;wrHistory();
$('search').addEventListener('input', event => {
    const query = event.target.value.trim();
    const searching = readHash()[0] === 'search';
    if (query && searching) {
        history.replaceState({ ...history.state, scroll: 0 }, '', hash('search', query));
        render();
    } else if (query) {
        go(hash('search', query));
        event.target.focus();
    } else if (searching) backFromPage();
});
$('toc-toggle').addEventListener('click', () => {
    const visible = $('sidebar').classList.toggle('visible');
    $('toc-toggle').setAttribute('aria-expanded', String(visible));
    if (visible) $('search').focus();
});
$('language').addEventListener('change', event => {
    lang = event.target.value;
    try { if (!nui) localStorage.setItem('wr-wiki-language', lang); } catch {}
    localize();
    if (staffOpen) openSheriff();
    else render();
});
document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    $('sidebar').classList.remove('visible');
    $('toc-toggle').setAttribute('aria-expanded', 'false');
    const [id, pin] = a.hash.slice(1).split('/').map(decodeURIComponent);
    route(id, pin);
});
window.addEventListener('popstate', () => {
    $('search').value = readHash()[0] === 'search' ? readHash()[1] || '' : '';
    render(true);
});
document.addEventListener('keydown', event => {
    if (nui && !book.hidden && event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) closeBook();
    }
});
if (nui) {
    window.addEventListener('message', event => {
        if (event.data?.action === 'close') { hideBook(); return; }
        if (event.data?.action === 'role') { officerAccess(!book.hidden && event.data.officer === true); return; }
        if (event.data?.action !== 'open') return;
        lang = event.data.language?.toLowerCase().startsWith('en') ? 'en' : 'bg';
        changesSeen = stored('changelog-seen', null);
        if (typeof event.data.page === 'string' && readHash()[0] !== event.data.page) {
            history.replaceState({ ...history.state, scroll: readerScroll() }, '');
            history.pushState({ depth: depth() + 1 }, '', hash(event.data.page));
        }
        $('search').value = readHash()[0] === 'search' ? readHash()[1] || '' : '';
        localize();
        render();
        document.body.classList.add('active');
        book.hidden = false;
        officerAccess(event.data.officer === true);
        page.focus();
        clearInterval(heartbeat);
        const session = ++nuiSession;
        const handleLost = () => { if (session === nuiSession) hideBook(); };
        const ping = () => post('heartbeat').then(result => { if (!result.open) handleLost(); }).catch(handleLost);
        heartbeat = setInterval(ping, 3000);
    });
    post('ready').catch(() => {});
} else {
    localize();
    installWR();
    render();
    book.hidden = false;
}

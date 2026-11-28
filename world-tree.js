'use strict';

(() => {
    const state = { expanded: new Set(), selected: 'root', detail: null, filter: 'all', view: null };
    const kinds = { root: '◎', branch: '◆', activity: '✦', item: '●', location: '⌖', job: '★', recipe: '▤', related: '↗' };
    const labels = {
        bg: {
            root: 'Wicked Redemption · Живият свят',
            intro: 'Избери възел за преглед. Разгъвай с +, мести чрез плъзгане и приближавай с бутоните или колелцето.',
            all: 'Всички', new: 'Нов играч', craft: 'Занаятчия', law: 'Закон', crime: 'Престъпник',
            expandAll: 'Разгъни всичко', collapseAll: 'Свий до основните', fit: 'Към началния изглед',
            zoomIn: 'Приближи дървото', zoomOut: 'Отдалечи дървото', filter: 'Филтър по роля',
            graph: 'Дърво на дейностите', preview: 'Какво представлява', requirements: 'Какво ти трябва',
            related: 'С какво е свързано', open: 'Отвори пълното ръководство →',
            expand: 'Разгъни', collapse: 'Свий', rootSummary: 'Разгледай професиите, местата и как отделните дейности са свързани.',
            branchSummary: 'Избери дейност, за да видиш подробности и свързани глави.',
            activity: 'Дейност', item: 'Предмети', location: 'Локации', job: 'Професии и рангове', recipe: 'Рецепти',
            branch: 'Клон', lawType: 'Професия / закон', choose: 'Покажи в дървото', parent: 'Към дейността', level: 'Ниво / ранг',
        },
        en: {
            root: 'Wicked Redemption · The living world',
            intro: 'Select a node to preview it. Expand with +, drag to pan, and zoom with the controls or mouse wheel.',
            all: 'All', new: 'New player', craft: 'Crafter', law: 'Law', crime: 'Outlaw',
            expandAll: 'Expand all', collapseAll: 'Collapse to branches', fit: 'Reset view',
            zoomIn: 'Zoom in on tree', zoomOut: 'Zoom out of tree', filter: 'Filter by role',
            graph: 'Gameplay tree', preview: 'What it is', requirements: 'What you need',
            related: 'Connections', open: 'Open the full guide →',
            expand: 'Expand', collapse: 'Collapse', rootSummary: 'Explore professions, locations and how the activities fit together.',
            branchSummary: 'Select an activity to see its details and related chapters.',
            activity: 'Activity', item: 'Items', location: 'Locations', job: 'Jobs and ranks', recipe: 'Recipes',
            branch: 'Branch', lawType: 'Profession / law', choose: 'Show in tree', parent: 'Back to activity', level: 'Level / rank',
        },
    };

    window.WikiWorldTree = function showWorldTree(content, pin, ctx) {
        const { data, el, link, button, tr, title, itemName, excerpt, lang, crumbs, svgElement, route } = ctx;
        const T = labels[lang];
        const graph = data.worldTree;
        const branches = new Map(graph.branches.map(branch => [branch.id, branch]));
        const chapters = new Map(data.sections.flatMap(sec => sec.entries.map(chapter => [chapter.id, chapter])));
        const maps = new Map(data.locations.map(point => [point.id, point]));
        const jobs = new Map(data.jobs.map(job => [job.id, job]));
        const recipes = new Map(data.recipes.map(recipe => [recipe.id, recipe]));
        const label = id => tr(graph.nodes[id]?.title) || (graph.nodes[id] ? title(graph.nodes[id].chapter) :
            tr(branches.get(id)?.title) || T.root);
        const branchOf = id => graph.nodes[id]?.branch || (branches.has(id) ? id : null);
        const activityKind = node => node.jobs.length || node.branch === 'law' ? 'job' : 'activity';
        if (pin && state.selected !== pin && (graph.nodes[pin] || branches.has(pin))) {
            state.view = null;
            state.selected = pin;
            state.detail = null;
            state.expanded.add(branchOf(pin));
        }
        if (state.selected !== 'root' && !branchOf(state.selected)) state.selected = 'root';

        const baseCrumbs = [...crumbs.childNodes];
        const filters = el('div', undefined, 'buttons tree-filters');
        filters.setAttribute('role', 'group');
        filters.setAttribute('aria-label', T.filter);
        const filterButtons = new Map();
        const tools = el('div', undefined, 'buttons tree-tools');
        const legend = el('ul', undefined, 'tree-legend');
        for (const [kind, key] of [['activity', 'activity'], ['item', 'item'], ['location', 'location'], ['job', 'lawType'], ['recipe', 'recipe']]) {
            const li = el('li', kinds[kind] + ' ' + T[key]);
            li.dataset.kind = kind;
            legend.append(li);
        }
        const layout = el('div', undefined, 'tree-layout');
        const shell = el('div', undefined, 'tree-shell');
        const svg = svgElement('svg', { role: 'group', 'aria-label': T.graph, tabindex: 0 });
        const wires = svgElement('g', { class: 'tree-wires', 'aria-hidden': 'true' });
        const markers = svgElement('g');
        svg.append(wires, markers);
        shell.append(svg);
        const info = el('aside', undefined, 'tree-info');
        info.setAttribute('aria-label', T.preview);
        layout.append(shell, info);
        content.append(el('p', T.intro, 'summary'), filters, tools, legend, layout);

        const stepY = 47, rowHeight = 36;
        const rowWidth = [388, 370, 351, 327];
        const offsetX = [20, 44, 69, 96];
        const rows = new Map();
        let links = [], relatedRows = [], previousClick, hovered, drag, ignoreClick = false;
        let totalHeight = 0;

        function details(node) {
            const list = [];
            for (const item of node.items) list.push({ kind: 'item', key: item, name: itemName(item), dest: ['items', item] });
            for (const id of node.locations) {
                const point = maps.get(id);
                list.push({ kind: 'location', key: id, name: tr(point.label), dest: ['map', id] });
            }
            for (const ref of node.jobs) {
                const job = jobs.get(ref.id);
                const grade = job.grades.find(grade => grade.id === ref.rank);
                const jobTitle = tr(job.label) + (grade ? ' · ' + tr(grade.label) : '');
                list.push({ kind: 'job', key: ref.id, name: jobTitle, dest: ['job-index', ref.id] });
            }
            for (const id of node.recipes) {
                const recipe = recipes.get(id);
                list.push({ kind: 'recipe', key: id, name: recipe.out.amount + ' × ' + itemName(recipe.out.item), dest: ['recipes', id] });
            }
            return list;
        }

        function branchMatches(branch) {
            return state.filter === 'all' || branch.nodes.some(id => graph.nodes[id].roles.includes(state.filter));
        }

        function matchesRole(row) {
            if (row.id === 'root' || state.filter === 'all') return true;
            const branch = branches.get(row.id);
            return branch ? branchMatches(branch) : (graph.nodes[row.id] || graph.nodes[row.parent])?.roles.includes(state.filter);
        }

        function infoPanel() {
            const id = state.selected;
            const branch = branchOf(id);
            const node = graph.nodes[id];
            crumbs.replaceChildren(...baseCrumbs);
            if (branch && node) crumbs.append(el('span', '›'), link('world-tree', label(branch), branch));
            if (branch) crumbs.append(el('span', '›'), el('span', label(id)));
            const chosen = rows.get(state.detail);
            if (chosen) {
                crumbs.append(el('span', '›'), el('span', chosen.text));
                showDetail(chosen);
                return;
            }
            const heading = el('h2', label(id));
            info.replaceChildren(heading);
            if (!node) {
                info.append(el('p', id === 'root' ? T.rootSummary : T.branchSummary, 'summary'));
                if (branch) {
                    const list = el('ul');
                    for (const key of branches.get(branch).nodes) {
                        const li = el('li');
                        li.append(button(label(key), () => select(key, true)));
                        list.append(li);
                    }
                    info.append(list);
                }
                return;
            }
            const summary = tr(node.summary) || excerpt(tr(chapters.get(node.chapter)?.text || ''), 230);
            if (summary) info.append(el('h3', T.preview), el('p', summary));
            const refs = details(node);
            if (refs.length) info.append(el('h3', T.requirements));
            for (const kind of ['item', 'job', 'location', 'recipe']) {
                const group = refs.filter(row => row.kind === kind);
                if (!group.length) continue;
                const box = el('details', undefined, 'tree-details');
                box.open = kind !== 'recipe' && group.length <= 5;
                const list = el('ul');
                for (const row of group) {
                    const li = el('li');
                    li.append(link(row.dest[0], row.name, row.dest[1]));
                    list.append(li);
                }
                box.append(el('summary', T[kind]), list);
                info.append(box);
            }
            if (node.related.length) {
                const list = el('ul', undefined, 'tree-related');
                for (const id of node.related) {
                    const li = el('li');
                    li.append(button(label(id), () => select(id, true), T.choose + ' · ' + label(id)));
                    list.append(li);
                }
                info.append(el('h3', T.related), list);
            }
            const go = link(node.chapter, T.open);
            go.className = 'tree-open';
            info.append(go);
        }

        function showDetail(row) {
            const { key, dest } = row.ref;
            info.replaceChildren(el('h2', row.text), el('p', T[row.kind], 'summary'));
            if (row.kind === 'recipe') {
                const recipe = recipes.get(key);
                const list = el('ul');
                for (const material of recipe.inputs) {
                    const li = el('li', material.amount + ' × ');
                    (material.any || [material.item]).forEach((name, i) => {
                        if (i > 0) li.append(' / ');
                        li.append(link('items', itemName(name), name));
                    });
                    list.append(li);
                }
                info.append(el('h3', T.requirements), list);
                if (recipe.rank) info.append(el('p', T.level + ': ' + recipe.rank, 'summary'));
            } else if (row.kind === 'item') {
                const item = data.items.find(item => item.id === key);
                const summary = tr(data.practical[key]?.note) || tr(item.description);
                if (summary) info.append(el('p', summary));
            } else if (row.kind === 'location') {
                const pin = maps.get(key);
                info.append(el('p', [tr(data.categories[pin.category]), tr(data.regions[pin.region])].join(' · ')));
            } else if (row.kind === 'job') {
                info.append(el('p', jobs.get(key).grades.map(grade => tr(grade.label)).join(' · ')));
            }
            const go = link(dest[0], T.open, dest[1]);
            go.className = 'tree-open';
            info.append(button(T.parent, () => select(row.parent)), document.createTextNode(' '), go);
        }

        function addRow(id, text, kind, depth, parent, ref = null) {
            const y = rows.size * stepY + 16;
            const row = { id, text, kind, parent, ref, x: offsetX[depth], y, w: rowWidth[depth] };
            rows.set(id, row);
            return row;
        }

        function layoutRows() {
            rows.clear();
            relatedRows = [];
            addRow('root', T.root, 'root', 0);
            for (const branch of graph.branches) {
                addRow(branch.id, label(branch.id), 'branch', 1, 'root');
                if (!state.expanded.has(branch.id)) continue;
                for (const id of branch.nodes) {
                    const node = graph.nodes[id];
                    addRow(id, label(id), activityKind(node), 2, branch.id);
                    if (!state.expanded.has(id)) continue;
                    for (const ref of details(node)) addRow(id + ':' + ref.kind + ':' + ref.key, ref.name, ref.kind, 3, id, ref);
                    for (const key of node.related) {
                        const child = id + ':related:' + key;
                        addRow(child, label(key), 'related', 3, id, { target: key });
                        relatedRows.push({ row: child, target: key });
                    }
                }
            }
            totalHeight = rows.size * stepY + 20;
        }

        function wire(from, to, cross = false) {
            const a = rows.get(from), b = rows.get(to);
            if (!a || !b) return;
            const y1 = a.y + rowHeight / 2, y2 = b.y + rowHeight / 2;
            const bend = b.x - 11;
            const right = Math.max(a.x + a.w, b.x + b.w) + 29;
            const d = cross ? `M ${a.x + a.w} ${y1} C ${right} ${y1} ${right} ${y2} ${b.x + b.w} ${y2}` :
                `M ${a.x + 11} ${a.y + rowHeight} H ${bend} V ${y2} H ${b.x}`;
            const path = svgElement('path', { d, class: cross ? 'tree-wire cross' : 'tree-wire' });
            wires.append(path);
            links.push({ from, to, path });
        }

        function hasChildren(row) {
            if (branches.has(row.id)) return true;
            const node = graph.nodes[row.id];
            return !!node && (node.items.length + node.locations.length + node.jobs.length + node.recipes.length + node.related.length > 0);
        }

        function clippedLabel(value, max) {
            const letters = Array.from(value);
            return letters.length <= max ? value : letters.slice(0, max - 1).join('') + '…';
        }

        function drawRow(row) {
            const group = svgElement('g', {
                class: 'tree-node', 'data-kind': row.kind, 'data-node': row.id, transform: `translate(${row.x} ${row.y})`,
                role: 'button', tabindex: '0', 'aria-label': row.text,
            });
            row.element = group;
            const tip = svgElement('title');
            tip.textContent = row.text;
            const icon = svgElement('text', { x: 12, y: 23, class: 'tree-icon', 'aria-hidden': 'true' });
            icon.textContent = kinds[row.kind];
            const text = svgElement('text', { x: 34, y: 23, class: 'tree-label', 'aria-hidden': 'true' });
            text.textContent = clippedLabel(row.text, Math.floor((row.w - 76) / 7.4));
            group.append(tip, svgElement('rect', { width: row.w, height: rowHeight, rx: 5 }), icon, text);
            if (hasChildren(row)) {
                const expanded = state.expanded.has(row.id);
                group.setAttribute('aria-expanded', String(expanded));
                const toggle = svgElement('g', { class: 'tree-toggle', 'data-toggle': row.id, transform: `translate(${row.w - 32} 4)` });
                const mark = svgElement('text', { x: 13, y: 20, 'text-anchor': 'middle' });
                mark.textContent = expanded ? '−' : '+';
                const description = svgElement('title');
                description.textContent = (expanded ? T.collapse : T.expand) + ' · ' + row.text;
                toggle.append(description, svgElement('rect', { width: 27, height: 28, rx: 3 }), mark);
                group.append(toggle);
            }
            markers.append(group);
            // Crop only the graph label. The preview and accessible name keep the full title.
            while (text.getComputedTextLength() > row.w - 75 && text.textContent.length > 2) {
                text.textContent = text.textContent.replace(/…$/, '').slice(0, -1) + '…';
            }
        }

        function illuminate() {
            const id = hovered || state.detail || state.selected;
            const node = graph.nodes[id];
            const relevant = new Set([id]);
            for (const edge of links) {
                if (edge.from === id) relevant.add(edge.to);
                if (edge.to === id) relevant.add(edge.from);
            }
            for (const target of node?.related || []) relevant.add(target);
            for (const branch of graph.branches) for (const key of branch.nodes) {
                if (graph.nodes[key].related.includes(id)) relevant.add(key);
            }
            for (const row of rows.values()) {
                if (!row.element) continue;
                const selected = row.id === (state.detail || state.selected);
                row.element.classList.toggle('tree-selected', selected);
                row.element.classList.toggle('tree-dimmed', !selected && (!matchesRole(row) || (hovered && !relevant.has(row.id))));
            }
            for (const edge of links) {
                const active = edge.from === id || edge.to === id ||
                    (node && relevant.has(edge.from) && relevant.has(edge.to));
                edge.path.classList.toggle('tree-glow', !!active);
                edge.path.classList.toggle('tree-dimmed', !active &&
                    (!!hovered || !matchesRole(rows.get(edge.from)) || !matchesRole(rows.get(edge.to))));
            }
        }

        function draw() {
            layoutRows();
            wires.replaceChildren();
            markers.replaceChildren();
            links = [];
            for (const row of rows.values()) if (row.parent) wire(row.parent, row.id);
            for (const pair of relatedRows) wire(pair.row, pair.target, true);
            for (const id of rows.keys()) {
                const node = graph.nodes[id];
                for (const target of node?.related || []) {
                    const to = rows.has(target) ? target : branchOf(target);
                    if (to !== node.branch || rows.has(target)) wire(id, to, true);
                }
            }
            for (const row of rows.values()) drawRow(row);
            for (const [key, control] of filterButtons) control.setAttribute('aria-pressed', String(state.filter === key));
            illuminate();
        }

        const rect = () => svg.getBoundingClientRect();
        function height(width) {
            const box = rect();
            return width * Math.max(1, box.height) / Math.max(1, box.width);
        }

        function updateView() {
            if (!state.view) state.view = { x: -8, y: 0, w: 495 };
            const v = state.view;
            const h = height(v.w);
            v.x = Math.max(-v.w + 45, Math.min(442, v.x));
            v.y = Math.max(-h + 40, Math.min(totalHeight - 40, v.y));
            svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${h}`);
        }

        function center(id) {
            const row = rows.get(id);
            if (!row) return;
            state.view.y = Math.max(0, row.y - height(state.view.w) / 3);
            state.view.x = -8;
            updateView();
        }

        function rememberSelection(id) {
            const tree = '#world-tree';
            const url = id === 'root' ? tree : tree + '/' + encodeURIComponent(id);
            if (location.hash !== url) history.replaceState(history.state, '', url);
        }

        function select(id, move = false) {
            state.selected = id;
            state.detail = null;
            hovered = null;
            if (branches.has(id)) state.expanded.add(id);
            const node = graph.nodes[id];
            if (node) {
                state.expanded.add(node.branch);
                if (hasChildren({ id })) state.expanded.add(id);
            }
            rememberSelection(id);
            draw();
            if (move) center(id);
            else updateView();
            infoPanel();
        }

        function toggle(id) {
            if (state.expanded.has(id)) state.expanded.delete(id);
            else state.expanded.add(id);
            hovered = null;
            draw();
            if (state.detail && !rows.has(state.detail)) {
                state.detail = null;
                infoPanel();
            }
            updateView();
            rows.get(id)?.element.focus({ preventScroll: true });
        }

        function open(row) {
            const node = graph.nodes[row.id];
            if (node) route(node.chapter);
            else if (row.ref?.dest) route(...row.ref.dest);
            else if (row.ref?.target) route(graph.nodes[row.ref.target].chapter);
        }

        function preview(row) {
            state.selected = row.parent;
            state.detail = row.id;
            rememberSelection(row.parent);
            infoPanel();
            illuminate();
        }

        function zoom(factor, fx = 0.5, fy = 0.5) {
            const v = state.view;
            const w = Math.max(215, Math.min(960, v.w * factor));
            v.x += (v.w - w) * fx;
            v.y += (height(v.w) - height(w)) * fy;
            v.w = w;
            updateView();
        }

        for (const key of ['all', 'new', 'craft', 'law', 'crime']) {
            const control = button(T[key], () => {
                state.filter = key;
                if (key !== 'all') {
                    const preferred = graph.branches.find(branch => branch.roles.includes(key)) || graph.branches.find(branchMatches);
                    if (preferred) select(preferred.id, true);
                } else draw();
            });
            filterButtons.set(key, control);
            filters.append(control);
        }
        tools.append(button(T.expandAll, () => {
            for (const branch of graph.branches) state.expanded.add(branch.id);
            for (const id of Object.keys(graph.nodes)) if (hasChildren({ id })) state.expanded.add(id);
            draw();
            updateView();
        }), button(T.collapseAll, () => {
            state.expanded.clear();
            select('root');
            state.view = null;
            updateView();
        }), button('+', () => zoom(0.8), T.zoomIn), button('−', () => zoom(1.25), T.zoomOut),
        button(T.fit, () => { state.view = null; updateView(); }));

        const rowAt = target => rows.get(target.closest?.('[data-node]')?.dataset.node);
        svg.addEventListener('click', event => {
            if (ignoreClick) return;
            const row = rowAt(event.target);
            if (!row) return;
            if (event.target.closest('[data-toggle]')) return toggle(row.id);
            if (previousClick?.id === row.id && performance.now() - previousClick.at < 380) {
                previousClick = null;
                return open(row);
            }
            previousClick = { id: row.id, at: performance.now() };
            if (row.ref?.target) return select(row.ref.target, true);
            if (row.ref?.dest) return preview(row);
            select(row.id);
            rows.get(row.id)?.element.focus({ preventScroll: true });
        });
        svg.addEventListener('pointerover', event => {
            const row = rowAt(event.target);
            if (row && row.id !== hovered) {
                hovered = row.id;
                illuminate();
            }
        });
        svg.addEventListener('pointerleave', () => { hovered = null; illuminate(); });
        svg.addEventListener('focusin', event => {
            const row = rowAt(event.target);
            hovered = row?.id;
            if (row) {
                const v = state.view;
                if (row.y < v.y || row.y + rowHeight > v.y + height(v.w)) center(row.id);
            }
            illuminate();
        });
        svg.addEventListener('focusout', event => {
            if (!svg.contains(event.relatedTarget)) { hovered = null; illuminate(); }
        });
        svg.addEventListener('wheel', event => {
            const box = rect();
            event.preventDefault();
            zoom(event.deltaY < 0 ? 0.88 : 1.14, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
        }, { passive: false });
        svg.addEventListener('pointerdown', event => {
            if (event.button !== 0) return;
            ignoreClick = false;
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
        });
        svg.addEventListener('pointermove', event => {
            if (drag?.id !== event.pointerId) return;
            const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
            if (!drag.moving && Math.hypot(dx, dy) < 5) return;
            if (!drag.moving) svg.setPointerCapture(event.pointerId);
            drag.moving = true;
            const ratio = state.view.w / rect().width;
            state.view.x -= dx * ratio;
            state.view.y -= dy * ratio;
            drag.x = event.clientX;
            drag.y = event.clientY;
            updateView();
        });
        function finishDrag() {
            if (drag?.moving) ignoreClick = true;
            drag = null;
        }
        svg.addEventListener('pointerup', finishDrag);
        svg.addEventListener('pointercancel', finishDrag);
        svg.addEventListener('keydown', event => {
            const row = rowAt(event.target);
            if (row && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                if (row.ref?.target) select(row.ref.target, true);
                else if (event.shiftKey && (row.ref?.dest || graph.nodes[row.id])) open(row);
                else if (row.ref?.dest) preview(row);
                else if (event.key === ' ' && hasChildren(row)) toggle(row.id);
                else {
                    select(row.id);
                    rows.get(row.id)?.element.focus({ preventScroll: true });
                }
                return;
            }
            const arrows = { ArrowLeft: [-55, 0], ArrowRight: [55, 0], ArrowUp: [0, -55], ArrowDown: [0, 55] };
            if (event.key === '+' || event.key === '=') zoom(0.8);
            else if (event.key === '-') zoom(1.25);
            else if (arrows[event.key]) {
                const [x, y] = arrows[event.key];
                state.view.x += x;
                state.view.y += y;
                updateView();
            } else return;
            event.preventDefault();
        });
        const needsCenter = !state.view && pin;
        if (needsCenter && graph.nodes[pin] && hasChildren({ id: pin })) state.expanded.add(pin);
        draw();
        updateView();
        if (needsCenter) center(state.selected);
        infoPanel();
        const onResize = new ResizeObserver(updateView);
        onResize.observe(svg);
        const disposal = new MutationObserver(() => {
            if (!svg.isConnected) { onResize.disconnect(); disposal.disconnect(); }
        });
        disposal.observe(content, { childList: true });
    };
})();

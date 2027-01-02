"use strict";
const $ = (id) => document.getElementById(id), g = $('c').getContext('2d');
// [緯度,經度,名稱]；這些機場優先用這裡的名稱，可自行增加
const CITY = [[25.08, 121.23, '台灣'], [22.57, 120.35, '高雄'], [1.36, 103.99, '新加坡'], [2.74, 101.71, '吉隆坡'], [-8.75, 115.17, '峇里島'], [13.69, 100.75, '曼谷'], [18.77, 98.96, '清邁'], [35.55, 139.78, '東京'], [35.76, 140.39, '東京'], [34.43, 135.24, '大阪'], [33.59, 130.45, '福岡'], [26.2, 127.65, '沖繩'], [42.78, 141.69, '札幌'], [37.46, 126.44, '首爾'], [35.18, 128.94, '釜山'], [22.31, 113.92, '香港'], [22.15, 113.59, '澳門'], [31.14, 121.8, '上海'], [40.07, 116.6, '北京'], [10.82, 106.65, '胡志明市'], [21.22, 105.8, '河內'], [16.04, 108.2, '峴港'], [14.51, 121.02, '馬尼拉'], [8.11, 98.31, '普吉島'], [25.25, 55.36, '杜拜'], [51.47, -0.45, '倫敦'], [49.01, 2.55, '巴黎'], [50.04, 8.56, '法蘭克福'], [33.94, -118.41, '洛杉磯'], [37.62, -122.38, '舊金山'], [40.64, -73.78, '紐約'], [-33.95, 151.18, '雪梨']];
const rad = Math.PI / 180;
const km = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * rad / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2));
// 目前語言的名稱：內建城市和機場清單
const cname = c => lang === 'en' ? EN_CITY[c[2]] || c[2] : c[2];
const pname = a => lang === 'en' ? a[6] : a[4] || a[6];
// 先找最近的機場，再決定名稱；清單載不到才用 120 km 內的內建城市或座標
const cityName = (p) => {
    const builtin = (q, max) => CITY.map(c => [km(q, c), c]).filter(c => c[0] < max).sort((a, b) => a[0] - b[0])[0]?.[1];
    let a, d = Infinity;
    for (const x of ports) {
        const n = km(p, [x[1], x[2]]);
        if (n < d)
            [a, d] = [x, n];
    }
    if (!a) {
        const c = builtin(p, 120);
        return c ? cname(c) : p[0].toFixed(1) + ', ' + p[1].toFixed(1);
    }
    const c = builtin([a[1], a[2]], 10), name = c ? cname(c) : pname(a);
    return d > 150 ? t('{0}附近', name) : name;
};
const pt = s => (typeof s == 'string' ? s : s.latLng).replace(/°|geo:/g, '').split(',').map(Number);
let data;
const isFlight = s => /^flying$/i.test(s.activity?.topCandidate?.type);
// 年份選單：列出有飛行的年份和今年，預設選最近有飛行的那年；自己輸入行程時列出最近 15 年
let typed = false;
function fillYears(keep) {
    const now = new Date().getFullYear(), count = new Map(Array.from({ length: typed ? 15 : 1 }, (_, i) => [String(now - i), 0]));
    data.filter(isFlight).forEach(s => { const y = s.startTime.slice(0, 4); count.set(y, (count.get(y) || 0) + 1); });
    const years = [...count.keys()].sort().reverse();
    $('year').replaceChildren(...years.map(y => el('option', { value: y, textContent: t('{0}（{1} 段）', y, count.get(y)) })));
    $('year').value = keep || years.find(y => count.get(y)) || years[0];
}
function flights(year) {
    return data.filter(s => isFlight(s) && s.startTime.startsWith(year))
        .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime))
        .map(s => {
        const a = s.activity, from = pt(a.start), to = pt(a.end);
        return { from, to, month: +s.startTime.slice(5, 7), day: +s.startTime.slice(8, 10), km: (+a.distanceMeters || km(from, to) * 1000) / 1000 };
    });
}
const marble = new Image();
marble.src = 'earth.jpg';
const V = id => +$(id).value, clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
let all = [], W = 1080, H = 1920;
// 每個年份各記一份行程，切換年份時不會丟掉新增的項目和順序
const trips = new Map();
function refresh() {
    if (!data)
        return;
    const year = $('year').value;
    if (!trips.has(year))
        trips.set(year, flights(year).map(f => ({ ...f, a: cityName(f.from), b: cityName(f.to) })));
    all = trips.get(year);
    render();
    say('msg', all.length ? '{0} 年有 {1} 段飛行' : '{0} 年沒有飛行紀錄，可以到「行程設定」按 + 新增', year, all.length);
    prefetch();
}
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
function render() {
    $('list').replaceChildren(...all.map(row));
    $('go').disabled = $('pre').disabled = busy || !all.length;
    $('sort').hidden = all.length < 2;
}
function row(f) {
    const on = el('input', { type: 'checkbox', checked: !f.off, ariaLabel: t('放進影片') });
    on.onchange = () => f.off = !on.checked;
    const box = el('div', { className: 'leg' });
    if (f.added) {
        const del = el('button', { type: 'button', className: 'del', textContent: '✕', ariaLabel: t('刪除這段行程') });
        del.onclick = () => { all.splice(all.indexOf(f), 1); render(); prefetch(); $('add').focus(); };
        box.append(el('div', { className: 'info' }, on, dateInput(f), del, place(f, 'from', 'a', t('出發地')), '→', place(f, 'to', 'b', t('目的地'))));
    }
    else {
        // 只改這一格的名稱，不影響其他行程
        const name = (k, label) => { const n = el('input', { className: 'name', value: f[k], ariaLabel: label }); n.oninput = () => f[k] = n.value; return n; };
        box.append(el('div', { className: 'info' }, el('label', {}, on, `${f.month}/${f.day}`), name('a', t('出發地名稱')), '→', name('b', t('目的地名稱'))));
    }
    box.append(grip(f, box));
    return box;
}
function dateInput(f) {
    const two = n => String(n).padStart(2, '0'), y = $('year').value;
    const d = el('input', { type: 'date', ariaLabel: t('日期'), min: `${y}-01-01`, max: `${y}-12-31`, value: `${y}-${two(f.month)}-${two(f.day)}` });
    d.onchange = () => { if (d.value)
        [, f.month, f.day] = d.value.split('-').map(Number); };
    return d;
}
// 全球機場清單：[代碼, 緯度, 經度, 國碼, 城市, 機場, 英文城市]，大機場在前（依知名度）
let ports = [];
let portsReady;
// 載不到時仍可用內建城市和座標，下次上傳檔案再重試
const loadPorts = () => portsReady ??= fetch('airports.json', { signal: AbortSignal.timeout?.(10000) }).then(r => r.json()).then(j => { ports = j; }).catch(() => { portsReady = null; });
loadPorts();
const regions = Object.fromEntries([['zh', 'zh-TW'], ['en', 'en']].map(([k, l]) => { try {
    return [k, new Intl.DisplayNames(l, { type: 'region' })];
}
catch {
    return [k, { of: c => c }];
} }));
const country = (c, l = lang) => regions[l].of(c) || c;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/臺/g, '台').trim();
// 依輸入文字找地點：行程裡的地點和內建城市優先，再來是全球機場；也接受「名稱 緯度,經度」
function findPlaces(text) {
    const q = norm(text), out = [];
    const near = [...all.flatMap(x => [[x.a, x.from], [x.b, x.to]]), ...CITY.map(c => [cname(c), [c[0], c[1]], c[2], EN_CITY[c[2]]])].filter(([n, p]) => n && p);
    const add = (name, p, note = '') => { if (!out.some(o => o.name === name && km(o.p, p) < 80))
        out.push({ name, p, note }); };
    if (!q) {
        near.forEach(([n, p]) => add(n, p));
        return out;
    }
    const xy = text.match(/^(.*?)[\s(（]*(-?\d+(?:\.\d+)?)°?\s*[,，]\s*(-?\d+(?:\.\d+)?)°?[)）\s]*$/);
    if (xy && Math.abs(xy[2]) <= 85 && Math.abs(xy[3]) <= 180)
        add(xy[1].trim() || cityName([+xy[2], +xy[3]]), [+xy[2], +xy[3]], t('使用這個座標'));
    const rank = keys => Math.min(...keys.filter(Boolean).map(norm).map(k => k === q ? 0 : k.startsWith(q) ? 1 : k.includes(q) ? 2 : 9));
    const hits = near.map(([n, p, ...also]) => [rank([n, ...also]), n, p]);
    ports.forEach(a => {
        const [code, la, lo, cc, zh, port, en, town] = a;
        const r = norm(code) === q ? -1 : Math.min(rank([zh, en, town]), rank([country(cc, 'zh'), country(cc, 'en')]) + 1, rank([port]) + 1);
        hits.push([r, pname(a), [la, lo], [country(cc), lang === 'en' ? town : port || en, code].filter(Boolean).join(' ')]);
    });
    hits.filter(h => h[0] < 9).sort((x, y) => x[0] - y[0]).some(([, n, p, note]) => { add(n, p, note); return out.length >= 30; });
    return out;
}
// 可打字搜尋的地點欄位
let boxes = 0;
function place(f, at, name, label) {
    const id = `opts${++boxes}`, list = el('ul', { id, role: 'listbox', hidden: true });
    const n = el('input', { value: f[name], placeholder: label, autocomplete: 'off', role: 'combobox', ariaLabel: t('{0}，可輸入城市、國家或機場代碼', label), ariaExpanded: 'false' });
    n.setAttribute('aria-controls', id);
    let opts = [], on = 0;
    const mark = i => {
        on = i;
        [...list.children].forEach((o, j) => o.ariaSelected = String(j === i));
        const o = list.children[i];
        o?.id ? n.setAttribute('aria-activedescendant', o.id) : n.removeAttribute('aria-activedescendant');
        o?.scrollIntoView({ block: 'nearest' });
    };
    const close = () => { list.hidden = true; n.ariaExpanded = 'false'; };
    const show = () => {
        const text = n.value.trim(), typed = text && text !== f[name];
        opts = findPlaces(typed ? text : '');
        // 已經有位置時，可以只改顯示的名稱
        if (typed && f[at] && !opts.some(o => o.name === text))
            opts.push({ name: text, p: f[at], note: t('只改名稱，位置仍是{0}', f[name]) });
        list.replaceChildren(...opts.map((o, i) => {
            const li = el('li', { id: `${id}-${i}`, role: 'option' }, o.name, el('small', { textContent: o.note }));
            li.onclick = () => pick(o);
            return li;
        }));
        if (!opts.length)
            list.append(el('li', { className: 'none', textContent: t('找不到，試試英文、機場代碼，或「名稱 緯度,經度」') }));
        list.hidden = false;
        n.ariaExpanded = 'true';
        mark(0);
    };
    const pick = o => {
        f[at] = o.p;
        f[name] = n.value = o.name;
        if (f.from && f.to)
            f.km = km(f.from, f.to);
        n.ariaInvalid = 'false';
        close();
        prefetch();
    };
    list.onmousedown = e => e.preventDefault(); // 點選或捲動清單時不讓輸入框失焦
    n.onfocus = () => { n.select(); show(); };
    n.onclick = () => { if (list.hidden)
        show(); };
    n.oninput = show;
    n.onkeydown = e => {
        if (e.isComposing)
            return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (list.hidden)
                show();
            else if (opts.length)
                mark((on + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length);
        }
        else if (e.key === 'Enter' && !list.hidden && opts[on]) {
            e.preventDefault();
            pick(opts[on]);
        }
        else if (e.key === 'Escape') {
            n.value = f[name];
            close();
        }
    };
    // 沒點選就離開：採用目前標示的那項；找不到就標紅，這段先不放進影片
    n.onblur = () => {
        const text = n.value.trim();
        if (!text || text === f[name])
            n.value = f[name];
        else if (!list.hidden && opts[on])
            pick(opts[on]);
        else {
            f[at] = null;
            f[name] = n.value = text;
            n.ariaInvalid = 'true';
            say('msg', '找不到「{0}」，這段先不會放進影片', text);
            prefetch();
        }
        close();
    };
    if (f[name] && !f[at])
        n.ariaInvalid = 'true';
    return el('div', { className: 'place' }, n, list);
}
// 四個小點：拖曳換順序，鍵盤可用上下鍵
function grip(f, box) {
    const b = el('button', { type: 'button', className: 'grip', ariaLabel: t('拖曳或按上下鍵調整順序') }, el('i'), el('i'), el('i'), el('i'));
    const list = $('list'), mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
    let y = null;
    // 只搬動旁邊的項目，被拖的那項留在原位，手指才不會脫離
    const settle = () => {
        while (box.previousElementSibling && y < mid(box.previousElementSibling))
            box.after(box.previousElementSibling);
        while (box.nextElementSibling && y > mid(box.nextElementSibling))
            box.before(box.nextElementSibling);
    };
    const save = () => {
        const to = [...list.children].indexOf(box), from = all.indexOf(f);
        if (to === from)
            return;
        all.splice(to, 0, ...all.splice(from, 1));
        prefetch();
    };
    b.onpointerdown = e => {
        if (e.button || y !== null)
            return;
        b.setPointerCapture(e.pointerId);
        y = e.clientY;
        box.classList.add('drag');
        document.documentElement.classList.add('free'); // 拖曳時關掉捲動吸附
        // 拖到畫面上下邊緣時自動捲動
        (function edge() {
            if (y === null)
                return;
            const v = y < 60 ? -8 : y > innerHeight - 60 ? 8 : 0, r = list.getBoundingClientRect();
            if (v < 0 ? r.top < 60 : v > 0 && r.bottom > innerHeight - 60) {
                window.scrollBy(0, v);
                settle();
            }
            requestAnimationFrame(edge);
        })();
    };
    b.onpointermove = e => { if (y !== null) {
        y = e.clientY;
        settle();
    } };
    b.onlostpointercapture = () => { y = null; box.classList.remove('drag'); document.documentElement.classList.remove('free'); save(); };
    b.onkeydown = e => {
        const near = e.key === 'ArrowUp' ? box.previousElementSibling : e.key === 'ArrowDown' ? box.nextElementSibling : null;
        if (!near)
            return;
        e.preventDefault();
        e.key === 'ArrowUp' ? box.after(near) : box.before(near);
        save();
    };
    return b;
}
$('sort').onclick = () => {
    all.sort((x, y) => x.month - y.month || x.day - y.day);
    render();
    prefetch();
};
// 新行程接在最後一段後面；人在外地就預設飛回家，否則讓使用者選目的地
$('add').onclick = () => {
    const last = all.findLast(f => f.to), home = pt($('home').value), homeName = $('home').selectedOptions[0].textContent;
    const f = { added: true, from: last ? last.to : home, a: last ? last.b : homeName, to: null, b: '', month: last?.month ?? 1, day: last?.day ?? 1, km: 0 };
    if (km(f.from, home) > V('hR'))
        Object.assign(f, { to: home, b: homeName, km: km(f.from, home) });
    all.push(f);
    render();
    prefetch();
    if (!f.to)
        $('list').lastElementChild.querySelector('.place:last-child input').focus();
};
CITY.filter((c, i) => CITY.findIndex(x => x[2] === c[2]) === i).forEach(c => { const o = el('option', { value: c[0] + ',' + c[1], textContent: cname(c) }); o.city = c; $('home').append(o); });
// 切換語言：自動帶入的地名一起換，自己改過的名稱保留
function setLang(next) {
    const title = t('我飛去了哪裡？'), spots = [...CITY.map(c => [c, c, cname]), ...ports.map(a => [[a[1], a[2]], a, pname])].map(([p, x, f]) => ({ p, now: f(x), to: () => f(x) }));
    const named = new Map();
    spots.forEach(o => named.has(o.now) ? named.get(o.now).push(o) : named.set(o.now, [o]));
    const nearby = t('{0}附近', '\n').split('\n'), swaps = [];
    new Set([...trips.values()].flat()).forEach(f => [['a', f.from], ['b', f.to]].forEach(([k, p]) => {
        const name = f[k], far = name.length > nearby.join('').length && name.startsWith(nearby[0]) && name.endsWith(nearby[1]);
        const base = far ? name.slice(nearby[0].length, name.length - nearby[1].length) : name;
        const hit = p && named.get(base)?.reduce((x, y) => km(p, y.p) < km(p, x.p) ? y : x);
        if (hit)
            swaps.push(() => f[k] = far ? t('{0}附近', hit.to()) : hit.to());
    }));
    lang = next;
    showDemo();
    try {
        localStorage.setItem('lang', lang);
    }
    catch { }
    swaps.forEach(f => f());
    if ($('title').value === title)
        $('title').value = t('我飛去了哪裡？');
    [...$('home').options].forEach(o => o.textContent = cname(o.city));
    showLang();
    if (data) {
        fillYears($('year').value);
        render();
        showLength();
    }
    save();
}
$('title').value = t('我飛去了哪裡？');
showLang();
$('lang').onclick = () => setLang(lang === 'en' ? 'zh' : 'en');
// 兩張教學卡互斥：最多只開一個
const cards = [...document.querySelectorAll('.card')];
cards.forEach(c => c.onclick = () => {
    const open = c.getAttribute('aria-expanded') !== 'true';
    cards.forEach(o => { const on = o === c && open; o.setAttribute('aria-expanded', String(on)); $(o.getAttribute('aria-controls')).hidden = !on; });
});
// 三個設定選單互斥：打開一個，其他就收合
const folds = [...document.querySelectorAll('details')];
folds.forEach(d => d.addEventListener('toggle', () => {
    if (!d.open)
        return;
    folds.forEach(o => { if (o !== d)
        o.open = false; });
    requestAnimationFrame(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}));
$('year').onchange = refresh;
document.querySelectorAll('input[type=file]').forEach((i) => i.addEventListener('change', () => { if (i.files[0])
    i.parentNode.querySelector('small').textContent = i.files[0].name; }));
// 換成新的資料並前往第三步；own = 使用者自己的資料，不再顯示範例入口
async function begin(list, own, kept) {
    data = list;
    trips.clear();
    kept?.trips.forEach(([y, l]) => trips.set(y, l));
    await loadPorts();
    fillYears(kept?.year);
    // 清掉上一份資料的預覽畫面；做好的影片會留著
    $('prog').hidden = true;
    if (!showVideo(true))
        $('c').hidden = true;
    document.body.classList.add('loaded');
    document.body.classList.toggle('own', own);
    folds.forEach(d => d.hidden = false);
    refresh();
    if (!kept)
        $('s3').scrollIntoView();
}
$('file').onchange = async (e) => {
    if (!e.target.files[0])
        return; // 取消選檔，保留目前的資料
    let replaced = false;
    try {
        const j = JSON.parse(await e.target.files[0].text()), list = j.semanticSegments || j;
        if (!Array.isArray(list))
            throw 0;
        typed = false;
        replaced = true;
        await begin(list, true);
        say('fileMsg', '檔案讀好了');
    }
    catch {
        say('fileMsg', '讀不懂這個檔案，請選時間軸匯出的 JSON');
        if (!replaced)
            return; // 還沒換掉原本的資料，繼續保留
        data = null;
        document.body.classList.remove('loaded', 'own');
        folds.forEach(d => d.hidden = true);
        $('go').disabled = $('pre').disabled = true;
        say('msg', '');
    }
};
// 沒有檔案：載入範例，或從空白開始自己輸入
$('sample').onclick = async () => {
    const at = { TPE: [25.08, 121.23], NRT: [35.77, 140.39], BKK: [13.68, 100.75], SIN: [1.35, 103.99] }, y = new Date().getFullYear() - 1;
    typed = false;
    say('fileMsg', '');
    await begin([['TPE', 'NRT', '03-01'], ['NRT', 'TPE', '03-06'], ['TPE', 'BKK', '07-10'], ['BKK', 'TPE', '07-15'], ['TPE', 'SIN', '11-02'], ['SIN', 'TPE', '11-08']].map(([a, b, d]) => ({
        startTime: `${y}-${d}T09:00:00`, activity: { start: at[a].join(), end: at[b].join(), topCandidate: { type: 'flying' } }
    })), false);
    say('msg', '這是範例行程，按「預覽前 5 秒」看看效果');
};
$('manual').onclick = async () => {
    typed = true;
    say('fileMsg', '');
    await begin([], true);
    say('msg', '選好年份，輸入去過的地方，再按「開始製作」');
    folds[0].open = true;
    $('add').click();
};
// 記住自己的行程和設定，只存在這個瀏覽器；範例不記
const KEEP = 'flights';
let saving, forgetting = false;
const fields = () => [...document.querySelectorAll('#s3 > label [id], #title, #s3 fieldset > label > [id]')].filter(x => x.type !== 'file' && x.id !== 'year');
function saveNow() {
    clearTimeout(saving);
    if (!data || forgetting || !document.body.classList.contains('own'))
        return;
    try {
        localStorage.setItem(KEEP, JSON.stringify({
            typed, year: $('year').value, trips: [...trips],
            // 只留飛行紀錄需要的欄位，時間軸裡的其他移動不存
            data: data.filter(isFlight).map(({ startTime, activity: a }) => ({ startTime, activity: { start: a.start, end: a.end, distanceMeters: a.distanceMeters, topCandidate: { type: 'flying' } } })),
            set: Object.fromEntries(fields().map(x => [x.id, x.type === 'checkbox' ? x.checked : x.value]))
        }));
    }
    catch { } // 無痕模式或空間不足時不記，不影響使用
}
function save() {
    clearTimeout(saving);
    saving = setTimeout(saveNow, 400);
}
document.addEventListener('input', save);
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden)
    saveNow(); });
(async () => {
    let kept;
    try {
        kept = JSON.parse(localStorage.getItem(KEEP));
        if (!kept)
            return;
        await loadPorts();
        if (data || busy)
            return; // 等待時使用者已經選了別的
        fields().forEach(x => { const v = kept.set[x.id]; if (v !== undefined)
            x.type === 'checkbox' ? x.checked = v : x.value = v; });
        typed = kept.typed;
        await begin(kept.data, true, kept);
        say('fileMsg', '已經接回上次的行程');
        $('start').hash = '#s3';
        fixed.push(() => $('start').textContent = t('繼續 ↓'));
        showLang();
    }
    catch {
        // 存的內容壞了就當作沒有
        data = null;
        document.body.classList.remove('loaded', 'own');
        folds.forEach(d => d.hidden = true);
    }
})();
// 按兩次才清除，避免誤觸
let sure;
$('forget').onclick = () => {
    if (!sure) {
        $('forget').textContent = t('再按一次，清除行程和設定');
        sure = setTimeout(() => { sure = 0; $('forget').textContent = t('清除記住的行程'); }, 4000);
        return;
    }
    forgetting = true;
    try {
        localStorage.removeItem(KEEP);
    }
    catch { }
    // 瀏覽器重新載入時可能還原欄位，先改回預設值
    fields().forEach(x => { if (x.type === 'checkbox')
        x.checked = x.defaultChecked;
    else if (x.options)
        x.selectedIndex = Math.max(0, [...x.options].findIndex(o => o.defaultSelected));
    else
        x.value = x.defaultValue; });
    history.replaceState(null, '', location.pathname);
    scrollTo({ top: 0, behavior: 'instant' });
    location.reload();
};
// 世界座標：x = 經度，y = -緯度
function progress(p, ...label) {
    $('prog').hidden = false;
    $('fill').style.width = Math.round(p * 100) + '%';
    $('bar').ariaValueNow = Math.round(p * 100);
    say('eta', ...label);
}
function legs() {
    const list = all.filter(f => !f.off && f.from && f.to);
    if (!list.length)
        return list;
    const base = list[0].from[1], w = p => [base + ((p[1] - base + 540) % 360 - 180), -p[0]];
    return list.map(f => {
        const a = w(f.from), b = w(f.to), c = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .18, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .18];
        return { ...f, A: a, B: b, at: s => [0, 1].map(d => (1 - s) ** 2 * a[d] + 2 * (1 - s) * s * c[d] + s * s * b[d]) };
    });
}
// 兩個鏡頭之間平滑移動，拉近時目標不會飛出畫面
function between(p, q, t) {
    const s = p.s * (q.s / p.s) ** t, m = Math.abs(1 / q.s - 1 / p.s) < 1e-9 ? t : (1 / s - 1 / p.s) / (1 / q.s - 1 / p.s);
    return { x: mix(p.x, q.x, m), y: mix(p.y, q.y, m), s, r: mix(p.r, q.r, t) };
}
const cam = (p, s, r = 0) => ({ x: p[0], y: p[1], s, r });
const homeAt = () => pt($('home').value || '25.08,121.23');
// 影片裡去過的城市，每個只算一次；同城的不同機場、改過名稱的同一地點也算同一個
function cities(L) {
    const out = [];
    L.forEach(l => [[l.a, l.from, l.A], [l.b, l.to, l.B]].forEach(([name, p, at]) => {
        if (!out.some(o => { const d = km(o.p, p); return d < 30 || o.name === name && d < 150; }))
            out.push({ name, p, at, far: km(p, homeAt()) });
    }));
    return out;
}
// 結尾統計：段數與城市數、離家最遠的城市、總里程繞地球幾圈
function stats(L, total) {
    const away = cities(L).filter(c => c.far > V('hR')).sort((a, b) => b.far - a.far), laps = total / 40075;
    const out = [away.length ? t('共飛了 {0} 段，去過 {1} 個城市', L.length, away.length) : t('共飛了 {0} 段', L.length)];
    if (away.length)
        out.push(t('離家最遠：{0}（{1} km）', away[0].name, Math.round(away[0].far).toLocaleString()));
    if (laps >= .01)
        out.push(t('總里程繞地球 {0} 圈', laps.toFixed(laps < 1 ? 2 : 1)));
    return out;
}
// 安排結尾的城市名稱：放在點的上下左右，避開其他名稱、點和上下方文字；放不下就縮小字，再不行就放到旁邊空白處用細線連回去
function marks(L, c, top, bottom, k) {
    const list = cities(L).map(o => ({ ...o, x: W / 2 + (o.at[0] - c.x) * c.s, y: H / 2 + (o.at[1] - c.y) * c.s }));
    const m = 10 * k, dot = 14 * k;
    let done;
    for (const size of [40, 34, 28]) {
        const z = size * k, used = [];
        done = [];
        g.font = `${z}px Cubic,monospace`;
        const put = (o, far) => {
            const w = Math.min(g.measureText(o.name).width, W * .94) + z / 5, h = z * 1.15, cx = Math.max(m + w / 2, Math.min(W - m - w / 2, o.x));
            const spots = far ? Array.from({ length: 240 }, (_, n) => { const r = (60 + 25 * Math.floor(n / 24)) * k, a = n * Math.PI / 12; return [o.x + (r + w / 2) * Math.cos(a), o.y + r * Math.sin(a)]; })
                : [[cx, o.y - dot - h / 2 - m / 2], [cx, o.y + dot + h / 2 + m / 2], [o.x + dot + m / 2 + w / 2, o.y], [o.x - dot - m / 2 - w / 2, o.y]];
            const spot = spots.find(([x, y]) => {
                const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2], hit = b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1];
                return r[0] >= m - 1 && r[2] <= W - m + 1 && r[1] >= top && r[3] <= bottom && !used.some(hit) && !list.some(p => (far || p !== o) && hit([p.x - dot, p.y - dot, p.x + dot, p.y + dot]));
            });
            if (!spot)
                return false;
            const [x, y] = spot;
            used.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]);
            // 細線接到名稱方框最靠近城市的邊
            const line = far && [Math.max(x - w / 2, Math.min(x + w / 2, o.x)) - o.x, Math.max(y - h / 2, Math.min(y + h / 2, o.y)) - o.y];
            done.push({ name: o.name, at: o.at, dx: x - o.x, dy: y - o.y + z * .36, size: z, line });
            return true;
        };
        const left = list.filter(o => !put(o));
        if (!left.length)
            break;
        if (size === 28)
            left.forEach(o => put(o, true));
    }
    return done;
}
const secs = id => Math.max(.01, V(id));
// 依選擇的影片長度算出飛行部分的速度：結尾照原本的秒數，飛行最快加速到 4 倍，再快就看不清楚
function pace(L, target) {
    const parts = L.map(l => {
        const at = km(l.to, homeAt()) <= V('hR');
        return { at, Z: secs(at ? 'hZoom' : 'tZoom'), Ho: secs(at ? 'hHold' : 'tHold') };
    });
    const fly = parts.reduce((n, p) => n + secs('tIn') + secs('tFly') + p.Z + p.Ho, 0), tail = secs('tEnd') + secs('tLast');
    const k = target && fly + tail > target ? Math.max(.25, (target - tail) / fly) : 1;
    return { parts, k, total: fly * k + tail };
}
// 長度選單顯示實際秒數；本來就比較短時，不需要的選項不能選
function showLength() {
    const L = legs(), full = pace(L, 0).total;
    for (const o of $('len').options) {
        const want = +o.value, real = Math.round(pace(L, want).total);
        o.disabled = want > 0 && full <= want;
        o.textContent = !want ? L.length ? t('完整（約 {0} 秒）', real) : t('完整') : real > want ? t('最短約 {0} 秒', real) : t('{0} 秒', want);
    }
    if ($('len').selectedOptions[0].disabled)
        $('len').value = '0';
}
function timeline(L) {
    const pts = L.flatMap(l => [0, .25, .5, .75, 1].map(l.at)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const lo = Math.min(...xs), hi = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
    const trip = cam([(lo + hi) / 2, (t + b) / 2], Math.min(W * .8 / Math.max(hi - lo, 5), H * .55 / Math.max(b - t, 5)));
    const end = $('end').value == 'world' ? cam([(lo + hi) / 2, 0], W / 360) : trip;
    const near = W / (V('flyKm') / 111);
    const [E, La] = ['tEnd', 'tLast'].map(secs), { parts, k } = pace(L, +$('len').value);
    // 每段依目的地是不是家，套用不同的鏡頭設定
    let total = 0;
    const I = secs('tIn') * k, F = secs('tFly') * k;
    const P = parts.map(({ at, Z, Ho }) => {
        const p = { start: total, D: I + F + (Z + Ho) * k, Z: Z * k, Ho: Ho * k, city: W / (V(at ? 'hKm' : 'cityKm') / 111), r: V(at ? 'hRot' : 'rot') * Math.PI / 180 };
        total += p.D;
        return p;
    });
    const arrived = i => cam(L[i].B, P[i].city, P[i].r), legsEnd = total;
    return { total: legsEnd + E + La, at(sec) {
            if (sec >= legsEnd) {
                const k = ease((sec - legsEnd) / E);
                return { i: L.length - 1, u: 1, cam: between(arrived(L.length - 1), end, k), low: k < 1, out: clamp((sec - legsEnd) / I), done: true, end, marks: clamp((sec - legsEnd - E * .7) / (E * .3)) };
            }
            let i = 0;
            while (i < L.length - 1 && sec >= P[i + 1].start)
                i++;
            const l = L[i], p = P[i], m = sec - p.start, u = ease((m - I) / F);
            let c;
            if (m < I)
                c = between(i ? arrived(i - 1) : trip, cam(l.A, near), ease(m / I));
            else if (m < I + F)
                c = cam(l.at(u), near);
            else if (m < I + F + p.Z)
                c = between(cam(l.B, near), cam(l.B, p.city), ease((m - I - F) / p.Z));
            else
                c = cam(l.B, p.city, p.r * ease((m - I - F - p.Z) / p.Ho));
            return { i, u, cam: c, low: m < I || (m >= I + F && m < I + F + p.Z), arrived: m >= I + F, out: clamp((i ? m : m - I) / I) };
        } };
}
const tiles = new Map();
// 回傳目前鏡頭需要的衛星圖磚；low = 縮放途中，用低一級的圖磚（張數約 1/4）
function need(c, low) {
    const z = Math.min(13, Math.round(Math.log2(c.s * 180 / 256) - .3)) - (low ? 1 : 0), out = [];
    if (z < 3)
        return out;
    const d = 180 / 2 ** z, co = Math.abs(Math.cos(c.r)), si = Math.abs(Math.sin(c.r)), ex = (W * co + H * si) / 2 / c.s, ey = (W * si + H * co) / 2 / c.s;
    for (let x = Math.floor((c.x - ex + 180) / d); x <= (c.x + ex + 180) / d; x++)
        for (let y = Math.max(0, Math.floor((c.y - ey + 90) / d)); y <= Math.min(2 ** z - 1, (c.y + ey + 90) / d); y++) {
            const n = 2 ** (z + 1);
            out.push({ url: `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/${z}/${y}/${(x % n + n) % n}.jpg`, x: x * d - 180, y: y * d - 90, d });
        }
    return out;
}
const pending = new Map();
// 同一張圖磚下載中就共用同一個 Promise，不重複抓
const load = url => {
    if (tiles.has(url))
        return Promise.resolve();
    if (!pending.has(url))
        pending.set(url, new Promise(done => {
            const im = new Image(), end = () => { clearTimeout(t); pending.delete(url); done(); }, t = setTimeout(end, 10000);
            im.crossOrigin = 'anonymous';
            im.onload = () => { tiles.set(url, im); end(); };
            im.onerror = end;
            im.src = url;
        }));
    return pending.get(url);
};
// 隨時保持 24 張同時下載，一張慢不會卡住其他張
async function loadAll(urls, onEach, alive = () => true) {
    let i = 0, n = 0;
    await Promise.all(Array.from({ length: 24 }, async () => {
        while (i < urls.length && alive()) {
            await load(urls[i++]);
            onEach?.(++n);
        }
    }));
}
function tileUrls(T, end) {
    const urls = new Set();
    for (let t = 0; t <= end; t += 1 / 60) {
        const s = T.at(t);
        need(s.cam, s.low).forEach(x => urls.add(x.url));
    }
    return [...urls];
}
// 選好檔案或改設定後，先在背景下載地圖；設定再變或開始製作時，舊的那輪就停止
let busy = false, round = 0, wait;
function prefetch() {
    if (data)
        showLength();
    save();
    clearTimeout(wait);
    const me = ++round;
    wait = setTimeout(() => {
        if (busy || !data)
            return;
        [W, H] = $('size').value.split('x').map(Number);
        const L = legs();
        if (!L.length)
            return;
        const T = timeline(L);
        loadAll(tileUrls(T, T.total), null, () => me === round);
    }, 500);
}
document.addEventListener('change', prefetch);
function text(s, x, y, size, color = '#fcee0a') {
    g.font = `${size}px Cubic,monospace`;
    g.textAlign = 'center';
    g.lineJoin = 'miter';
    g.lineWidth = size / 5;
    g.strokeStyle = '#1b1d21';
    const lines = [''];
    for (const word of s.match(/[\x21-\x7e]+|./g) || []) {
        const i = lines.length - 1;
        if (lines[i] && g.measureText(lines[i] + word).width > W * .9)
            lines.push(word.trim());
        else
            lines[i] += word;
    }
    lines.forEach((t, i) => { const ly = y + i * size * 1.25; g.strokeText(t, x, ly, W * .94); g.fillStyle = color; g.fillText(t, x, ly, W * .94); });
    return lines.length * size * 1.25;
}
// 像素飛機（機頭朝右）：Y 黃、W 白、K 深灰
const SPRITE = ['....YY.........', '....YYY........', '.....YYY.......', 'Y.....YYY......', 'YY.....YYY.....', 'YYWWWWWWWWWWW..', 'WWWWWWWWWWWKKWW', 'YYWWWWWWWWWWW..', 'YY.....YYY.....', 'Y.....YYY......', '.....YYY.......', '....YYY........', '....YY.........'];
function plane(x, y, angle) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(V('ps'), V('ps'));
    const px = 9, each = (f) => SPRITE.forEach((row, j) => [...row].forEach((ch, i) => ch != '.' && f(ch, (i - 7.5) * px, (j - 6.5) * px)));
    g.fillStyle = '#1b1d21';
    each((ch, a, b) => g.fillRect(a - 5, b - 5, px + 10, px + 10));
    each((ch, a, b) => { g.fillStyle = { Y: $('pc').value, W: '#fff', K: '#1b1d21' }[ch]; g.fillRect(a, b, px, px); });
    g.restore();
}
function draw(L, s, sec) {
    const c = s.cam, cos = Math.cos(c.r), sin = Math.sin(c.r), k = Math.min(W, H) / 1080;
    const xy = p => { const x = (p[0] - c.x) * c.s, y = (p[1] - c.y) * c.s; return [W / 2 + x * cos - y * sin, H / 2 + x * sin + y * cos]; };
    g.fillStyle = '#12365e';
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(c.r);
    for (const n of [-1, 0, 1])
        g.drawImage(marble, (-180 + n * 360 - c.x) * c.s, (-90 - c.y) * c.s, 360 * c.s, 180 * c.s);
    // 縮放途中先鋪低一級的圖磚，已經下載的清晰圖磚再疊上去
    for (const t of s.low ? [...need(c, true), ...need(c)] : need(c)) {
        const im = tiles.get(t.url);
        if (im)
            g.drawImage(im, (t.x - c.x) * c.s, (t.y - c.y) * c.s, t.d * c.s + 1, t.d * c.s + 1);
    }
    g.restore();
    if ($('dark').checked) {
        g.globalCompositeOperation = 'saturation';
        g.fillStyle = '#777';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#14161ab3';
        g.fillRect(0, 0, W, H);
    }
    let total = 0;
    L.slice(0, s.i + 1).forEach((l, n) => {
        const u = n < s.i ? 1 : s.u;
        total += l.km * u;
        g.strokeStyle = $('lc').value;
        g.lineWidth = 7 * k;
        g.lineCap = 'butt';
        g.setLineDash([18 * k, 16 * k]);
        g.beginPath();
        for (let j = 0; j <= 200; j++)
            g.lineTo(...xy(l.at(u * j / 200)));
        g.stroke();
        g.setLineDash([]);
        for (const p of u < 1 ? [l.A] : [l.A, l.B]) {
            const q = xy(p);
            g.fillStyle = $('pc').value;
            g.fillRect(q[0] - 11 * k, q[1] - 11 * k, 22 * k, 22 * k);
        }
    });
    const l = L[s.i], prev = L[s.i - 1];
    // 地名只在抵達時顯示，鏡頭拉遠就淡出（s.out：0 完整顯示，1 已消失），重複去同一個地方也不會疊字
    const names = s.arrived || s.done ? [[l.B, l.b]] : prev ? [[prev.B, prev.b]] : [[l.A, l.a]];
    // 下一段從別的地方出發時，才另外顯示出發地
    if (prev && !s.arrived && !s.done && km(prev.to, l.from) > 80)
        names.push([l.A, l.a]);
    g.globalAlpha = s.arrived ? 1 : 1 - s.out;
    if (g.globalAlpha > 0)
        names.forEach(([p, name]) => { const q = xy(p); text(name, q[0], q[1] - 28 * k, 42 * k); });
    g.globalAlpha = 1;
    if (s.arrived && $('blink').checked) {
        const q = xy(l.B), t = sec * 2 % 1;
        g.strokeStyle = $('lc').value;
        g.globalAlpha = 1 - t;
        g.lineWidth = 12 * k;
        const r = (20 + t * 110) * k;
        g.strokeRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
        g.globalAlpha = 1;
    }
    if (s.u < 1) {
        const a = xy(l.at(Math.max(0, s.u - .005))), b = xy(l.at(Math.min(1, s.u + .005)));
        const [px, py] = xy(l.at(s.u));
        plane(px, py, Math.atan2(b[1] - a[1], b[0] - a[0]));
    }
    let top = H * .08;
    top += text(t('{0} 年', $('year').value), W / 2, top, 68 * k);
    top += text($('title').value, W / 2, top, 68 * k);
    if ($('dist').checked)
        top += 8 * k + text(t('累計 {0} km', Math.round(total).toLocaleString()), W / 2, top + 8 * k, 48 * k, '#fcee0a');
    if (s.done && $('stats').checked) {
        const lines = stats(L, total), z = 50 * k;
        let y = Math.min(H * .85, H * .95 - (lines.length - 1) * z * 1.25);
        lines.forEach(x => y += text(x, W / 2, y, z));
    }
    else
        text(s.done ? t('共飛了 {0} 段', L.length) : `${l.month}/${l.day}　${l.a} → ${l.b}`, W / 2, H * .85, 58 * k);
    // 鏡頭快停下時，標出去過的城市；位置只算一次，每格沿用
    if (s.marks > 0 && $('marks').checked) {
        L.marks ??= marks(L, s.end, top - 40 * k, Math.min(H * .85, H * .95 - 125 * k) - 56 * k, k);
        g.globalAlpha = s.marks;
        L.marks.forEach(o => { if (!o.line)
            return; const q = xy(o.at); g.strokeStyle = '#fff'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(...q); g.lineTo(q[0] + o.line[0], q[1] + o.line[1]); g.stroke(); });
        L.marks.forEach(o => { const q = xy(o.at); text(o.name, q[0] + o.dx, q[1] + o.dy, o.size); });
        g.globalAlpha = 1;
    }
    g.font = `${17 * k}px sans-serif`;
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    g.fillText('Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)', W / 2, H - 6, W - 20);
}
const toBottom = () => requestAnimationFrame(() => window.scrollTo?.({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
// 分享結果顯示在按鈕下方；系統沒反應或失敗時，引導改用下載
let sharing = false;
async function shareVideo(video) {
    const tell = (...m) => { say('shareMsg', ...m); $('shareMsg').scrollIntoView({ block: 'nearest' }); };
    const stuck = '沒看到分享選單？這個瀏覽器可能不支援，請改用「下載影片」，再從相簿或檔案分享';
    if (sharing)
        return tell(stuck);
    sharing = true;
    tell('正在開啟分享選單…');
    const t0 = performance.now(), slow = setTimeout(() => tell(stuck), 4000);
    try {
        await navigator.share({ files: [video] });
        tell('');
    }
    catch (e) {
        // 一瞬間就「取消」代表選單根本沒打開，不是使用者按的
        const cancelled = e.name === 'AbortError' && performance.now() - t0 > 500;
        tell(cancelled ? '' : '無法分享（{0}），請改用「下載影片」，再從相簿或檔案分享', e.name);
    }
    clearTimeout(slow);
    sharing = false;
}
// 錄完後用播放器取代畫布，可以重看、暫停、拖曳進度
function openPlayer(url) {
    const v = $('player');
    if (v.src)
        URL.revokeObjectURL(v.src); // 新影片做好了，釋放上一支的記憶體
    v.poster = $('c').toDataURL('image/jpeg', .8); // 手機在按播放前不會顯示畫面
    // 有些瀏覽器錄的檔案沒寫長度，先跳到最後讓它算出來，進度條才能用
    v.onloadedmetadata = () => {
        if (v.duration !== Infinity)
            return;
        v.ondurationchange = () => {
            if (v.duration === Infinity)
                return;
            v.ondurationchange = null;
            v.currentTime = 0;
        };
        v.currentTime = 1e7;
    };
    v.src = url;
}
// 有做好的影片就顯示播放器和按鈕；預覽或重做時先收起來，不會刪掉
let canShare = false;
function showVideo(on) {
    const has = on && !!$('player').src;
    $('player').pause();
    $('player').hidden = $('dl').hidden = !has;
    $('share').hidden = !has || !canShare;
    $('c').hidden = has;
    return has;
}
// 製作期間讓手機螢幕保持亮著；離開畫面時系統會自動取消，回來要重新要求
let lock;
async function awake() {
    try {
        lock = await navigator.wakeLock?.request('screen');
    }
    catch { } // 省電模式等情況會被拒絕，照常製作
    if (!busy)
        lock?.release();
}
document.addEventListener('visibilitychange', () => { if (busy && !document.hidden)
    awake(); });
// 離開畫面時暫停計時與錄影，回來再接著做，影片不會卡住或跳過一段
function holdWhenHidden(rec, ac, onBack) {
    let since = 0, lost = 0;
    const title = document.title;
    const change = () => {
        if (document.hidden && !since) {
            since = performance.now();
            if (rec?.state === 'recording')
                rec.pause();
            ac?.suspend();
            document.title = t('已暫停，請回到這個畫面');
        }
        else if (!document.hidden && since) {
            lost += performance.now() - since;
            since = 0;
            if (rec?.state === 'paused')
                rec.resume();
            ac?.resume();
            document.title = title;
            onBack();
        }
    };
    document.addEventListener('visibilitychange', change);
    change();
    return { lost: () => lost, away: () => since > 0, end() { document.removeEventListener('visibilitychange', change); document.title = title; } };
}
const visible = () => new Promise(done => {
    const check = () => { if (!document.hidden) {
        document.removeEventListener('visibilitychange', check);
        done();
    } };
    document.addEventListener('visibilitychange', check);
    check();
});
// 錄製中不能切換語言或換資料，影片內容才會一致
const lockInputs = on => ['lang', 'file', 'sample', 'manual', 'len', 'forget'].forEach(id => $(id).disabled = on);
async function run(record) {
    [W, H] = $('size').value.split('x').map(Number);
    const L = legs();
    if (!L.length)
        return say('msg', '請至少勾選一段航程，並選好目的地');
    if (record && !window.MediaRecorder)
        return say('msg', '這個瀏覽器不能錄影，請用 Chrome 或 Safari');
    $('go').disabled = $('pre').disabled = true;
    busy = true;
    lockInputs(true);
    round++; // 停止背景預抓，下載中的圖磚會沿用
    awake();
    showVideo(false);
    $('c').width = W;
    $('c').height = H;
    say('shareMsg', '');
    // 錄製時收起所有設定，結束後再顯示
    const menus = document.querySelectorAll('details');
    if (record)
        menus.forEach(d => d.hidden = true);
    menus.forEach(d => d.open = false); // 收合設定與底部留白，畫面才會停在影片
    progress(0, '準備中');
    toBottom();
    let audio, ac, hold, left = false;
    try {
        const T = timeline(L), file = $('music').files[0];
        if (record && file) {
            ac = new AudioContext();
            audio = ac.createBufferSource();
            audio.buffer = await ac.decodeAudioData(await file.arrayBuffer());
            audio.loop = true;
        }
        const end = record ? T.total : Math.min(5, T.total);
        const q = tileUrls(T, end);
        say('msg', '載入地圖中');
        await loadAll(q, n => progress(n / q.length, record ? '地圖 {0}/{1}，接著錄影約 {2} 秒' : '地圖 {0}/{1}，接著預覽約 {2} 秒', n, q.length, Math.ceil(end)));
        // 連線偶爾會中途斷掉，剩下的圖磚一次全部失敗；等一下再補抓，最多兩次
        for (const rest of [1000, 3000]) {
            const again = q.filter(u => !tiles.has(u));
            if (!again.length)
                break;
            await new Promise(r => setTimeout(r, rest));
            await loadAll(again);
        }
        const missing = q.filter(u => !tiles.has(u)).length;
        await marble.decode();
        await document.fonts.load('40px Cubic', document.body.innerText + $('title').value + L.map(l => l.a + l.b).join('') + t('{0} 年', '') + t('累計 {0} km', '') + t('共飛了 {0} 段', ''));
        say('msg', (record ? '錄製中，請停留在這個畫面' : '預覽中') + (missing ? '（{0} 張地圖沒載到，部分會較模糊）' : ''), missing);
        draw(L, T.at(0), 0);
        toBottom();
        await visible(); // 下載地圖時離開了，就等回來再開始
        let rec, type, parts = [];
        if (record) {
            const stream = $('c').captureStream(30);
            if (audio) {
                const d = ac.createMediaStreamDestination();
                audio.connect(d);
                stream.addTrack(d.stream.getAudioTracks()[0]);
                await ac.resume();
                audio.start();
            }
            type = ['video/mp4', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
            rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 1e7 });
            rec.ondataavailable = e => parts.push(e.data);
            rec.start();
        }
        const t0 = performance.now();
        hold = holdWhenHidden(rec, ac, () => { left = true; say('msg', record ? '剛才離開了畫面，已從中斷的地方接著錄' : '預覽中'); });
        await new Promise(done => (function frame(now) {
            if (hold.away())
                return requestAnimationFrame(frame);
            const sec = Math.max(0, (now - t0 - hold.lost()) / 1000);
            draw(L, T.at(Math.min(sec, end)), sec);
            const p = Math.min(1, sec / end);
            progress(p, '{0}%　剩下約 {1} 秒', Math.floor(p * 100), Math.max(0, Math.ceil(end - sec)));
            sec < end ? requestAnimationFrame(frame) : done();
        })(t0));
        if (rec) {
            await new Promise(done => { rec.onstop = done; rec.stop(); });
            const video = new File(parts, `travel-${$('year').value}.${type.includes('mp4') ? 'mp4' : 'webm'}`, { type });
            $('dl').href = URL.createObjectURL(video);
            $('dl').download = video.name;
            openPlayer($('dl').href);
            // 瀏覽器能分享影片檔才顯示分享按鈕
            canShare = !!navigator.canShare?.({ files: [video] });
            $('share').onclick = () => shareVideo(video);
        }
        const kept = showVideo(true);
        say('msg', !record ? kept ? '預覽結束，下面是之前做好的影片' : '預覽結束' : left ? '完成，但中途離開過畫面，請播放一次確認' : '完成，可以直接播放或暫停');
        progress(1, '100%');
    }
    catch (e) {
        say('msg', '製作失敗：{0}', e.message);
        showVideo(true); // 之前做好的影片還在
    }
    hold?.end();
    ac?.close();
    busy = false;
    lockInputs(false);
    lock?.release();
    prefetch();
    menus.forEach(d => d.hidden = false);
    if (record)
        toBottom();
    $('go').disabled = $('pre').disabled = false;
}
// 上方步驟列：標出目前在哪一步，第一頁不顯示
const spy = new IntersectionObserver(seen => seen.filter(x => x.isIntersecting).forEach(x => {
    document.body.dataset.step = x.target.id;
    document.querySelectorAll('#steps a').forEach(a => a.hash === '#' + x.target.id ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
}), { rootMargin: '-50% 0px -49% 0px' });
document.querySelectorAll('section').forEach(s => spy.observe(s));
// 滑鼠滾輪一格太短，會被吸回原本那頁；已經到這一步的邊緣時，一格就換一步
let turned = 0;
addEventListener('wheel', e => {
    const notch = e.deltaMode || Math.abs(e.deltaY) >= 100, now = performance.now();
    if (!notch || e.ctrlKey || e.shiftKey || e.target.closest?.('.place ul') || document.documentElement.classList.contains('free'))
        return;
    const here = $(document.body.dataset.step), r = here?.getBoundingClientRect(), down = e.deltaY > 0;
    const next = down ? here?.nextElementSibling : here?.previousElementSibling;
    const edge = down ? r?.bottom <= innerHeight + 2 : r?.top >= -2;
    if (now - turned < 600)
        return e.preventDefault();
    if (next?.tagName !== 'SECTION' || !edge)
        return;
    e.preventDefault();
    turned = now;
    next.scrollIntoView({ block: down ? 'start' : next.offsetHeight > innerHeight ? 'end' : 'start' });
}, { passive: false });
// 教學依目前的手機自動展開；新款 iPad 會自稱 Mac，用觸控點數分辨
const phone = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? 0 : /Android/.test(navigator.userAgent) ? 1 : -1;
cards[phone]?.click();
// 示範影片依語言切換，只在看得到時播放，錄影時才不會搶效能；使用者要求減少動態時改成自己按播放
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let demoSeen = false;
function showDemo() {
    const name = lang === 'en' ? 'demo-en' : 'demo', d = $('demo');
    if (d.tagName === 'IMG') {
        d.src = name + '.webp';
        d.alt = t('示範影片：小飛機飛過東京、曼谷和新加坡，最後顯示全部航線和統計');
        return;
    }
    d.poster = name + '.jpg';
    d.src = name + '.mp4';
    playDemo();
}
function playDemo() {
    const d = $('demo');
    if (calm || d.tagName === 'IMG')
        return;
    if (!demoSeen)
        return d.pause();
    // 省電模式等會擋自動播放，改放動態圖
    d.play().catch(e => { if (e.name === 'NotAllowedError' && d.isConnected) {
        d.replaceWith(el('img', { id: 'demo' }));
        showDemo();
    } });
}
$('demo').controls = calm;
new IntersectionObserver(([x]) => { demoSeen = x.isIntersecting; playDemo(); }).observe($('demo'));
showDemo();
$('pre').onclick = () => run(false);
$('go').onclick = () => run(true);

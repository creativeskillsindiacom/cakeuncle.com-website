/* Make your own cake: pick a sponge, drop toppings, draw sauce, add an extra, send the order on WhatsApp. */
(() => {
"use strict";
/* ================= THE MENU: change names here; pictures are assets/maker/<kind>-<id>.webp ================= */
const PHONE = "918874388780", DIR = "assets/maker/";
/* one sponge is one layer and one pound */
const SPONGES = [["vanilla", "Vanilla"], ["chocolate", "Chocolate"], ["redvelvet", "Red velvet"], ["butterscotch", "Butterscotch"], ["coffee", "Coffee"], ["pistachio", "Pistachio"]];
const FILLS = [["cream", "Whipped cream"], ["strawberry", "Strawberry"], ["chocolate", "Chocolate"], ["pineapple", "Pineapple"]];
const FROSTS = [["white", "White cream"], ["pink", "Pink cream"], ["chocolate", "Chocolate cream"], ["blue", "Blue cream"]];
const WEIGHTS = ["", "½ kg", "1 kg", "1½ kg", "2 kg"], MAXL = 4;   // about how much each number of pounds is
const TOPS = [["strawberry", "Strawberries"], ["blueberry", "Blueberries"], ["cherry", "Cherries"], ["swirl", "Pink swirls"], ["curls", "Chocolate curls"], ["macaron", "Macarons"], ["cookie", "Cookies"], ["almond", "Almonds"]];
const SAUCES = [["chocolate", "Chocolate", ["#1d0803", "#43190a", "#a2684a"]], ["strawberry", "Strawberry", ["#7d0a20", "#cf1d3e", "#ff9aa8"]], ["caramel", "Caramel", ["#8a4a0c", "#d08a2e", "#ffdc9a"]]];
const EXTRAS = [["candles", "Candles"], ["cupcake", "Cupcake"], ["card", "Greeting card"]];
const NOTICE_DAYS = 1;                                        // earliest date a customer can pick: 1 = tomorrow
/* where things are in the box picture, from tools/crop-maker.py: x, y, half width, half height; then width beside the box and shape */
const META = /*META*/{"box": [1476, 775], "sprite": [0.07, -0.19, 0.54, 1.12], "tops": [[0.3462, 0.4329, 0.1689, 0.2446], [0.3415, 0.3373, 0.1739, 0.2465], [0.3366, 0.2358, 0.1795, 0.2482], [0.3312, 0.1277, 0.1852, 0.2497]], "side": [0.7816, 0.5503, 0.1362, 0.3782], "bottle-caramel": [0.1957, 0.3315], "bottle-chocolate": [0.1957, 0.3315], "bottle-strawberry": [0.1957, 0.3315], "closed": [1.0217, 1.6925], "extra-candles": [0.2237, 0.6555], "extra-card": [0.2903, 1.5766], "extra-cupcake": [0.2164, 0.7559], "pile-almond": [0.1306, 1.153], "pile-blueberry": [0.1548, 1.2673], "pile-cherry": [0.1302, 1.1176], "pile-cookie": [0.1645, 1.2994], "pile-curls": [0.1657, 1.2124], "pile-macaron": [0.1609, 1.3525], "pile-strawberry": [0.185, 0.9663], "pile-swirl": [0.1592, 1.3123], "tray-almond": [0.36, 1.2731], "tray-blueberry": [0.36, 1.2731], "tray-butterscotch": [0.36, 1.2396], "tray-cherry": [0.3632, 1.1495], "tray-chocolate": [0.36, 1.2396], "tray-coffee": [0.36, 1.2396], "tray-cookie": [0.36, 1.2731], "tray-curls": [0.3613, 1.2719], "tray-f-chocolate": [0.36, 1.2731], "tray-f-cream": [0.36, 1.2731], "tray-f-pineapple": [0.36, 1.2731], "tray-f-strawberry": [0.36, 1.2731], "tray-i-blue": [0.36, 1.2731], "tray-i-chocolate": [0.36, 1.2731], "tray-i-pink": [0.36, 1.2731], "tray-i-white": [0.36, 1.2731], "tray-macaron": [0.36, 1.2731], "tray-pistachio": [0.36, 1.2396], "tray-redvelvet": [0.36, 1.2396], "tray-strawberry": [0.36, 1.2], "tray-swirl": [0.36, 1.2731], "tray-vanilla": [0.36, 1.2396], "pack": [-0.0959, -0.4664, 1.1918, 1.4735]};
const PILE = .48;                                              // size of one bunch of topping on the cake

/* ================= where toppings go ================= */
/* a topping is {id, w: where, a: which way it faces in degrees (0 right, 90 front), seed}; the first word is the button, the second is for the receipt */
const WHERE = [["edge", "Edge", "around the edge"], ["corner", "Corner", "corner"], ["half", "Half", "half"], ["scatter", "Random", "scattered"], ["full", "Full", "all over"], ["centre", "Centre", "in the centre"]];
const SIDES = { 0: "right", 45: "front-right", 90: "front", 135: "front-left", 180: "left", 225: "back-left", 270: "back", 315: "back-right" };
const whereText = g => g.w === "corner" || g.w === "half" ? SIDES[g.a] + " " + g.w : WHERE.find(w => w[0] === g.w)[2];
const rand = s => () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const ring = (r, from, step, n) => Array.from({ length: n }, (_, i) => { const a = (from + i * step) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
const SPOT = {
  centre: () => [[0, 0], ...ring(.31, -90, 72, 5)],
  corner: a => [...ring(.72, a - 30, 30, 3), ...ring(.38, a - 29, 58, 2)],
  edge: () => ring(.72, 15, 30, 12),
  half: a => [...ring(.72, a - 75, 30, 6), ...ring(.36, a - 60, 60, 3)],
  full: () => [...ring(.72, 15, 30, 12), ...ring(.36, 30, 60, 6), [0, 0]],
  scatter: (a, seed, n, out) => { const R = rand(seed * 97 + 5), p = []; for (let i = 0; i < 900 && p.length < Math.min(18, 8 + n * 3); i++) { const r = Math.sqrt(R()) * .76, q = R() * 7, x = r * Math.cos(q), y = r * Math.sin(q); if ([...p, ...out.map(o => [o.x, o.y])].every(([u, v]) => Math.hypot(u - x, v - y) > .33)) p.push([x, y]); } return p; },
};
/* every bunch on the cake. Toppings that share a place take turns; small places are filled first and "full" takes what is left */
function layout(tops) {
  const out = [], same = new Map();
  for (const g of tops) { const k = g.w + (g.w === "corner" || g.w === "half" ? g.a : ""); same.set(k, [...(same.get(k) || []), g]); }
  for (const w of ["centre", "corner", "edge", "half", "scatter", "full"]) for (const l of same.values()) {
    if (l[0].w !== w) continue; let i = 0; const before = [...out], R = rand(l.length * 31 + l[0].a);
    for (const [x, y] of SPOT[w](l[0].a, Math.max(...l.map(g => g.seed)), l.length, before)) { const dx = (R() - .5) * .05, dy = (R() - .5) * .05, r = Math.round((R() - .5) * 34); if (before.every(o => Math.hypot(o.x - x, o.y - y) > .27)) out.push({ id: l[i++ % l.length].id, x: x + dx, y: y + dy, r }); }
  }
  return out;
}
/* extras share the side of the box: centre x, centre y and width, in % of that space */
const FIT = { "candles,cupcake": { candles: [29, 33, 52], cupcake: [69, 67, 56] }, "candles,card": { candles: [50, 34, 56], card: [50, 81, 80] }, "cupcake,card": { cupcake: [50, 34, 68], card: [50, 80, 80] }, "candles,cupcake,card": { candles: [27, 32, 47], cupcake: [73, 37, 51], card: [50, 80, 80] } };

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const root = $("#make"), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nameOf = (list, id) => (list.find(l => l[0] === id) || [])[1];
const img = (n, c = "") => `<img src="${DIR}${n}.webp" alt="" class="${c}" loading="lazy" decoding="async" draggable="false">`;

/* ================= the table ================= */
const pic = (kind, id, held) => ({ sponge: "tray-", fill: "tray-f-", frost: "tray-i-", top: held ? "pile-" : "tray-", sauce: "bottle-", extra: "extra-" })[kind] + id;
const item = (kind, id, name, g, cls, style) => `<button type="button" class="mk-i mk-w ${cls} ${g}" data-kind="${kind}" data-id="${id}" style="${style}" aria-label="${name}">${img(pic(kind, id))}<span class="mk-tag">${name}</span></button>`;
const at = (x, y) => `left:calc(${x}*var(--m));top:calc(${y}*var(--m));`;
const STEPS = ["Sponge", "Filling", "Frosting", "Toppings", "Sauce", "Extra"], KINDS = ["sponge", "fill", "frost", "top", "sauce", "extra"];
const shelf = (list, kind, g, top = 11.6, row = 9.5) => list.map((s, i) => item(kind, s[0], s[1], g, "mk-pan", at(i % 2 ? 13.2 : 2.4, top + (i >> 1) * row))).join("");
const icon = w => `<svg viewBox="-1.15 -1.15 2.3 2.3" aria-hidden="true"><circle r="1.06"/>${SPOT[w]({ corner: 315, half: 180 }[w] || 0, 4, 1, []).map(([x, y]) => `<circle class="d" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".155"/>`).join("")}</svg>`;
$("#mk").innerHTML = `
  <h2 id="mk-title" class="mk-w">Make your own cake</h2>
  <p id="mk-hint" class="mk-w"><span></span> <button type="button"></button></p>
  <div id="mk-where" class="mk-w" role="group" aria-label="Where the topping goes"><p><b></b><button type="button" data-w="turn"></button><button type="button" data-w="off">Remove</button></p><div>${WHERE.map(w => `<button type="button" data-w="${w[0]}">${icon(w[0])}${w[1]}</button>`).join("")}</div></div>
  <div id="mk-box" class="mk-w" style="--ar:${META.box[0]}/${META.box[1]}">${img("box")}<div id="mk-stack"></div><b id="mk-lb" aria-live="polite"></b><div id="mk-zone"></div><div id="mk-piles"></div><canvas id="mk-sauce" aria-hidden="true"></canvas><div id="mk-plaque"></div><div id="mk-side"></div></div>
  <div id="mk-shelf">${shelf(SPONGES, "sponge", "g0")}${shelf(FILLS, "fill", "g1")}${shelf(FROSTS, "frost", "g2")}${shelf(TOPS, "top", "g3", 11.5, 7.3)}${SAUCES.map((s, i) => item("sauce", s[0], s[1], "g4", "mk-bot", `left:calc(${32.5 + i * 7}*var(--m));`)).join("")}${EXTRAS.map((s, i) => item("extra", s[0], s[1], "g5", "mk-ex", at(83.5, 5 + i * 15) + (i === 2 ? "margin-top:calc(1*var(--m));" : ""))).join("")}</div>
  <div id="mk-msg" class="mk-w"><p id="mk-lbs"></p><ol id="mk-layers" aria-label="Layers, top to bottom"></ol><label>Message on the cake (optional)<input type="text" maxlength="28" placeholder="Happy birthday Aanya" autocomplete="off"></label></div>
  <div id="mk-bar" class="mk-w">${STEPS.map((t, i) => `<button type="button" class="st" data-st="${i}"><b>${i + 1}</b><span>${t}</span></button>`).join("")}<div id="mk-act" style="display:flex;align-items:center"><button type="button" class="mk-b" id="mk-top" disabled>Finish my cake</button><button type="button" class="mk-l" id="mk-undo" disabled>Undo</button></div></div>
  <div id="mk-rc" aria-label="Your cake"><h3>One of a kind</h3><hr><ul></ul><hr><div class="mk-r" role="radiogroup" aria-label="How you get it"><label><input type="radio" name="mk-way" value="Pick up" checked>Pick up</label><label><input type="radio" name="mk-way" value="Delivery by cab, paid by me">By cab</label></div><hr><p>The shop will confirm the price on WhatsApp.</p><button type="button" class="mk-b" id="mk-go">Next: the occasion</button><button type="button" class="mk-l" id="mk-back">Back to building</button></div>
  <div id="mk-toast" role="status"></div>
  <div id="mk-intro"><button type="button" id="mk-closed" aria-label="Open the box">${img("closed")}</button><div id="mk-copy"><h2>Now it’s<br>your turn.</h2><p>Stack it pound by pound, choose every layer, then pile on the toppings. Then send it to us and we’ll bake the real one.</p><button type="button" class="mk-b" id="mk-open">Open the box</button></div></div>`;
const mk = $("#mk"), box = $("#mk-box"), zone = $("#mk-zone"), piles = $("#mk-piles"), cv = $("#mk-sauce"), side = $("#mk-side"), held = $("#mk-held"), glove = $("#mk-glove"), toastEl = $("#mk-toast"), msg = $("#mk-msg input"), rc = $("#mk-rc"), co = $("#mk-co");
const stack = $("#mk-stack"), pc = v => v * 100 + "%", spot = ([l, t, w, h]) => `left:${pc(l)};top:${pc(t)};width:${pc(w)};height:${pc(h)}`;
let TX, TY, RX, RY;                                            // the top of the cake, which rises with every layer
function level(n) {
  [TX, TY, RX, RY] = META.tops[Math.max(1, n) - 1];
  Object.assign(zone.style, { left: pc(TX - RX), top: pc(TY - RY), width: pc(RX * 2), height: pc(RY * 2) });
  Object.assign($("#mk-plaque").style, { left: pc(TX), top: pc(TY + RY * (n === 1 ? 1.24 : 1.34)) });
}
/* the pictures that make one cake, bottom to top; story.js uses this too */
const pieces = (c, state = 0) => c.layers.length ? ["board", ...c.layers.flatMap((l, i) => [`l-sponge-${l.s}-${i + 1}-${state}`, i < c.layers.length - 1 ? `l-fill-${l.f}-${i + 1}-${state}` : `l-frost-${c.frost}-${i + 1}-${state}`])] : [];
const warm = {}, preload = n => warm[n] ||= Object.assign(new Image(), { src: DIR + n + ".webp" });
const pounds = n => n + (n === 1 ? " pound" : " pounds");
Object.assign(side.style, { left: pc(META.side[0]), top: pc(META.side[1]), width: pc(META.side[2] * 1.9), height: pc(META.side[3] * 1.9) });

/* ================= state and undo ================= */
const blank = () => ({ layers: [], frost: "white", frosted: false, tops: [], sauces: [], extras: [], topped: false });
let S = blank(), past = [], tab = 0, pan = 0, sel = null, mode = "edge";     // sel: the topping being placed; mode: the last place used
const keep = () => { past.push(JSON.stringify(S)); if (past.length > 60) past.shift(); };
let toastT = 0;
const toast = t => { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 1900); };

/* the extras as they sit in the side of the box; story.js uses this too */
const inSide = (list, fresh) => { const L = EXTRAS.map(e => e[0]).filter(e => list.includes(e)), f = FIT[L.join()]; return L.map(id => { const [x, y, w] = f ? f[id] : [50, 50, Math.min(1, META["extra-" + id][0] / (META.side[2] * 1.9)) * 100]; return `<span class="mk-x${id === fresh ? " new" : ""}" data-x="${id}" style="left:${x}%;top:${y}%;width:${w}%">${img("extra-" + id)}</span>`; }).join(""); };

function draw(fresh) {
  const N = S.layers.length; level(N); stacked(); listed();
  $("#mk-lb").textContent = N ? pounds(N) : ""; const h = $("#mk-hint"), nx = $("button", h);
  h.firstChild.textContent = [N === 0 ? "Pick a sponge. Every layer you add is 1 pound." : N < MAXL ? pounds(N) + " so far. Add another layer, or move on." : "4 pounds. That’s the tallest you can stack here.", N < 2 ? "Fillings go between two layers. Add another sponge to use one." : "Drop a filling on the layer you want it in.", "Pick a frosting for the top.", "Pick a topping, then choose where it goes.", "Hold a bottle and draw on the cake.", "Add one, two or all three. Tap again to remove."][tab];
  nx.textContent = tab < 5 ? "Next: " + STEPS[tab + 1].toLowerCase() : ""; nx.hidden = tab > 4 || !N;
  const have = new Map($$(".mk-pile", piles).map(e => [e.dataset.n, e]));
  for (const p of layout(S.tops)) {
    const n = [p.id, p.x.toFixed(3), p.y.toFixed(3)].join(); let e = have.get(n); have.delete(n);
    if (!e) { e = document.createElement("div"); e.className = "mk-pile new"; e.dataset.n = n; e.dataset.id = p.id; e.innerHTML = img("pile-" + p.id); e.firstChild.style.rotate = p.r + "deg"; piles.append(e); }
    Object.assign(e.style, { left: pc(TX + p.x * RX), top: pc(TY + p.y * RY), width: pc(META["pile-" + p.id][0] * PILE), zIndex: 100 + Math.round(p.y * 50) });
  }
  have.forEach(e => e.remove());
  const ex = S.extras.join(); if (side.dataset.v !== ex) { side.dataset.v = ex; side.innerHTML = ex ? inSide(S.extras, fresh) : "<p>Something<br>extra goes<br>here</p>"; }
  const now = S.tops.find(g => g.id === sel); if (!now) sel = null;
  $("#mk-where b").textContent = now ? nameOf(TOPS, sel) : "Where should it go?";
  $$("#mk-where button").forEach(b => { const w = b.dataset.w; if (w === "turn") { b.hidden = !now || !/corner|half|scatter/.test(now.w); b.textContent = now && now.w === "scatter" ? "Shuffle" : "Turn"; } else if (w === "off") b.hidden = !now; else b.setAttribute("aria-pressed", w === (now ? now.w : mode)); b.disabled = S.topped; });
  const used = { sponge: S.layers.map(l => l.s), fill: S.layers.slice(0, -1).map(l => l.f), frost: N ? [S.frost] : [], top: S.tops.map(p => p.id), sauce: S.sauces.map(s => s.id), extra: S.extras };
  $$(".mk-i", mk).forEach(e => { const u = used[e.dataset.kind].includes(e.dataset.id); e.classList.toggle("used", u); e.classList.toggle("sel", e.dataset.kind === "top" && e.dataset.id === sel); if (e.dataset.kind === "extra") e.setAttribute("aria-pressed", u); });
  const done = [N > 0, S.layers.slice(0, -1).some(l => l.set), S.frosted, S.tops.length > 0, S.sauces.length > 0, S.extras.length > 0];
  $$(".st", mk).forEach((e, i) => { e.classList.toggle("done", done[i]); e.classList.toggle("now", i === tab); e.setAttribute("aria-current", i === tab); e.firstChild.textContent = done[i] ? "✓" : i + 1; });
  $("#mk-top").disabled = S.topped || !N; msg.disabled = S.topped; $("#mk-undo").disabled = !past.length;
  mk.dataset.tab = tab; mk.dataset.pan = pan; paint(); told();
}
const pt = () => document.documentElement.classList.contains("pt");
const setTab = i => { tab = i; if (i < 4) pan = i; draw(); };
function stacked() {
  const want = pieces(S), have = [...stack.children]; let old = have.map(e => e.dataset.n);
  want.forEach((n, i) => { if (old[i] === n) return; const e = new Image(); e.alt = ""; e.draggable = false; e.dataset.n = n; e.src = DIR + n + ".webp"; e.style.cssText = spot(META.sprite) + ";z-index:" + i; if (i) e.className = "squash"; have[i] ? have[i].replaceWith(e) : stack.append(e); });
  have.slice(want.length).forEach(e => e.remove());
  const n = S.layers.length; if (root.classList.contains("open") && n < MAXL) { SPONGES.forEach(s => preload(`l-sponge-${s[0]}-${n + 1}-0`)); preload(`l-frost-${S.frost}-${n + 1}-0`); if (n) preload(`l-fill-cream-${n}-0`); else preload("board"); }
}
/* the list of layers, top one first, each with its own flavour and filling */
const choose = (list, v, k, i, what) => `<select data-k="${k}" data-i="${i}" aria-label="${what}">${list.map(o => `<option value="${o[0]}"${o[0] === v ? " selected" : ""}>${o[1]}</option>`).join("")}</select>`;
let listKey = "";
function listed() {
  const N = S.layers.length, key = JSON.stringify([S.layers, S.frost, S.topped]); if (key === listKey) return; listKey = key;
  $("#mk-lbs").innerHTML = N ? `<b>${pounds(N)}</b> about ${WEIGHTS[N]}` : "<b>Your cake</b> starts with a sponge";
  const f = document.activeElement, was = f && f.dataset && f.dataset.k ? `[data-k="${f.dataset.k}"][data-i="${f.dataset.i}"]` : "";
  $("#mk-layers").innerHTML = S.layers.map((l, i) => `<li><b>${i + 1}</b>${choose(SPONGES, l.s, "s", i, `Layer ${i + 1} sponge`)}${i < N - 1 ? choose(FILLS.map(x => [x[0], "+ " + x[1]]), l.f, "f", i, `Filling above layer ${i + 1}`) : choose(FROSTS.map(x => [x[0], "+ " + x[1]]), S.frost, "t", i, "Frosting")}<button type="button" data-x="${i}" aria-label="Remove layer ${i + 1}"${N < 2 ? " hidden" : ""}>×</button></li>`).reverse().join("");
  $$("select,button", $("#mk-layers")).forEach(e => e.disabled = S.topped); if (was && $(was)) $(was).focus({ preventScroll: true });
}

/* ================= sauce ================= */
let live = null;
const paint = () => sauceOn(cv, box, live ? [...S.sauces, live] : S.sauces);
const UP = .19;                                                // the sauce canvas reaches this far above the box
function sauceOn(cv, box, list, keep, n = S.layers.length) {                        // keep: the part of the cake still there, in degrees
  const w = box.clientWidth, h = box.clientHeight, D = Math.min(devicePixelRatio || 1, 2); if (!w) return;
  if (cv.width !== Math.round(w * D)) { cv.width = Math.round(w * D); cv.height = Math.round(h * (1 + UP) * D); }
  const x = cv.getContext("2d"); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h * 2); x.save(); x.translate(0, h * UP); const [TX, TY, RX, RY] = META.tops[Math.max(1, n) - 1], X = a => (TX + a * RX) * w, Y = b => (TY + b * RY) * h;
  x.beginPath(); x.ellipse(TX * w, TY * h, RX * w * 1.02, RY * h * 1.02, 0, 0, 7); x.clip(); if (keep) { x.beginPath(); if (keep.length) { x.moveTo(TX * w, TY * h); for (let a = keep[0]; a <= keep[1]; a += 4) x.lineTo((TX + Math.cos(a * Math.PI / 180) * RX * 2) * w, (TY + Math.sin(a * Math.PI / 180) * RY * 2) * h); x.closePath(); } x.clip(); } x.lineCap = x.lineJoin = "round";
  for (const s of list) {
    if (s.pts.length < 2) continue; const c = SAUCES.find(q => q[0] === s.id)[2], k = w * .0135;
    const line = (col, lw, dx, dy) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); s.pts.forEach(([a, b], i) => { const px = X(a) + dx, py = Y(b) + dy; if (!i) return x.moveTo(px, py); const [qa, qb] = s.pts[i - 1]; x.quadraticCurveTo(X(qa) + dx, Y(qb) + dy, X((qa + a) / 2) + dx, Y((qb + b) / 2) + dy); }); x.stroke(); };
    line(c[0], k * 1.2, 0, k * .16); line(c[1], k, 0, 0); x.globalAlpha = .7; line(c[2], k * .2, -k * .2, -k * .24); x.globalAlpha = 1;
  }
  x.restore();
}

/* ================= picking up and putting down ================= */
let H = null, mouse = { x: 0, y: 0 };                         // H: what is in the hand
const inBox = (x, y) => { const r = box.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
const onCake = (x, y, k = 1.08) => { const [a, b] = inBox(x, y); return ((a - TX) / RX) ** 2 + ((b - TY) / RY) ** 2 < k * k; };
const nearCake = (x, y) => { const [a, b] = inBox(x, y); return a > 0 && a < .66 && b > -.15 && b < 1.02; };
const onSide = (x, y) => { const [a, b] = inBox(x, y); return a > .6 && a < 1.02 && b > 0 && b < 1; };
const boxW = () => box.getBoundingClientRect().width;

function take(el, x, y, click) {
  if (H) letGo(true);
  const kind = el.dataset.kind, id = el.dataset.id; H = { kind, id, el, click, pts: null };
  const n = pic(kind, id, true), dish = kind === "sponge" || kind === "fill" || kind === "frost";
  const w = kind === "sauce" ? el.offsetWidth : dish ? el.offsetWidth * .9 : META[n][0] * boxW() * (kind === "top" ? .66 : .8);
  held.innerHTML = img(n); const im = held.firstChild; im.style.width = w + "px"; im.loading = "eager"; H.w = w; H.h = w / META[n][1];
  if (kind === "sauce") { im.style.transformOrigin = "50% 0"; im.style.transform = "rotate(130deg)"; el.classList.add("away"); }
  else im.style.transform = "rotate(-8deg)";
  held.style.display = "block"; root.classList.add("holding"); move(x, y);
}
function move(x, y) {
  mouse = { x, y }; glove.style.transform = `translate(${x - 24}px,${y - 12}px)`;
  if (!H) return;
  held.style.transform = H.kind === "sauce" ? `translate(${x - H.w / 2}px,${y}px)` : `translate(${x - H.w / 2}px,${y - H.h / 2}px)`;
  const c = H.kind !== "extra" && nearCake(x, y); zone.classList.toggle("over", c); side.classList.toggle("over", H.kind === "extra" && onSide(x, y));
  if (H.kind === "sauce") held.firstChild.style.transform = `rotate(${onCake(x, y) ? 158 : 130}deg)`;
}
function flyHome(kind, id, w, x, y, rot, to) {
  const r = to.getBoundingClientRect(), n = pic(kind, id, true);
  const done = () => to.classList.remove("away"); if (reduced || !r.width) return done();
  const f = document.createElement("div"); f.className = "mk-fly"; f.innerHTML = img(n); f.style.width = w + "px"; f.style.left = f.style.top = 0; root.append(f);
  const h = w / META[n][1], top = kind === "sauce"; f.style.transformOrigin = top ? "50% 0" : "50% 50%";
  f.animate([{ transform: `translate(${x - w / 2}px,${top ? y : y - h / 2}px) rotate(${rot}deg)` }, { transform: `translate(${r.left + r.width / 2 - w / 2}px,${top ? r.top : r.top + r.height / 2 - h / 2}px) rotate(0deg)` }], { duration: 480, easing: "cubic-bezier(.3,1.25,.5,1)" }).onfinish = () => { f.remove(); done(); };
}
function letGo(back) {
  if (!H) return; const h = H; H = null; live = null; held.style.display = "none"; held.innerHTML = ""; root.classList.remove("holding"); zone.classList.remove("over"); side.classList.remove("over");
  if (back) flyHome(h.kind, h.id, h.w, mouse.x, mouse.y, h.kind === "sauce" ? 130 : -8, h.el); else h.el.classList.remove("away");
}
/* a free side for a corner or a half: the first one no other topping is using */
const freeSide = (w, id) => { const o = { corner: [225, 315, 45, 135], half: [180, 0, 270, 90] }[w]; if (!o) return 0; const taken = S.tops.filter(g => g.w === w && g.id !== id).map(g => g.a); return (w === "half" && taken.length === 1 ? [(taken[0] + 180) % 360] : o).find(a => !taken.includes(a)) ?? o[0]; };
/* use the new list only if every topping still shows somewhere */
function setTops(list, say) { const on = new Set(layout(list).map(p => p.id)); if (!list.every(g => on.has(g.id))) { toast("No room left there. Try another place."); return false; } keep(); S.tops = list; tab = pan = 3; draw(); toast(say); return true; }
function placeTop(w) {
  const g = S.tops.find(q => q.id === sel); if (!g) { if (w !== "turn" && w !== "off") { mode = w; draw(); toast(WHERE.find(q => q[0] === w)[1] + ". Now pick a topping."); } return; }
  const name = nameOf(TOPS, sel), again = w === "turn" || w === g.w; if (w === "off") { const id = sel; sel = null; return void (setTops(S.tops.filter(q => q.id !== id), name + " removed.") || (sel = id)); }
  const n = { ...g, w: w === "turn" ? g.w : w }; if (!again) n.a = freeSide(w, sel); else if (g.w === "scatter") n.seed = g.seed + 1; else if (g.w === "corner" || g.w === "half") n.a = (g.a + 90) % 360; else return;
  if (setTops(S.tops.map(q => q.id === sel ? n : q), name + " " + whereText(n) + ".")) mode = n.w;
}

function putSponge(id) { keep(); S.layers.push({ s: id, f: "cream", set: false }); tab = pan = 0; draw(); const n = S.layers.length; toast(n === 1 ? nameOf(SPONGES, id) + ". That’s 1 pound." : "Up to " + pounds(n) + "."); }
/* which gap between layers is nearest to the drop */
const gapAt = (x, y) => { const b = inBox(x, y)[1]; let best = 0, d = 9; for (let i = 0; i < S.layers.length - 1; i++) { const o = META.tops[i], q = Math.abs(o[1] + o[3] * 1.2 - b); if (q < d) { d = q; best = i; } } return best; };
function putFill(id, i) { keep(); const N = S.layers.length; if (i === undefined) { i = S.layers.findIndex((l, j) => j < N - 1 && !l.set); if (i < 0) i = N - 2; } Object.assign(S.layers[i], { f: id, set: true }); tab = pan = 1; draw(); toast(`${nameOf(FILLS, id)} between layers ${i + 1} and ${i + 2}.`); }
function putFrost(id) { keep(); S.frost = id; S.frosted = true; tab = pan = 2; draw(); toast(nameOf(FROSTS, id) + " on top."); }
function putTop(id, x, y) {                                     // x, y only when it was dropped: a corner or half goes to that side
  const old = S.tops.find(g => g.id === id), w = old ? old.w : mode, aim = x !== undefined && (w === "corner" || w === "half"), was = sel; sel = id;
  if (old && !aim) { tab = pan = 3; draw(); return toast(nameOf(TOPS, id) + ": choose where it goes."); }
  const turn = Math.atan2(y, x) * 180 / Math.PI, a = !aim ? freeSide(w, id) : ((w === "half" ? Math.round(turn / 90) * 90 : Math.round((turn - 45) / 90) * 90 + 45) + 360) % 360, g = { id, w, a, seed: old ? old.seed : S.tops.length + 1 };
  if (!setTops(old ? S.tops.map(q => q === old ? g : q) : [...S.tops, g], nameOf(TOPS, id) + " " + whereText(g) + ".")) { sel = was; draw(); }
}
function putExtra(id) { if (S.extras.includes(id)) return toast(nameOf(EXTRAS, id) + " already packed."); keep(); tab = 5; S.extras = [...S.extras, id]; draw(id); toast(nameOf(EXTRAS, id) + " packed."); }
function offExtra(id) { keep(); tab = 5; S.extras = S.extras.filter(e => e !== id); draw(); toast(nameOf(EXTRAS, id) + " taken out."); }
const ready = kind => kind === "extra" ? null : kind === "sponge" ? S.layers.length >= MAXL ? "4 pounds is the tallest here. Remove a layer to swap." : null : !S.layers.length ? "Start with a sponge." : kind === "fill" && S.layers.length < 2 ? "Fillings need two layers. Add another sponge." : null;

function drop(x, y) {
  const { kind, id } = H, target = kind === "extra" ? onSide(x, y) : nearCake(x, y);
  if (!target) { const far = kind === "extra" && nearCake(x, y); letGo(true); if (far) toast("Extras go in the side of the box."); return; }
  const no = ready(kind); if (no) { letGo(true); toast(no); return; }
  letGo(false);
  if (kind === "sponge") putSponge(id); else if (kind === "extra") putExtra(id); else if (kind === "frost") putFrost(id); else if (kind === "fill") putFill(id, gapAt(x, y));
  else { const [a, b] = inBox(x, y); putTop(id, (a - TX) / RX, (b - TY) / RY); }
}
/* a tap on a phone, or Enter on a keyboard: it goes straight in */
function auto(el) {
  const kind = el.dataset.kind, id = el.dataset.id, no = ready(kind); if (no) return toast(no);
  if (kind === "sponge") putSponge(id); else if (kind === "extra") S.extras.includes(id) ? offExtra(id) : putExtra(id); else if (kind === "frost") putFrost(id); else if (kind === "fill") putFill(id); else if (kind === "top") putTop(id);
  else { keep(); const pts = [], f = S.sauces.length * .35; for (let i = 0; i <= 90; i++) { const t = i / 90; pts.push([-.78 + 1.56 * t, .62 * Math.sin(t * 21 + f) * Math.sqrt(1 - (2 * t - 1) ** 2 * .75)]); } S.sauces.push({ id, pts }); draw(); toast(nameOf(SAUCES, id) + " sauce on top."); }
}
function pour(x, y) {
  const no = ready("sauce"); if (no) { if (!H.told) toast(no); H.told = true; return; }
  if (!live) live = { id: H.id, pts: [] }; const [ba, bb] = inBox(x, y), p = [(ba - TX) / RX, (bb - TY) / RY], q = live.pts[live.pts.length - 1];
  const d = q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 1; if (d < .03) return;
  const n = q ? Math.ceil(d / .16) : 1; for (let i = 1; i <= n; i++) live.pts.push((q ? [q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n] : p).map(v => +v.toFixed(4)));   // fill in fast strokes
  paint();
}
function endPour() {
  const l = live, id = H.id; live = null; const ok = l && l.pts.length >= 4;
  if (ok) { keep(); S.sauces.push(l); } letGo(true); draw(); if (ok) toast(nameOf(SAUCES, id) + " sauce on top.");
}

/* pointer: press and drag, or click to pick up and click again to put down */
let P = null;
root.addEventListener("pointerdown", e => {
  if (e.button) return; const el = e.target.closest(".mk-i");
  if (S.topped || !co.hidden) return;
  if (H && H.click) { P = { x: e.clientX, y: e.clientY, second: true }; if (H.kind === "sauce" && onCake(e.clientX, e.clientY)) { e.preventDefault(); P.pour = true; pour(e.clientX, e.clientY); } return; }
  if (!el) return; e.preventDefault(); if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  P = { x: e.clientX, y: e.clientY, el, touch: e.pointerType !== "mouse" }; if (!P.touch) take(el, e.clientX, e.clientY, false);
});
addEventListener("pointermove", e => {
  hand(e); if (P && P.touch && !H && P.el && Math.hypot(e.clientX - P.x, e.clientY - P.y) > 8) take(P.el, e.clientX, e.clientY, false);
  move(e.clientX, e.clientY);
  if (H && H.kind === "sauce" && P && (P.pour || !H.click)) for (const c of e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]) if (onCake(c.clientX, c.clientY)) pour(c.clientX, c.clientY);
}, { passive: true });
addEventListener("pointerup", e => {
  const p = P; P = null; if (!p) return; const still = Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8;
  if (p.touch && !H) { if (p.el.dataset.kind === "sauce" && S.layers.length) { take(p.el, e.clientX, e.clientY, true); toast("Now draw on the cake with your finger."); } else auto(p.el); return; }
  if (!H) return;
  if (!p.second && still) { const k = H.kind, el = H.el; if (k === "top" || k === "extra") { letGo(false); auto(el); } else H.click = true; return; }   // a click is enough for toppings and extras
  if (H.kind === "sauce") { if (live) endPour(); else { const no = nearCake(e.clientX, e.clientY) && ready("sauce"); letGo(true); if (no) toast(no); } } else drop(e.clientX, e.clientY);
});
addEventListener("pointercancel", () => { P = null; letGo(true); draw(); });
root.addEventListener("click", e => { const el = e.target.closest(".mk-i"); if (el && e.detail === 0 && !S.topped) auto(el); });
/* click a topping on the cake to move or remove it */
piles.addEventListener("click", e => { const b = e.target.closest(".mk-pile"); if (!b || H || S.topped) return; sel = b.dataset.id; setTab(3); toast(nameOf(TOPS, sel) + ": choose where it goes."); });
/* a finger drawing sauce must not scroll the page */
box.addEventListener("touchmove", e => { if (H) e.preventDefault(); }, { passive: false });

/* ================= the glove ================= */
let hoverIn = false;
function hand(e) {
  hoverIn = e.pointerType === "mouse" && !!(e.target.closest && e.target.closest("#make")); root.classList.toggle("glove", hoverIn);
  glove.style.display = hoverIn || (H && e.pointerType === "mouse") ? "block" : "none";
  glove.dataset.s = H ? "grab" : e.target.closest && e.target.closest("button,a,input,select,label,summary") ? "point" : "open";
}
document.addEventListener("pointerleave", () => { glove.style.display = "none"; });
addEventListener("scroll", () => { if (glove.style.display === "block") { const r = root.getBoundingClientRect(); if (mouse.y < r.top || mouse.y > r.bottom) glove.style.display = "none"; } }, { passive: true });

/* ================= finish, receipt, order ================= */
const extras = () => EXTRAS.filter(e => S.extras.includes(e[0])).map(e => e[1]);
const sauces = () => [...new Set(S.sauces.map(s => nameOf(SAUCES, s.id)))];
let timers = [];
function finish() {
  if (H) letGo(true); keep(); S.topped = true; draw(); toast("One very good cake.");
  const cs = ["#ff6f9c", "#ffd34d", "#6fd0e8", "#ffffff", "#a66be0", "#7ed0a0"], w = box.clientWidth;
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * 7, r = Math.sqrt(Math.random()) * .92, b = document.createElement("i"), l = w * (.007 + Math.random() * .004), rot = Math.random() * 180; b.className = "mk-bit";
    b.style.cssText = `left:${pc(TX + Math.cos(a) * r * RX)};top:${pc(TY + Math.sin(a) * r * RY)};width:${l}px;height:${l * .32}px;background:${cs[i % 6]};transform:rotate(${rot}deg);box-shadow:0 1px 1px rgba(42,16,51,.35);z-index:300`; box.append(b);
    if (!reduced) b.animate([{ transform: `translateY(${-w * .5}px) rotate(${rot + 400}deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `rotate(${rot}deg)`, opacity: 1 }], { duration: 500 + Math.random() * 500, delay: Math.random() * 350, easing: "cubic-bezier(.5,0,.9,.6)", fill: "backwards" });
  }
  timers.push(setTimeout(print, reduced ? 0 : 650));
}
function print() {
  const L = [[pounds(S.layers.length), "about " + WEIGHTS[S.layers.length]], ...S.layers.map((l, i) => [i + 1 + " " + nameOf(SPONGES, l.s), i < S.layers.length - 1 ? nameOf(FILLS, l.f).toLowerCase() : ""]).reverse(), [nameOf(FROSTS, S.frost) + " on top", ""], ...S.tops.map(g => [nameOf(TOPS, g.id), whereText(g)]), ...(S.sauces.length ? [[sauces().join(", ") + " sauce", ""]] : []), ...(S.extras.length ? [[extras().join(", "), ""]] : []), ...(msg.value.trim() ? [["“" + msg.value.trim() + "”", ""]] : [])];
  const ul = $("ul", rc); ul.innerHTML = ""; rc.classList.toggle("long", L.length > 11); rc.classList.toggle("longer", L.length > 15); L.forEach(([a, b], i) => { const li = document.createElement("li"), x = document.createElement("span"), y = document.createElement("span"); x.textContent = a; y.textContent = b; li.append(x, y); ul.append(li); timers.push(setTimeout(() => li.classList.add("on"), reduced ? 0 : 450 + i * 110)); });
  root.classList.add("receipt"); rc.inert = false; if (pt()) mk.style.minHeight = rc.offsetTop + rc.offsetHeight + 16 + "px"; if (pt()) mk.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
}
function unfinish() { timers.forEach(clearTimeout); timers = []; root.classList.remove("receipt"); mk.style.minHeight = ""; rc.inert = true; $$(".mk-bit", box).forEach(b => b.remove()); co.hidden = true; }
const way = () => $("input[name=mk-way]:checked", rc).value;
const esc = d => { const [y, m, q] = d.split("-"); return `${+q} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`; };
function checkout() {
  const t = new Date(); t.setDate(t.getDate() + NOTICE_DAYS); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); co.hidden = false;
  co.innerHTML = `<div id="mk-card" role="dialog" aria-modal="true" aria-label="Order this cake"><h2>Good cake.<br>Nearly yours.</h2><form>
    <label class="f">Your name<input type="text" name="name" required maxlength="60" autocomplete="name"></label>
    <label class="f">Size<select name="size"><option value="">${pounds(S.layers.length)}, as built</option><option>Bigger than this, let’s discuss</option></select></label>
    <label class="f">Date needed<input type="date" name="date" required min="${t.toISOString().slice(0, 10)}"></label>
    <p class="f">${way() === "Pick up" ? "Pick up from CAPA, Sector 35, Chandigarh." : "We book a cab to Chandigarh, Mohali, Panchkula or Zirakpur. You pay it on delivery, and the cake travels at your risk. Share your address in the chat."} Every cake is 100% eggless. We confirm the date and price on WhatsApp. You pay 100% in advance, and confirmed orders aren’t refunded. If it isn’t ready at the pickup time, we refund 50%.</p>
    <button class="mk-b f">Send on WhatsApp</button><button type="button" class="mk-l f" data-x>Back</button></form></div>`;
  $("[data-x]", co).onclick = () => { co.hidden = true; $("[data-do=order]").focus(); };
  $("form", co).onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), text = orderText(f), url = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`; root.dataset.order = text; open(url, "_blank", "noopener");
    $("#mk-card").innerHTML = `<svg class="ok" viewBox="0 0 76 76" fill="none" aria-hidden="true"><path d="M23 39l11 11 20-23"/></svg><h2>Now press send in WhatsApp.</h2><p>Your cake is written out in the chat. It isn’t ordered until you send the message and the shop replies.</p><p style="margin:20px 0 6px"><a class="mk-b" target="_blank" rel="noopener">Open WhatsApp again</a></p><button type="button" class="mk-l" data-new>Build another cake</button>`;
    $("a", co).href = url; $("[data-new]", co).onclick = reset; $("a", co).focus();
  };
  $("input", co).focus({ preventScroll: true });
}
const orderText = f => ["Hi Cake Uncle, I designed my own cake on your website:", "", "Weight: " + pounds(S.layers.length) + " (about " + WEIGHTS[S.layers.length] + ")", f.get("size") ? "Size: " + f.get("size") : "", "Layers, bottom to top:", ...S.layers.map((l, i) => `${i + 1}. ${nameOf(SPONGES, l.s)} sponge` + (i < S.layers.length - 1 ? `, then ${nameOf(FILLS, l.f).toLowerCase()} filling` : "")), "Frosting: " + nameOf(FROSTS, S.frost), ...(S.tops.length ? ["Toppings:", ...S.tops.map(g => "- " + nameOf(TOPS, g.id) + ", " + whereText(g))] : ["Toppings: none"]), S.sauces.length ? "Sauce: " + sauces().join(", ") : "", S.extras.length ? "Extras: " + extras().join(", ") : "", msg.value.trim() ? "Message on cake: " + msg.value.trim() : "", "", ...window.__occasion.lines(), "", "Name: " + f.get("name").trim(), "Date needed: " + esc(f.get("date")), way(), "", "Please confirm the price."].filter((l, i, a) => l || (a[i - 1] && i)).join("\n");
function reset() { unfinish(); S = blank(); past = []; mode = "edge"; msg.value = ""; plaque(); setTab(0); window.__occasion.reset(); window.__to("#make"); toast("Fresh box. Pick a sponge."); }
function undo() { if (H) { letGo(true); draw(); return; } if (!past.length) return; const was = S.topped; S = JSON.parse(past.pop()); if (was) unfinish(); draw(); }
window.__maker = { PHONE, checkout, META, DIR, PILE, pieces, spot, sauce: sauceOn, layout, inSide, state: () => ({ ...S, msg: msg.value.trim() }), onchange: null };   // story.js serves this cake at the party
let toldT = 0; function told() { clearTimeout(toldT); toldT = setTimeout(() => { if (window.__occasion) window.__occasion.refresh(); if (window.__maker && window.__maker.onchange) window.__maker.onchange(); }, 250); }
const plaque = () => { told(); const e = $("#mk-plaque"), v = msg.value.trim(); e.textContent = v; e.style.setProperty("--fs", Math.min(1, 17 / Math.max(1, v.length))); };

msg.addEventListener("input", plaque);
$("#mk-top").onclick = finish; $("#mk-undo").onclick = undo; $("#mk-back").onclick = undo; $("#mk-go").onclick = () => window.__to("#occasion");
$$(".st", mk).forEach((b, i) => b.onclick = () => setTab(i));
$("#mk-where").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (b) placeTop(b.dataset.w); });
side.addEventListener("click", e => { const x = e.target.closest("[data-x]"); if (x && !H && !S.topped) offExtra(x.dataset.x); });
$("#mk-hint button").onclick = () => setTab(Math.min(5, tab + 1));
$("#mk-layers").addEventListener("change", e => { const { k, i } = e.target.dataset, v = e.target.value; keep(); if (k === "s") S.layers[i].s = v; else if (k === "f") { S.layers[i].f = v; S.layers[i].set = true; } else { S.frost = v; S.frosted = true; } draw(); });
$("#mk-layers").addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; keep(); S.layers.splice(+b.dataset.x, 1); draw(); toast(pounds(S.layers.length) + " now."); });
const openBox = () => { root.classList.add("open"); $("#mk-intro").inert = true; toast("Pick a sponge to start."); };
$("#mk-open").onclick = $("#mk-closed").onclick = openBox;
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (H) { letGo(true); draw(); } else if (!co.hidden) co.hidden = true; }
  const r = root.getBoundingClientRect(); if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && r.top < innerHeight / 2 && r.bottom > innerHeight / 2 && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
});
$$(".mk-w", mk).forEach((e, i) => { e.style.transitionDelay = i * 30 + "ms"; });
root.addEventListener("transitionend", e => { if (e.target.classList.contains("mk-w") && root.classList.contains("open")) e.target.style.transitionDelay = ""; });
const place = () => { const act = $("#mk-act"), home = pt() ? mk : $("#mk-bar"); if (act.parentNode !== home) home.append(act); draw(); };
rc.inert = true; new ResizeObserver(place).observe(box); addEventListener("resize", place); place();
})();

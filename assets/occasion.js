/* After the cake is built: what is it for, a few questions that fit, then it gets packed and tied. story.js takes it home. */
(() => {
"use strict";
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], M = window.__maker, root = $("#occasion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, pc = v => v * 100 + "%", clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ================= THE OCCASIONS: change names and questions here ================= */
/* field: [key, label, example] or [key, label, [choices]]. "name" is also used on the gift tag. The label is what the shop reads on WhatsApp */
const OCC = [
  { id: "birthday", name: "Birthday", line: "Someone’s a year older.", ask: "Whose birthday is it?", fields: [["name", "Their name", "Aanya"], ["age", "Turning", "7"]], tag: n => ["Happy birthday", n] },
  { id: "photo", name: "Photo", line: "Someone wants to remember this.", ask: "What’s in the photo?", note: "Send the photo itself on WhatsApp, right after your order.", fields: [["photo", "Who or what it shows", "Mum and Dad, Shimla 1998"], ["name", "Who it’s for", "Mum and Dad"]], tag: n => ["One to remember", n] },
  { id: "chocolate", name: "Chocolate", line: "Someone needs chocolate.", ask: "Who’s the chocolate lover?", fields: [["name", "Their name", "Rohan"], ["gift", "Is it a gift?", ["Yes, it’s a gift", "No, it’s for us"]]], tag: n => [n ? "All yours" : "For a chocolate lover", n] },
  { id: "wedding", name: "Wedding", line: "Two people said yes.", ask: "Who’s the happy couple?", fields: [["name", "Their names", "Simran and Raj"], ["event", "Which event", ["Wedding", "Engagement", "Reception", "Anniversary"]], ["guests", "How many guests", "80"]], tag: (n, d) => [d.event === "Anniversary" ? "Happy anniversary" : "Congratulations", n] },
  { id: "kids", name: "Kids", line: "Someone asked for stars.", ask: "Who’s the little one?", fields: [["name", "Their name", "Kabir"], ["age", "How old", "5"], ["loves", "What they love", "Dinosaurs, trains, anything blue"]], tag: n => ["Made for", n || "someone little"] },
  { id: "fruit", name: "Fruit", line: "Someone said no chocolate.", ask: "Any fruit to leave out?", fields: [["avoid", "Leave out", "Kiwi"], ["name", "Who it’s for", "Nani"]], tag: n => [n ? "Fresh for" : "Fresh and fruity", n] },
];
const MORE = ["more", "Allergies, or anything else", "No nuts, please"];

/* where the knot of the bow sits on the box picture for 1 to 4 layers, as parts of its width and height */
const KNOT = /*KNOT*/[[0.2188, 0.4644], [0.2098, 0.365], [0.1996, 0.25], [0.1882, 0.1263]];
/* pictures of a cake in its box; states: 0 whole, 1 to 3 slices gone, 4 crumbs */
function dish(cake, states = [0], extra = "") {
  const im = (n, c) => `<img class="${c}" src="${M.DIR}${n}.webp" alt="" decoding="async">`, n = cake.layers.length, [TX, TY, RX, RY] = M.META.tops[n - 1], s = M.META.side;
  return `<div class="p-in">` + im("box", "bx") + states.map(k => `<div class="ck">${(k < 4 ? M.pieces(cake, k) : ["gone-" + cake.layers[0].s]).map(q => `<img src="${M.DIR}${q}.webp" alt="" decoding="async" style="${M.spot(M.META.sprite)}">`).join("")}</div>`).join("")
    + cake.piles.map(p => `<div class="p-top" style="left:${pc(TX + p.x * RX)};top:${pc(TY + p.y * RY)};width:${pc(M.META["pile-" + p.id][0] * M.PILE)};z-index:${100 + Math.round(p.y * 50)};rotate:${p.r}deg">${im("pile-" + p.id, "")}</div>`).join("") + "<canvas></canvas>"
    + `<div class="p-msg" style="left:${pc(TX)};top:${pc(TY + RY * 1.32)};--fs:${Math.min(1, 17 / Math.max(1, cake.msg.length))}"></div>` + extra
    + `<div class="p-side" style="left:${pc(s[0])};top:${pc(s[1])};width:${pc(s[2] * 1.9)};height:${pc(s[3] * 1.9)}">${M.inSide(cake.extras)}</div></div>` + lid(n);
}
/* the lid, both ribbons, the bow and the gift tag; wrap() moves them. Each value runs from 0 (off) to 1 (on) */
function lid(n) {
  const P = M.META.pack, [kx, ky] = KNOT[n - 1], o = `transform-origin:${pc((kx - P[0]) / P[2])} ${pc((ky - P[1]) / P[3])}`;
  return `<div class="lid">${["lid", "rv", "rh", "bow"].map(t => `<img class="k-${t}" src="${M.DIR}pack-${t}-${n}.webp" alt="" decoding="async" style="${M.spot(P)};${o}">`).join("")}<div class="k-tag" style="left:${pc(kx)};top:${pc(ky)}"><i></i><p><span></span><b></b></p></div></div>`;
}
function wrap(box, { v = 1, h = 1, bow = 1, tag = 1, swing = 0 }) {
  const q = c => $(".k-" + c, box); q("rv").style.clipPath = `inset(0 0 ${(1 - v) * 100}% 0)`; q("rh").style.clipPath = `inset(0 ${(1 - h) * 100}% 0 0)`;
  q("bow").style.transform = `scale(${bow})`; q("bow").style.opacity = clamp(bow * 4); q("tag").style.opacity = clamp(tag * 3); q("tag").style.transform = `rotate(${7 + swing + (1 - clamp(tag)) * -70}deg)`;
}
function tagOn(box) { const t = $(".k-tag", box), w = tagText(); $("span", t).textContent = w[0]; $("b", t).textContent = w[1]; t.style.setProperty("--fs", Math.min(1, 11 / Math.max(1, w[1].length))); }

/* ================= answers ================= */
let occ = null, data = {}, step = "pick", packed = "";
const now = () => OCC.find(o => o.id === occ), val = k => (data[k] || "").trim();
const tagText = () => occ ? now().tag(val("name"), data).map(t => t || "") : ["With love", ""];
const cakeNow = () => { const s = M.state(); return s.layers.length ? { ...s, piles: M.layout(s.tops) } : null; };
const sign = () => JSON.stringify((({ layers, frost, tops, sauces, extras, msg }) => [layers, frost, tops, sauces, extras, msg])(M.state()));
/* what goes in the WhatsApp message */
const lines = () => occ ? ["Occasion: " + now().name, ...[...now().fields, MORE].filter(f => val(f[0])).map(f => (f === MORE ? "Also: " : f[1].replace(/\?$/, "") + ": ") + val(f[0])), ...(occ === "photo" ? ["I’ll send the photo here."] : [])] : [];
const told = () => { root.style.setProperty("--cloth", window.__scenes.get(occ, "", {}).cloth); if (M.onchange) M.onchange(); };

/* ================= the three screens ================= */
$("#oc").innerHTML = `
  <div class="oc-s oc-pick"><h2 tabindex="-1">What are we<br>celebrating?</h2><p>Pick the closest one. We’ll ask only what we need.</p>
    <div class="oc-cards">${OCC.map(o => `<button type="button" data-o="${o.id}"><span class="pic"><img src="${M.DIR}cat-${o.id}.webp" alt="" loading="lazy" decoding="async"></span><b>${o.name}</b><small>${o.line}</small></button>`).join("")}</div></div>
  <div class="oc-s oc-ask"><div class="pic"><img alt=""></div><div><h2 tabindex="-1"></h2><form></form></div></div>
  <div class="oc-s oc-pack"><div class="oc-txt"><h2 tabindex="-1" aria-live="polite"></h2><div class="oc-end"><p></p><div class="oc-btns"><button type="button" class="mk-b" data-do="order">Order on WhatsApp</button><button type="button" class="mk-l" data-do="home">Watch it go home</button><button type="button" class="mk-l" data-do="edit">Change the details</button></div></div></div><div id="pack-box" class="pbox" aria-hidden="true"></div></div>`;
const form = $("form", root), box = $("#pack-box"), title = $(".oc-pack h2", root);
function show(s, focus) {
  step = s; root.dataset.step = s; if (!focus) return; $(`.oc-${s} h2`, root).focus({ preventScroll: true });
  const y = root.getBoundingClientRect().top; if (Math.abs(y) > 8) window.__to("#occasion");
}
function ask() {
  const o = now(), made = !!cakeNow(); $(".oc-ask .pic img", root).src = `${M.DIR}cat-${o.id}.webp`; $(".oc-ask h2", root).textContent = o.ask;
  form.innerHTML = [...o.fields, MORE].map(([k, l, x]) => `<label class="${k === "age" || k === "guests" ? "sm" : ""}">${l}${Array.isArray(x) ? `<select name="${k}"><option value="">Choose one</option>${x.map(c => `<option>${c}</option>`).join("")}</select>` : `<input type="text" name="${k}" maxlength="${k === "name" ? 32 : k === "age" ? 3 : 90}" placeholder="${x}" autocomplete="off"${k === "age" || k === "guests" ? ' inputmode="numeric"' : ""}>`}</label>`).join("")
    + `<p>${o.note ? o.note + " " : ""}Skip anything you’re not sure of.</p><div class="oc-btns">${made ? `<button class="mk-b">Pack my cake</button>` : `<button class="mk-b">Build the cake first</button><button type="button" class="mk-l" data-do="chat">Just ask on WhatsApp</button>`}<button type="button" class="mk-l" data-do="pick">Other occasions</button></div>`;
  $$("input,select", form).forEach(e => e.value = data[e.name] || "");
}
const read = () => $$("input,select", form).forEach(e => data[e.name] = e.value);
form.addEventListener("input", read); form.addEventListener("change", told);
form.addEventListener("submit", e => { e.preventDefault(); read(); if (cakeNow()) pack(); else window.__to("#make"); });
root.addEventListener("click", e => {
  const c = e.target.closest("[data-o]"), d = e.target.closest("[data-do]");
  if (c) { if (occ !== c.dataset.o) { const n = data.name, m = data.more; data = { name: n, more: m }; } occ = c.dataset.o; $$("[data-o]", root).forEach(b => b.setAttribute("aria-pressed", b === c)); ask(); show("ask", true); told(); return; }
  if (!d) return; const w = d.dataset.do;
  if (w === "pick") { read(); show("pick", true); } else if (w === "edit") { ask(); show("ask", true); } else if (w === "order") M.checkout(); else if (w === "home") leave();
  else if (w === "chat") { read(); open(`https://wa.me/${M.PHONE}?text=${encodeURIComponent(["Hi Cake Uncle, I’d like to order a cake.", "", ...lines()].join("\n"))}`, "_blank", "noopener"); }
});

/* ================= packing: about five seconds, driven by one clock ================= */
let raf = 0, t0 = 0;
const ramp = (t, a, b) => clamp((t - a) / (b - a)), out = x => 1 - (1 - x) ** 3, inOut = x => x * x * (3 - 2 * x), spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * 13);
const SAY = [[0, "In it goes."], [1.1, "Lid on."], [2.3, "Tie it twice."], [3.7, "One big bow."], [4.6, "And a tag."], [5.7, "All packed."]], END = 5.9;
function frame(t) {
  const fall = ramp(t, 1.1, 2), land = ramp(t, 2, 2.35), l = $(".lid", box), hop = ramp(t, 5.3, 5.75);
  $(".p-in", box).style.transform = `translateY(${(1 - out(ramp(t, 0, .7))) * 30}%)`; $(".p-in", box).style.opacity = ramp(t, 0, .35);
  l.style.opacity = ramp(t, 1.1, 1.3); l.style.transform = `translateY(${-(1 - fall ** 2) * 95}%) rotate(${(1 - fall) * -7}deg)`;
  wrap(box, { v: inOut(ramp(t, 2.4, 3.05)), h: inOut(ramp(t, 2.95, 3.6)), bow: spring(ramp(t, 3.7, 4.6)), tag: spring(ramp(t, 4.6, 5.7)) });
  box.style.transform = `translateY(${-Math.sin(Math.PI * hop) * 4}%) scale(${1 + Math.sin(Math.PI * land) * .025},${1 - Math.sin(Math.PI * land) * .035})`;
  const s = SAY.findLast(q => t >= q[0])[1]; if (title.textContent !== s) { title.textContent = s; if (!reduced) title.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" }); }
  root.classList.toggle("packed", t >= END);
}
function pack() {
  const c = cakeNow(); if (!c) return; packed = sign(); told(); box.style.translate = box.style.opacity = ""; box.style.aspectRatio = M.META.box.join("/"); box.innerHTML = dish(c); $(".p-msg", box).textContent = c.msg; tagOn(box);
  const n = val("name"), w = n && now().id !== "photo" ? ` for ${n}` : ""; $(".oc-end p", root).textContent = `${c.layers.length} ${c.layers.length > 1 ? "pounds" : "pound"} of cake, boxed and tied${w}. Send it to the shop and they’ll bake the real one.`;
  show("pack", true); M.sauce($("canvas", box), box, c.sauces, null, c.layers.length); cancelAnimationFrame(raf); if (reduced) return frame(99); frame(0);
  Promise.race([Promise.all($$("img", box).map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]).then(() => { t0 = performance.now(); const run = q => { const t = (q - t0) / 1000; frame(Math.max(0, t)); if (t < END) raf = requestAnimationFrame(run); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(run); });
}
/* off it goes, and the next scene picks it up */
function leave() { if (!reduced) box.animate([{ translate: "0 0", opacity: 1 }, { translate: "-3% 0", offset: .25 }, { translate: "75% -12%", rotate: "5deg", opacity: 0 }], { duration: 750, easing: "cubic-bezier(.5,0,.8,.5)" }); setTimeout(() => window.__to("#party", .02), reduced ? 0 : 430); }
/* the cake changed after it was packed, or a new box was started */
function refresh() { if (step === "pack" && sign() !== packed) { cancelAnimationFrame(raf); ask(); show("ask"); } else if (step === "ask" && !(form.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName))) { read(); ask(); } }
function reset() { occ = null; data = {}; $$("[data-o]", root).forEach(b => b.setAttribute("aria-pressed", false)); show("pick"); told(); }
addEventListener("resize", () => { const c = cakeNow(); if (step === "pack" && c) M.sauce($("canvas", box), box, c.sauces, null, c.layers.length); });
show("pick");
window.__occasion = { dish, wrap, tagOn, lines, scene: () => ({ id: occ, name: val("name"), data }), refresh, reset, frame, get step() { return step; } };
})();

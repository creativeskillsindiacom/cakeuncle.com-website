/* The second half of the story, tied to the scroll. Each scene is pinned; k runs from 0 to 1 through it. */
(() => {
"use strict";
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], M = window.__maker, O = window.__occasion, X = window.__scenes;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ramp = (x, a, b) => clamp((x - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, pt = () => document.documentElement.classList.contains("pt");
const S = (x, a, b) => reduced ? +(x >= (a + b) / 2) : smooth(ramp(x, a, b));
const say = (el, o, dy = 0) => { el.style.opacity = o; el.style.visibility = o > .01 ? "visible" : "hidden"; el.style.translate = reduced ? "" : `0 ${dy}px`; };
/* lines take turns: one leaves before the next arrives */
const lines = (els, at, k) => els.forEach((el, i) => { const a = at[i], b = at[i + 1] ?? 9, inn = i ? S(k, a, a + .025) : 1, out = b > 1 ? 0 : S(k, b - .025, b); say(el, inn * (1 - out), (1 - inn) * 36 - out * 36); });

/* ================= meet the family ================= */
/* where each cake is in the picture, in % of its width and height, and how close the camera goes */
const FAM = [[41.3, 66, 1.62], [9.7, 66, 1.75], [28, 58, 1.8], [56.7, 49, 1.42], [73.3, 71, 1.75], [88.9, 57, 1.75]];
const range = $("#range"), plate = $("#plate"), dim = $("#dim"), famSay = $$("#fam .say"), tags = $$("#plate .tag"), tagOf = [2, 0, 1, 3, 4, 5];
const STEP = .135, famAt = famSay.map((_, i) => Math.max(0, i - .55) * STEP);
function family(k, W, H) {
  const p = pt(), w = plate.offsetWidth, h = w * 9 / 16, x = clamp(k / STEP, 0, 6);
  /* the camera leaves late in one line and arrives early in the next */
  const wide = p ? [lerp(32, 68, smooth(ramp(k, .8, .97))), 58, W * 1.7 / w] : [50, 50, Math.max(1, W / w)], stops = [...FAM, wide], near = Math.min(6, Math.round(x)), d = x - near;
  const j = reduced ? near : near + (d < -.26 ? -1 : d > .26 ? 0 : 0), t = reduced ? 0 : d < -.26 ? smooth(ramp(d, -.5, -.26)) * .5 + .5 : d > .26 ? smooth(ramp(d, .26, .5)) * .5 : 0;
  const a = stops[j], b = stops[Math.min(6, j + 1)], q = [0, 1, 2].map(n => lerp(a[n], b[n], smooth(t))), last = S(k, 5.26 * STEP, 5.74 * STEP), hop = 1 - .1 * Math.sin(Math.PI * t) * (1 - last);
  const z = q[2] * (p ? lerp(.72, 1, last) : 1) * hop, tx = p ? .5 : lerp(.66, .5, last), ty = p ? lerp(.64, .66, last) : lerp(.57, .5, last);
  plate.style.transform = `translate(${tx * W - W / 2 - q[0] / 100 * w * z}px,${ty * H - H / 2 - q[1] / 100 * h * z}px) scale(${z})`;
  dim.style.opacity = 1 - last; lines(famSay, famAt, k);
  tags.forEach((el, n) => { const o = tagOf.indexOf(n); el.style.opacity = Math.max(last, clamp(1 - Math.abs(x - o) * 3)); });
}

/* ================= home, the wish, the last slice ================= */
const party = $("#party"), table = $("#table"), pbox = $("#pbox"), night = $("#night"), glow = $("#glow"), pSay = $$("#party .say"), pc = v => v * 100 + "%";
const im = (n, c) => `<img class="${c}" src="${M.DIR}${n}.webp" alt="" decoding="async">`;
/* what is left after each slice, in degrees; 90 is the front. It matches the pictures cut1, cut2 and cut3. */
const KEEP = [null, [120, 420], [160, 340], [200, 260], []];
const DEFAULT = { layers: [{ s: "vanilla", f: "strawberry" }, { s: "vanilla", f: "cream" }], frost: "white", extras: ["card"], msg: "", tops: [["strawberry", "edge"], ["cherry", "edge"], ["blueberry", "centre"]].map(([id, w]) => ({ id, w, a: 0, seed: 1 })), sauces: [] };
const fxB = $("#fx-b"), fxF = $("#fx-f"), torch = $("#torch"), snap = $("#snap"), flash = $("#flash"), finder = $("#finder");
let sc = X.get("", "", {}, false), painted = false, cake = null, stage = -1, parts = null, seen = false;
function serve() {                                             // the visitor's own cake if they made one
  const s = M.state(); cake = s.layers.length ? s : { ...DEFAULT }; cake.piles = M.layout(cake.tops); stage = -1; if (!seen) return;
  const n = cake.layers.length, [TX, TY, RX, RY] = M.META.tops[n - 1], rise = TY - M.META.tops[1][1];
  pbox.innerHTML = O.dish(cake, [0, 1, 2, 3, 4], im("candles-out", "cd c-out") + im("candles-lit", "cd c-lit") + [[-.29, -.1], [.02, -.3], [.31, -.12], [-.17, .12], [.19, .12]].map(([x, y]) => `<i class="puff" style="left:${pc(TX + x * RX * 1.6)};top:${pc(TY + y * RY * 1.6 - .13)}"></i>`).join("")); O.tagOn(pbox);
  $(".p-msg", pbox).textContent = cake.msg;
  parts = { inn: $(".p-in", pbox), cakes: $$(".ck", pbox), piles: $$(".p-top", pbox), pq: $(".p-msg", pbox), out: $(".c-out", pbox), lit: $(".c-lit", pbox), puffs: $$(".puff", pbox), lid: $(".lid", pbox), cv: $("canvas", pbox) };
  for (const e of [parts.out, parts.lit]) e.style.top = `${-16 + rise * 100}%`;
  pbox.style.aspectRatio = M.META.box.join("/"); const o = O.scene(); sc = X.get(o.id, o.name, o.data, !!s.layers.length); pSay.forEach((e, n) => e.innerHTML = sc.text[n]);
  party.style.setProperty("--cloth", sc.cloth); snap.hidden = !sc.snap;
  if (sc.snap) { snap.innerHTML = `<div class="pbox">${O.dish(cake)}</div><p></p>`; const b = snap.firstChild; b.style.aspectRatio = pbox.style.aspectRatio; $(".lid", b).remove(); $(".p-msg", b).textContent = cake.msg; $("p", snap).textContent = o.name && o.name.length < 24 ? "For " + o.name : "The one we kept"; M.sauce($("canvas", b), b, cake.sauces, null, n); }
}
const inside = (p, keep) => { if (!keep) return true; if (!keep.length) return false; const a = Math.atan2(p.y, p.x) * 180 / Math.PI, r = Math.hypot(p.x, p.y), mid = (keep[0] + keep[1]) / 2, half = (keep[1] - keep[0]) / 2, d = Math.abs(((a - mid + 540) % 360 + 360) % 360 - 180); return half > 90 ? d < half - 8 && r > .12 : d < half && r * Math.sin((half - d) * Math.PI / 180) > .14; };
/* everything around the box: drawings, torch, camera */
function around(k, W, H, dark, tor) {
  const r = table.getBoundingClientRect(), p = pt(), b = pbox.offsetWidth, x = pbox.offsetLeft + b * M.META.tops[0][0], y = pbox.offsetTop + pbox.offsetHeight * M.META.tops[cake.layers.length - 1][1], t = reduced ? 0 : performance.now() / 1000, d = X.draw[sc.id];
  if (d || painted) { const D = Math.min(devicePixelRatio || 1, 1.5), c = [fxB, fxF].map(v => { const w = Math.round(W * D), h = Math.round(H * D); if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } const g = v.getContext("2d"); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); return g; }); painted = !!d; if (d) d(...c, k, t, W, H, { x, y, w: b }, p ? Math.max(...pSay.map(e => e.offsetTop + e.offsetHeight)) + 14 : 72, reduced); }
  fxB.style.filter = sc.fades && dark > .02 ? `brightness(${1 - .72 * dark})` : "";
  torch.style.opacity = tor; if (tor > .01) { const q = reduced ? 0 : 1, look = S(k, .3, .4), a = x + b * (.02 + q * ((1 - look) * -.55 + Math.sin(k * 34) * .07 + Math.sin(t * .9) * .012)), z = y + b * (.09 + q * ((1 - look) * .12 + Math.cos(k * 27) * .035 + Math.cos(t * 1.1) * .008)), R = b * (.3 + look * .04); torch.style.background = `radial-gradient(circle at ${a}px ${z}px,rgba(255,214,140,.16) 0,rgba(255,200,120,.1) ${R * .7}px,rgba(18,7,20,.95) ${R * 1.12}px)`; }
  if (!sc.snap) { finder.style.opacity = flash.style.opacity = 0; return; }
  const aim = S(k, .33, .4), shut = 1 - S(k, .455, .46), f = reduced ? 0 : S(k, .45, .458) * (1 - S(k, .465, .5)), hold = S(k, .47, .51) * (1 - S(k, .585, .62)), end = S(k, .87, .92);
  Object.assign(finder.style, { opacity: aim * shut, left: pbox.offsetLeft + b * .5 + "px", top: pbox.offsetTop + pbox.offsetHeight * .44 + "px", width: b * (p ? 1.2 - aim * .22 : 1.3 - aim * .22) + "px", height: pbox.offsetHeight * (1.65 - aim * .3) + "px" }); flash.style.opacity = f;
  const on = Math.max(hold, end), last = k > .75; snap.style.opacity = Math.min(1, on * 2); snap.style.visibility = on > .01 ? "visible" : "hidden"; snap.style.transform = `translate(-50%,-50%) translate(${last ? (p ? 0 : 6) : 0}%,${reduced ? 0 : (1 - on) * (last ? 60 : -45)}%) rotate(${last ? 5 : -4 + (1 - on) * -9}deg) scale(${last ? .86 : 1})`;
}
function plateUp(n) {
  if (n === stage) return; stage = n; const keep = KEEP[n];
  parts.cakes.forEach((e, i) => e.style.visibility = i === n ? "visible" : "hidden"); parts.piles.forEach((e, i) => e.style.visibility = inside(cake.piles[i], keep) ? "visible" : "hidden"); parts.pq.style.visibility = n ? "hidden" : "visible";
  M.sauce(parts.cv, pbox, cake.sauces, keep, cake.layers.length);
}
const CUT = [.62, .7, .78, .86], pAt = [0, .15, .32, .47, .62, .7, .78, .87];
function going(k, W, H) {
  if (!parts) return; const p = pt(), arrive = reduced ? 1 : 1 - (1 - ramp(k, -.12, .07)) ** 3, lift = S(k, .14, .21), tor = sc.torch ? sc.torch(k) : 0, dark = sc.night ? sc.night(k) : sc.candles ? S(k, .27, .34) * (1 - S(k, .47, .55)) : 0, lit = sc.lit ? sc.lit(k) : sc.candles ? S(k, .29, .31) * (1 - S(k, .445, .455)) : 0, candles = sc.candle ? sc.candle(k) : sc.candles ? S(k, .22, .27) * (1 - S(k, .56, .6)) : 0, blow = sc.candles ? ramp(k, ...(sc.blow || [.45, .56])) : 0;
  const fl = lit && !reduced ? 1 + .05 * Math.sin(k * 900) + .03 * Math.sin(performance.now() / 90) : 1;
  pbox.style.transform = `translate(${(1 - arrive) * (p ? .3 : .5) * W}px,${reduced ? 0 : (1 - arrive) * -.25 * H}px) rotate(${(1 - arrive) * 9}deg) scale(${lerp([.9, .88, .84, .78][cake.layers.length - 1] * (p ? 1.06 : 1), 1, S(k, .14, .22))})`; pbox.style.filter = dark > .01 ? `brightness(${1 - (sc.dim ?? .7) * dark + .2 * lit * dark}) saturate(${1 + .15 * dark})` : "";
  O.wrap(pbox, { tag: 1 - S(k, .085, .1), bow: 1 - S(k, .095, .115), h: 1 - S(k, .11, .128), v: 1 - S(k, .122, .14), swing: reduced ? 0 : (1 - arrive) * 25 }); parts.lid.style.transform = `translate(${lift * 6}%,${-lift * 75}%) rotate(${-lift * 7}deg)`; parts.lid.style.opacity = 1 - S(k, .165, .21); parts.lid.style.visibility = lift >= 1 ? "hidden" : "visible";
  night.style.opacity = dark * .9; glow.style.opacity = Math.max(lit * fl * Math.max(dark, .35), sc.warm ? dark * .55 : 0); const black = dark > .45 || tor > .5; party.classList.toggle("dark", black); pSay.forEach(e => e.style.color = black ? "#FBF1EA" : ""); around(k, W, H, dark, tor);
  const drop = reduced ? 0 : (1 - candles) * -14; parts.lit.style.opacity = candles * lit; parts.out.style.opacity = candles * (1 - lit); parts.lit.style.transform = parts.out.style.transform = `translateY(${drop}%)`;
  parts.puffs.forEach((e, i) => { const t = clamp(blow * 1.3 - i * .05); e.style.opacity = reduced ? 0 : Math.sin(Math.PI * t) * .8; e.style.transform = `translate(${Math.sin(t * 5 + i) * 60}%,${-t * 110}%) scale(${1 + t * 1.6},${1 + t * .5})`; });
  plateUp(CUT.filter(c => k >= c).length); lines(pSay, pAt, k);
}

/* ================= follow the scroll ================= */
let last = "", smoothY = scrollY;
function tick() {
  const W = document.documentElement.clientWidth, H = innerHeight; smoothY = reduced || Math.abs(scrollY - smoothY) < .5 || Math.abs(scrollY - smoothY) > H * 1.5 ? scrollY : smoothY + (scrollY - smoothY) * .3; const y = smoothY, key = y + "|" + W + "|" + H + "|" + (seen && stage);
  const rel = el => (y - el.offsetTop) / (el.offsetHeight - H), near = el => y > el.offsetTop - H * 1.2 && y < el.offsetTop + el.offsetHeight;
  if (!seen && y > party.offsetTop - H * 3) { seen = true; serve(); }
  if (near(range) && key !== last) family(clamp(rel(range)), W, H);
  if (near(party) && (key !== last || party.classList.contains("dark") || !reduced && X.draw[sc.id])) going(clamp(rel(party), -.2, 1), W, H);
  last = key; requestAnimationFrame(tick);
}
addEventListener("resize", () => { stage = -1; last = ""; });
M.onchange = () => { serve(); last = ""; }; serve(); requestAnimationFrame(tick);
window.__story = { range, party };
})();

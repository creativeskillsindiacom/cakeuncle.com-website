/* The story engine for how-it-works.html and corporate.html: pinned scenes that play as the page scrolls,
   the same films, wheel feel, header and menu as the home page.
   Story.scene("#id", { title, films: [names], stops: [places to rest at with reduced motion], tone(p), run(p, scene) }) */
window.Story = (() => {
"use strict";
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ramp = (x, a, b) => clamp((x - a) / (b - a)), smooth = t => t * t * (3 - 2 * t), ease = (x, a, b) => smooth(ramp(x, a, b));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement, body = document.body;
const small = Math.min(innerWidth, innerHeight) <= 820 && innerWidth <= 1100, V = "?v=2";
const HOME = !!window.__cakes;                                 // on the home page only the scenes run; its own script does the header, wheel and links
const G = { W: 0, H: 0, D: 1, pt: false, now: 0, reduced }, scenes = []; let dirty = true;

/* ---------- layout ---------- */
function layout() {
  if (HOME) { G.W = root.clientWidth; G.H = parseFloat(root.style.getPropertyValue("--H")); G.pt = root.classList.contains("pt"); G.D = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(G.W, G.H)); measure(); for (const s of scenes) { s.sized = false; s.o.size && s.o.size(s); } dirty = true; return; }
  const w = root.clientWidth, h = Math.min(innerHeight, root.clientHeight || innerHeight), port = innerWidth <= 820 || (h > innerWidth && innerWidth <= 1100);
  if (w !== G.W || !port || Math.abs(h - G.H) > 120) G.H = h;      // a phone's address bar must not make the page jump
  G.W = w; G.pt = port; root.classList.toggle("pt", port); root.style.setProperty("--H", G.H + "px");
  G.D = Math.min(devicePixelRatio || 1, 2, 2560 / Math.max(G.W, G.H)); measure();
  for (const s of scenes) { s.sized = false; s.o.size && s.o.size(s); } dirty = true;
}
const measure = () => { for (const s of scenes) { s.top = s.el.getBoundingClientRect().top + scrollY; s.h = s.el.offsetHeight; } for (const f of flow) { f.top = f.el.getBoundingClientRect().top + scrollY; f.h = f.el.offsetHeight; } };
const flow = $$("[data-rail]").map(el => ({ el, title: el.dataset.rail }));

/* ---------- films (same files and format as the home page) ---------- */
const films = {}, loading = {}, cache = new Map(), pending = new Set(), LRU = small ? 40 : 56, last1 = {}; let inUse = new Set();
const loadFilm = n => loading[n] ||= fetch(`assets/${n}${small ? "-s" : ""}.frames${V}`).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); }).then(buf => {
  const k = new DataView(buf).getUint32(0, true), { at, fps } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, k))); films[n] = { at, fps: fps || 25, buf, base: 4 + k }; dirty = true;
}).catch(e => { delete loading[n]; console.warn("Film " + n + " did not load:", e.message); });
function want(name, i) {
  const f = films[name]; if (!f || i < 0 || i >= f.at.length) return null; const id = name + ":" + i, hit = cache.get(id);
  if (hit) { cache.delete(id); cache.set(id, hit); return hit; }
  if (!pending.has(id) && pending.size < 14) { pending.add(id); const [o, n] = f.at[i];
    createImageBitmap(new Blob([new Uint8Array(f.buf, f.base + o, n)], { type: "image/webp" })).then(b => { cache.set(id, b); dirty = true; for (const [k, old] of cache) { if (cache.size <= LRU) break; if (k !== id && !inUse.has(old)) { cache.delete(k); old.close(); } } }).catch(() => {}).finally(() => pending.delete(id)); }
  return null;
}
function picture(name, t, dir = 1, loop) {
  const f = films[name]; if (!f) return null; const N = f.at.length, w = i => loop ? ((i % N) + N) % N : i, i = loop ? w(Math.round(t * f.fps)) : Math.round(clamp(t * f.fps, 0, N - 1)), A = want(name, i);
  for (let j = 1; j <= 6; j++) want(name, w(i + dir * j)); want(name, w(i - dir));
  if (A) return last1[name] = A;
  for (let j = 1; j < 13; j++) { const n = cache.get(name + ":" + w(i - j)) || cache.get(name + ":" + w(i + j)); if (n) return last1[name] = n; }
  return last1[name] && last1[name].width ? last1[name] : null;
}
/* Draw a film frame. X: place across the screen (0-1) for the film's fx; dy: shift down; sc: size. */
const frameBox = ({ X = .5, fx = .5, dy = 0, sc = 1 }) => { const w = (G.pt ? .7 * G.H * 16 / 9 : Math.max(G.W, G.H * 16 / 9)) * sc, h = w * 9 / 16; return { x: X * G.W - fx * w, y: G.H * (.5 + dy) - h / 2, w, h }; };
function put(s, name, t, cam, o = {}) {
  const img = picture(name, t, s.dir), c = s.ctx; if (!img) return; inUse.add(img); let { x, y, w, h } = frameBox(cam), D = G.D; y = Math.round(y * D) / D; h = Math.round(h * D) / D;
  c.globalAlpha = o.a ?? 1; c.drawImage(img, x, y, w, h);
  if (o.fall && y + h < G.H) c.drawImage(img, 0, img.height - 2, img.width, 1, x, y + h, w, G.H - y - h + 1);
  if (o.stretch && y > 0) c.drawImage(img, 0, 1, img.width, 1, x, 0, w, y);
  c.globalAlpha = 1;
  if (y > 1 && !o.stretch) { c.globalCompositeOperation = "destination-out"; const g = c.createLinearGradient(0, y, 0, y + h * .09); g.addColorStop(0, "#000"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(x, y - 1, w, h * .09 + 1); c.globalCompositeOperation = "source-over"; }
}
const keys = (k, s) => { let i = 1; while (i < k.length - 1 && s > k[i][0]) i++; const a = k[i - 1], b = k[i], t = ramp(s, a[0], b[0]); return a.slice(1).map((v, j) => lerp(v, b[j + 1], t)); };   // straight lines between [place, values...]
const cam = (k, s) => { let i = 1; while (i < k.length - 1 && s > k[i][0]) i++; const a = k[i - 1], b = k[i], t = ease(s, a[0], b[0]), [X, fx, dy, sc] = [1, 2, 3, 4].map(j => lerp(a[j], b[j], t)); return { X, fx, dy, sc }; };

/* Lay a flat element of w by h pixels onto four corners [[x, y] x 4] (top left, top right, bottom right, bottom left). */
function warp(el, w, h, p) {
  const [[a, b], [c, d], [e, f], [g, i]] = p, dx1 = c - e, dx2 = g - e, sx = a - c + e - g, dy1 = d - f, dy2 = i - f, sy = b - d + f - i, q = dx1 * dy2 - dx2 * dy1, u = (sx * dy2 - dx2 * sy) / q, v = (dx1 * sy - sx * dy1) / q;
  el.style.width = w + "px"; el.style.height = h + "px";
  el.style.transform = `matrix3d(${[(c - a + u * c) / w, (d - b + u * d) / w, 0, u / w, (g - a + v * g) / h, (i - b + v * i) / h, 0, v / h, 0, 0, 1, 0, a, b, 0, 1].join(",")})`;
}

/* ---------- scenes ---------- */
function scene(q, o) {
  const el = $(q); if (!el) return; const s = { el, o, st: $(".st", el), cv: $("canvas.film", el), says: $$(".say", el).map(e => [e, ...e.dataset.at.split(" ").map(Number)]), p: -9, dir: 1, title: o.title }; if (s.cv) s.ctx = s.cv.getContext("2d");
  scenes.push(s); return s;
}
function lines(s, p) {
  for (const [el, a, b = 9] of s.says) { const w = .045, i = reduced ? +(p >= a) : ease(p, a, a + w), u = b > 1.5 ? 0 : reduced ? +(p >= b) : ease(p, b - w * .8, b), v = i * (1 - u); el.style.opacity = v; el.style.visibility = v > .01 ? "visible" : "hidden"; el.style.transform = reduced ? "" : `translateY(${(1 - i) * 34 - u * 26}px)`; el.inert = v < .5; }
}

/* ---------- each frame ---------- */
const nav = $("#nav"), navR = $(".nr"), rail = $("#rail"), railB = rail.firstElementChild, railI = $("i", rail); let target = scrollY, pos = scrollY, wheeling = false, last = performance.now(), view = scrollY, lastY = -1, railT = "", timer = 0;
if (!reduced && !HOME) addEventListener("wheel", e => {
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); if (!wheeling) target = pos = scrollY; wheeling = true;
  target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), 0, root.scrollHeight - innerHeight);
}, { passive: false });
for (const ev of ["pointerdown", "touchstart", "keydown"]) addEventListener(ev, () => wheeling = false, { passive: true });
const jump = y => { wheeling = false; scrollTo({ top: y, behavior: "instant" }); };
const to = el => { const y = Math.min(root.scrollHeight - innerHeight, el.getBoundingClientRect().top + scrollY); if (reduced || Math.abs(y - scrollY) > 3 * G.H) return jump(y); pos = scrollY; target = y; wheeling = true; };

function tick(now) {
  const dt = Math.min(64, now - last); last = now; G.now = now;
  if (wheeling) { pos += (target - pos) * (1 - .9 ** (dt / 16.67)); if (Math.abs(target - pos) < .5) { pos = target; wheeling = false; } scrollTo({ top: pos, behavior: "instant" }); }
  const raw = wheeling ? pos : scrollY; view = reduced || Math.abs(raw - view) < .4 || Math.abs(raw - view) > 2 * G.H ? raw : view + (raw - view) * (1 - .65 ** (dt / 16.67));
  const moved = view !== lastY; if (moved || dirty || scenes.some(s => s.live)) {
    const again = dirty; dirty = false; inUse = new Set(); const up = view < lastY;
    for (const s of scenes) {
      const len = s.h - G.H, off = view - s.top, seen = off > -G.H && off < s.h;
      if (off > -2.2 * G.H && off < s.h) (s.o.films || []).forEach(loadFilm);
      if (!seen) { if (s.sized) { s.cv.width = s.cv.height = 0; s.sized = false; } s.p = -9; s.live = false; continue; }
      let p = off / len; if (reduced && s.o.stops) p = s.o.stops.reduce((a, v) => p >= v - .02 ? v : a, s.o.stops[0]);
      if (p === s.p && !again && !s.live) continue; s.dir = p < s.p && s.p > -5 ? -1 : 1; s.p = p; s.t0 ||= now; s.live = false;
      if (s.cv) { if (!s.sized) { s.cv.width = Math.round(G.W * G.D); s.cv.height = Math.round(G.H * G.D); s.sized = true; } s.ctx.setTransform(G.D, 0, 0, G.D, 0, 0); s.ctx.clearRect(0, 0, G.W, G.H); }
      lines(s, p); s.o.run && s.o.run(p, s, (now - s.t0) / 1000);
    }
    if (!HOME) chrome(up, moved);
  }
  lastY = view; requestAnimationFrame(tick);
}
function chrome(up, moved) {
  const at = y => scenes.find(s => view + y >= s.top && view + y < s.top + s.h), tone = (y, side) => { const s = at(y); return !!s && (s.o.tone ? s.o.tone(s.p, side) : s.el.classList.contains("lit")); };
  body.classList.toggle("dk-l", tone(34, "l")); body.classList.toggle("dk-r", tone(34, "r")); body.classList.toggle("dk-m", tone(G.H / 2, "m"));
  const s = at(30); if (moved) navR.classList.toggle("away", !up && !!s && view > .08 * G.H); nav.classList.toggle("solid", !s);
  const c = at(G.H / 2) || flow.findLast(f => view + G.H / 2 >= f.top); if (!c) return; railI.style.height = 100 * clamp((view + G.H / 2 - c.top) / c.h, .08, 1) + "%";
  if (c.title !== railT) { railT = c.title; clearTimeout(timer); railB.style.opacity = 0; timer = setTimeout(() => { railB.textContent = railT; railB.style.opacity = 1; }, 180); }
}

/* ---------- menu, links, reveals ---------- */
if (!HOME) {
const menu = $("#menu"), panel = $("#panel"), openMenu = on => { panel.hidden = !on; menu.setAttribute("aria-expanded", on); };
menu.onclick = () => openMenu(panel.hidden);
addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { openMenu(false); menu.focus(); } });
document.addEventListener("click", e => { if (!e.target.closest("#menu")) openMenu(false); const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); to($(a.hash)); });
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });

function start() {
  const go = () => { if (!HOME && location.hash && $(location.hash)) { jump($(location.hash).getBoundingClientRect().top + scrollY); view = scrollY; } };
  if (!HOME) $$(".rvp").forEach(el => io.observe(el)); layout(); go(); addEventListener("resize", layout); addEventListener("load", measure); new ResizeObserver(measure).observe(body);
  document.fonts.ready.then(() => { layout(); if (HOME) return; go(); if (!reduced) $$("[data-rv]").forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 120 + i * 85, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" })); });
  requestAnimationFrame(tick);
}
return { $, $$, G, clamp, lerp, ramp, smooth, ease, keys, cam, put, picture, frameBox, warp, scene, start, films, to, touch: () => dirty = true, inUse: i => inUse.add(i), scenes };
})();

/* Scenes used on more than one page. */
(() => {
"use strict";
const { $, $$, G, clamp, lerp, ramp, ease, picture, scene } = Story, TAU = Math.PI * 2;

/* ---------- the egg ---------- */
const reach = a => Math.hypot(.98 * Math.cos(a), .69 * Math.sin(a));            // how high its middle sits when it has turned by a
function egg(s, x, ground, unit, a, squash = 0, lift = 0) {
  const c = s.ctx, img = picture("egg", a / TAU * 32 / 25, 1, true); if (!img) return; Story.inUse(img); const y = ground - reach(a) * unit - lift, S = 4.2 * unit;
  c.save(); const k = Math.max(0, 1 - lift / (3 * unit)); c.fillStyle = `rgba(90,20,60,${.28 * k})`; c.filter = "blur(" + unit * .07 + "px)"; c.beginPath(); c.ellipse(x + unit * .12, ground, unit * .72 * (1.2 - .4 * k), unit * .12, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(x, ground - lift); c.scale(1 + squash * .5, 1 - squash); c.drawImage(img, -S / 2, y - ground + lift - S / 2, S, S); c.restore();
}
/* an egg dropped from above: how far up it is, how squashed, how tilted, t seconds in */
function landing(t, H) {
  let lift = 0, sq = 0, a = 0;
  const f = .55, h = H * .95; if (t < f) lift = h * (1 - (t / f) ** 2); else { let u = t - f, v = .42, k = .16; for (; k > .008 && u > v; u -= v, v *= .62, k *= .38); if (k > .008) lift = H * k * 4 * (u / v) * (1 - u / v); sq = .2 * Math.exp(-(t - f) * 7) * Math.cos((t - f) * 22); a = .2 * Math.exp(-(t - f) * 1.3) * Math.sin((t - f) * 7) * ramp(t, f, f + .5); }
  return { lift, sq, a };
}
Object.assign(Story, { egg, landing });

/* ---------- the cab drives through four cities ---------- */
Story.cab = () => {
if (!$("#cab")) return; const car = $("#car"), wh = $$(".wh", car); [[.2478, .7679], [.7575, .7679]].forEach(([x, y], i) => { wh[i].style.left = x * 100 + "%"; wh[i].style.top = y * 100 + "%"; });
const rnd = n => { const v = Math.sin(n * 91.7) * 4375.85; return v - Math.floor(v); }, CITY = ["Chandigarh", "Mohali", "Panchkula", "Zirakpur"];
scene("#cab", { title: "By cab", films: ["egg"], stops: [.1, .5, .9],
  run(p, s) {
    const { W, H, pt } = G, c = s.ctx, road = H * (pt ? .8 : .74), cw = car.offsetWidth, enter = ease(p, -.02, .16), leave = ramp(p, .93, 1.12) ** 2, trip = ramp(p, .02, 1) * W * (pt ? 7.4 : 4.6), cx = lerp(-cw, W * (pt ? .5 : .66) - cw / 2, enter) + leave * W * .9;
    const g = c.createLinearGradient(0, 0, 0, road); g.addColorStop(0, "#170A1C"); g.addColorStop(.5, "#43205a"); g.addColorStop(.82, "#a04a7c"); g.addColorStop(1, "#f0a08c"); c.fillStyle = g; c.fillRect(0, 0, W, road);
    c.fillStyle = "#fbf1ea"; for (let i = 0; i < 70; i++) { c.globalAlpha = .15 + rnd(i) * .5; c.fillRect(rnd(i + .3) * W, rnd(i + .7) * H * .4, 1.6, 1.6); } c.globalAlpha = 1;
    c.fillStyle = "#fde3c8"; c.beginPath(); c.arc(W * .84, H * (pt ? .42 : .17), H * .035, 0, TAU); c.fill();
    // hills, then two rows of buildings, each moving at its own speed
    c.fillStyle = "#5b2a63"; c.beginPath(); c.moveTo(0, road); for (let x = 0; x <= W + 12; x += 12) { const q = (x + trip * .05) / H; c.lineTo(x, road - H * (.13 + .05 * Math.sin(q * 3.1) + .03 * Math.sin(q * 7.3))); } c.lineTo(W, road); c.fill();
    for (const [sp, w0, h0, col, lit] of [[.16, .1, .16, "#3d1a4b", .25], [.38, .15, .2, "#2a1033", .5]]) { const u = H * w0, off = trip * sp, i0 = Math.floor(off / u) - 1; for (let i = i0; i < i0 + W / u + 3; i++) { const x = i * u - off, r = rnd(i + w0 * 50), bh = H * h0 * (.55 + r * .8), bw = u * (.72 + rnd(i + 5) * .24); c.fillStyle = col; c.fillRect(x, road - bh, bw, bh); if (r > .72) { c.beginPath(); c.moveTo(x - 3, road - bh); c.lineTo(x + bw / 2, road - bh - u * .28); c.lineTo(x + bw + 3, road - bh); c.fill(); }
      const n = 4, m = Math.floor(bh / (u * .2)) - 1; for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) if (rnd(i * 31 + a * 7 + b * 3) < lit) { c.fillStyle = rnd(i + a + b) > .3 ? "#ffd48a" : "#f7a8c4"; c.globalAlpha = .75; c.fillRect(x + bw * (.13 + a * .2), road - bh + u * (.14 + b * .2), bw * .11, u * .1); } c.globalAlpha = 1; } }
    c.fillStyle = "#1d0c24"; c.fillRect(0, road, W, H - road); c.fillStyle = "#3a1b48"; c.fillRect(0, road, W, H * .018);
    const kerb = road + H * .018, u = H * .55, l0 = Math.floor(trip / u) - 1;                                        // lamps
    for (let i = l0; i < l0 + W / u + 3; i++) { const x = i * u - trip, y = road - H * .3; c.fillStyle = "#12061a"; c.fillRect(x - 2, y, 4, H * .3); c.fillRect(x, y, H * .055, 4); const h = c.createRadialGradient(x + H * .055, y + 8, 0, x + H * .055, y + 8, H * .13); h.addColorStop(0, "rgba(255,214,140,.75)"); h.addColorStop(.14, "rgba(255,190,120,.3)"); h.addColorStop(1, "rgba(255,170,110,0)"); c.fillStyle = h; c.fillRect(x - H * .1, y - H * .13, H * .3, H * .28); c.fillStyle = "#fff0c8"; c.fillRect(x + H * .035, y + 3, H * .032, 5); }
    const fs = Math.min(H * .042, W * .05); c.font = `600 ${fs}px Jost, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";                                    // road signs, one city after another
    CITY.forEach((n, i) => { const x = W * (pt ? .9 : 1.02) + (.14 + i * .19) * W * (pt ? 7.4 : 4.6) - trip, w = c.measureText(n).width + fs * 1.8, h = fs * 2.1, y = road - H * .19; if (x < -w || x > W + w) return; c.fillStyle = "#d8cfe0"; c.fillRect(x - w * .3, y, fs * .16, road - y); c.fillRect(x + w * .3, y, fs * .16, road - y); c.fillStyle = "#1f7a4d"; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, fs * .3); c.fill(); c.strokeStyle = "#f4fbf6"; c.lineWidth = fs * .08; c.beginPath(); c.roundRect(x - w / 2 + fs * .18, y - h / 2 + fs * .18, w - fs * .36, h - fs * .36, fs * .2); c.stroke(); c.fillStyle = "#f4fbf6"; c.fillText(n, x, y + fs * .04); });
    c.fillStyle = "#f7e3d2"; const d = H * .16, y = lerp(kerb, H, .62), o = -(trip * 1.25 % (d * 2)); for (let x = o; x < W; x += d * 2) { c.beginPath(); c.roundRect(x, y, d, H * .011, 3); c.fill(); }
    egg(s, W * 1.05 + .8 * W * (pt ? 7.4 : 4.6) - trip, road + H * .012, H * .04, Math.sin(trip / 60) * .12);                                  // still hoping for a lift
    const cy = lerp(kerb, H, .36), bob = G.reduced ? 0 : Math.sin(trip / 26) * 1.6, sh = c.createRadialGradient(0, 0, 0, 0, 0, cw * .46); sh.addColorStop(0, "rgba(8,2,12,.7)"); sh.addColorStop(1, "rgba(8,2,12,0)"); c.save(); c.translate(cx + cw / 2, cy); c.scale(1, .1); c.fillStyle = sh; c.fillRect(-cw, -cw, cw * 2, cw * 2); c.restore();
    const beam = c.createLinearGradient(cx + cw * .93, 0, cx + cw * 1.5, 0); beam.addColorStop(0, "rgba(255,232,170,.4)"); beam.addColorStop(1, "rgba(255,232,170,0)"); c.fillStyle = beam; c.beginPath(); c.moveTo(cx + cw * .94, cy - cw * .17); c.lineTo(cx + cw * 1.5, cy - cw * .2); c.lineTo(cx + cw * 1.5, cy + cw * .03); c.lineTo(cx + cw * .94, cy - cw * .12); c.fill();
    car.style.transform = `translate(${cx}px,${cy - cw * 9 / 16 * .945 + bob}px)`; const turn = (trip + cx) / (cw * .082); wh.forEach(w => w.style.transform = `translateY(${-bob}px) rotate(${turn}rad)`);
  } });
};

/* ---------- the visitor's company name on cakes, boxes, tags and signs. It stays in this browser tab, so it carries over between pages ---------- */
const pen = document.createElement("canvas").getContext("2d");
Story.fit = (el, w, h) => { pen.font = "100px Castoro"; el.style.fontSize = Math.min(h, w / pen.measureText(el.textContent).width * 100) + "px"; };
Story.brand = fits => {
  const f = $("#brand"), all = $$(".brand"), set = () => { const t = f.value.trim() || "Your company"; for (const b of all) b.textContent = t; fits(); Story.touch(); };
  try { f.value = sessionStorage.getItem("company") || ""; } catch (e) {}
  f.addEventListener("input", () => { try { sessionStorage.setItem("company", f.value.trim()); } catch (e) {} set(); });
  set(); document.fonts.ready.then(set); return f;
};
})();

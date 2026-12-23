/* The Corporate story. Each scene gets p: 0 when it reaches the top of the screen, 1 when it lets go. */
(() => {
"use strict";
const { $, $$, G, clamp, lerp, ramp, smooth, ease, keys, cam, put, picture, frameBox, warp, scene, fit } = Story, TAU = Math.PI * 2;
const rnd = n => { const v = Math.sin(n * 91.7) * 4375.85; return v - Math.floor(v); };
const pop = (x, a, b) => { const t = ramp(x, a, b); return t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t); };   // springs a little past 1

/* ---------- the visitor's company name goes on the cake, the box, the tag and the shop ---------- */
function fits() { const s = $("#front .sign"); fit($("#tp .brand"), 860, 200); fit($("#bl .brand"), 800, 190); fit($("#tag .brand"), 250, 90); fit($(".brand", s), s.clientWidth * .86, s.clientHeight * .62); }
const field = Story.brand(fits);

/* ---------- twelve cupcakes land in a box ---------- */
const panes = $$("#team .pane"), cue = $("#team .cue");
scene("#team", { title: "For your team", films: ["tray"], stops: [0, .8], tone: (p, side) => p < .5 && (G.pt ? side === "m" : side === "l" || side === "m"),
  run(p, s, t) {
    if (Story.films.tray) s.f0 ||= G.now; const q = G.reduced ? 9 : s.f0 ? (G.now - s.f0) / 1000 : 0; if (q < 3.3) s.live = true;
    const e = ease(p, .28, .6), w = G.pt ? .7 * G.H * 16 / 9 : Math.max(G.W, G.H * 16 / 9), c = G.pt ? { X: .5, fx: .5, dy: .17, sc: .62 } : { X: .26, fx: .5, dy: .03, sc: .86 };
    put(s, "tray", q, { ...c, X: c.X - (G.pt ? e * 1.1 : 0), dy: c.dy - (G.pt ? 0 : e * 1.05) }, { stretch: false }); if (!Story.films.tray) s.live = true;
    panes[0].style.transform = G.pt ? `translateX(${-e * 100}%)` : `translateY(${-e * 100}%)`; panes[1].style.transform = G.pt ? `translateX(${e * 100}%)` : `translateY(${e * 100}%)`; cue.style.opacity = .85 * (1 - ramp(p, .02, .1));
  } });

/* ---------- twelve months, twelve cakes ---------- */
const leaves = $$("#cal .leaf:not(.back)"), cakes = $$("#cakes img"), TINT = ["#F9CFDC", "#CFE6F2", "#CDE8DC", "#FBE3B8", "#E3D3F0", "#FAD3C2"], planEl = $("#plan .st");
scene("#plan", { title: "Birthday plan", stops: [.02, .4, .7, .98],
  run(p) {
    const m = ramp(p, .1, .92) * 11, now = Math.min(11, Math.floor(m + .5)), W = G.W;
    leaves.forEach((el, i) => { const f = i === 11 ? 0 : ramp(m, i + .28, i + .82); el.style.transform = `rotateX(${f * f * 178}deg)`; el.style.visibility = f >= 1 || i > m + 2 ? "hidden" : "visible"; el.style.filter = f ? `brightness(${1 - Math.sin(f * Math.PI) * .07})` : ""; });
    planEl.style.setProperty("--m", TINT[now % 6]);
    cakes.forEach((el, j) => { let best = 9; for (let i = j; i < 12; i += 6) if (Math.abs(m - i) < Math.abs(best)) best = m - i; const a = Math.abs(best), x = best < 0 ? smooth(ramp(-best, .22, .72)) : -smooth(ramp(best, .3, .8)); el.style.visibility = a < .85 ? "visible" : "hidden"; const stop = best < 0 ? Math.sin(ramp(-best, 0, .3) * Math.PI) * 5 : 0; el.style.transform = x >= 0 ? `translateX(${x * W * .5}px) rotate(${G.reduced ? 0 : stop}deg)` : `translateY(${-x * G.H * .75}px)`; });
  } });

/* ---------- your name on the cake, then on the box ---------- */
const tp = $("#tp"), bl = $("#bl"), at = (el, pts, w, h) => { const W = el.offsetWidth, H = el.offsetHeight; warp($(".warp", el), w, h, pts.map(([x, y]) => [x * W, y * H])); };
scene("#logo-on", { title: "Your name on it", stops: [.1, .8], size() { at(tp, [[.3345, .142], [.6655, .142], [.6639, .3417], [.3361, .3417]], 1000, 340); at(bl, [[.2623, .268], [.6936, .1941], [.7572, .4586], [.2756, .5513]], 1000, 533); fits(); },
  run(p) {
    const a = ease(p, -.25, .06), out = ease(p, .36, .5), b = pop(p, .4, .64); tp.style.transform = `translate(${-out * G.W * .2}px,${(1 - a) * 60 + out * G.H * .9}px) rotate(${-out * 14}deg)`; tp.style.opacity = a;
    bl.style.visibility = p > .4 ? "visible" : "hidden"; bl.style.transform = `translateY(${(1 - b) * -G.H * 1.05}px) rotate(${(1 - b) * 9}deg)`; $(".brand", bl).style.opacity = ease(p, .54, .6);
  } });

/* ---------- hampers under festival lights ---------- */
const tag = $("#tag"), TAG = [[.3363, .6281], [.4444, .623], [.4408, .736], [.3337, .7434]];
function lamps(c, now, lit, y0, drop, n, rows = 2) {
  for (let r = 0; r < rows; r++) { const W = G.W, sag = drop * (1 + r * .5), f = x => y0 + r * drop * .5 + sag * (1 - (((x / W * 3 + r * .5) % 1) * 2 - 1) ** 2); c.strokeStyle = "rgba(251,241,234,.25)"; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, f(x)); c.stroke();
    for (let i = 0; i < n; i++) { const x = (i + .5) / n * W, y = f(x) + 7, k = lit * (G.reduced ? .8 : .55 + .45 * Math.sin(now / 420 + i * 2.1 + r)), col = ["255,196,110", "247,168,196", "255,232,190"][(i + r) % 3], R = G.H * .045; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(.18, `rgba(${col},${k * .45})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); } }
}
scene("#gifts", { title: "Hampers", films: ["hamper"], stops: [.1, .24, .4, .95], size: () => fits(),
  run(p, s) {
    s.live = !G.reduced; lamps(s.ctx, G.now, ease(p, -.2, .15), G.H * -.02, G.H * (G.pt ? .06 : .13), G.pt ? 12 : 27);
    const t = keys([[-.1, 0], [.02, .3], [.42, 2.2], [.62, 3.45], [.76, 4.16]], p)[0], c = G.pt ? { X: .5, fx: .5, dy: .17, sc: .74 } : { X: .73, fx: .5, dy: .07, sc: .88 }, b = frameBox(c); put(s, "hamper", t, c, { stretch: false });
    const o = ease(p, .78, .84); tag.style.opacity = o; if (o) warp(tag, 300, 190, TAG.map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]));
  } });

/* ---------- from one cupcake to a crowd ---------- */
const SPR = ["cup-pink", "cup-white", "cup-choc", "cup-blue", "brownie", "jar", "cookies", "truffles"].map(n => { const i = new Image(); i.onload = Story.touch; i.src = `assets/pages/${n}.webp`; return i; }), crowd = [];
for (let r = -11; r <= 11; r++) for (let c = -13; c <= 13; c++) { const x = c + (r & 1 ? .5 : 0), y = r * .72, d = Math.hypot(x, y * 1.15); crowd.push({ x, y, d, k: r === 0 && c === 0 ? 0 : d < 1.6 ? 1 + ((c + r * 3 + 40) % 3) : [0, 1, 2, 3, 4, 5, 6, 7][Math.floor(rnd(r * 31 + c) * 8)] }); }
crowd.sort((a, b) => a.d - b.d).forEach((o, i) => o.i = i); const draw = [...crowd].sort((a, b) => a.y - b.y || a.x - b.x);
scene("#bulk", { title: "Bulk orders", stops: [0, .4, .88],
  run(p, s) {
    const { W, H, pt } = G, c = s.ctx, r = keys([[-.3, .01], [.16, .01], [.36, 1.6], [.46, 1.8], [.86, 11], [1, 11.6]], p)[0], cell = Math.min(pt ? W * .8 : W * .4, H * .56) / (1 + r * (pt ? 1.55 : 1.5)), X = W * (pt ? .5 : .72), Y = H * (pt ? .68 : .55);
    for (const o of draw) { const a = ramp(r, o.d - .75, o.d - .1) || +(o.i === 0); if (!a) continue; const im = SPR[o.k]; if (!im.naturalWidth) continue; const z = a < 1 ? 1 - Math.exp(-5 * a) * Math.cos(8 * a) : 1, w = cell * (o.k > 3 ? .8 : .86) * z, h = Math.min(w * im.naturalHeight / im.naturalWidth, cell * 1.25 * z) , w2 = h * im.naturalWidth / im.naturalHeight, x = X + o.x * cell, y = Y + o.y * cell + cell * .5 - (1 - a) * cell * .9; if (x < -cell || x > W + cell || y < -cell || y > H + cell * 1.4) continue; c.fillStyle = "rgba(30,70,60,.2)"; c.beginPath(); c.ellipse(x, Y + o.y * cell + cell * .49, w2 * .42, cell * .07, 0, 0, TAU); c.fill(); c.drawImage(im, x - w2 / 2, y - h, w2, h); }
  } });

/* ---------- the belt ---------- */
const belt = $("#belt"), items = $$("#belt li"), pics = items.map(i => $("img", i)), run = $("#goods .run");
scene("#goods", { title: "What we bake", stops: [0, .22, .45, .68, .9],
  run(p) {
    const w = items[0].offsetWidth, x = lerp(G.W * (G.pt ? .3 : .42), G.W * (G.pt ? .5 : .56) - w * 9.5, ramp(p, -.06, .9)); belt.style.transform = `translateX(${x}px)`; run.style.backgroundPositionX = x + "px";
    items.forEach((el, i) => { const d = (x + (i + .5) * w - G.W / 2) / G.W, near = 1 - ramp(Math.abs(d), .04, G.pt ? .5 : .3); pics[i].style.transform = `scale(${.78 + smooth(near) * .32}) rotate(${G.reduced ? 0 : clamp(d, -1, 1) * -9}deg)`; el.lastElementChild.style.opacity = .45 + near * .55; });
  } });

/* ---------- the shop opens ---------- */
const shut = $("#front .shut"), goods = $$("#front .sh img"), frost = $("#frost"), fx = frost.getContext("2d"), sign = $("#front .sign .brand"), signB = $("#front .sign");
function ice() { const w = frost.width = 420, h = frost.height = 420; const g = fx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 290); g.addColorStop(0, "rgba(214,236,250,.35)"); g.addColorStop(1, "rgba(236,248,255,.95)"); fx.fillStyle = g; fx.fillRect(0, 0, w, h); fx.strokeStyle = "rgba(255,255,255,.85)"; fx.lineCap = "round";
  const arm = (x, y, a, l, d) => { if (l < 5) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; fx.lineWidth = d * .5; fx.beginPath(); fx.moveTo(x, y); fx.lineTo(X, Y); fx.stroke(); for (const s of [.35, .6, .85]) if (d > 1) for (const q of [-1, 1]) arm(x + Math.cos(a) * l * s, y + Math.sin(a) * l * s, a + q * 1.05, l * .42 * (1.1 - s * .5), d - 1); };
  for (let i = 0; i < 26; i++) { const e = i % 4, t = rnd(i) * 420, x = e === 0 ? t : e === 1 ? 420 : e === 2 ? t : 0, y = e === 0 ? 0 : e === 1 ? t : e === 2 ? 420 : t; arm(x, y, Math.atan2(210 - y, 210 - x) + (rnd(i + 9) - .5) * .9, 60 + rnd(i + 3) * 70, 3); } }
ice();
scene("#shops", { title: "Shops and cafés", stops: [.05, .28, .48, .66, .95], size: () => fits(),
  run(p, s) {
    const up = ease(p, .08, .2); shut.style.transform = `translateY(${-up * 101}%)`; goods.forEach((g, i) => { const a = pop(p, .17 + i * .012, .24 + i * .012); g.style.transform = `translateY(${(1 - a) * -60}%) scale(${.6 + a * .4})`; g.style.opacity = ramp(p, .17 + i * .012, .19 + i * .012); });
    const f = ease(p, .36, .44) * (1 - ease(p, .54, .6)); frost.style.opacity = f; $("#front .win").style.filter = f ? `saturate(${1 - f * .55}) hue-rotate(${f * -8}deg)` : "";
    const l = ease(p, .57, .64); s.live = !G.reduced && l > 0; if (l) lamps(s.ctx, G.now, l, G.H * -.02, G.H * .12, G.pt ? 12 : 27, G.pt ? 1 : 2);
    const on = ramp(p, .76, .84), k = G.reduced ? +(on > 0) : on >= 1 ? 1 : on * (Math.sin(on * 46) > -.2 ? 1 : .15); sign.style.opacity = .12 + .88 * k; sign.style.textShadow = `0 0 .12em rgba(255,255,255,${k * .8}),0 0 .5em rgba(247,110,170,${k}),0 0 1.2em rgba(247,110,170,${k * .8})`; signB.style.boxShadow = `0 0 ${3 * k}em rgba(247,110,170,${k * .55})`;
  } });

/* ---------- four steps along a ribbon ---------- */
const road = $("#road"), path = $("path", road), steps = $$("li", road), year = $$(".year u", road);
scene("#tieup", { title: "How it starts", stops: [0, .3, .6, .92],
  run(p) {
    const g = p * 3.35, k = Math.floor(clamp(g, 0, 2.99)), x = p >= .9 ? 3 : Math.min(3, k + smooth(ramp(g - k, .35, 1))); road.style.transform = `translateX(${-x * G.W}px)`; path.style.strokeDashoffset = 1 - clamp((x + .92 * ramp(p, -.2, .05)) / 4);
    steps.forEach((el, i) => { const a = i ? pop(x, i - .5, i + .02) : pop(p, -.3, .04), o = el.firstElementChild; o.style.transform = `translateY(${(1 - a) * 90}px) scale(${.55 + .45 * a}) rotate(${(1 - a) * -12}deg)`; });
    const n = x > 2.6 ? ramp(p, .86, .99) * 12 : 0; year.forEach((u, i) => u.classList.toggle("on", i < n && [0, 2, 3, 6, 7, 9, 10, 11].includes(i)));
  } });

/* ---------- the form opens WhatsApp with everything filled in ---------- */
const form = $("#co"), ok = $("#co-ok");
field.addEventListener("change", () => { if (!form.elements.company.value) form.elements.company.value = field.value.trim(); });
$("#trade").addEventListener("click", () => form.elements.need.selectedIndex = 4);
form.addEventListener("submit", ev => { ev.preventDefault(); let t = "Hi, I want a corporate or bulk order from Cake Uncle."; for (const [k, v] of new FormData(form)) t += "\n" + form.elements[k].labels[0].firstChild.textContent.trim().replace(/\?$/, "") + ": " + v; const u = "https://wa.me/918874388780?text=" + encodeURIComponent(t); $("#co-wa").href = u; open(u, "_blank", "noopener"); ok.hidden = false; });
if (field.value) form.elements.company.value = field.value;
Story.start();
})();

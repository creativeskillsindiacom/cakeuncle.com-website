/* How the cake goes home, one story for each occasion. story.js runs the scroll; this file holds the words, the light and what is drawn around the cake.
   k runs from 0 to 1 through the scene: the lid lifts at .14 to .21, slices go at .62, .70, .78 and .86. */
(() => {
"use strict";
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ramp = (x, a, b) => clamp((x - a) / (b - a)), S = (x, a, b) => { const t = ramp(x, a, b); return t * t * (3 - 2 * t); }, out = t => 1 - (1 - t) ** 3, mod = v => v - Math.floor(v);
/* the same scatter every time, so scrolling back rewinds it */
const R = (i, n) => mod(sin(i * 127.1 + n * 311.7) * 43758.5453);
const safe = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

/* ================= THE WORDS: eight lines each. n is the name ("" if long or skipped), d the other answers ================= */
/* 1 travels, 2 lid lifts, 3 and 4 the moment, 5 to 7 slices go, 8 crumbs */
const HOME = (n, mine) => n ? `${n}’s cake<br>goes home.` : mine ? "Your cake<br>goes home." : "Then it<br>goes home.";
const SCENES = {
  none: { cloth: "#A9D3C2", candles: 1, lines: (n, d, mine) => [HOME(n, mine), mine ? "Look what<br>you made." : "Everyone<br>leans in.", "Make<br>a wish.", "Don’t tell<br>anyone.", "One slice.", "One more.", "Who’s having<br>the last one?", "And then<br>it’s gone."] },
  birthday: { cloth: "#A9D3C2", candles: 1, fades: 1, lines: (n, d, mine) => [HOME(n, mine), "Everyone<br>leans in.", "Make<br>a wish.", /^\d{1,3}$/.test(d.age || "") && +d.age ? `Happy ${nth(+d.age)}${n ? `,<br>${n}.` : "<br>birthday."}` : n ? `Happy birthday,<br>${n}.` : "Happy<br>birthday.", "One slice.", "One more.", "Who’s having<br>the last one?", "And then<br>it’s gone."] },
  wedding: { cloth: "#E8CFC8", night: k => S(k, .22, .31) * (1 - S(k, .9, .97)) * .92, dim: .24, warm: 1,
    lines: (n, d, mine, full) => { const p = full.split(/\s+(?:and|&)\s+/i), two = p.length === 2 && max(...p.map(q => q.length)) < 13; return [`Off to<br>the ${d.event ? d.event.toLowerCase() : "party"}.`, "The lights<br>come on.", two ? `To ${p[0]}<br>and ${p[1]}.` : "To the<br>two of you.", "First cut,<br>together.", "One for<br>the parents.", "One for the<br>dance floor.", "One slice<br>left.", "Down to<br>the crumbs."]; } },
  kids: { cloth: "#A3CFE8", candles: 1, night: k => S(k, .2, .26) * (1 - S(k, .315, .33)), dim: .72, lit: k => S(k, .36, .38) * (1 - S(k, .49, .5)), candle: k => S(k, .33, .36) * (1 - S(k, .56, .6)), blow: [.49, .6],
    lines: (n, d, mine) => [HOME(n, mine), "Quick.<br>Everyone hide.", "Surprise!", "Biggest puff<br>you’ve got.", "Me first.", "Me next.", "Is that<br>the last one?", "Sticky hands.<br>No cake."] },
  photo: { cloth: "#CFC2E4", snap: 1, lines: (n, d, mine) => [HOME("", mine), "Everyone<br>squeeze in.", "Say<br>cheese.", "Keep<br>this one.", "Now we<br>can eat.", "One more.", "Who’s having<br>the last one?", "Still got<br>the photo."] },
  chocolate: { cloth: "#DDBE9F", torch: k => S(k, .24, .31) * (1 - S(k, .865, .875)), lines: (n, d, mine) => [HOME(n, mine), "Just checking<br>on it.", "Everyone’s<br>asleep.", "Nobody<br>will know.", "Just<br>one slice.", "Fine.<br>One more.", "It was small<br>anyway.", "What cake?"] },
  fruit: { cloth: "#D3DD9B", sun: k => S(k, .2, .33), lines: (n, d, mine) => [HOME(n, mine), "Straight out<br>to the garden.", "Find<br>some shade.", "Somebody<br>find a knife.", "One slice.", "It’s basically<br>a salad.", "Who’s having<br>the last one?", "And then<br>it’s gone."] },
};
function get(id, name, d, mine) { const s = SCENES[id] || SCENES.none; return { ...s, id: SCENES[id] ? id : "none", text: s.lines(name.length < 13 ? safe(name) : "", d, mine, safe(name)) }; }

/* ================= drawing ================= */
const PARTY = ["#F0709F", "#F6C445", "#62BFDD", "#9C6BD3", "#74C48B"];
const shade = (c, q) => { const v = parseInt(c.slice(1), 16), f = s => Math.round(clamp((v >> s & 255) * (q < 1 ? q : 1) + (q > 1 ? (255 - (v >> s & 255)) * (q - 1) : 0), 0, 255)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const at = (x, px, py, a, sx, sy, f) => { x.save(); x.translate(px, py); x.rotate(a); x.scale(sx, sy); f(); x.restore(); };
function balloon(x, px, py, r, c, sway) {
  x.strokeStyle = "rgba(42,16,51,.35)"; x.lineWidth = max(1, r * .025); x.beginPath(); x.moveTo(px, py + r * 1.2); x.bezierCurveTo(px + sway * r, py + r * 2, px - sway * r, py + r * 2.8, px + sway * r * .4, py + r * 3.8); x.stroke();
  at(x, px, py, sway * .12, 1, 1, () => {
    const g = x.createRadialGradient(-r * .32, -r * .45, r * .05, 0, 0, r * 1.25); g.addColorStop(0, shade(c, 1.6)); g.addColorStop(.35, c); g.addColorStop(1, shade(c, .62)); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, r * 1.18); x.bezierCurveTo(-r * .55, r * .95, -r, r * .4, -r, -r * .1); x.bezierCurveTo(-r, -r * 1.42, r, -r * 1.42, r, -r * .1); x.bezierCurveTo(r, r * .4, r * .55, r * .95, 0, r * 1.18); x.fill();
    x.fillStyle = shade(c, .7); x.beginPath(); x.moveTo(-r * .12, r * 1.29); x.lineTo(0, r * 1.12); x.lineTo(r * .12, r * 1.29); x.fill();
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(-r * .42, -r * .52, r * .13, r * .24, .6, 0, TAU); x.fill(); });
}
const petal = (x, r, c) => { const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, shade(c, 1.45)); g.addColorStop(1, shade(c, .86)); x.fillStyle = g; x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.1, r * .3, -r * .8, -r, -r * .1, -r * .78); x.quadraticCurveTo(0, -r * .66, r * .1, -r * .78); x.bezierCurveTo(r * .8, -r, r * 1.1, r * .3, 0, r); x.fill(); };
const leaf = (x, r, c) => { const g = x.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, shade(c, 1.2)); g.addColorStop(.5, c); g.addColorStop(.52, shade(c, .78)); g.addColorStop(1, shade(c, .9)); x.fillStyle = g; x.beginPath(); x.moveTo(0, r * 1.3); x.bezierCurveTo(-r * .95, r * .4, -r * .6, -r * .8, 0, -r * 1.3); x.bezierCurveTo(r * .6, -r * .8, r * .95, r * .4, 0, r * 1.3); x.fill(); };
const star = (x, r, c) => { const p = q => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, s = i % 2 ? q * .52 : q; x.lineTo(cos(a) * s, sin(a) * s); } x.closePath(); }; x.lineJoin = "round"; x.lineWidth = r * .24; x.strokeStyle = x.fillStyle = shade(c, .74); x.save(); x.translate(r * .05, r * .12); p(r); x.fill(); x.stroke(); x.restore(); const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, shade(c, 1.45)); g.addColorStop(1, c); x.fillStyle = x.strokeStyle = g; p(r); x.fill(); x.stroke(); };
/* thrown up from one spot, then falling: p is how far through */
function burst(x, n, p, ox, oy, W, H, f, seed = 0) {
  if (p <= 0 || p >= 1) return; const u = min(W, H * 1.4);
  for (let i = 0; i < n; i++) { const a = -PI / 2 + (R(i, 1 + seed) - .5) * 2.6, v = (.35 + R(i, 2 + seed) * .75) * u * .62, q = out(p), px = ox + cos(a) * v * q, py = oy + sin(a) * v * q + p * p * H * .75; x.globalAlpha = 1 - ramp(p, .75, 1); f(i, px, py, p); } x.globalAlpha = 1;
}
const confetti = (x, u) => (i, px, py, p) => at(x, px, py, R(i, 5) * TAU + p * (6 + R(i, 6) * 8), 1, cos(p * (18 + R(i, 7) * 22) + i), () => { x.fillStyle = PARTY[i % 5]; const w = u * (.009 + R(i, 8) * .006); x.fillRect(-w / 2, -w * .3, w, w * .6); });
/* drifting down for as long as the scene lasts */
function drift(x, n, e, k, t, W, H, speed, f) { for (let i = 0; i < n; i++) { const p = mod(R(i, 1) + k * (3 + R(i, 2) * 2) + t * speed * (.6 + R(i, 3) * .7)), px = (R(i, 4) * 1.15 - .1) * W + sin(p * 7 + i) * W * .035, py = -H * .06 + p * H * 1.12; x.globalAlpha = e * min(1, p * 9, (1 - p) * 6); f(i, px, py, p); } x.globalAlpha = 1; }
/* a line hung between two points, and what hangs from it */
function hung(x, x0, y0, x1, y1, sag, n, f) { const P = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + sag * 4 * q * (1 - q)]; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(...P(i / 40)); x.stroke(); for (let i = 0; i < n; i++) { const q = (i + .5) / n, a = P(q - .01), b = P(q + .01); f(i, ...P(q), Math.atan2(b[1] - a[1], b[0] - a[0])); } }

/* b is behind the box, f in front. box: centre of the cake top and its width; top: just under the menu bar */
const DRAW = {
  birthday(b, f, k, t, W, H, box, top, still) {
    const u = min(W, H * 1.4), down = out(ramp(k, .13, .2)), flag = u * .034; b.strokeStyle = "#fff"; b.lineWidth = 2; b.save(); b.globalAlpha = down; b.translate(0, (down - 1) * H * (W < H ? .05 : .25));
    for (const [x0, x1] of [[-.02, .5], [.5, 1.02]]) hung(b, W * x0, top, W * x1, top, H * .055, W < 700 ? 7 : 12, (i, px, py, a) => at(b, px, py, a + (still ? 0 : sin(t * 1.6 + i) * .05), 1, 1, () => { b.fillStyle = PARTY[(i + (x0 > 0 ? 2 : 0)) % 5]; b.beginPath(); b.moveTo(-flag * .62, 0); b.lineTo(flag * .62, 0); b.lineTo(0, flag * 1.5); b.fill(); })); b.restore();
    const n = W < 700 ? 6 : 9; for (let i = 0; i < n; i++) { const rise = out(ramp(k, .15 + R(i, 1) * .06, .34 + R(i, 2) * .12)), x = W < 700 ? (i + .5) / n : .38 + (i + R(i, 3) * .5) / n * .6, away = ramp(k, .84, .98) ** 2; if (rise > 0) balloon(b, x * W + (still ? 0 : sin(t * .7 + i * 2) * u * .008), max(H * (1.25 - rise * (.84 + R(i, 4) * .24)), W < H ? top + u * .05 + R(i, 4) * H * .04 : 0) - away * H * 1.3 + (still ? 0 : sin(t * .9 + i) * u * .008), u * (.044 + R(i, 5) * .018), PARTY[i % 5], still ? .1 : sin(t * .7 + i) * .3); }
    if (!still) burst(f, 110, ramp(k, .485, .615), box.x, box.y, W, H, confetti(f, u));
  },
  kids(b, f, k, t, W, H, box, top, still) {
    const u = min(W, H * 1.4); if (!still) { burst(f, 150, ramp(k, .318, .47), box.x, box.y, W, H, confetti(f, u), 3); burst(f, 16, ramp(k, .318, .5), box.x, box.y, W, H, (i, px, py, p) => at(f, px, py, p * 5 * (i % 2 ? 1 : -1) + i, 1, 1, () => star(f, u * (.016 + R(i, 9) * .014), PARTY[i % 5])), 7); }
    const e = S(k, .33, .38) * (1 - S(k, .95, 1)); b.globalAlpha = e; if (W < H) { b.strokeStyle = "#fff"; b.lineWidth = 2; b.beginPath(); b.moveTo(0, top); b.lineTo(W, top); b.stroke(); } for (let i = 0; i < 13; i++) { const px = (W < 700 ? .04 + (i + R(i, 11) * .6) / 13 * .94 : .3 + (i + R(i, 11) * .6) / 13 * .69) * W, py = top + H * (.03 + R(i, 12) * (W < 700 ? .05 : .15)); b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 1.5; b.beginPath(); b.moveTo(px, W < H ? top : 0); b.lineTo(px, py); b.stroke(); at(b, px, py + (1 - e) * -H * .4, (still ? 0 : sin(t * 1.2 + i * 1.7) * .22), 1, 1, () => star(b, u * (.017 + R(i, 13) * .015), PARTY[(i * 2) % 5])); } b.globalAlpha = 1;
  },
  wedding(b, f, k, t, W, H, box, top, still) {
    const u = min(W, H * 1.4), on = S(k, .2, .29), e = 1 - S(k, .93, 1); b.globalAlpha = on * e; b.strokeStyle = "rgba(60,35,50,.8)"; b.lineWidth = 1.5;
    const rows = W < 700 ? [[-.05, 0, 1.05, .02, .045, 9]] : [[-.05, 0, .55, .02, .1, 11], [.45, .01, 1.05, .05, .13, 12], [.2, 0, 1.05, -.01, .06, 13]];
    rows.forEach(([x0, y0, x1, y1, s, n], r) => hung(b, x0 * W, top + y0 * H, x1 * W, top + y1 * H, s * H, n, (i, px, py) => { const lit = clamp((ramp(k, .22, .31) * 1.4 - i / n * .4) * 2.5) * (still ? 1 : .86 + .14 * sin(t * 2.2 + i * 2.4 + r)), q = u * .0062, g = b.createRadialGradient(px, py + q, 0, px, py + q, q * 8); g.addColorStop(0, `rgba(255,205,120,${.75 * lit})`); g.addColorStop(.25, `rgba(255,170,80,${.28 * lit})`); g.addColorStop(1, "rgba(255,150,60,0)"); b.fillStyle = g; b.fillRect(px - q * 8, py - q * 7, q * 16, q * 16); b.fillStyle = lit > .3 ? "#FFF1CF" : "#C9B7A4"; b.beginPath(); b.ellipse(px, py + q * 1.3, q, q * 1.35, 0, 0, TAU); b.fill(); })); b.globalAlpha = 1;
    if (!still) drift(f, W < 700 ? 20 : 38, S(k, .32, .4) * (1 - S(k, .94, 1)), k, t, W, H, .035, (i, px, py, p) => at(f, px, py, p * 9 + i, 1, .35 + .65 * abs(sin(p * 14 + i)), () => petal(f, u * (.009 + R(i, 6) * .007), ["#E79AAE", "#F6D9D5", "#C7405F", "#FFF1EA"][i % 4])));
  },
  fruit(b, f, k, t, W, H, box, top, still) {
    const u = min(W, H * 1.4), e = S(k, .2, .34) * (1 - S(k, .95, 1)), g = b.createRadialGradient(W * .96, top, 0, W * .96, top, W * .75); g.addColorStop(0, `rgba(255,247,190,${.95 * e})`); g.addColorStop(.35, `rgba(255,236,140,${.4 * e})`); g.addColorStop(1, "rgba(255,236,140,0)"); b.fillStyle = g; b.fillRect(0, 0, W, H);
    /* a branch leans in, and its shade falls on the table */
    const sway = still ? 0 : sin(t * .8) * .02, inn = out(ramp(k, .2, .36)), leaves = (x, sh) => { for (let i = 0; i < 46; i++) { const q = R(i, 1), a = 2.62 + (R(i, 2) - .5) * .9 + sway * (1 + q), d = u * (.03 + q * .42); at(x, W * 1.03 + cos(a) * d, top - H * .02 + sin(a) * d * .72 + (sh ? H * .27 : 0) - (sh ? 0 : (1 - inn) * H * .5), R(i, 3) * TAU + (still ? 0 : sin(t * 1.3 + i) * .12), 1, 1, () => sh ? (x.beginPath(), x.ellipse(0, 0, u * .014, u * .034, 0, 0, TAU), x.fill()) : leaf(x, u * (.018 + R(i, 4) * .014), ["#6FA544", "#8BBB4C", "#548B3A"][i % 3])); } };
    f.fillStyle = `rgba(52,84,30,${.17 * inn * e})`; f.save(); f.translate(-W * .12, H * .1); leaves(f, 1); f.restore(); if (inn > 0 && e > 0) { f.globalAlpha = e; f.strokeStyle = "#7A5636"; f.lineCap = "round"; for (const [a, l, w] of [[2.62, .4, .009], [2.35, .27, .006], [2.95, .3, .006]]) { const px = W * 1.03, py = top - H * .02 - (1 - inn) * H * .5, q = a + sway; f.lineWidth = u * w; f.beginPath(); f.moveTo(px, py); f.quadraticCurveTo(px + cos(q + .15) * u * l * .5, py + sin(q + .15) * u * l * .36, px + cos(q) * u * l, py + sin(q) * u * l * .72); f.stroke(); } leaves(f, 0); f.globalAlpha = 1; }
    if (!still) drift(f, 9, S(k, .3, .4) * (1 - S(k, .94, 1)), k * .6, t, W, H, .03, (i, px, py, p) => at(f, px, py, p * 6 + i, 1, .4 + .6 * abs(cos(p * 9 + i)), () => leaf(f, u * .013, ["#8BBB4C", "#B9C65A", "#6FA544"][i % 3])));
    /* a butterfly comes to look, and leaves when the knife comes out */
    const c = out(ramp(k, .32, .45)), go = ramp(k, .58, .68), bx = W * (1 - c) * .4 - go * go * W * .4, by = -(1 - c) * H * .34 - go * H * .5 + (still ? 0 : sin(t * 2 + k * 60) * u * .006 * (1 - c + go * 3)), flap = still ? .7 : c > .98 && !go ? .45 + .4 * abs(sin(t * 1.6)) : .2 + .8 * abs(sin(t * 11));
    if (c > 0 && go < 1) at(f, box.x - box.w * .13 + bx, box.y - box.w * .07 + by, -.35 + go * -.4, u * .00125, u * .00125, () => { for (const s of [-1, 1]) at(f, 0, 0, 0, s * flap, 1, () => { f.fillStyle = "#F08A2C"; f.beginPath(); f.moveTo(0, 0); f.bezierCurveTo(8, -30, 40, -30, 34, -8); f.bezierCurveTo(30, 4, 12, 6, 0, 2); f.fill(); f.fillStyle = "#F6B544"; f.beginPath(); f.moveTo(0, 2); f.bezierCurveTo(16, 4, 30, 12, 22, 24); f.bezierCurveTo(14, 32, 4, 18, 0, 8); f.fill(); f.fillStyle = "#4A2320"; f.beginPath(); f.arc(28, -15, 3.4, 0, TAU); f.arc(19, 18, 2.4, 0, TAU); f.fill(); }); f.fillStyle = "#3A1B1E"; f.beginPath(); f.ellipse(0, 2, 2.4, 13, 0, 0, TAU); f.fill(); f.strokeStyle = "#3A1B1E"; f.lineWidth = 1.2; f.beginPath(); f.moveTo(0, -9); f.quadraticCurveTo(-3, -18, -8, -21); f.moveTo(0, -9); f.quadraticCurveTo(3, -18, 8, -21); f.stroke(); });
  },
};
window.__scenes = { get, draw: DRAW };
})();

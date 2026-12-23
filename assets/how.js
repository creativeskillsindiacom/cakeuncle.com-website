/* The How it works story. Each scene gets p: 0 when it reaches the top of the screen, 1 when it lets go. */
(() => {
"use strict";
const { egg, $, $$, G, clamp, lerp, ramp, smooth, ease, keys, cam, put, picture, frameBox, scene } = Story, TAU = Math.PI * 2;

const panes = $$("#egg .pane"), cue = $("#egg .cue");
scene("#egg", { title: "Not one egg", films: ["egg", "chocolate-1"], stops: [0, .8], tone: (p, side) => p < .5 && (side === "l" || side === "m") && !G.pt || (p < .5 && G.pt && side === "m"),
  run(p, s, t) {
    const { W, H, pt } = G, unit = (pt ? .13 : .2) * H, gr = H * (pt ? .86 : .76), x0 = W * (pt ? .5 : .27); let lift = 0, sq = 0, a = 0;
    if (!G.reduced && t < 3.2) { s.live = true; ({ lift, sq, a } = Story.landing(t, H)); }
    const go = ramp(p, .04, .5), r = go * go * (pt ? 5.2 : 7.4); a -= r; egg(s, x0 - r * unit * .84 + (0), gr, unit, a, sq, lift);     // it gives up and rolls away
    const e = ease(p, .34, .62); panes[0].style.transform = pt ? `translateX(${-e * 100}%)` : `translateY(${-e * 100}%)`; panes[1].style.transform = pt ? `translateX(${e * 100}%)` : `translateY(${e * 100}%)`; cue.style.opacity = .85 * (1 - ramp(p, .02, .1));
  } });

/* ---------- from scratch: layers fall, cream is piped, the cake opens ---------- */
const LAB = [[.606, .092], [.623, .224], [.612, .561]], labs = $$("#labs .lab");
const cS = { land: [[0, .67, .5, -.05, 1.18], [.66, .67, .5, -.05, 1.18], [.8, .66, .5, .02, .95], [1, .66, .5, .02, .95]], port: [[0, .5, .5, .13, 1.05], [.66, .5, .5, .13, 1.05], [.8, .36, .5, .14, .72], [1, .36, .5, .14, .72]] };
scene("#scratch", { title: "From scratch", films: ["chocolate-1", "chocolate-2", "strawberry-1"], stops: [.05, .3, .6, .95],
  run(p, s) {
    const c = cam(G.pt ? cS.port : cS.land, p); if (p < .42) put(s, "chocolate-1", keys([[-.4, 0], [0, .5], [.12, 1.1], [.4, 4.2]], p)[0], c, { a: ramp(p, -.3, -.1) }); else { const t = keys([[.42, 0], [.62, 2], [.68, 2.2], [.84, 4.2]], p)[0]; put(s, "chocolate-2", t, c, { stretch: true }); }
    const o = ease(p, .82, .88), b = frameBox(c), end = G.pt ? .66 * G.W : b.x + .685 * b.w;
    labs.forEach((el, i) => { const x = b.x + LAB[i][0] * b.w + 8; el.style.cssText = `left:${x}px;top:${b.y + LAB[i][1] * b.h}px;opacity:${o}`; el.firstChild.style.width = Math.max(14, end - x) + "px"; });
  } });

/* ---------- a strawberry melts ---------- */
const cF = { land: [[0, .27, .369, 0, 1], [.34, .4, .4, 0, 1], [.45, .44, .5, 0, 1], [1, .5, .5, 0, 1]], port: [[0, .5, .369, .17, .9], [.07, .5, .369, .13, .95], [.17, .7, .4, 0, 1.44], [.3, .8, .48, 0, 1.44], [.45, .76, .5, 0, 1.44], [.58, .7, .5, 0, 1.4], [.68, .5, .5, .05, 1], [1, .5, .5, .05, 1]] };
const word = $("#fruit .giant");
scene("#fruit", { title: "Real fruit", films: ["strawberry-1", "chocolate-3"], stops: [0, .5, .85],
  run(p, s) { const t = keys([[0, 0], [.06, 1], [.14, 1.85], [.34, 2.4], [.45, 3], [.58, 3.62], [.63, 3.75], [1, 6.12]], p)[0]; put(s, "strawberry-1", t, cam(G.pt ? cF.port : cF.land, p), { fall: t > .9 && t < 2.6, stretch: t >= 2.75 }); word.style.opacity = ease(p, .6, .7); word.style.transform = `translateY(${(1 - ease(p, .6, .75)) * 40}px)`; } });

/* ---------- the pour ---------- */
const cC = { land: [[0, .67, .5, .02, .95], [.24, .52, .5, -.03, 1.12], [.62, .52, .5, -.03, 1.12], [.74, .67, .5, -.03, 1.15], [1, .67, .5, -.03, 1.15]], port: [[0, .5, .5, .14, .74], [.24, .5, .5, 0, 1.02], [.62, .5, .5, 0, 1.02], [.74, .5, .5, .13, 1.05], [1, .5, .5, .13, 1.05]] }, vh = $("#choc .giant");
scene("#choc", { title: "The chocolate", films: ["chocolate-3"], stops: [0, .45, .85],
  run(p, s) { put(s, "chocolate-3", keys([[-.2, 0], [0, .1], [.22, .95], [.68, 2.75], [.8, 3.3]], p)[0], cam(G.pt ? cC.port : cC.land, p), { stretch: true, a: ramp(p, -.25, -.05) }); vh.style.opacity = ease(p, .22, .32) * (1 - ease(p, .66, .74)); vh.style.transform = `translateY(${(1 - ease(p, .22, .36)) * 40}px)`; } });

/* ---------- into the box ---------- */
const pk = $("#pk"), ck = $(".ck", pk), bx = $(".bx", pk), [lid, rh, rv, bw] = $$(".bx img", pk);
scene("#pickup", { title: "Pick up", stops: [.02, .6],
  run(p) {
    const H = G.H, f = ramp(p, .03, .16), q = Math.max(0, p - .16), hit = f >= 1 ? Math.exp(-q * 60) * Math.cos(q * 160) * .05 : 0; bx.style.transform = `translateY(${-(1 - f * f) * H * 1.15}px)`; bx.style.visibility = f > 0 ? "visible" : "hidden"; ck.style.visibility = f >= .985 ? "hidden" : "visible";
    rh.style.clipPath = `inset(0 ${100 - ease(p, .18, .24) * 100}% 0 0)`; rv.style.clipPath = `inset(${100 - ease(p, .22, .28) * 100}% 0 0 0)`; const b = ramp(p, .27, .32), z = b >= 1 ? Math.exp(-(p - .32) * 50) * Math.cos((p - .32) * 150) * .12 : 0; bw.style.opacity = +(b > 0); bw.style.transform = `translateY(${-(1 - b * b) * H * .5}px) scale(${1 + z})`;
    const out = ease(p, .84, 1), swing = Math.sin(ramp(p, .36, .8) * TAU * 1.5) * 2.2 * (1 - out); pk.style.transformOrigin = "50% 85%"; pk.style.transform = `translate(${out * G.W * .75}px,${-Math.abs(Math.sin(out * Math.PI * 3)) * H * .07}px) rotate(${G.reduced ? 0 : swing + out * 7}deg) scale(${1 + hit},${1 - hit})`;
  } });

Story.cab();

/* ---------- the bill prints ---------- */
const bill = $("#bill"), paper = $(".paper", bill), slip = $(".in", bill), stamp = $("em", bill);
scene("#pay", { title: "Paying", stops: [.12, .4, .62, .95], size: s => s.full = 0,
  run(p, s) {
    s.full ||= slip.offsetHeight; const f = keys([[-.06, .02], [.14, .5], [.24, .5], [.32, .635], [.5, .635], [.56, .72], [.72, .72], [.86, 1]], p)[0], j = G.reduced ? 0 : Math.sin(p * 900) * .6 * (f % 1 && p < .86 ? 1 : 0), pad = parseFloat(getComputedStyle(paper).paddingBottom);
    paper.style.height = s.full * f + pad * ramp(f, .97, 1) + "px"; slip.style.transform = `translateY(${(f - 1) * s.full}px)`; bill.style.transform = `translateX(${j}px)`;
    const k = ramp(p, .5, .55); stamp.style.opacity = +(k > 0); stamp.style.transform = `rotate(-11deg) scale(${lerp(1.5, 1, k * k)})`;
  } });
Story.start();
})();

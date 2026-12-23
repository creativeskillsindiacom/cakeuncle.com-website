/* The home page's three connecting chapters. Scenes and drawing come from page.js; each one ends with a way into the full story. */
(() => {
"use strict";
const { $, $$, G, lerp, ramp, ease, keys, put, warp, scene, egg, fit } = Story;
const pop = (x, a, b) => { const t = ramp(x, a, b); return t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t); };

/* ---------- not one egg: it drops in, rolls away, and what we do use lands on the cloth ---------- */
const panes = $$("#inside .pane"), trays = $$("#trays li"); let dropAt = 0;
scene("#inside", { title: "What goes in", films: ["egg"], stops: [0, .75],
  run(p, s) {
    const { W, H, pt } = G, unit = (pt ? .13 : .2) * H, gr = H * (pt ? .86 : .78), x0 = W * (pt ? .5 : .27); let lift = 0, sq = 0, a = 0;
    if (p < -.3) { dropAt = 0; if (!G.reduced) lift = H * 2; } else { dropAt ||= G.now; const t = (G.now - dropAt) / 1000; if (!G.reduced && t < 3.2) { s.live = true; ({ lift, sq, a } = Story.landing(t, H)); } }
    const go = ramp(p, .1, .42), r = go * go * (pt ? 5.2 : 7.4); if (go < 1) egg(s, x0 - r * unit * .84, gr, unit, a - r, sq, lift);
    const e = ease(p, .28, .46); panes[0].style.transform = pt ? `translateX(${-e * 100}%)` : `translateY(${-e * 100}%)`; panes[1].style.transform = pt ? `translateX(${e * 100}%)` : `translateY(${e * 100}%)`; panes.forEach(x => x.style.visibility = e >= 1 ? "hidden" : "visible");
    trays.forEach((el, i) => { const q = pop(p, .46 + i * .055, .6 + i * .055); el.style.opacity = ramp(p, .46 + i * .055, .48 + i * .055); el.style.transform = `translateY(${(1 - q) * -H * .5}px) rotate(${(1 - q) * (i % 2 ? 10 : -10)}deg)`; });
    const peek = G.reduced || pt ? 0 : ease(p, .84, .93) * (1 - ease(p, .97, 1.08)); if (peek) egg(s, lerp(-.06, .05, peek) * W, H * .95, H * .055, peek * 5.4 - 5.4);   // it still wants in
  } });

Story.cab();

/* ---------- a box for the office, with the visitor's company on it ---------- */
const bl = $("#office .shot"), fits = () => fit($("#office .brand"), 800, 190), LID = [[.2623, .268], [.6936, .1941], [.7572, .4586], [.2756, .5513]];
scene("#office", { title: "For your team", films: ["tray"], stops: [.1, .45, .95], size() { const w = bl.offsetWidth, h = bl.offsetHeight; warp($(".warp", bl), 1000, 533, LID.map(([x, y]) => [x * w, y * h])); },
  run(p, s) {
    const out = ease(p, .56, .7), b = pop(p, .6, .8), c = G.pt ? { X: .5, fx: .5, dy: .19, sc: .66 } : { X: .69, fx: .5, dy: .04, sc: .84 };
    put(s, "tray", keys([[-.15, 0], [.42, 3.16]], p)[0], { ...c, X: c.X - out * .1, dy: c.dy + out * 1.1 }, { a: ramp(p, -.4, -.15) });
    bl.style.visibility = p > .6 ? "visible" : "hidden"; bl.style.transform = `translateY(${(1 - b) * -G.H * 1.05}px) rotate(${(1 - b) * 9}deg)`; $(".brand", bl).style.opacity = ease(p, .7, .76);
  } });
Story.brand(fits); Story.start();
})();

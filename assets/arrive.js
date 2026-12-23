/* The opening film. The scroll is the clock: A is where the slider begins, everything here happens before it.
   Frames come from intro.frames (wide) or intro-s.frames (upright), and play as soon as they arrive. */
window.__arrive = (() => {
"use strict";
const V = "?v=1", $ = q => document.querySelector(q), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (x, a, b) => clamp((x - a) / (b - a)), ease = t => t * t * (3 - 2 * t);
const sec = $("#arrive"), root = document.documentElement, a = $("#ar-a"), b = $("#ar-b"), ar = $("#ar"), skip = $("#skip"), says = [...document.querySelectorAll(".ar-t")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* [share of the film scrolled, film frame]: slow over the roofs, a pause at the shop front, slow again inside the cake */
const MAP = [[0, 0], [.1, 14], [.3, 58], [.44, 90], [.53, 113], [.6, 118], [.74, 146], [.86, 163], [1, 179]];
/* when each line comes in and leaves, in film share */
const SAY = [[-1, .13], [.25, .41], [.5, .64], [.71, .81], [.865, .97]];
const PART = .9, WIDE = innerWidth > innerHeight * .82;
let A = 0, H = 1, W = 1, on = !reduced, at = null, buf = null, base = 0, got = 0, last = -1, drawn = null, part = -1, asked = false, D = 1, fails = 0;
const live = new Map(), busy = new Set();
const off = () => { on = false; root.classList.add("noarrive"); live.forEach(v => v.close()); live.clear(); A = 0; };
if (!on) { root.classList.add("noarrive"); }

async function load() {
  if (asked || !on) return; asked = true;
  try {
    const r = await fetch(`assets/intro${WIDE ? "" : "-s"}.frames${V}`); if (!r.ok) throw Error("HTTP " + r.status);
    const rd = r.body.getReader(); let size = 0, bits = [];
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; got += value.length;
      if (!buf) { bits.push(value); if (got < 4) continue; const j = new Uint8Array(got); let o = 0; for (const x of bits) { j.set(x, o); o += x.length; } const n = new DataView(j.buffer).getUint32(0, true); if (got < 4 + n) continue; at = JSON.parse(new TextDecoder().decode(j.subarray(4, 4 + n))).at; base = 4 + n; const e = at[at.length - 1]; size = base + e[0] + e[1]; buf = new Uint8Array(size); buf.set(j); bits = null; }
      else buf.set(value, got - value.length);
      last = -1;
    }
  } catch (e) { console.warn("The opening film did not load:", e.message); asked = false; if (++fails < 3) setTimeout(load, 2500); at = at || null; got = 0; buf = null; live.forEach(v => v.close()); live.clear(); }
}
const ready = i => at && i >= 0 && i < at.length && base + at[i][0] + at[i][1] <= got;
function want(i) {
  if (live.has(i) || busy.has(i) || busy.size > 7 || !ready(i)) return; busy.add(i); const [o, n] = at[i];
  createImageBitmap(new Blob([buf.subarray(base + o, base + o + n)], { type: "image/webp" })).then(m => { if (!on) return m.close(); live.set(i, m); last = -1; if (live.size > 34) for (const k of [...live.keys()].sort((x, y) => Math.abs(y - now) - Math.abs(x - now)).slice(0, live.size - 34)) { live.get(k).close(); live.delete(k); } }).catch(() => {}).finally(() => busy.delete(i));
}
let now = 0; const poster = new Image(); if (on) { poster.onload = () => last = -1; poster.src = `assets/intro${WIDE ? "" : "-s"}.webp`; }
function draw(i, dir) {
  now = i; want(i); for (let j = 1; j <= 9; j++) want(i + j * dir); want(i - dir); want(i - 2 * dir);
  let m = live.get(i); for (let j = 1; !m && j < 180; j++) m = live.get(i - j) || live.get(i + j); if (!m) m = poster.complete && poster.naturalWidth ? poster : null;
  if (!m || m === drawn && last === i) return; drawn = m; last = i;
  const w = m.naturalWidth || m.width, h = m.naturalHeight || m.height, s = Math.max(W / w, H / h); for (const c of [a, b]) { const g = c.getContext("2d"); g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(m, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s); }
}
function layout(w, h) { W = w; H = h; if (!on) return A = 0; D = Math.min(devicePixelRatio || 1, 1.5, 1920 / Math.max(w, h)); for (const c of [a, b]) { c.width = Math.round(w * D); c.height = Math.round(h * D); } drawn = null; last = -1; part = -1; A = sec.offsetTop + sec.offsetHeight - H; return A; }
let f = 0, seen = null;
function tick(y, dt) {        // y: how far the page is scrolled. Returns true while the film covers the slider
  if (!on) return false; const s = (y - A) / H; if (s >= .02) { if (seen !== false) { seen = false; ar.style.visibility = "hidden"; skip.tabIndex = -1; } return false; }
  if (seen !== true) { seen = true; ar.style.visibility = ""; skip.tabIndex = 0; last = -1; } load();
  const p = ramp(y, 0, A - PART * H); let i = 1; while (i < MAP.length - 1 && p > MAP[i][0]) i++; const g = MAP[i - 1][1] + (MAP[i][1] - MAP[i - 1][1]) * ramp(p, MAP[i - 1][0], MAP[i][0]), was = f;
  f = Math.abs(g - f) > 60 || Math.abs(g - f) < .05 ? g : f + (g - f) * (1 - .78 ** (dt / 16.67)); draw(Math.round(f), g < was ? -1 : 1);
  const q = clamp((y - (A - PART * H)) / (PART * H * .96)), e = q * q * (3 - 2 * q); if (e !== part) { part = e; const pt = root.classList.contains("pt"), ax = pt ? "X" : "Y"; a.style.transform = e ? `translate${ax}(${-e * 101}%)` : ""; b.style.transform = e ? `translate${ax}(${e * 101}%)` : ""; }
  let most = 0; says.forEach((el, n) => { const [t0, t1] = SAY[n], x = ease(ramp(p, t0, t0 + .035)) * (1 - ease(ramp(p, t1 - .03, t1))); most = Math.max(most, x); el.style.opacity = x; el.style.visibility = x > .01 ? "visible" : "hidden"; el.style.transform = x < 1 ? `translateY(${(p < (t0 + t1) / 2 ? 1 - x : x - 1) * 22}px)` : ""; });
  ar.style.setProperty("--sh", (most * (1 - e)).toFixed(3)); ar.style.setProperty("--top", (1 - ramp(q, 0, .3)).toFixed(3)); skip.style.opacity = 1 - ramp(q, 0, .2); skip.style.visibility = q > .2 ? "hidden" : "";
  return q < .8;
}
return { layout, tick, get A() { return A; }, get on() { return on; }, get state() { return { frame: now, held: live.size, got, all: buf && got >= buf.length }; }, off };
})();

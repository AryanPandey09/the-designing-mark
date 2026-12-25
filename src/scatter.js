/* ==========================================================================
   05 · Approach — one set of loose letters, three moments:
     1. they gather into "Every brand begins in pieces."
     2. the same letters rearrange into "We gather them into one clear mark."
     3. every last piece is pulled into the logo, which opens its eye and
        follows the visitor around.
   Scrolling tells the story. The visitor can break it at any time: letters
   lean away from the cursor, a click sends a shockwave through them, and any
   letter can be picked up and thrown. Springs always bring them home.
   One render loop drives everything (transform + opacity only).
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const $ = (s, c = document) => c.querySelector(s);
const clamp01 = gsap.utils.clamp(0, 1);
const lerp = (a, b, t) => a + (b - a) * t;

/* seeded random: the scatter is composed once and looks the same every visit */
const seeded = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const HINT = "Click to break it";

/* the story, as shares of the scroll */
const T = {
  gather: [0, 0.14], gatherSpan: 0.18,   // letters → sentence one (done .32)
  morph: [0.40, 0.48], morphSpan: 0.18,  // sentence one → sentence two (done .66)
  pull: [0.76, 0.81], pullSpan: 0.11,    // everything → the logo (done .92)
  mark: [0.86, 0.95],
};

export function Scatter({ reduce, fine, clearCursor }) {
  const section = $("[data-scatter]");
  if (!section || reduce) return; // reduced motion: the text simply reads

  const stage = $("[data-scatter-stage]", section);
  const lineA = $("[data-scatter-a]", section);
  const lineB = $("[data-scatter-b]", section);
  const dot = $("[data-scatter-dot]", section);
  const dotSlot = $("[data-scatter-dot-slot]", section);
  const mark = $("[data-scatter-mark]", section);
  const lid = $("[data-scatter-lid]", section);
  const pupil = $("[data-scatter-pupil]", section);
  const outro = [...section.querySelectorAll("[data-scatter-outro] .line > span")];

  /* split into unbreakable words → letters; the dot stays glued to the last word */
  const split = (el, tail) => {
    const words = el.textContent.trim().split(/\s+/);
    const chars = [];
    el.textContent = "";
    words.forEach((word, w) => {
      const box = document.createElement("span");
      box.className = "scatter__word";
      for (const c of word) {
        const s = document.createElement("span");
        s.className = "scatter__char";
        s.textContent = c;
        box.append(s);
        chars.push(s);
      }
      if (w === words.length - 1) box.append(tail);
      el.append(box, " ");
    });
    return chars;
  };
  const charsA = split(lineA, dot);
  const charsB = split(lineB, dotSlot);
  section.classList.add("is-live");

  /* letters both sentences share travel from one to the other; their second
     home is an invisible slot. What is left over floats around the text. */
  const rnd = seeded(27);
  const free = [...charsB];
  const items = charsA.map((el) => {
    const i = free.findIndex((s) => s.textContent === el.textContent);
    const slot = i < 0 ? null : free.splice(i, 1)[0];
    if (slot) slot.style.visibility = "hidden";
    return { el, a: el, b: slot };
  });
  items.push(...free.map((el) => ({ el, a: null, b: el })));
  items.push({ el: dot, a: dot, b: dotSlot, isDot: true });

  const n = items.length;
  const orderIn = (list, el) => Math.max(0, list.indexOf(el)) / list.length;
  items.forEach((it) => {
    const depth = rnd(); // 0 = far away, 1 = close
    Object.assign(it, {
      depth,
      dA: it.isDot ? T.gather[1] : lerp(T.gather[0], T.gather[1], clamp01(orderIn(charsA, it.a) * 0.8 + rnd() * 0.2)),
      dB: it.isDot ? T.morph[1] : lerp(T.morph[0], T.morph[1], clamp01((it.b ? orderIn(charsB, it.b) : rnd()) * 0.8 + rnd() * 0.2)),
      dC: it.isDot ? T.pull[1] : lerp(T.pull[0], T.pull[1], rnd()),
      rot: it.isDot ? 0 : (rnd() - 0.5) * 260,
      scale: it.isDot ? 1.5 : 0.42 + depth * depth * 1.4,
      alpha: it.isDot ? 1 : 0.14 + depth * 0.5,
      phase: rnd() * Math.PI * 2, speed: 0.35 + rnd() * 0.45,
      j: [rnd(), rnd(), rnd(), rnd()], side: rnd() < 0.5 ? -1 : 1,
      ox: 0, oy: 0, vx: 0, vy: 0, r: 0, vr: 0, // the visitor's push, on a spring
    });
  });

  /* one letter per cell of a shuffled grid → even spread, no clumps or holes */
  const shuffled = () => {
    const o = items.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  };
  const cells = shuffled(), cells2 = shuffled();

  let W = 1, H = 1, box = { left: 0, top: 0 };
  const centre = { x: 0, y: 0 };
  const middle = (el) => {
    let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
    for (let e = el; e && e !== stage; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return { x, y };
  };
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    const cols = Math.max(4, Math.round(Math.sqrt((n * W) / H)));
    const rows = Math.ceil(n / cols);
    const spot = (cell, jx, jy) => ({
      x: ((cell % cols) + 0.15 + jx * 0.7) / cols * W,
      y: (Math.floor(cell / cols) + 0.15 + jy * 0.7) / rows,
    });
    Object.assign(centre, middle(mark));
    items.forEach((it, i) => {
      it.o = middle(it.el);
      it.A = it.a && it.o;
      it.B = it.b && (it.b === it.el ? it.o : middle(it.b));
      const s = spot(cells[i], it.j[0], it.j[1]);
      it.S = { x: s.x, y: H * (0.1 + s.y * 0.84) };
      // floating spots stay above and below the text, never behind it
      const f = spot(cells2[i], it.j[2], it.j[3]);
      it.F = { x: f.x, y: H * (f.y < 0.5 ? 0.11 + f.y * 0.4 : 0.52 + f.y * 0.4) };
    });
  };

  /* ── the visitor ── */
  const mouse = { x: -1e4, y: -1e4, on: false };
  let held = null, press = null;
  const local = (e) => ({ x: e.clientX - box.left, y: e.clientY - box.top });

  const shock = (x, y) => {
    const reach = Math.max(W, H) * 0.34;
    items.forEach((it) => {
      const dx = it.px - x, dy = it.py - y, d = Math.hypot(dx, dy) || 1;
      const f = 3400 * Math.exp(-d / reach) * (0.7 + it.depth * 0.6);
      it.vx += (dx / d) * f + (it.j[0] - 0.5) * f * 0.5;
      it.vy += (dy / d) * f + (it.j[1] - 0.5) * f * 0.5;
      it.vr += (it.j[2] - 0.5) * f * 0.9;
    });
  };

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("a")) return;
    const m = local(e);
    press = { x: m.x, y: m.y, moved: false };
    if (e.pointerType !== "mouse") return; // on touch, dragging has to scroll the page
    let best = null, near = Math.max(46, W * 0.03);
    items.forEach((it) => { const d = Math.hypot(it.px - m.x, it.py - m.y); if (d < near) { near = d; best = it; } });
    if (!best) return;
    held = { it: best, x: m.x, y: m.y, t: performance.now(), vx: 0, vy: 0 };
    stage.classList.add("is-holding");
  });
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse";
    if (press) { const m = local(e); if (Math.hypot(m.x - press.x, m.y - press.y) > 8) press.moved = true; }
    if (held) {
      const m = local(e), t = performance.now(), dt = Math.max(8, t - held.t) / 1000;
      held.vx = lerp(held.vx, (m.x - held.x) / dt, 0.5);
      held.vy = lerp(held.vy, (m.y - held.y) / dt, 0.5);
      held.x = m.x; held.y = m.y; held.t = t;
    }
  }, { passive: true });
  window.addEventListener("pointerup", () => {
    if (held && press?.moved) {
      const fresh = performance.now() - held.t < 80 ? 1 : 0;
      const cap = gsap.utils.clamp(-3600, 3600);
      held.it.vx = cap(held.vx * 1.6) * fresh;
      held.it.vy = cap(held.vy * 1.6) * fresh;
      held.it.vr = cap(held.vx) * 0.5 * fresh;
    }
    if (press && !press.moved) ended ? blink() : shock(press.x, press.y);
    held = press = null;
    stage.classList.remove("is-holding");
  });
  window.addEventListener("pointercancel", () => { held = press = null; stage.classList.remove("is-holding"); });
  document.documentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -1e4; });

  /* ── the logo ── */
  const blink = () => gsap.timeline({ overwrite: true })
    .to(lid, { scaleY: 0.08, duration: 0.12, ease: "power2.in" })
    .to(lid, { scaleY: 1, duration: 0.4, ease: "power3.out" });
  mark.addEventListener("pointerenter", blink);
  const look = { x: 0, y: 0 };

  /* ── render ── */
  const move = gsap.parseEase("power3.inOut");
  const fall = gsap.parseEase("power2.in");
  const open = gsap.parseEase("expo.out");
  let target = 0, p = 0, ended = false;

  const render = (time, delta) => {
    if (document.documentElement.classList.contains("case-open")) return;
    const dt = Math.min(delta, 40) / 1000;
    p += (target - p) * (1 - Math.exp(-dt * 10));
    if (Math.abs(target - p) < 0.0003) p = target;

    box = stage.getBoundingClientRect();
    const mx = mouse.x - box.left, my = mouse.y - box.top;
    const R = Math.min(200, W * 0.15);
    const steps = 2, h = dt / steps;

    for (const it of items) {
      /* where the story wants this letter */
      let x, y, loose;
      if (it.a) {
        const e = move(clamp01((p - it.dA) / T.gatherSpan));
        x = lerp(it.S.x, it.A.x, e); y = lerp(it.S.y, it.A.y, e); loose = 1 - e;
      } else { x = it.F.x; y = it.F.y; loose = 1; }

      const m = move(clamp01((p - it.dB) / T.morphSpan));
      if (m > 0) {
        if (it.b) {
          const arc = Math.sin(Math.PI * m) * H * 0.2 * it.side * (0.5 + it.depth); // over or under, never straight through
          x = lerp(x, it.B.x, m); y = lerp(y, it.B.y, m) + (it.a ? arc : 0);
          loose = it.a ? Math.max(loose, Math.sin(Math.PI * m) * 0.7) : 1 - m;
        } else { x = lerp(x, it.F.x, m); y = lerp(y, it.F.y, m); loose = Math.max(loose, m); }
      }
      x += Math.sin(time * it.speed + it.phase) * 16 * loose;
      y += Math.cos(time * it.speed * 0.8 + it.phase) * 20 * loose + box.top * it.depth * 0.35 * loose;

      /* the pull: a short spiral into the logo */
      const c = fall(clamp01((p - it.dC) / T.pullSpan));
      let shrink = 1;
      if (c > 0) {
        const a = c * 1.5 * it.side, vx = (x - centre.x) * (1 - c), vy = (y - centre.y) * (1 - c);
        x = centre.x + vx * Math.cos(a) - vy * Math.sin(a);
        y = centre.y + vx * Math.sin(a) + vy * Math.cos(a);
        shrink = 1 - c * 0.92;
      }

      /* the visitor's push on top, on a spring */
      if (held && held.it === it) {
        it.ox = lerp(it.ox, held.x - x, 1 - Math.exp(-dt * 22));
        it.oy = lerp(it.oy, held.y - y, 1 - Math.exp(-dt * 22));
        it.vx = it.vy = 0;
        it.r = lerp(it.r, gsap.utils.clamp(-40, 40, held.vx * 0.03), 1 - Math.exp(-dt * 10));
        held.vx *= 0.94;
      } else {
        const dx = x + it.ox - mx, dy = y + it.oy - my, d = Math.hypot(dx, dy) || 1;
        const lean = !held && d < R ? (1 - d / R) ** 2 * 5200 : 0;
        const k = lerp(70, 34, loose), damp = 9;
        for (let s = 0; s < steps; s++) {
          it.vx += ((dx / d) * lean - k * it.ox - damp * it.vx) * h;
          it.vy += ((dy / d) * lean - k * it.oy - damp * it.vy) * h;
          it.vr += (it.ox * 1.2 * (lean ? 1 : 0) - 46 * it.r - 7 * it.vr) * h;
          it.ox += it.vx * h; it.oy += it.vy * h; it.r += it.vr * h;
        }
      }
      const calm = 1 - c;
      it.px = x + it.ox * calm; it.py = y + it.oy * calm;

      const rot = it.rot * loose + it.r + c * 160 * it.side;
      const sc = (1 + (it.scale - 1) * loose) * shrink;
      const al = (1 + (it.alpha - 1) * loose) * (c >= 1 ? 0 : 1);
      it.el.style.transform = `translate3d(${(it.px - it.o.x).toFixed(2)}px,${(it.py - it.o.y).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      it.el.style.opacity = al.toFixed(3);
    }

    /* the logo grows out of the pieces, then its eye follows the visitor */
    const g = clamp01((p - T.mark[0]) / (T.mark[1] - T.mark[0]));
    const grown = open(g);
    mark.style.transform = `scale(${grown.toFixed(4)}) rotate(${((1 - grown) * -90).toFixed(2)}deg)`;
    mark.style.visibility = g > 0 ? "visible" : "hidden";
    if (g > 0) {
      let tx, ty;
      if (mouse.on && mouse.x > -1e3) {
        const dx = mx - centre.x, dy = my - centre.y, d = Math.hypot(dx, dy) || 1, r = Math.min(1, d / (W * 0.22));
        tx = (dx / d) * r * 13; ty = (dy / d) * r * 15;
      } else { tx = Math.sin(time * 0.7) * 9; ty = Math.sin(time * 1.1) * 4; } // no cursor: it looks around by itself
      const e = 1 - Math.exp(-dt * 9);
      look.x += (tx - look.x) * e; look.y += (ty - look.y) * e;
      pupil.setAttribute("transform", `translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`);
    }

    const on = p > 0.93;
    if (on !== ended) {
      ended = on;
      stage.classList.toggle("is-ended", on);
      if (on) blink();
      if (fine) { // nothing left to break once only the logo remains
        if (on) { delete stage.dataset.cursor; clearCursor(); } else stage.dataset.cursor = HINT;
      }
      gsap.to(outro, { yPercent: on ? 0 : 115, duration: on ? 1.2 : 0.5, ease: on ? "expo.out" : "power2.in", stagger: on ? 0.07 : 0, overwrite: true });
    }
  };

  gsap.set(outro, { yPercent: 115 });
  measure();
  render(0, 0);
  document.fonts?.ready.then(measure);
  ScrollTrigger.addEventListener("refresh", measure);
  if (fine) stage.dataset.cursor = HINT;

  ScrollTrigger.create({
    trigger: section, start: "top 45%", end: "bottom 125%",
    onUpdate: (st) => (target = st.progress),
    onRefresh: (st) => (target = st.progress),
  });
  ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom top",
    onToggle: ({ isActive }) => (isActive ? gsap.ticker.add(render) : gsap.ticker.remove(render)),
  });
  // (the section header is revealed by studio.js, like every other one)
}

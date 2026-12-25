import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/open-sauce-one/400.css";
import "@fontsource/open-sauce-one/500.css";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "./styles.css";
import { featured, archive, site } from "./content.js";
import { Studio } from "./studio.js";
import { Work } from "./work.js";
import { Archive } from "./archive.js";
import { Scatter } from "./scatter.js";
import { Footer } from "./footer.js";
import { Projects } from "./project.js";
import { Menu } from "./menu.js";

gsap.registerPlugin(SplitText, CustomEase, ScrollTrigger);

/* Smooth scroll, driven by the GSAP ticker so everything shares one clock */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
// always build from the top: creating triggers while already scrolled fires (and removes)
// the one-time ones mid-setup, which breaks ScrollTrigger and leaves the loader stuck
ScrollTrigger.clearScrollMemory("manual");
window.scrollTo(0, 0);
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
lenis.stop();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(500, 33); // absorbs hitches during the intro; set to 0 once scrolling starts
const expoEase = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/* Motion language ---------------------------------------------------------
   fold — slow lift, long soft landing (panels, lids, wipes)
   expo — quick release, long settle (type, small UI)                      */
CustomEase.create("fold", ".6,.14,0,1");
const EXPO = "expo.out";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = gsap.utils.clamp;
const pad2 = (n) => String(n).padStart(2, "0");

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const body = document.body;

/* ==========================================================================
   Contact details — one source of truth: `site` in content.js
   ========================================================================== */
{
  const placeholder = "hello@thedesigningmark.com";
  $$('a[href^="mailto:"]').forEach((a) => (a.href = a.getAttribute("href").replace(placeholder, site.email)));
  $$("[data-mail]").forEach((el) => (el.textContent = site.email));
  $$(`[data-text="${placeholder}"]`).forEach((el) => (el.dataset.text = site.email));
  $$("[data-copy]").forEach((el) => (el.dataset.copy = site.email));
  const links = site.socials.filter((s) => s.url);
  const col = $("[data-socials]");
  col.hidden = !links.length;
  $("ul", col).innerHTML = links.map((s) => `<li><a class="foot__link roll" href="${s.url}" target="_blank" rel="noopener"><span data-text="${s.label} ↗"></span></a></li>`).join("");
}

/* ==========================================================================
   Text roll (nav links) — duplicate each label for the vertical roll
   ========================================================================== */
$$("[data-text]").forEach((el) => {
  const t = el.dataset.text;
  el.innerHTML = `<i>${t}</i><i aria-hidden="true">${t}</i>`;
});

/* ==========================================================================
   Wordmark — split + fit to column
   ========================================================================== */
const wordmark = $("[data-wordmark]");
const wmChars = $$("[data-split]", wordmark).flatMap((el) => new SplitText(el, { type: "chars", charsClass: "char" }).chars);

function fitWordmark() {
  const host = wordmark.parentElement;
  const cs = getComputedStyle(host);
  const avail = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  wordmark.style.fontSize = "100px";
  wordmark.style.fontSize = `${(100 * avail) / wordmark.scrollWidth * 0.995}px`;
}

/* ==========================================================================
   Clock
   ========================================================================== */
function clock() {
  const els = $$("[data-clock]");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
  const tick = () => { const t = fmt.format(new Date()); els.forEach((el) => (el.textContent = t)); };
  tick();
  setInterval(tick, 10000);
}

/* ==========================================================================
   Film strip — infinite, eased, velocity-aware
   ========================================================================== */
function Strip() {
  const viewport = $("[data-strip]");
  const track = $("[data-track]");
  $("[data-archive-total]").textContent = `(${pad2(archive.length)})`;

  const group = (clone) => {
    const g = document.createElement("div");
    g.className = "strip__group";
    if (clone) g.setAttribute("aria-hidden", "true");
    archive.forEach((it) => {
      const t = document.createElement("figure");
      t.className = "tile";
      t.dataset.frame = "";
      t.style.setProperty("--ar", it.ar);
      t.innerHTML = `<div class="tile__inner"><img alt="${clone ? "" : `${it.title}, ${it.year}`}" draggable="false" decoding="async"></div>
        <figcaption class="tile__cap"><b>${it.title}</b><span>${it.kind} · ${it.year}</span></figcaption>
        <a class="tile__open" href="?project=${it.slug}" data-project="${it.slug}" draggable="false" tabindex="-1" aria-hidden="true"></a>`;
      $("img", t).src = it.src;
      g.appendChild(t);
    });
    return g;
  };
  track.append(group(false), group(true));

  const groups = $$(".strip__group", track);
  const tiles = $$(".tile", track);
  const inners = tiles.map((t) => t.firstElementChild);
  const setInner = inners.map((el) => gsap.quickSetter(el, "xPercent"));
  const setX = gsap.quickSetter(track, "x", "px");
  const setSkew = gsap.quickSetter(track, "skewX", "deg");
  const scrub = $("[data-scrub]");
  const setScrub = gsap.quickSetter(scrub, "x", "px");
  const divider = $("[data-divider]");

  let size = 0, vw = 0, offs = [], widths = [], scrubRange = 0;
  let target = 0, current = 0, prev = 0, skew = 0;
  let drifting = false, hovering = false, dragging = false;
  let lastX = 0, lastT = 0, vel = 0, moved = 0;
  const intro = { offset: 0 };

  function measure() {
    size = groups[0].offsetWidth;
    vw = viewport.clientWidth;
    offs = tiles.map((t) => t.offsetLeft);
    widths = tiles.map((t) => t.offsetWidth);
    const thumbW = Math.max(48, divider.clientWidth * (vw / Math.max(size, 1)));
    scrub.style.width = `${thumbW}px`;
    scrubRange = divider.clientWidth - thumbW;
  }

  // horizontal swipes scrub the strip; vertical wheel scrolls the page (and pushes the strip, see below)
  viewport.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    target += e.deltaX * (e.deltaMode === 1 ? 32 : 1);
  }, { passive: false });

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true; moved = 0; vel = 0;
    lastX = e.clientX; lastT = performance.now();
    viewport.classList.add("is-dragging");
    cursor?.set("← →");
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    target -= dx * 1.25;
    moved += Math.abs(dx);
    vel = (-dx / Math.max(1, now - lastT)) * 16;
    lastX = e.clientX; lastT = now;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    target += vel * 16;
    cursor?.set("Drag or open");
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  viewport.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  viewport.addEventListener("pointerenter", () => (hovering = true));
  viewport.addEventListener("pointerleave", () => (hovering = false));
  window.addEventListener("resize", () => requestAnimationFrame(measure));

  gsap.ticker.add((time, delta) => {
    if (scrollY > innerHeight || document.documentElement.classList.contains("case-open")) return; // nobody is looking
    const r = Math.min(delta / 16.667, 4);
    if (drifting && !hovering && !dragging) target += 0.45 * r;

    current += (target - current) * (1 - Math.pow(1 - 0.075, r));
    const v = current - prev;
    prev = current;
    skew += (clamp(-4, 4, -v * 0.12) - skew) * (1 - Math.pow(1 - 0.12, r));

    if (!size) return;
    const pos = ((current % size) + size) % size;
    const x = -pos + intro.offset;
    setX(x);
    setSkew(reduce ? 0 : skew);
    setScrub((pos / size) * scrubRange);

    for (let i = 0; i < tiles.length; i++) {
      const left = offs[i] + x;
      if (left > vw || left + widths[i] < 0) continue;
      const p = (left + widths[i] / 2) / vw - 0.5;
      setInner[i](clamp(-7, 7, -p * 12));
    }
  });

  measure();
  return {
    measure, intro, inners,
    images: $$("img", groups[0]),
    startDrift: () => (drifting = !reduce),
    push: (v) => (target += v),
  };
}

/* ==========================================================================
   Featured card — auto-advancing, with a progress hairline
   ========================================================================== */
function Card() {
  const root = $("[data-card]");
  const thumb = $("[data-thumb]");
  const progress = $("[data-progress]");
  const F = (k) => $(`[data-f="${k}"]`, root);
  const DURATION = 7;
  const link = $("[data-project]", root);
  let index = 0, busy = false, prog = null, paused = false, held = false;

  const fill = (p) => {
    F("kind").textContent = p.kind;
    F("name").textContent = p.name;
    F("services").textContent = p.services.join(", ");
    F("year").textContent = p.year;
    link.href = `?project=${p.slug}`;
    link.dataset.project = p.slug;
    link.setAttribute("aria-label", `Open project: ${p.name}`);
  };
  fill(featured[0]);
  F("desc").textContent = featured[0].desc;
  F("total").textContent = pad2(featured.length);

  const makeImg = (p) => {
    const img = new Image();
    img.alt = `${p.name} — ${p.kind}`;
    img.decoding = "async";
    img.src = p.thumb;
    return img;
  };
  const firstImg = makeImg(featured[0]);
  thumb.appendChild(firstImg);
  featured.slice(1).forEach((p) => (new Image().src = p.thumb));

  const lines = () => [F("index"), F("kind"), F("name"), F("services"), F("year")];

  async function go(n) {
    if (busy) return;
    busy = true;
    prog?.kill();
    gsap.set(progress, { scaleX: 0 });
    index = (n + featured.length) % featured.length;
    const p = featured[index];

    const img = makeImg(p);
    try { await img.decode(); } catch (_) {}
    const old = thumb.lastElementChild;
    thumb.appendChild(img);

    const tl = gsap.timeline({ onComplete: () => { busy = false; old?.remove(); startProgress(); } });
    tl.to(lines(), { yPercent: -110, duration: 0.6, ease: "fold", stagger: 0.035 }, 0)
      .add(() => { fill(p); F("index").textContent = pad2(index + 1); })
      .fromTo(lines(), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: EXPO, stagger: 0.05 })
      .to(F("desc"), { autoAlpha: 0, y: -6, duration: 0.45, ease: "fold" }, 0)
      .add(() => (F("desc").textContent = p.desc), 0.5)
      .fromTo(F("desc"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1, ease: EXPO }, 0.65)
      .fromTo(img, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.25 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.5, ease: "fold" }, 0.05);
    if (old) tl.to(old, { scale: 1.12, yPercent: -6, duration: 1.5, ease: "fold" }, 0.05);
  }

  function startProgress() {
    if (reduce) return;
    prog = gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: DURATION, ease: "none", onComplete: () => go(index + 1) });
    if (paused || held) prog.pause();
  }

  $("[data-next]").addEventListener("click", (e) => { e.stopPropagation(); go(index + 1); });
  root.addEventListener("pointerenter", () => { paused = true; prog?.pause(); });
  root.addEventListener("pointerleave", () => { paused = false; if (!held) prog?.resume(); });
  document.addEventListener("keydown", (e) => {
    if (held || scrollY > innerHeight) return;
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? prog?.pause() : !paused && !held && prog?.resume()));

  const hold = (on) => { held = on; on ? prog?.pause() : !paused && prog?.resume(); };
  return { firstImg, start: startProgress, hold };
}

/* ==========================================================================
   Cursor pill
   ========================================================================== */
let cursor = null;
function Cursor() {
  if (!fine) return null;
  const root = $(".cursor");
  const label = $("[data-cursor-label]");
  const xTo = gsap.quickTo(root, "x", { duration: 0.55, ease: "power3" });
  const yTo = gsap.quickTo(root, "y", { duration: 0.55, ease: "power3" });
  window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
  let active = null;
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-cursor]");
    if (el === active) return;
    active = el;
    if (el) label.textContent = el.dataset.cursor;
    root.classList.toggle("is-inv", !!el?.closest(".foot"));
    root.classList.toggle("is-on", !!el && body.classList.contains("is-ready"));
  });
  return {
    set: (t) => (label.textContent = t),
    clear: () => { active = null; root.classList.remove("is-on"); }, // what it pointed at has gone
  };
}

/* ==========================================================================
   Loader → intro
   ========================================================================== */
function preload(imgs, { min = 1200, max = 6000 } = {}) {
  const counter = $("[data-count]");
  let loaded = 0, shown = 0;
  const start = performance.now();
  imgs.forEach((img) => {
    if (img.complete && img.naturalWidth) loaded++;
    else ["load", "error"].forEach((ev) => img.addEventListener(ev, () => loaded++, { once: true }));
  });
  return new Promise((resolve) => {
    const tick = () => {
      const t = performance.now() - start;
      const goal = t > max ? 100 : Math.min((loaded / imgs.length) * 100, (t / min) * 100);
      shown += (goal - shown) * 0.12;
      if (goal >= 100 && shown > 99.4) shown = 100;
      counter.textContent = String(Math.round(shown)).padStart(3, "0");
      if (shown >= 100) {
        gsap.ticker.remove(tick);
        // decode too, so the first frames of the intro never stall on image decoding
        Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : null))).then(resolve);
      }
    };
    gsap.ticker.add(tick);
  });
}

async function init() {
  clock();
  const strip = Strip();
  const card = Card();
  cursor = Cursor();

  const loaderLogo = $("[data-loader-logo]");
  const navLogo = $("[data-nav-logo]");
  const lidT = $("[data-lid-t]");
  const lidB = $("[data-lid-b]");
  const lidLine = $("[data-lid-line]");
  const dot = $("[data-dot]");
  const cardInner = $("[data-card-inner]");
  const navName = $(".nav__name > span");
  const navItems = $$("[data-nav-item]");
  const studioLines = $$(".studio__top .line > span");
  const cardLines = $$(".card .line > span, .card .line > b");
  const stripUI = $$("[data-strip-ui]");
  const desc = $("[data-f='desc']");

  Studio({ reduce, fine });
  Work({ reduce });
  Archive({ reduce, fine });
  Scatter({ reduce, fine, clearCursor: () => cursor?.clear() });
  Footer({ reduce, lenis });

  const project = Projects({
    reduce,
    home: {
      pause: () => { lenis.stop(); card.hold(true); cursor?.clear(); },
      resume: () => { cursor?.clear(); lenis.resize(); lenis.start(); card.hold(false); },
      jump: (to) => { lenis.resize(); lenis.scrollTo(to, { immediate: true, force: true }); ScrollTrigger.update(); },
    },
  });
  Menu({ reduce, lenis });

  // page scroll speed pushes the film strip along
  lenis.on("scroll", ({ velocity }) => strip.push(velocity * 1.1));

  // in-page links glide
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (href.length < 2) return;
    const el = document.querySelector(href);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { duration: 1.6, easing: expoEase });
  }));

  // as the hero leaves, the strip sinks a little slower than the page
  gsap.to("[data-lid]", { yPercent: 16, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  try { await document.fonts.ready; } catch (_) {}
  fitWordmark();
  window.addEventListener("resize", fitWordmark);
  ScrollTrigger.refresh();

  /* hidden states — the loader covers everything meanwhile */
  gsap.set(navLogo, { autoAlpha: 0 });
  gsap.set(navName, { yPercent: 115 });
  gsap.set(navItems, { autoAlpha: 0, y: 8 });
  // only the frames on screen get the intro zoom: less work while the logo is flying
  const visibleInners = strip.inners.slice(0, archive.length).filter((el) => el.parentElement.offsetLeft < innerWidth * 1.4);
  gsap.set(visibleInners, { scale: 1.3 });
  gsap.set("[data-divider]", { scaleX: 0 });
  gsap.set(wmChars, { yPercent: 118 });
  gsap.set(dot, { scale: 0 });
  gsap.set([...studioLines, ...cardLines], { yPercent: 115 });
  gsap.set(cardInner, { yPercent: 100 });
  gsap.set(card.firstImg, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.3 });
  gsap.set(desc, { autoAlpha: 0, y: 10 });
  gsap.set(stripUI, { autoAlpha: 0 });
  strip.intro.offset = innerWidth * 0.35;

  /* wait for every image in the strip + the featured image: no placeholders, ever */
  const direct = project.wanted(); // arrived on a project address
  let enterProject = null;
  if (direct) [enterProject] = await Promise.all([project.openDirect(direct), preload([card.firstImg], { min: reduce ? 0 : 900, max: 4000 })]);
  else await preload([card.firstImg, ...strip.images], reduce ? { min: 0, max: 4000 } : undefined);
  strip.measure();
  body.classList.remove("is-loading");
  // let layout settle for two frames so the first animated frame is not a heavy one
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  /* no hero entrance: everything simply takes its place */
  const settle = () => {
    gsap.set([navLogo, ...navItems, ...stripUI, desc], { autoAlpha: 1, y: 0 });
    gsap.set([navName, ...wmChars, ...studioLines, ...cardLines, cardInner], { yPercent: 0 });
    gsap.set([lidT, lidB, lidLine], { autoAlpha: 0 });
    gsap.set([card.firstImg, ...strip.inners, "[data-divider]", dot], { clearProps: "all" });
    strip.intro.offset = 0;
    body.classList.add("is-ready");
    gsap.ticker.lagSmoothing(0);
    strip.startDrift();
    card.start();
    HeroLife(navLogo);
  };
  if (reduce) {
    gsap.set([".loader", loaderLogo], { autoAlpha: 0 });
    settle();
    if (enterProject) { card.hold(true); enterProject(); } else { lenis.start(); project.ready(); }
    return;
  }
  if (enterProject) {
    // the site gets ready behind the project page; the logo takes its seat in the page's own bar
    settle();
    card.hold(true);
    const from = loaderLogo.getBoundingClientRect(), seat = $("[data-case-logo]"), to = seat.getBoundingClientRect();
    gsap.set(seat, { autoAlpha: 0 });
    gsap.timeline()
      .to(".loader > *", { autoAlpha: 0, y: -8, duration: 0.5, ease: "fold" }, 0)
      .to(loaderLogo, { scaleY: 0.08, duration: 0.14, ease: "power2.in" }, 0.1)
      .to(loaderLogo, { scaleY: 1, duration: 0.42, ease: "power3.out" }, 0.24)
      .to(loaderLogo, { x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2, scale: to.width / from.width, duration: 1.15, ease: "fold" }, 0.6)
      .to(".loader", { autoAlpha: 0, duration: 0.8, ease: "power2.inOut" }, 0.75)
      .add(enterProject, 0.8)
      .add(() => { gsap.set(seat, { autoAlpha: 1 }); gsap.set(loaderLogo, { autoAlpha: 0 }); }, 1.75);
    return;
  }

  /* the loader logo flies into its seat in the nav */
  const a = loaderLogo.getBoundingClientRect();
  const b = navLogo.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);

  /* One hero moment: the eye blinks, takes its seat in the nav, then a hairline
     (a closed eyelid) draws across the strip and opens on the work. Each beat
     starts as the last one lands, so the logo flies with nothing heavy beside it. */
  const tl = gsap.timeline({ defaults: { ease: EXPO, force3D: true } });
  tl
    .to(".loader > *", { autoAlpha: 0, y: -8, duration: 0.5, ease: "fold" }, 0)
    .to(loaderLogo, { scaleY: 0.08, duration: 0.14, ease: "power2.in" }, 0.1)
    .to(loaderLogo, { scaleY: 1, duration: 0.42, ease: "power3.out" }, 0.24)
    .to(loaderLogo, { x: dx, y: dy, scale: b.width / a.width, duration: 1.15, ease: "fold" }, 0.6)
    .to(".loader", { autoAlpha: 0, duration: 0.8, ease: "power2.inOut" }, 0.75)
    .add(() => { gsap.set(navLogo, { autoAlpha: 1 }); gsap.set(loaderLogo, { autoAlpha: 0 }); }, 1.75)

    // the closed eyelid, then it opens on the work
    .to(lidLine, { scaleX: 1, duration: 0.9, ease: "fold" }, 1.0)
    .to(lidT, { yPercent: -101, duration: 1.6, ease: "fold" }, 1.55)
    .to(lidB, { yPercent: 101, duration: 1.6, ease: "fold" }, 1.55)
    .to(lidLine, { autoAlpha: 0, duration: 0.3, ease: "power1.out" }, 1.6)
    .to(visibleInners, { scale: 1, duration: 2.2, stagger: 0.04 }, 1.6)
    .to(strip.intro, { offset: 0, duration: 2.2, ease: "fold" }, 1.45)

    // nav settles in
    .to(navName, { yPercent: 0, duration: 1.2 }, 1.8)
    .to(navItems, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.05 }, 1.85)

    // hairline, then the wordmark rises letter by letter and the dot lands
    .to("[data-divider]", { scaleX: 1, duration: 1.6, ease: "fold" }, 1.7)
    .to(wmChars, { yPercent: 0, duration: 1.4, stagger: 0.028 }, 1.9)
    .to(dot, { scale: 1, duration: 0.9, ease: "back.out(3)" }, 2.65)
    .to(studioLines, { yPercent: 0, duration: 1.2, stagger: 0.045 }, 2.05)

    // featured card rises into place
    .to(cardInner, { yPercent: 0, duration: 1.6, ease: "fold" }, 1.95)
    .to(card.firstImg, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "fold" }, 2.3)
    .to(card.firstImg, { scale: 1, duration: 2.2 }, 2.3)
    .to(cardLines, { yPercent: 0, duration: 1.2, stagger: 0.045 }, 2.4)
    .to(desc, { autoAlpha: 1, y: 0, duration: 1.1 }, 2.6)
    .to(stripUI, { autoAlpha: 1, duration: 1, stagger: 0.1 }, 2.6)
    .fromTo(".strip__label--r .arrow", { x: (i) => (i ? -6 : 6) }, { x: 0, duration: 1.2 }, 2.7)

    .add(() => {
      body.classList.add("is-ready");
      gsap.set([lidT, lidB, lidLine], { autoAlpha: 0 });
      gsap.ticker.lagSmoothing(0);
      lenis.start();
      strip.startDrift();
      card.start();
      HeroLife(navLogo);
      project.ready();
    }, 3.3);
}

/* ==========================================================================
   Small signs of life once the hero has settled
   ========================================================================== */
function HeroLife(navLogo) {
  if (reduce) return;

  // the eye in the logo blinks every few seconds, and when you point at it
  const blink = () => gsap.timeline()
    .to(navLogo, { scaleY: 0.1, duration: 0.12, ease: "power2.in" })
    .to(navLogo, { scaleY: 1, duration: 0.38, ease: "power3.out" });
  const later = () => gsap.delayedCall(gsap.utils.random(5, 9), () => {
    if (!document.hidden && scrollY < innerHeight) blink();
    later();
  });
  later();
  $(".nav__brand").addEventListener("pointerenter", blink);

  if (!fine) return;
  // the wordmark lifts under the cursor in a slow wave
  const area = $(".base__studio");
  const lifts = wmChars.map((c) => gsap.quickTo(c, "yPercent", { duration: 0.8, ease: "power3" }));
  let centers = [], sigma = 1;
  area.addEventListener("pointerenter", () => {
    centers = wmChars.map((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2; });
    sigma = parseFloat(getComputedStyle(wordmark).fontSize) * 0.75;
  });
  area.addEventListener("pointermove", (e) => {
    for (let i = 0; i < lifts.length; i++) {
      const d = (e.clientX - centers[i]) / sigma;
      lifts[i](-8 * Math.exp(-d * d));
    }
  });
  area.addEventListener("pointerleave", () => lifts.forEach((l) => l(0)));
}

init();

/* ==========================================================================
   Project pages — every project opens at its own address (/?project=slug).

   Opening: the picture you clicked leaves its frame and grows into the cover
   of the project page while the rest of the site fades to paper.
   Next project: the same move, from the picture at the foot of the page.
   Closing: the page shuts like an eyelid and the site is exactly where you
   left it. The browser's back and forward buttons do the same.
   ========================================================================== */
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { projects, bySlug, site } from "./content.js";

gsap.registerPlugin(SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad2 = (n) => String(n).padStart(2, "0");
const slugInUrl = () => new URL(location.href).searchParams.get("project");
const urlFor = (slug) => location.pathname + (slug ? `?project=${slug}` : "");
const HOME_TITLE = document.title;

/* ── Page template ─────────────────────────────────────────────────────── */
const pic = (src, cls, alt) =>
  `<figure class="cpic ${cls}" data-pic><div class="cpic__drift"><img src="${src}" alt="${alt}" loading="lazy" decoding="async" draggable="false"></div></figure>`;
const note = (label, text) =>
  `<div class="case__note" data-rise><h2 class="case__label">${label}</h2><p class="case__text">${text}</p></div>`;

/* three page rhythms, so no two neighbours in the archive read the same */
const LAYOUTS = [
  (p, [a, b, c, d, e, f, g], alt) => `
    ${pic(a, "cpic--full", alt)}
    ${note("The brief", p.brief)}
    <div class="case__pair">${pic(b, "", alt)}${pic(c, "cpic--low", alt)}</div>
    ${note("The idea", p.idea)}
    ${pic(d, "cpic--right", alt)}
    <div class="case__trio">${pic(e, "", alt)}${pic(f, "", alt)}${pic(g, "", alt)}</div>`,
  (p, [a, b, c, d, e, f, g], alt) => `
    ${note("The brief", p.brief)}
    <div class="case__pair case__pair--flip">${pic(b, "cpic--low", alt)}${pic(c, "", alt)}</div>
    ${pic(a, "cpic--full", alt)}
    ${note("The idea", p.idea)}
    <div class="case__trio">${pic(e, "", alt)}${pic(f, "", alt)}${pic(g, "", alt)}</div>
    ${pic(d, "cpic--left", alt)}`,
  (p, [a, b, c, d, e, f, g], alt) => `
    ${pic(d, "cpic--right", alt)}
    ${note("The brief", p.brief)}
    <div class="case__trio">${pic(e, "", alt)}${pic(f, "", alt)}${pic(g, "", alt)}</div>
    ${note("The idea", p.idea)}
    ${pic(a, "cpic--full", alt)}
    <div class="case__pair">${pic(b, "", alt)}${pic(c, "cpic--low", alt)}</div>`,
];

function template(p) {
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  return `
    <div class="case__cover"><div class="case__cover-in" data-cover></div></div>

    <header class="case__head">
      <p class="case__kind"><span class="line"><span>${p.kind}</span></span></p>
      <h1 class="case__name" id="case-title" tabindex="-1" aria-label="${p.name}"><span aria-hidden="true" data-case-name>${p.name}</span><i class="dot" aria-hidden="true" data-case-dot></i></h1>
      <dl class="case__facts">
        <div><dt class="line muted"><span>Client</span></dt><dd class="line"><span>${p.client}</span></dd></div>
        <div><dt class="line muted"><span>Services</span></dt><dd>${p.services.map((s) => `<span class="line"><span>${s}</span></span>`).join("")}</dd></div>
        <div><dt class="line muted"><span>Year</span></dt><dd class="line"><span>${p.year}</span></dd></div>
      </dl>
    </header>

    <p class="case__lead" data-lead>${p.lead}</p>

    <div class="case__body">${LAYOUTS[i % LAYOUTS.length](p, p.images, p.name)}</div>

    <section class="case__made" data-rise>
      <h2 class="case__label">What we made</h2>
      <ul>${p.made.map((m) => `<li>${m}</li>`).join("")}</ul>
    </section>

    <aside class="case__ask" data-rise>
      <p>Working on something similar?</p>
      <a class="link-arrow roll" href="mailto:${site.email}?subject=${encodeURIComponent(`A project like ${p.name}`)}"><span data-text="Tell us about it"><i>Tell us about it</i><i aria-hidden="true">Tell us about it</i></span><i aria-hidden="true">↗</i></a>
    </aside>

    <a class="case__next" href="${urlFor(next.slug)}" data-project="${next.slug}" data-cursor="Open ↗" aria-label="Next project: ${next.name}">
      <span class="case__next-top"><span class="muted">Next project</span><span class="muted">${next.kind}, ${next.year}</span></span>
      <span class="case__next-name">${next.name}</span>
      <span class="case__next-pic" data-frame><img src="${next.cover}" alt="" decoding="async" loading="lazy" draggable="false"></span>
    </a>`;
}

/* ── Controller ────────────────────────────────────────────────────────── */
export function Projects({ reduce, home }) {
  const root = document.documentElement;
  const page = $("[data-case]");
  const content = $("[data-case-content]");
  const bar = $("[data-case-bar]");
  const counter = $("[data-case-count]");
  const flight = $("[data-flight]");
  const veil = $("[data-flight-veil]");
  const frame = $("[data-flight-frame]");
  const behind = [$("main"), $("footer.foot")];

  let current = null;   // slug on screen
  let busy = true;      // until the site has finished its own entrance
  let isReady = false;
  let returnTo = null;  // element that gets the focus back
  let scroller = null, ticking = null, watcher = null, drifts = [], coverIn = null;

  /* pictures are fetched as soon as someone shows interest */
  const cache = new Map();
  const fetchCover = (slug) => {
    const p = bySlug(slug);
    if (!p) return Promise.resolve(null);
    if (!cache.has(slug)) {
      const img = new Image();
      img.alt = "";
      img.draggable = false;
      img.src = p.cover;
      cache.set(slug, img.decode().then(() => img, () => { cache.delete(slug); return null; }));
    }
    return cache.get(slug);
  };
  const within = (promise, ms) => Promise.race([promise, new Promise((r) => setTimeout(r, ms, null))]);
  const linkOf = (e) => e.target.closest?.("a[data-project]");
  document.addEventListener("pointerover", (e) => { const a = linkOf(e); if (a) fetchCover(a.dataset.project); });
  document.addEventListener("focusin", (e) => { const a = linkOf(e); if (a) fetchCover(a.dataset.project); });

  /* ── the picture in flight ── */
  // where a picture sits when it covers a box, as a transform of the cover box
  const coverTransform = (img, box, target) => {
    const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
    const k = Math.max(box.width / nw, box.height / nh) / Math.max(target.width / nw, target.height / nh);
    return {
      x: box.left + box.width / 2 - (target.left + target.width / 2),
      y: box.top + box.height / 2 - (target.top + target.height / 2),
      scale: k,
    };
  };

  /* Moves a picture from `source` (or from a closed eyelid when there is none)
     to the cover position. Calls `onCovered` once the paper hides everything. */
  async function fly(p, source, onCovered) {
    const big = await within(fetchCover(p.slug), source ? 900 : 4000);
    const from = source && $("img", source);

    flight.style.right = `${page.hidden ? 0 : page.offsetWidth - page.clientWidth}px`;
    flight.hidden = false;
    frame.replaceChildren();
    const target = frame.getBoundingClientRect();

    // the full-size picture (or the clicked one until that has arrived)
    const main = big ? big.cloneNode() : new Image();
    if (!big) { main.alt = ""; main.src = from ? from.currentSrc : p.cover; }
    try { await main.decode(); } catch (_) {}
    if (!big) fetchCover(p.slug).then((img) => { if (img) { main.src = img.src; } });
    frame.append(main);

    const tl = gsap.timeline({ defaults: { ease: "fold" } });
    const D = 1.25;
    gsap.set(veil, { autoAlpha: 0 });

    if (from && from.naturalWidth) {
      const clip = source.getBoundingClientRect();
      const box = from.getBoundingClientRect();
      const inset = `inset(${clip.top - target.top}px ${target.right - clip.right}px ${target.bottom - clip.bottom}px ${clip.left - target.left}px)`;
      // the clicked thumbnail rides on top for the first beat: no jump, whatever its crop
      const small = from.cloneNode();
      small.removeAttribute("style");
      small.removeAttribute("loading");
      try { await small.decode(); } catch (_) {}
      frame.append(small);
      gsap.set(main, coverTransform(main, box, target));
      gsap.set(small, coverTransform(small, box, target));
      gsap.set(frame, { clipPath: inset });
      gsap.set(source, { autoAlpha: 0 });
      tl.to([main, small], { x: 0, y: 0, scale: 1, duration: D }, 0)
        .to(small, { autoAlpha: 0, duration: 0.45, ease: "power1.inOut" }, 0.05)
        .to(frame, { clipPath: "inset(0px 0px 0px 0px)", duration: D }, 0);
    } else {
      gsap.set(frame, { clipPath: "inset(50% 0% 50% 0%)" });
      gsap.set(main, { scale: 1.2 });
      tl.to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: D }, 0.25)
        .to(main, { scale: 1, duration: D }, 0.25);
    }
    tl.to(veil, { autoAlpha: 1, duration: 0.55, ease: "power2.inOut" }, 0)
      .add(() => { onCovered(); gsap.set(veil, { autoAlpha: 0 }); }, 0.6);
    await tl;

    // hand the very same picture over to the page: nothing reloads, nothing blinks
    if (source) gsap.set(source, { clearProps: "opacity,visibility" });
    gsap.set(main, { clearProps: "all" });
    main.alt = p.name;
    coverIn.replaceChildren(main);
    flight.hidden = true;
    frame.replaceChildren();
    gsap.set(frame, { clearProps: "clipPath" });
  }

  /* ── page life: smooth scroll, drifting pictures, reveals ── */
  function mount(p) {
    unmount();
    content.innerHTML = template(p);
    page.hidden = false;
    page.scrollTop = 0;
    coverIn = $("[data-cover]", content);
    counter.textContent = `${pad2(projects.indexOf(p) + 1)} / ${pad2(projects.length)}`;
    document.title = `${p.name} — The Designing Mark`;

    scroller = new Lenis({ wrapper: page, content: content.parentElement, lerp: 0.085, wheelMultiplier: 0.9 });
    ticking = (t) => { scroller?.raf(t * 1000); drift(); };
    gsap.ticker.add(ticking);

    if (reduce) return;

    // everything below the fold waits, then opens when it is reached
    drifts = $$("[data-pic]", content).map((el) => ({ el, inner: $(".cpic__drift", el), on: false }));
    drifts.forEach(({ el }) => gsap.set(el, { clipPath: "inset(50% 0% 50% 0%)" }));
    gsap.set($$("[data-rise]", content), { autoAlpha: 0, y: 26 });
    watcher = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const d = drifts.find((x) => x.el === en.target);
        if (d) d.on = en.isIntersecting;
        if (!en.isIntersecting || en.target.dataset.seen) return;
        en.target.dataset.seen = 1;
        if (d) {
          gsap.to(d.el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "fold", clearProps: "clipPath" });
          gsap.fromTo($("img", d.el), { scale: 1.25 }, { scale: 1, duration: 2, ease: "expo.out", clearProps: "transform" });
        } else if (en.target.matches("[data-lead]")) {
          revealLead(en.target);
        } else {
          gsap.to(en.target, { autoAlpha: 1, y: 0, duration: 1.3, ease: "expo.out", clearProps: "transform" });
        }
      });
    }, { root: page, rootMargin: "0px 0px -8% 0px" });
    drifts.forEach(({ el }) => watcher.observe(el));
    $$("[data-rise]", content).forEach((el) => watcher.observe(el));
    const lead = $("[data-lead]", content);
    gsap.set(lead, { autoAlpha: 0 });
    watcher.observe(lead);
  }

  function revealLead(el) {
    const split = new SplitText(el, { type: "lines", mask: "lines", linesClass: "case__lead-line" });
    gsap.set(el, { autoAlpha: 1 });
    gsap.from(split.lines, {
      yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.09, delay: 0.1,
      onComplete: () => split.revert(), // back to plain text, so it can re-wrap on resize
    });
  }

  let lastTop = -1;
  function drift() {
    const top = page.scrollTop;
    if (reduce || top === lastTop) return;
    lastTop = top;
    const H = page.clientHeight;
    if (coverIn && top < H) coverIn.style.transform = `translate3d(0,${(top * 0.22).toFixed(1)}px,0)`;
    drifts.forEach(({ el, inner, on }) => {
      if (!on) return;
      const r = el.getBoundingClientRect();
      const k = (r.top + r.height / 2) / H - 0.5; // -.5 … .5 through the screen
      inner.style.transform = `translate3d(0,${(k * -9).toFixed(2)}%,0)`;
    });
  }

  function unmount() {
    watcher?.disconnect();
    if (ticking) gsap.ticker.remove(ticking);
    scroller?.destroy();
    gsap.killTweensOf($$("*", content));
    watcher = scroller = ticking = coverIn = null;
    drifts = [];
    lastTop = -1;
  }

  /* title, facts and top bar arrive while the picture is still landing */
  function enter(first) {
    if (reduce) return;
    const name = $("[data-case-name]", content);
    const split = new SplitText(name, { type: "words,chars", charsClass: "case__char", wordsClass: "case__word" });
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    if (first) tl.fromTo(bar, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.35);
    tl.from(split.chars, { yPercent: 120, duration: 1.3, stagger: 0.022 }, 0.2)
      .from($("[data-case-dot]", content), { scale: 0, duration: 0.8, ease: "back.out(3)" }, 0.95)
      .from($$(".case__head .line > span", content), { yPercent: 115, duration: 1.2, stagger: 0.045 }, 0.4);
  }

  function lockHome() {
    root.classList.add("case-open");
    behind.forEach((el) => (el.inert = true));
    $("#case-title")?.focus({ preventScroll: true });
  }

  /* ── open / next ── */
  async function open(slug, { source = null, push = true } = {}) {
    const p = bySlug(slug);
    if (!p || busy || slug === current) return;
    busy = true;
    const first = current === null;
    if (push) history.pushState({}, "", urlFor(slug));
    home.pause();
    scroller?.stop();

    if (reduce) {
      mount(p);
      const img = (await within(fetchCover(slug), 4000)) || Object.assign(new Image(), { src: p.cover });
      const shown = img.cloneNode();
      shown.alt = p.name;
      coverIn.replaceChildren(shown);
    } else {
      // the first time, the page is laid out before anything moves, so the flight stays smooth
      if (first) { page.style.visibility = "hidden"; mount(p); scroller.stop(); }
      await fly(p, source, () => {
        if (first) page.style.visibility = "";
        else { mount(p); scroller.stop(); }
        enter(first);
      });
    }
    current = slug;
    lockHome();
    scroller.start();
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    fetchCover(next.slug);
    done();
  }

  /* arriving straight from a link: the loader is still covering the screen */
  async function openDirect(slug) {
    const p = bySlug(slug);
    if (!p) return false;
    busy = true;
    mount(p);
    scroller.stop();
    const img = (await within(fetchCover(slug), 6000)) || Object.assign(new Image(), { src: p.cover });
    const shown = img.cloneNode();
    shown.alt = p.name;
    coverIn.replaceChildren(shown);
    current = slug;
    lockHome();
    return () => { enter(true); scroller.start(); done(); };
  }

  /* ── close ── */
  async function close({ push = true, to = null } = {}) {
    if (busy || current === null) return;
    busy = true;
    if (push) history.pushState({}, "", urlFor(null));
    document.title = HOME_TITLE;
    scroller.stop();

    // the site gets its scrollbar back, so keep the page from shifting underneath it
    root.classList.remove("case-open");
    page.classList.add("is-closing");
    behind.forEach((el) => (el.inert = false));
    if (to) home.jump(to);

    if (!reduce) {
      await gsap.timeline({ defaults: { ease: "fold", duration: 1.05 } })
        .fromTo(page, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(50% 0% 50% 0%)" }, 0)
        .to(content, { scale: 0.97, transformOrigin: `50% ${page.scrollTop + page.clientHeight / 2}px` }, 0);
    }
    unmount();
    content.replaceChildren();
    gsap.set([page, content, bar], { clearProps: "all" });
    page.classList.remove("is-closing");
    page.hidden = true;
    current = null;
    home.resume();
    returnTo?.focus({ preventScroll: true });
    returnTo = null;
    done();
  }

  /* if the address changed while something was moving, catch up with it */
  function done() { busy = false; isReady = true; sync(); }
  function sync() {
    if (busy) return;
    const slug = slugInUrl();
    const wanted = bySlug(slug) ? slug : null;
    if (wanted === current) return;
    wanted ? open(wanted, { push: false }) : close({ push: false });
  }
  window.addEventListener("popstate", sync);

  /* ── clicks ── */
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = linkOf(e);
    if (link) {
      e.preventDefault();
      if (current === null) returnTo = link;
      if (!isReady) { history.replaceState({}, "", urlFor(link.dataset.project)); return; } // opens right after the site's entrance
      const source = $("[data-frame]", link) || $("[data-frame]", link.parentElement) || link.closest("[data-frame]");
      const r = source?.getBoundingClientRect();
      open(link.dataset.project, { source: r && r.width && r.height ? source : null });
      return;
    }
    const exit = e.target.closest?.("[data-case-close]");
    if (exit) {
      e.preventDefault();
      close({ to: exit.dataset.caseClose || null });
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && current !== null) close(); });

  return { openDirect, ready: done, wanted: () => (bySlug(slugInUrl()) ? slugInUrl() : null), isOpen: () => current !== null };
}

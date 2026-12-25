/* ==========================================================================
   03 · Selected work — the section pins and vertical scroll becomes a
   horizontal walk through tall project columns. The gallery slides in from
   the right as it arrives and each frame unfolds (the hero's motion, again).
   Images lean with scroll speed and drift inside their frames; on hover the
   project keeps its colour, the rest go monochrome and a short note rises.
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { work } from "./content.js";

gsap.registerPlugin(ScrollTrigger);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad2 = (n) => String(n).padStart(2, "0");

export function Work({ reduce }) {
  const pin = $("[data-work-pin]");
  const stage = $("[data-work-stage]");
  const track = $("[data-work-track]");
  const end = $("[data-work-end]");
  const idxEl = $("[data-work-index]");
  const fill = $("[data-work-progress]");
  $("[data-work-total]").textContent = pad2(work.length);

  const cols = work.map((p, i) => {
    const el = document.createElement("article");
    el.className = "wcol";
    el.innerHTML = `
      <a class="wcol__link" href="?project=${p.slug}" data-project="${p.slug}" draggable="false" data-cursor="Open project ↗" aria-label="${p.name} — ${p.services.join(", ")}, ${p.year}">
        <header class="wcol__head">
          <h3 class="wcol__name line"><span><i aria-hidden="true"></i>${p.name}</span></h3>
          <span class="wcol__client line muted"><span>${p.client}</span></span>
          <span class="wcol__no">${pad2(i + 1)}</span>
        </header>
        <div class="wcol__media" data-frame>
          <div class="wcol__skew"><div class="wcol__inner"><img alt="${p.name}" decoding="async" draggable="false"></div></div>
          <div class="wcol__desc"><p>${p.desc}</p><span>View case study ↗</span></div>
        </div>
        <footer class="wcol__foot"><span>${p.services.slice(0, 2).join(", ")}</span><span>${p.year}</span></footer>
      </a>`;
    $("img", el).src = p.thumb;
    track.insertBefore(el, end);
    return el;
  });

  // counter: whichever column sits nearest the middle of the screen
  const setActive = () => {
    const mid = innerWidth / 2;
    let best = 0, dist = Infinity;
    cols.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < dist) { dist = d; best = i; }
    });
    const txt = pad2(best + 1);
    if (idxEl.textContent !== txt) idxEl.textContent = txt;
  };

  if (reduce) return;

  const mm = gsap.matchMedia();

  /* desktop: pinned horizontal scroll */
  mm.add("(min-width: 901px)", () => {
    const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth);
    const medias = cols.map((c) => $(".wcol__media", c));

    // counter + progress follow the (smoothed) movement itself, not the raw scroll
    const slide = gsap.to(track, {
      x: () => -distance(), ease: "none",
      onUpdate() { gsap.set(fill, { scaleX: this.progress() }); setActive(); },
    });
    const skewTo = gsap.quickTo(medias, "skewX", { duration: 0.6, ease: "power3" });
    const settle = gsap.delayedCall(0.12, () => skewTo(0)).pause();

    ScrollTrigger.create({
      trigger: pin,
      start: "top top",
      end: () => "+=" + distance(),
      pin: true,
      scrub: 1,
      animation: slide,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        skewTo(gsap.utils.clamp(-4, 4, self.getVelocity() / -350));
        settle.restart(true);
      },
    });

    // each image drifts against the direction of travel
    cols.forEach((c) => {
      gsap.fromTo($(".wcol__inner", c), { xPercent: 6 }, {
        xPercent: -6, ease: "none",
        scrollTrigger: { trigger: c, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
      });
    });

    // arrival: the gallery slides in from the right and the frames unfold
    const arrive = gsap.timeline({
      scrollTrigger: { trigger: pin, start: "top bottom", end: "top top", scrub: 1 },
    });
    arrive.fromTo(stage, { x: () => innerWidth * 0.35 }, { x: 0, ease: "none", duration: 1.3 }, 0);
    cols.forEach((c, i) => {
      arrive.fromTo($(".wcol__media", c), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "fold", duration: 0.7 }, 0.12 + i * 0.1);
      arrive.fromTo($("img", c), { scale: 1.25 }, { scale: 1, ease: "none", duration: 0.8 }, 0.12 + i * 0.1);
    });

    return () => gsap.set([track, stage], { clearProps: "transform" });
  });

  /* mobile: native swipe row, counter follows it */
  mm.add("(max-width: 900px)", () => {
    const onScroll = () => {
      setActive();
      const max = track.scrollWidth - track.clientWidth;
      gsap.set(fill, { scaleX: max > 0 ? track.scrollLeft / max : 0 });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  });

  /* text: lines rise once the section is near */
  const intro = $("[data-work-intro]");
  gsap.timeline({ scrollTrigger: { trigger: pin, start: "top 70%", once: true } })
    .from($$(".line > span", intro), { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0)
    .from([$(".wintro__copy", intro), $(".wintro__hint", intro)], { autoAlpha: 0, y: 14, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.2)
    .from(cols.flatMap((c) => $$(".wcol__head .line > span", c)), { yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.04 }, 0.3)
    .from(cols.map((c) => $(".wcol__foot", c)), { autoAlpha: 0, duration: 1, ease: "power2.out", stagger: 0.05 }, 0.5)
    .from($$(".line > span", end), { yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.06 }, 0.5)
    .from(".work__foot", { autoAlpha: 0, duration: 1, ease: "power2.out" }, 0.4);
}

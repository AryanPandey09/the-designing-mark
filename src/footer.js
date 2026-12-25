/* ==========================================================================
   05 · Contact / footer — the page ends on ink. The footer is uncovered like
   a curtain (it rises slower than the page), the big line rises, and the
   wordmark returns at the very bottom, letter by letter, with the logo blinking
   — the site opens and closes on the same eye.
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

export function Footer({ reduce }) {
  const foot = $(".foot");
  const inner = $("[data-foot-inner]");
  const wm = $("[data-foot-wordmark]");
  const logo = $("[data-foot-logo]");
  const dot = $("[data-foot-dot]");

  /* fit the wordmark to the full width, like the hero */
  const chars = $$("[data-split]", wm).flatMap((el) => new SplitText(el, { type: "chars", charsClass: "char" }).chars);
  const fit = () => {
    const avail = wm.parentElement.clientWidth;
    wm.style.fontSize = "100px";
    wm.style.fontSize = `${(100 * avail) / wm.scrollWidth * 0.995}px`;
  };
  fit();
  document.fonts?.ready.then(() => { fit(); ScrollTrigger.refresh(); });
  window.addEventListener("resize", fit);

  /* copy email */
  const copy = $("[data-copy]");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); } catch (_) { return; }
    copy.textContent = "Copied";
    copy.classList.add("is-done");
    setTimeout(() => { copy.textContent = "Copy email"; copy.classList.remove("is-done"); }, 2000);
  });

  if (reduce) return;

  /* curtain: the footer content lags behind the page as it comes into view */
  gsap.fromTo(inner, { yPercent: -28 }, {
    yPercent: 0, ease: "none",
    scrollTrigger: { trigger: foot, start: "top bottom", end: "bottom bottom", scrub: true },
  });

  /* the big line */
  const title = $("[data-foot-title]");
  gsap.timeline({ scrollTrigger: { trigger: title, start: "top 80%", once: true } })
    .from($$(".foot__kicker > span"), { yPercent: 115, duration: 1.2, ease: "expo.out" }, 0)
    .from($$(".line > span", title), { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: 0.09 }, 0.08)
    .from(".foot__cta .dot", { scale: 0, duration: 0.9, ease: "back.out(3)" }, 0.75)
    .from($$("[data-foot-actions] > *"), { autoAlpha: 0, y: 14, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.4);

  /* columns */
  gsap.from($$(".foot__col"), {
    autoAlpha: 0, y: 18, duration: 1.1, ease: "expo.out", stagger: 0.07,
    scrollTrigger: { trigger: "[data-foot-grid]", start: "top 92%", once: true },
  });

  /* the signature: wordmark rises, the dot lands, the eye blinks */
  gsap.set(chars, { yPercent: 118 });
  gsap.set(dot, { scale: 0 });
  gsap.timeline({ scrollTrigger: { trigger: "[data-foot-brand]", start: "top 95%", once: true } })
    .from(logo, { autoAlpha: 0, scale: 0.6, duration: 1, ease: "expo.out" }, 0)
    .to(chars, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.028 }, 0.1)
    .to(dot, { scale: 1, duration: 0.9, ease: "back.out(3)" }, 0.85)
    .to(logo, { scaleY: 0.1, duration: 0.12, ease: "power2.in" }, 1.2)
    .to(logo, { scaleY: 1, duration: 0.38, ease: "power3.out" }, 1.32);
}

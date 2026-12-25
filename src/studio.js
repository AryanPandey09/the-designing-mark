/* ==========================================================================
   02 · Studio — statement that lights up word by word, services with a
   floating image preview. Same motion language as the hero.
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { services } from "./content.js";
import { previewer } from "./preview.js";

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad2 = (n) => String(n).padStart(2, "0");

export function Studio({ reduce, fine }) {
  /* build the services list */
  const list = $("[data-services]");
  services.forEach((s, i) => {
    const li = document.createElement("li");
    li.className = "service";
    li.dataset.index = i;
    li.innerHTML = `
      <i class="service__rule" aria-hidden="true"></i>
      <span class="service__no line"><span>${pad2(i + 1)}</span></span>
      <span class="service__name line"><span><i aria-hidden="true"></i>${s.name}</span></span>
      <span class="service__tags line"><span>${s.tags}</span></span>`;
    list.appendChild(li);
  });

  if (fine) previewer().bind(list, ".service", (row) => services[+row.dataset.index].img);
  if (reduce) return;

  /* section head: lines rise, hairline draws */
  $$(".sec-head").forEach((head) => {
    gsap.timeline({ scrollTrigger: { trigger: head, start: "top 88%", once: true } })
      .from($(".sec-head__rule", head), { scaleX: 0, duration: 1.6, ease: "fold" }, 0)
      .from($$(".line > span", head), { yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.06 }, 0.1);
  });

  /* statement: each word lights up as it scrolls through the view */
  const statement = $("[data-statement]");
  new SplitText(statement, { type: "words", wordsClass: "word" });
  const parts = $$(".word, .pill, .dot", statement);
  gsap.fromTo(parts, { opacity: 0.12 }, {
    opacity: 1, ease: "none", stagger: 0.1,
    scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
  });
  // the pills widen while you scroll past and can add a line: reserve that room now,
  // so nothing below moves and links land exactly on their section
  const reserve = () => {
    const pills = $$("[data-pill]", statement);
    const saved = pills.map((el) => el.style.cssText);
    statement.style.minHeight = "";
    pills.forEach((el) => Object.assign(el.style, { width: "1.75em", marginLeft: "0.08em", marginRight: "0.08em" }));
    const h = statement.offsetHeight;
    pills.forEach((el, i) => (el.style.cssText = saved[i]));
    statement.style.minHeight = `${h}px`;
  };
  reserve();
  document.fonts?.ready.then(reserve);
  window.addEventListener("resize", reserve);

  // image pills open up inside the sentence
  $$("[data-pill]", statement).forEach((pill) => {
    const st = { trigger: pill, start: "top 88%", end: "top 58%", scrub: 0.6 };
    gsap.fromTo(pill, { width: 0, marginLeft: 0, marginRight: 0 }, { width: "1.75em", marginLeft: "0.08em", marginRight: "0.08em", ease: "none", scrollTrigger: st });
    gsap.fromTo($("img", pill), { scale: 1.5 }, { scale: 1, ease: "none", scrollTrigger: st });
  });

  /* intro copy */
  const intro = $(".studio__intro");
  gsap.timeline({ scrollTrigger: { trigger: intro, start: "top 85%", once: true } })
    .from($$(".line > span", intro), { yPercent: 115, duration: 1.2, ease: "expo.out" }, 0)
    .from([$(".studio__copy", intro), $(".link-arrow", intro)], { autoAlpha: 0, y: 14, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.1);

  /* services: rows draw their hairline, then the text rises */
  ScrollTrigger.batch(".service", {
    start: "top 90%",
    once: true,
    onEnter: (rows) => {
      rows.forEach((row, i) => {
        gsap.timeline({ delay: i * 0.08 })
          .from($(".service__rule", row), { scaleX: 0, duration: 1.4, ease: "fold" }, 0)
          .from($$(".line > span", row), { yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.05 }, 0.15);
      });
    },
  });
}

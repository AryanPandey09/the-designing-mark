/* ==========================================================================
   04 · Archive — every project, filterable, shown as a grid or a list.
   Filtering re-flows the tiles with GSAP Flip (items glide to their new
   places, leavers fold away). The list view borrows the floating preview.
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { archive } from "./content.js";
import { previewer } from "./preview.js";

gsap.registerPlugin(ScrollTrigger, Flip);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad2 = (n) => String(n).padStart(2, "0");

export function Archive({ reduce, fine }) {
  const grid = $("[data-agrid]");
  const list = $("[data-alist]");
  const filtersEl = $("[data-filters]");

  /* filters, with counts */
  const counts = archive.reduce((m, p) => ((m[p.cat] = (m[p.cat] || 0) + 1), m), {});
  const cats = ["All", ...Object.keys(counts)];
  cats.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter" + (i === 0 ? " is-active" : "");
    b.dataset.cat = c;
    b.setAttribute("aria-pressed", i === 0);
    b.innerHTML = `${c}<sup>${pad2(c === "All" ? archive.length : counts[c])}</sup>`;
    filtersEl.appendChild(b);
  });

  /* grid tiles + list rows */
  archive.forEach((p, i) => {
    const t = document.createElement("article");
    t.className = "atile";
    t.dataset.cat = p.cat;
    t.innerHTML = `
      <a class="atile__link" href="?project=${p.slug}" data-project="${p.slug}" data-cursor="Open project ↗" aria-label="${p.title} — ${p.kind}, ${p.year}">
        <div class="atile__media" data-frame><img alt="${p.title}" decoding="async" draggable="false"></div>
        <div class="atile__meta">
          <h3 class="atile__name line"><span>${p.title}</span></h3>
          <span class="atile__year line"><span>${p.year}</span></span>
          <span class="atile__kind line"><span>${p.kind}</span></span>
        </div>
      </a>`;
    $("img", t).src = p.thumb;
    grid.appendChild(t);

    const r = document.createElement("li");
    r.className = "arow";
    r.dataset.cat = p.cat;
    r.dataset.index = i;
    r.innerHTML = `
      <a class="arow__link" href="?project=${p.slug}" data-project="${p.slug}" aria-label="${p.title} — ${p.kind}, ${p.year}">
        <span class="arow__no">${pad2(i + 1)}</span>
        <span class="arow__name">${p.title}</span>
        <span class="arow__kind">${p.kind}</span>
        <span class="arow__year">${p.year}</span>
      </a>`;
    list.appendChild(r);
  });

  if (fine) previewer().bind(list, ".arow", (row) => archive[+row.dataset.index].thumb);

  const tiles = $$(".atile", grid);
  const rows = $$(".arow", list);
  let view = "grid";
  let revealed = reduce;
  let batch = [];

  /* scroll reveals */
  if (!reduce) {
    const head = $("[data-archive-title]");
    gsap.from($$(".line > span", head), {
      yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: head, start: "top 85%", once: true },
    });
    const bar = $("[data-archive-bar]");
    gsap.timeline({ scrollTrigger: { trigger: bar, start: "top 90%", once: true } })
      .from($(".archive__bar-rule", bar), { scaleX: 0, duration: 1.6, ease: "fold" }, 0)
      .from([...$$(".filter", bar), ...$$(".views__btn", bar)], { autoAlpha: 0, y: 10, duration: 1, ease: "expo.out", stagger: 0.04 }, 0.2);

    tiles.forEach((t) => {
      gsap.set($(".atile__media", t), { clipPath: "inset(50% 0% 50% 0%)" });
      gsap.set($("img", t), { scale: 1.3 });
      gsap.set($$(".line > span", t), { yPercent: 115 });
    });
    batch = ScrollTrigger.batch(tiles, {
      start: "top 92%",
      once: true,
      onEnter: (els) => els.forEach((t, i) => revealTile(t, i * 0.08)),
    });
  }

  function revealTile(t, delay = 0) {
    if (t.dataset.shown) return;
    t.dataset.shown = 1;
    gsap.timeline({ delay })
      .to($(".atile__media", t), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "fold" }, 0)
      .to($("img", t), { scale: 1, duration: 2, ease: "expo.out", clearProps: "transform" }, 0.05)
      .to($$(".line > span", t), { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.05 }, 0.45);
  }

  // once the visitor starts using the controls, everything should be visible
  function revealAll() {
    if (revealed) return;
    revealed = true;
    batch.forEach((st) => st.kill());
    tiles.forEach((t) => {
      if (t.dataset.shown) return;
      t.dataset.shown = 1;
      gsap.set($(".atile__media", t), { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set($("img", t), { clearProps: "transform" });
      gsap.set($$(".line > span", t), { yPercent: 0 });
    });
  }

  /* filtering: Flip the visible view, update the hidden one instantly */
  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn || btn.classList.contains("is-active")) return;
    revealAll();
    $$(".filter", filtersEl).forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-pressed", b === btn);
    });
    const cat = btn.dataset.cat;
    const items = view === "grid" ? tiles : rows;
    const others = view === "grid" ? rows : tiles;
    const match = (el) => cat === "All" || el.dataset.cat === cat;

    others.forEach((el) => el.classList.toggle("is-out", !match(el)));
    if (reduce) {
      items.forEach((el) => el.classList.toggle("is-out", !match(el)));
      ScrollTrigger.refresh();
      return;
    }

    const state = Flip.getState(items);
    items.forEach((el) => el.classList.toggle("is-out", !match(el)));
    Flip.from(state, {
      duration: 1.1,
      ease: "fold",
      absolute: true,
      stagger: 0.025,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "expo.out", delay: 0.25 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.45, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  });

  /* grid / list toggle */
  $$("[data-view]").forEach((btn) => btn.addEventListener("click", () => {
    const next = btn.dataset.view;
    if (next === view) return;
    revealAll();
    $$("[data-view]").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-pressed", b === btn);
    });
    const from = view === "grid" ? grid : list;
    const to = next === "grid" ? grid : list;
    view = next;
    const swap = () => {
      from.hidden = true;
      to.hidden = false;
      gsap.set(from, { clearProps: "opacity,visibility,transform" });
      ScrollTrigger.refresh();
      if (reduce) return;
      const shown = (next === "grid" ? tiles : rows).filter((el) => !el.classList.contains("is-out"));
      gsap.fromTo(shown, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.035, clearProps: "transform" });
    };
    if (reduce) return swap();
    gsap.to(from, { autoAlpha: 0, y: 12, duration: 0.35, ease: "power2.in", onComplete: swap });
  }));
}

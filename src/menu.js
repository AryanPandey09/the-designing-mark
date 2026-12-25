/* Full-screen menu for small screens. Opens like the hero's eyelid. */
import gsap from "gsap";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

export function Menu({ reduce, lenis }) {
  const menu = $("[data-menu]");
  const opener = $("[data-menu-open]");
  const lines = $$(".line > span", menu);
  const behind = [$("main"), $("footer.foot")];
  let tl = null, isOpen = false;

  const show = () => {
    if (isOpen) return;
    isOpen = true;
    menu.hidden = false;
    lenis.stop();
    behind.forEach((el) => (el.inert = true));
    opener.setAttribute("aria-expanded", "true");
    $("[data-menu-close]", menu).focus({ preventScroll: true });
    if (reduce) return;
    tl?.kill();
    tl = gsap.timeline()
      .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "fold" }, 0)
      .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.05 }, 0.35);
  };

  const hide = () => {
    if (!isOpen) return;
    isOpen = false;
    lenis.start();
    behind.forEach((el) => (el.inert = false));
    opener.setAttribute("aria-expanded", "false");
    opener.focus({ preventScroll: true });
    if (reduce) { menu.hidden = true; return; }
    tl?.kill();
    tl = gsap.timeline({ onComplete: () => (menu.hidden = true) })
      .to(menu, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: "fold" }, 0);
  };

  opener.addEventListener("click", show);
  // capture: scrolling is released before the link's own glide starts
  menu.addEventListener("click", (e) => { if (e.target.closest("a, [data-menu-close]")) hide(); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  // a phone turned sideways can outgrow the menu
  matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) hide(); });
}

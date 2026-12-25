/* One floating image that follows the cursor over any list it is bound to
   (services, the project index). It opens like an eyelid, swaps images by
   sliding the new one up, and leans with the speed of the pointer. */
import gsap from "gsap";

let api = null;

export function previewer() {
  if (api) return api;
  const root = document.querySelector("[data-preview]");
  const clip = document.querySelector("[data-preview-clip]");
  const cache = new Map();
  const load = (src) => {
    if (!cache.has(src)) { const i = new Image(); i.src = src; i.alt = ""; cache.set(src, i); }
    return cache.get(src);
  };

  gsap.set(root, { autoAlpha: 0 });
  const xTo = gsap.quickTo(root, "x", { duration: 0.7, ease: "power3" });
  const yTo = gsap.quickTo(root, "y", { duration: 0.7, ease: "power3" });
  const rTo = gsap.quickTo(root, "rotation", { duration: 0.9, ease: "power3" });
  let lastX = 0;
  window.addEventListener("pointermove", (e) => {
    xTo(e.clientX - 190);
    yTo(e.clientY);
    rTo(gsap.utils.clamp(-9, 9, (e.clientX - lastX) * 0.5));
    lastX = e.clientX;
  });

  api = {
    bind(list, rowSel, srcOf) {
      let current = null;
      list.querySelectorAll(rowSel).forEach((row) => load(srcOf(row)));
      list.addEventListener("pointerenter", (e) => {
        gsap.set(root, { x: e.clientX - 190, y: e.clientY, autoAlpha: 1 });
        gsap.to(clip, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", overwrite: true });
      });
      list.addEventListener("pointerleave", () => {
        current = null;
        gsap.to(clip, { clipPath: "inset(50% 0% 50% 0%)", duration: 0.6, ease: "fold", overwrite: true });
      });
      list.addEventListener("pointerover", (e) => {
        const row = e.target.closest(rowSel);
        if (!row || row === current) return;
        current = row;
        const img = load(srcOf(row)).cloneNode();
        clip.appendChild(img);
        gsap.fromTo(img, { yPercent: 100, scale: 1.3 }, { yPercent: 0, scale: 1, duration: 0.9, ease: "expo.out" });
        while (clip.children.length > 3) clip.firstElementChild.remove();
      });
    },
  };
  return api;
}

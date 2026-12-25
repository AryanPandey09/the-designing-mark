# The Designing Mark

Website of The Designing Mark, an independent design studio working across brand identity, digital and motion.

Built with [Vite](https://vite.dev), [GSAP](https://gsap.com) and [Lenis](https://lenis.dev).

## Run it

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Publish it

Every upload to `main` is built and published by GitHub Pages (`.github/workflows/pages.yml`):
https://aryanpandey09.github.io/the-designing-mark/

To build it by hand:

```sh
npm run build
```

The finished site is written to `dist/`. Upload that folder to any static host.

## Change the content

All projects, services, the contact email and social links are in `src/content.js`. The current project texts and pictures are placeholders.

Each project has its own address: `/?project=<slug>`.

## Where things are

| File | What it holds |
|---|---|
| `index.html` | Page structure |
| `src/content.js` | All content |
| `src/styles.css` | All styles |
| `src/main.js` | Start-up, hero and opening animation |
| `src/studio.js`, `work.js`, `archive.js`, `footer.js` | One file per section |
| `src/project.js` | Project pages and their transitions |

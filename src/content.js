/* ---------------------------------------------------------------------------
   ALL SITE CONTENT LIVES HERE.

   Everything below is placeholder: names, texts and pictures. To use your own
   pictures, put them in /public/work and write the path, for example
     cover: "work/saanjh/cover.jpg"   (no slash in front)
   --------------------------------------------------------------------------- */

/* Contact details. A social link only appears in the footer once it has a url. */
export const site = {
  email: "hello@thedesigningmark.com",
  socials: [
    { label: "Instagram", url: "" },
    { label: "Behance",   url: "" },
    { label: "LinkedIn",  url: "" },
    { label: "Dribbble",  url: "" },
  ],
};

const pic = (seed, w, h) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

/* One entry per project. Each one gets its own page at /?project=<slug>.
     slug      the address of the page (lowercase, no spaces)
     title     short name (film strip, archive)      name  full name (project page)
     kind      label shown next to the year          cat   filter it belongs to
     ar        width / height of its tile in the film strip
     seed      placeholder picture; replace with cover / thumb / images
     lead      the opening line      brief / idea  the two short texts
     made      what was delivered                                              */
const list = [
  {
    slug: "saanjh", title: "Saanjh", name: "Saanjh Tea House", client: "Darjeeling, India",
    kind: "Identity", cat: "Identity", year: "2026", ar: 0.5, seed: "tdm-w1",
    services: ["Identity", "Packaging", "Art Direction"],
    desc: "A warm, unhurried identity for a tea house — a hand-cut monogram, an earthen palette and packaging as considered as the ritual it holds.",
    lead: "Saanjh means dusk. We built the brand around that hour, when the light turns warm and the kettle goes on.",
    brief: "A family tea house wanted to sell beyond its own valley without losing the feeling of sitting at its table.",
    idea: "A monogram cut by hand from paper, set against colours taken from the hills at sundown. The packs open slowly, in layers, the way the tea is served.",
    made: ["Monogram and wordmark", "Tea tins and gift boxes", "Menus and signage", "Photography direction"],
  },
  {
    slug: "northfield", title: "Northfield", name: "Northfield Atelier", client: "Furniture atelier",
    kind: "Digital", cat: "Digital", year: "2026", ar: 0.78, seed: "tdm-w2",
    services: ["Website", "Motion", "Development"],
    desc: "An editorial website for a furniture maker. Quiet typography, slow transitions and a catalogue that reads like a printed monograph.",
    lead: "Furniture made over months deserves more than a product grid. So the website reads like a book.",
    brief: "Northfield makes a small number of pieces each year. Their old shop gave a hand-built chair the same space as a set of screws.",
    idea: "Every piece became a chapter with its own pace. Pages turn rather than load, drawings sit beside photographs, and prices arrive last.",
    made: ["Website design and build", "Digital catalogue", "Page transitions", "Content guidelines"],
  },
  {
    slug: "ora", title: "Ora", name: "Ora Ceramics", client: "Small-batch studio",
    kind: "Brand system", cat: "Identity", year: "2025", ar: 0.42, seed: "tdm-w3",
    services: ["Naming", "Brand system", "Print"],
    desc: "Naming, identity and a flexible print system — a mark that bends, like clay, across every surface it lands on.",
    lead: "No two pieces leave the kiln the same. The logo follows the same rule.",
    brief: "A new ceramics studio needed a name, a mark and a system simple enough for a team of two to run on their own.",
    idea: "Three letters drawn as soft, turning forms that stretch to fit whatever they sit on: a stamp, a label, a shopfront.",
    made: ["Name and verbal identity", "Flexible logo", "Labels and stamps", "Exhibition posters"],
  },
  {
    slug: "field-notes", title: "Field Notes", name: "Field Notes", client: "Research collective",
    kind: "Editorial", cat: "Editorial", year: "2025", ar: 0.6, seed: "tdm-s4",
    services: ["Editorial design", "Typography"],
    desc: "A yearly publication that turns field research into something people want to keep on the shelf.",
    lead: "Good research is often badly dressed. This one was made to be picked up twice.",
    brief: "Years of interviews, maps and sketches lived in folders nobody opened. The collective wanted a book instead of another report.",
    idea: "The grid comes from a surveyor's notebook. Long essays sit still while the notes move freely around them in the margins.",
    made: ["Publication design", "Type system", "Maps and diagrams", "Print supervision"],
  },
  {
    slug: "halden", title: "Halden", name: "Halden Spirits", client: "Craft distillery",
    kind: "Packaging", cat: "Packaging", year: "2025", ar: 0.9, seed: "tdm-s5",
    services: ["Packaging", "Identity"],
    desc: "Bottles and labels for a small distillery, drawn from the weather it works in.",
    lead: "A label should tell you about a place before you taste it.",
    brief: "Halden was moving from local markets to serious shelves, next to names with a hundred years on them.",
    idea: "Each bottle carries the contour lines of the hill its water comes from. Set side by side, the labels join into one landscape.",
    made: ["Bottle and label design", "Gift cartons", "Wordmark", "Shelf display"],
  },
  {
    slug: "kiln", title: "Kiln & Co.", name: "Kiln & Co.", client: "Homeware brand",
    kind: "Identity", cat: "Identity", year: "2024", ar: 0.48, seed: "tdm-w5",
    services: ["Identity", "Art Direction"],
    desc: "Identity and launch campaign for a homeware label — art-directed still lifes, a heat-shaped wordmark and a calm retail system.",
    lead: "Everyday objects, photographed as if they had all the time in the world.",
    brief: "A homeware label launching into a crowded market needed to look settled from its very first day.",
    idea: "We shaped the wordmark the way heat shapes glass, then kept everything around it quiet so the objects could speak.",
    made: ["Wordmark and identity", "Launch campaign", "Still life photography direction", "Retail system"],
  },
  {
    slug: "monsoon", title: "Monsoon", name: "Monsoon Press", client: "Independent publisher",
    kind: "Motion", cat: "Motion", year: "2024", ar: 0.68, seed: "tdm-w4",
    services: ["Motion", "Editorial"],
    desc: "Title films and a journal on rain, rivers and the people who live by them. A type system built to flex from essay to field note.",
    lead: "Rain has a rhythm. We set the type to it.",
    brief: "An independent publisher wanted its seasonal journal to live on screens as well as on paper, without becoming two different things.",
    idea: "Letters fall, gather and run off the page. The same movement drives the title films and decides how each printed spread is laid out.",
    made: ["Title films", "Journal design", "Animated type system", "Social templates"],
  },
  {
    slug: "paper-moon", title: "Paper Moon", name: "Paper Moon", client: "Children's theatre",
    kind: "Digital", cat: "Digital", year: "2024", ar: 0.44, seed: "tdm-s8",
    services: ["Website", "Illustration"],
    desc: "A website for a travelling theatre that behaves a little like a stage set.",
    lead: "The show starts when the page does.",
    brief: "Families were finding the theatre by word of mouth and then getting lost on a site built for programmers.",
    idea: "Scenes slide in on paper rails, the way the real sets do. Booking a seat takes three steps, all of them on stage.",
    made: ["Website design and build", "Illustration set", "Ticket flow", "Tour posters"],
  },
  {
    slug: "atlas", title: "Atlas", name: "Atlas House", client: "Public library",
    kind: "Wayfinding", cat: "Spatial", year: "2024", ar: 0.8, seed: "tdm-s9",
    services: ["Wayfinding", "Signage"],
    desc: "Signs and maps that help people wander through a library, and still find the way out.",
    lead: "The best sign is the one you never notice you followed.",
    brief: "Five floors, three extensions and a hundred small signs taped up over the years. Visitors kept asking at the desk.",
    idea: "One line runs through the whole building and changes with every floor. Follow it and you arrive; leave it and you discover something.",
    made: ["Wayfinding strategy", "Signage family", "Floor maps", "Icon set"],
  },
  {
    slug: "common", title: "Common", name: "Common Ground", client: "Neighbourhood café",
    kind: "Identity", cat: "Identity", year: "2023", ar: 0.52, seed: "tdm-s10",
    services: ["Identity", "Interior graphics"],
    desc: "A friendly identity for a café that doubles as the neighbourhood's living room.",
    lead: "A place for everyone needs a voice that belongs to no one in particular.",
    brief: "The owners had a room, a roaster and regulars before they ever had a name on the door.",
    idea: "We drew an alphabet from the handwriting of the people who come in every day, and let it cover the cups, the walls and the windows.",
    made: ["Name and identity", "Custom alphabet", "Cups and menus", "Window graphics"],
  },
  {
    slug: "sable", title: "Sable", name: "Sable Skincare", client: "Skincare label",
    kind: "Packaging", cat: "Packaging", year: "2023", ar: 0.62, seed: "tdm-s11",
    services: ["Packaging", "Art Direction"],
    desc: "Packaging for a skincare label with very little to say and nothing to hide.",
    lead: "Seven ingredients. We printed all of them on the front.",
    brief: "A young label wanted to stand apart from shelves full of promises and small print.",
    idea: "The ingredient list became the design. Large, plain and readable, it does the work that slogans usually do.",
    made: ["Packaging range", "Label system", "Product photography direction", "Launch kit"],
  },
  {
    slug: "linen", title: "Linen", name: "The Linen Book", client: "Textile mill",
    kind: "Editorial", cat: "Editorial", year: "2023", ar: 0.46, seed: "tdm-s12",
    services: ["Editorial design", "Print"],
    desc: "A sample book for a textile mill, bound in the cloth it describes.",
    lead: "You read this one with your hands first.",
    brief: "The mill was sending out loose swatches that got lost on studio desks. It needed one object worth keeping.",
    idea: "Each chapter is a weight of cloth, from the lightest to the heaviest. The paper grows thicker along with it.",
    made: ["Sample book", "Binding and materials", "Swatch system", "Mailing box"],
  },
];

/* fill in the picture paths (anything written by hand above wins) */
export const projects = list.map((p) => ({
  cover: pic(p.seed, 2000, 1250),
  thumb: pic(p.seed, 900, 1200),
  src: pic(p.seed, Math.round(800 * p.ar), 800), // film strip tile
  images: [
    pic(`${p.slug}-a`, 2000, 1125),
    pic(`${p.slug}-b`, 1000, 1250),
    pic(`${p.slug}-c`, 1000, 1250),
    pic(`${p.slug}-d`, 1600, 1100),
    pic(`${p.slug}-e`, 900, 1125),
    pic(`${p.slug}-f`, 900, 1125),
    pic(`${p.slug}-g`, 900, 1125),
  ],
  ...p,
}));

export const bySlug = (slug) => projects.find((p) => p.slug === slug);

/* Which projects appear where, by slug */
export const archive = projects;
export const work = ["saanjh", "northfield", "ora", "monsoon", "kiln"].map(bySlug);
export const featured = ["saanjh", "northfield", "ora"].map(bySlug);

/* Services (section 02). `img` shows in the hover preview. */
export const services = [
  { name: "Brand Identity",    tags: "Strategy, Naming, Visual identity, Guidelines", img: pic("tdm-svc-1", 560, 700) },
  { name: "Digital",           tags: "Websites, Product design, Development",          img: pic("tdm-svc-2", 560, 700) },
  { name: "Motion",            tags: "Brand motion, Launch films, 3D",                 img: pic("tdm-svc-3", 560, 700) },
  { name: "Packaging & Print", tags: "Packaging, Editorial, Signage",                  img: pic("tdm-svc-4", 560, 700) },
  { name: "Art Direction",     tags: "Photography, Campaigns, Styling",                img: pic("tdm-svc-5", 560, 700) },
];

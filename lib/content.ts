// Sample content for the Opaline concept. Every name, address, price, review
// and timing here is illustrative and must be confirmed by the client before launch.

export const CLINIC = {
  name: "Opaline",
  address: ["760 Madison Avenue, Suite 4", "New York, NY 10065"],
  phone: "(212) 555-0148",
  phoneHref: "tel:+12125550148",
  email: "hello@opaline-smile.example",
  hours: [
    { days: "Monday to Friday", time: "8:00 am – 6:00 pm" },
    { days: "Saturday", time: "9:00 am – 2:00 pm" },
    { days: "Sunday", time: "Closed" },
  ],
};

/** The scroll story: what really happens to one tooth during porcelain veneers. */
export const STEPS: { when: string; title: string; text: string; head: [string, string]; badge: { value: string; label: string } }[] = [
  {
    when: "Before",
    title: "Your tooth today",
    text: "Coffee stains, a small chip, an uneven edge. The front layer of a tooth, the enamel, is only about 1 mm thick, and it shows every year of wear.",
    head: ["Every year", "leaves a mark."],
    badge: { value: "1 mm", label: "of enamel on the front" },
  },
  {
    when: "Visit 1",
    title: "A 3D scan, not a mould",
    text: "A small wand scans your teeth in about two minutes. No putty, no gagging. We design your new smile on screen and show it to you before anything is touched.",
    head: ["No putty.", "Just light."],
    badge: { value: "2 min", label: "to scan your teeth" },
  },
  {
    when: "Visit 2",
    title: "Gentle shaping",
    text: "About half a millimetre is polished from the front of the tooth, thinner than a fingernail, so the veneer sits flush. You are numb and feel only light pressure.",
    head: ["Shaped,", "barely."],
    badge: { value: "0.5 mm", label: "gently polished away" },
  },
  {
    when: "Our lab",
    title: "A shell of porcelain",
    text: "Our ceramist layers your veneer by hand in porcelain, as thin as a contact lens, matched to the shade and shape you approved on screen.",
    head: ["Porcelain,", "paper thin."],
    badge: { value: "0.3 mm", label: "of hand-layered porcelain" },
  },
  {
    when: "Visit 3",
    title: "Bonded in place",
    text: "The veneer is fixed with dental cement, then a blue curing light sets it rock-hard in seconds. A final polish, and you walk out with your new smile.",
    head: ["Blue light,", "locked in."],
    badge: { value: "20 sec", label: "for the curing light" },
  },
  {
    when: "After",
    title: "Your new smile",
    text: "Porcelain resists coffee and wine stains, looks like natural enamel in daylight and, cared for well, lasts 10 to 15 years.",
    head: ["Bright,", "and still you."],
    badge: { value: "15 yrs", label: "is how long they can last" },
  },
];

export const SHADE_STEPS = [
  { id: "A3", hex: "#e3cd9f", label: "Typical stained tooth" },
  { id: "A2", hex: "#eadbb9", label: "Natural, slightly warm" },
  { id: "A1", hex: "#f0e5cd", label: "Light natural" },
  { id: "B1", hex: "#f5efe1", label: "The most requested white" },
  { id: "BL3", hex: "#f8f6ef", label: "Bright, still natural" },
  { id: "BL1", hex: "#fdfdfb", label: "Brightest professional shade" },
];

export const PLAN: { day: string; rows: { what: string; time: string }[] }[] = [
  {
    day: "Visit 1, Monday",
    rows: [
      { what: "Consultation and photographs", time: "30 min" },
      { what: "3D scan of your teeth", time: "15 min" },
      { what: "Your new smile, previewed on screen", time: "20 min" },
    ],
  },
  {
    day: "Visit 2, Wednesday",
    rows: [
      { what: "Gentle shaping, about 0.5 mm", time: "60 min" },
      { what: "Trial smile to wear home", time: "30 min" },
    ],
  },
  {
    day: "Our lab, the next 7 days",
    rows: [{ what: "Porcelain layered and fired by hand", time: "7 days" }],
  },
  {
    day: "Visit 3, two weeks later",
    rows: [
      { what: "Veneers bonded and polished", time: "90 min" },
      { what: "Bite check and aftercare kit", time: "15 min" },
    ],
  },
];

export const TREATMENTS: { name: string; text: string; meta: string }[] = [
  { name: "Porcelain veneers", text: "Thin porcelain shells that change colour, shape and length.", meta: "From $1,800 per tooth · 3 visits" },
  { name: "Smile makeover", text: "Veneers, whitening and gums planned together as one design.", meta: "From $14,000 · 3 to 6 weeks" },
  { name: "In-office whitening", text: "Up to eight shades lighter in a single 90-minute visit.", meta: "$750 · 1 visit" },
  { name: "Take-home whitening", text: "Custom trays and gel for gentle whitening over two weeks.", meta: "$450 · 2 weeks" },
  { name: "Composite bonding", text: "Chips and gaps repaired with tooth-coloured resin, no drilling.", meta: "From $400 per tooth · 1 visit" },
  { name: "Clear aligners", text: "Near-invisible trays that straighten teeth before veneers.", meta: "From $4,800 · 6 to 18 months" },
  { name: "Porcelain crowns", text: "Full-coverage porcelain for broken or heavily filled teeth.", meta: "From $1,700 · 2 visits" },
  { name: "Gum contouring", text: "A laser evens a gummy or uneven gum line in one visit.", meta: "From $950 · 1 visit" },
  { name: "Digital smile preview", text: "See your new smile on screen before you decide anything.", meta: "$250, credited to treatment" },
];

export const REVIEWS: { name: string; place: string; img: string; alt: string; quote: string; treatment: string }[] = [
  {
    name: "Nia W.",
    place: "Harlem",
    img: "/photos/review-nia.jpg",
    alt: "Nia laughing, looking back over her shoulder",
    quote: "I saw my new smile on the screen before they touched a single tooth. Two weeks later it was in my mouth, and it looks like me, only brighter.",
    treatment: "Eight porcelain veneers",
  },
  {
    name: "Claire M.",
    place: "Upper East Side",
    img: "/photos/review-claire.jpg",
    alt: "Claire in a white blazer, smiling",
    quote: "I was terrified of looking fake. Nobody at work noticed I had veneers, they just said I looked well rested.",
    treatment: "Smile makeover",
  },
  {
    name: "Daniel K.",
    place: "Brooklyn",
    img: "/photos/review-daniel.jpg",
    alt: "Daniel in a navy sweater, laughing",
    quote: "Ninety minutes of whitening before my wedding. Seven shades lighter, no sensitivity the next day.",
    treatment: "In-office whitening",
  },
  {
    name: "Grace L.",
    place: "Tribeca",
    img: "/photos/review-grace.jpg",
    alt: "Grace in a white shirt, smiling with arms folded",
    quote: "They fixed a chip I had hidden for ten years in one appointment. I smile in photos again.",
    treatment: "Composite bonding",
  },
  {
    name: "Arjun S.",
    place: "Midtown",
    img: "/photos/review-arjun.jpg",
    alt: "Arjun in a grey blazer and glasses, smiling",
    quote: "The scan took two minutes and the trial smile let me live with the shape for a week before saying yes.",
    treatment: "Six porcelain veneers",
  },
];

export const FAQ: { tab: string; q: string; a: string }[] = [
  {
    tab: "Pain",
    q: "Do veneers hurt?",
    a: "No. The tooth is numbed before the gentle shaping, so you feel light pressure but no pain. Most people go straight back to work. Some feel mild sensitivity for a day or two.",
  },
  {
    tab: "Look",
    q: "Will they look fake?",
    a: "Not when they are designed for your face. We match shade, shape and translucency to your skin, lips and remaining teeth, and you approve a trial smile before anything permanent is made.",
  },
  {
    tab: "Lifespan",
    q: "How long do veneers last?",
    a: "Porcelain veneers usually last 10 to 15 years with normal brushing, flossing and check-ups. Avoid biting ice or opening packages with your teeth, and wear a night guard if you grind.",
  },
  {
    tab: "Cost",
    q: "What does it cost?",
    a: "Porcelain veneers start at $1,800 per tooth; most smiles need six to ten. Your exact plan and fee are written down after your consultation. Financing over 12 to 24 months is available.",
  },
  {
    tab: "Whitening",
    q: "Is whitening safe for my enamel?",
    a: "Yes. Professional whitening lifts stains from inside the enamel without wearing it away. We protect your gums during treatment and use a desensitising gel to keep sensitivity low.",
  },
  {
    tab: "Fit",
    q: "Am I a good candidate?",
    a: "Most adults with healthy gums are. If you have decay, gum disease or a heavy grind, we treat that first. The consultation and 3D scan tell us exactly what will work for you.",
  },
];

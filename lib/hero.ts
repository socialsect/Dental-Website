// Shared, mutable state between the hero's HTML controls and the 3D scene.
// It lives outside React so dragging never re-renders anything.

export type Spot = {
  id: string;
  title: string;
  text: string;
  /** point on the molar, in its own coordinates */
  local: [number, number, number];
  /** which way that point faces, so it hides when it turns away */
  normal: [number, number, number];
};

export const SPOTS: Spot[] = [
  {
    id: "enamel",
    title: "Enamel",
    text: "The glossy outer shell, the hardest material in your body. Whitening brightens it from within.",
    local: [-0.3, 1.0, 0.24],
    normal: [-0.2, 0.9, 0.4],
  },
  {
    id: "crown",
    title: "Crown",
    text: "The part you see when you smile. Veneers and porcelain crowns reshape it.",
    local: [0.05, 0.56, 0.62],
    normal: [0.05, 0.1, 1],
  },
  {
    id: "roots",
    title: "Roots",
    text: "Hold the tooth in the jaw. Cosmetic treatment leaves them untouched.",
    local: [-0.4, -0.42, 0.36],
    normal: [-0.5, 0, 0.85],
  },
];

export const TINTS = [
  { id: "A3", label: "A3, stained", swatch: "#e2cb98", tint: "#e3cd9a" },
  { id: "A1", label: "A1, natural", swatch: "#efe4ca", tint: "#efe2c4" },
  { id: "B1", label: "B1, bright", swatch: "#f6f1e6", tint: "#f8f3e8" },
  { id: "BL1", label: "BL1, brightest", swatch: "#ffffff", tint: "#ffffff" },
];

export const hero = {
  /** extra turn and tilt from dragging, and their spin after letting go */
  yaw: 0,
  pitch: 0,
  vy: 0,
  vp: 0,
  dragging: false,
  /** on phones: the free space between the title lines, in px from the top of the stage */
  band: null as { top: number; bottom: number } | null,
  /** set once the visitor has turned the molar themselves */
  touched: false,
  /** the one demonstration turn after the entrance has played */
  demoed: false,
  /** colour the molar is easing towards */
  tint: "#ffffff",
  /** a brief shine when a new shade is picked, 1 fading to 0 */
  flash: 0,
  /** true while a hotspot is hovered or open: the molar holds still so it can be read and clicked */
  hold: false,
  /** the hotspot buttons, positioned each frame by the scene */
  spotEls: [] as (HTMLElement | null)[],
};

export const samples = {
  "Checkout label": "Continue to checkout",
  "German compound": "Benachrichtigungseinstellungen speichern",
  "Japanese label": "ご注文内容とお届け先の情報を確認して次へ進む",
  "File name": "quarterly-report-final-revisions-2026.pdf",
  "Unbroken ID": "ORD36B87W2424PSKEX41W5026",
  "Short label": "Confirm",
};
export const variants = {
  Button: { font: 24, padding: 20, weight: 600 },
  Badge: { font: 18, padding: 14, weight: 600 },
  Heading: { font: 36, padding: 0, weight: 680 },
};
export type Variant = keyof typeof variants;
export const initial = {
  text: samples["Checkout label"],
  width: 216,
  variant: "Button" as Variant,
  wrap: false,
  ...variants.Button,
};
export type Settings = typeof initial;
export const limits = {
  width: [120, 400],
  padding: [0, 40],
  font: [10, 48],
  weight: [100, 900],
} as const;
export function clamp(n: number, key: keyof typeof limits) {
  const [min, max] = limits[key];
  return Math.min(max, Math.max(min, Math.round(n)));
}
export function typeStyle({ font, weight }: Settings) {
  return {
    fontSize: font,
    fontWeight: weight,
    lineHeight: 1.25,
    letterSpacing: "-0.03em",
  };
}
export function cssFor({ width, wrap, font, padding, weight }: Settings) {
  return [
    "box-sizing: border-box;",
    "display: block;",
    "width: " + width + "px;",
    "max-width: 100%;",
    "padding-inline: " + padding + "px;",
    "font: " + weight + " " + font + "px/1.25 'Geist Variable', sans-serif;",
    "letter-spacing: -0.03em;",
    "white-space: " + (wrap ? "normal" : "nowrap") + ";",
    "overflow-wrap: " + (wrap ? "anywhere" : "normal") + ";",
    "overflow: hidden;",
  ].join("\n");
}

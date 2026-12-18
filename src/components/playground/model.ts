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
};
export function cssFor({ width, wrap, variant }: typeof initial) {
  const { padding, font, weight } = variants[variant];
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

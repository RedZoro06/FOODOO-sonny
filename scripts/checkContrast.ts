// scripts/checkContrast.ts
import { readFileSync } from "node:fs";

interface Pair {
  text: string;
  background: string;
  use: string;
  min: number;
}

const PAIRS: Pair[] = [
  { text: "ink", background: "cream", use: "body text on page", min: 4.5 },
  { text: "ink", background: "paper", use: "body text on cards", min: 4.5 },
  {
    text: "muted",
    background: "cream",
    use: "secondary text on page",
    min: 4.5,
  },
  {
    text: "muted",
    background: "paper",
    use: "secondary text on cards",
    min: 4.5,
  },
  {
    text: "ink",
    background: "yellow",
    use: "selected tab, sticker, chips",
    min: 4.5,
  },
  { text: "ink", background: "sky", use: "estimate tag, info note", min: 4.5 },
  { text: "ink", background: "mint", use: "closed badge", min: 4.5 },
  {
    text: "ink",
    background: "orange",
    use: "primary button, sold-out tile",
    min: 4.5,
  },
  { text: "paper", background: "navy", use: "toast, logo letters", min: 4.5 },
  { text: "navy", background: "cream", use: "links on page", min: 4.5 },
  { text: "navy", background: "paper", use: "links on cards", min: 4.5 },
  { text: "danger", background: "paper", use: "error text on cards", min: 4.5 },
  { text: "danger", background: "cream", use: "error text on page", min: 4.5 },
  { text: "paper", background: "danger", use: "danger button label", min: 4.5 },
  {
    text: "line-strong",
    background: "paper",
    use: "input borders (UI component)",
    min: 3,
  },
  {
    text: "line-strong",
    background: "cream",
    use: "borders on page (UI component)",
    min: 3,
  },
  {
    text: "navy",
    background: "yellow",
    use: "focus ring on selected tab",
    min: 3,
  },
  { text: "navy", background: "cream", use: "focus ring on page", min: 3 },
];

function readTokens(path: string): Map<string, string> {
  const css = readFileSync(path, "utf8");
  const tokens = new Map<string, string>();
  for (const match of css.matchAll(
    /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
  )) {
    const name = match[1];
    const value = match[2];
    if (name !== undefined && value !== undefined) {
      tokens.set(name, value);
    }
  }
  return tokens;
}

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const tokens = readTokens(process.argv[2] ?? "src/styles/tokens.css");
let failed = 0;
const rows: string[] = [];
for (const pair of PAIRS) {
  const fg = tokens.get(pair.text);
  const bg = tokens.get(pair.background);
  if (fg === undefined || bg === undefined) {
    rows.push(`MISSING  ${pair.text} on ${pair.background}`);
    failed += 1;
    continue;
  }
  const ratio = contrast(fg, bg);
  const ok = ratio >= pair.min;
  if (!ok) {
    failed += 1;
  }
  rows.push(
    `${ok ? "PASS" : "FAIL"}  ${ratio.toFixed(2).padStart(5)}:1  need ${pair.min}  ${pair.text} on ${pair.background}  (${pair.use})`,
  );
}
process.stdout.write(
  `${rows.join("\n")}\n${failed === 0 ? "all pairs pass" : `${failed} pair(s) fail`}\n`,
);
process.exit(failed === 0 ? 0 : 1);

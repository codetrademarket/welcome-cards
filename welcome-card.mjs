/**
 * Draws a welcome picture for a new member: 1000 x 360, as a PNG.
 *
 *   const png = await welcomeCard({ name: "Mira", server: "Pixel Harbour", number: 128 });
 *
 * Four looks: "night", "paper", "terminal" and "tide". Every one of them copes with
 * names of 1 letter and of 32, and with an avatar that doesn't load.
 */
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

GlobalFonts.registerFromPath(fileURLToPath(new URL("./fonts/SpaceGrotesk.woff2", import.meta.url)), "Card");

const W = 1000, H = 360;
/** Discord names can hold any script and emojis. What our font doesn't have, the computer's own fonts draw. */
const FONT = `Card, "Noto Sans", "Noto Sans CJK JP", "Noto Color Emoji", "Segoe UI", "Segoe UI Emoji", sans-serif`;
const MONO = `"DejaVu Sans Mono", Consolas, Menlo, monospace`;

/** The same name always gives the same numbers, so somebody's card doesn't change when it is drawn again. */
function dice(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}
/** The biggest size at which a text still fits. If even the smallest is too wide, the end is cut. */
function fit(x, text, width, big, small, face = FONT, weight = 700) {
  let size = big;
  const wide = (t) => ((x.font = `${weight} ${size}px ${face}`), x.measureText(t).width > width);
  while (size > small && wide(text)) size -= 2;
  if (!wide(text)) return { size, text };
  const letters = [...text];
  while (letters.length > 1 && wide(letters.join("") + "…")) letters.pop();
  return { size, text: letters.join("").trimEnd() + "…" };
}
const round = (x, l, t, w, h, r) => (x.beginPath(), x.roundRect(l, t, w, h, r));
/** 1 becomes 1st, 22 becomes 22nd, 113 becomes 113th. */
export const place = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

/** The avatar, or the first letter of the name when there is none. */
async function face(x, { avatar, name }, cx, cy, r, back, ink, square = 0) {
  const img = avatar ? await loadImage(avatar).catch(() => null) : null;
  x.save();
  square ? round(x, cx - r, cy - r, 2 * r, 2 * r, square) : (x.beginPath(), x.arc(cx, cy, r, 0, Math.PI * 2));
  x.clip();
  if (img) {
    const k = Math.max((2 * r) / img.width, (2 * r) / img.height);
    x.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
  } else {
    x.fillStyle = back;
    x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    x.fillStyle = ink;
    x.font = `700 ${r}px ${FONT}`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(([...name.trim()][0] ?? "?").toUpperCase(), cx, cy + r * 0.05);
  }
  x.restore();
}

const LOOKS = {
  /** Stars, a moon and a line of hills. */
  async night(x, o, w) {
    const d = dice(o.name), sky = x.createLinearGradient(0, 0, 0, H);
    [["#0b1026", 0], ["#1c1b4b", 0.55], ["#51307a", 1]].forEach(([c, s]) => sky.addColorStop(s, c));
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) {
      x.globalAlpha = 0.25 + d() * 0.75;
      x.fillStyle = d() > 0.85 ? "#ffd9a0" : "#ffffff";
      x.beginPath();
      x.arc(d() * W, d() * H * 0.8, 0.5 + d() * d() * 1.8, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    const glow = x.createRadialGradient(850, 88, 8, 850, 88, 190);
    glow.addColorStop(0, "#ffe6b8aa");
    glow.addColorStop(1, "#ffe6b800");
    x.fillStyle = glow;
    x.fillRect(620, 0, 380, 300);
    x.fillStyle = "#ffe9c4";
    x.beginPath();
    x.arc(850, 88, 40, 0, 7);
    x.fill();
    ["#2b2160", "#1f1a4c", "#14123a"].forEach((c, k) => {
      const a = d() * 9, y = 268 + k * 30;
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, H);
      for (let i = 0; i <= W; i += 10) x.lineTo(i, y - 26 * Math.sin(i / (150 - k * 25) + a) - 12 * Math.sin(i / 47 + a * 2));
      x.lineTo(W, H);
      x.fill();
    });
    x.shadowColor = "#a78bfa";
    x.shadowBlur = 34;
    x.fillStyle = "#c4b5fd";
    x.beginPath();
    x.arc(180, 172, 101, 0, 7);
    x.fill();
    x.shadowBlur = 0;
    await face(x, o, 180, 172, 94, "#3b2f86", "#f4efff");
    x.fillStyle = "#b9b2e6";
    x.font = `500 27px ${FONT}`;
    x.fillText(w.hello, 326, 128);
    const n = fit(x, o.name, 610, 74, 30);
    x.fillStyle = "#ffffff";
    x.fillText(n.text, 323, 134 + n.size * 0.86);
    x.fillStyle = "#d9d3f7";
    x.font = `500 25px ${FONT}`;
    x.fillText(w.line, 326, 134 + n.size * 0.86 + 52);
  },
  /** A name tag, like at a meeting. */
  async paper(x, o, w) {
    x.fillStyle = "#e8dfcf";
    x.fillRect(0, 0, W, H);
    const d = dice(o.name);
    x.globalAlpha = 0.05;
    x.fillStyle = "#5b4a33";
    for (let i = 0; i < 900; i++) x.fillRect(d() * W, d() * H, 1 + d() * 2, 1 + d() * 2);
    x.globalAlpha = 1;
    x.save();
    x.translate(W / 2, H / 2);
    x.rotate((d() - 0.5) * 0.035);
    x.shadowColor = "#4a3a2255";
    x.shadowBlur = 26;
    x.shadowOffsetY = 10;
    x.fillStyle = "#fffdf8";
    round(x, -440, -140, 880, 280, 22);
    x.fill();
    x.shadowColor = "transparent";
    x.save();
    round(x, -440, -140, 880, 280, 22);
    x.clip();
    x.fillStyle = "#d9482b";
    x.fillRect(-440, -140, 880, 74);
    x.restore();
    x.fillStyle = "#fff8ee";
    x.textAlign = "center";
    x.font = `700 32px ${FONT}`;
    x.fillText(w.hello.toUpperCase(), 0, -92);
    await face(x, o, -322, 38, 78, "#f3d9b8", "#8c2f1c", 18);
    const n = fit(x, o.name, 600, 82, 30);
    x.fillStyle = "#2a2118";
    x.textAlign = "left";
    x.fillText(n.text, -216, 38 + n.size * 0.24);
    x.strokeStyle = "#d8cdbb";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-216, 74);
    x.lineTo(400, 74);
    x.stroke();
    x.fillStyle = "#7b6d5a";
    x.font = `500 23px ${FONT}`;
    x.fillText(w.line, -216, 108);
    x.restore();
  },
  /** For servers of people who like a black window with green letters. */
  async terminal(x, o, w) {
    x.fillStyle = "#05080a";
    x.fillRect(0, 0, W, H);
    round(x, 28, 26, W - 56, H - 52, 14);
    x.fillStyle = "#0b1213";
    x.fill();
    x.strokeStyle = "#1f3a35";
    x.lineWidth = 2;
    x.stroke();
    x.save();
    round(x, 28, 26, W - 56, H - 52, 14);
    x.clip();
    x.fillStyle = "#10201e";
    x.fillRect(28, 26, W - 56, 42);
    x.restore();
    x.font = `400 18px ${MONO}`;
    x.fillStyle = "#6f9a8f";
    x.fillText(`${o.server.toLowerCase().replace(/\s+/g, "-")}: members`, 50, 53);
    await face(x, o, 146, 206, 82, "#12312a", "#6ef2b4", 10);
    x.strokeStyle = "#2ee59d";
    round(x, 60, 120, 172, 172, 14);
    x.stroke();
    const row = (y, a, b, c = "#d7f5e8") => {
      x.font = `400 23px ${MONO}`;
      x.fillStyle = "#4f7a6e";
      x.fillText(a, 276, y);
      const t = fit(x, b, 640 - x.measureText(a + " ").width, 23, 15, MONO, 400);
      x.fillStyle = c;
      x.fillText(t.text, 276 + 158, y);
    };
    x.font = `400 23px ${MONO}`;
    x.fillStyle = "#2ee59d";
    x.fillText("$ members --newest", 276, 126);
    row(176, "name", o.name, "#ffffff");
    row(214, "server", o.server);
    if (o.number) row(252, "number", String(o.number));
    x.fillStyle = "#2ee59d";
    x.font = `400 23px ${MONO}`;
    x.fillText(`> ${w.hello.toLowerCase()}`, 276, 300);
    x.fillRect(276 + x.measureText(`> ${w.hello.toLowerCase()} `).width, 282, 13, 23);
    x.globalAlpha = 0.05;
    x.fillStyle = "#9cffd9";
    for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1);
    x.globalAlpha = 1;
  },
  /** Waves that look different for every name. */
  async tide(x, o, w) {
    const d = dice(o.name), hue = [[197, 172], [345, 18], [262, 200], [150, 190]][Math.floor(d() * 4)];
    const back = x.createLinearGradient(0, 0, W, H);
    back.addColorStop(0, `hsl(${hue[0]} 85% 93%)`);
    back.addColorStop(1, `hsl(${hue[1]} 80% 86%)`);
    x.fillStyle = back;
    x.fillRect(0, 0, W, H);
    for (let k = 0; k < 6; k++) {
      const a = d() * 7, b = 0.7 + d() * 0.7;
      x.fillStyle = `hsl(${hue[0] + (hue[1] - hue[0]) * (k / 5)} 72% ${72 - k * 7}% / 0.55)`;
      x.beginPath();
      x.moveTo(W, 0);
      for (let y = 0; y <= H; y += 6) x.lineTo(610 + k * 62 + 40 * Math.sin((y / 74) * b + a) + 18 * Math.sin(y / 31 + a * 3), y);
      x.lineTo(W, H);
      x.fill();
    }
    await face(x, o, 806, 180, 104, `hsl(${hue[0]} 60% 32%)`, "#ffffff");
    x.lineWidth = 10;
    x.strokeStyle = "#ffffff";
    x.beginPath();
    x.arc(806, 180, 108, 0, 7);
    x.stroke();
    const ink = `hsl(${hue[0]} 70% 17%)`;
    x.fillStyle = ink;
    x.font = `700 30px ${FONT}`;
    x.fillText(w.hello, 66, 118);
    const n = fit(x, o.name, 560, 88, 30);
    x.fillText(n.text, 62, 126 + n.size * 0.88);
    x.globalAlpha = 0.78;
    x.font = `500 24px ${FONT}`;
    x.fillText(w.line, 66, 126 + n.size * 0.88 + 52);
    x.globalAlpha = 1;
  },
};
export const looks = Object.keys(LOOKS);

/**
 * @param {object} o
 * @param {string} o.name      the member's name
 * @param {string} o.server    the name of your server
 * @param {number} [o.number]  how many members there are now
 * @param {string|Buffer} [o.avatar]  an address or a picture
 * @param {string} [o.look]    "night", "paper", "terminal" or "tide"
 * @param {{hello?: string, line?: string}} [o.words]  your own words, in any language
 * @returns {Promise<Buffer>} a PNG
 */
export async function welcomeCard({ name, server, number, avatar, look = "night", words = {} }) {
  if (!LOOKS[look]) throw new Error(`There is no look called "${look}". Choose one of: ${looks.join(", ")}`);
  const o = { name: String(name ?? "").replace(/\s+/g, " ").trim() || "somebody", server: String(server ?? "our server"), number, avatar };
  const canvas = createCanvas(W, H), x = canvas.getContext("2d");
  await LOOKS[look](x, o, { hello: words.hello ?? "Welcome", line: words.line ?? (number ? `You are the ${place(number)} member of ${o.server}` : `Good to have you in ${o.server}`) });
  return canvas.encode("png");
}

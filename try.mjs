/** Draws every look once into the folder "cards", without Discord. */
import { mkdir, writeFile } from "node:fs/promises";
import { looks, welcomeCard } from "./welcome-card.mjs";
await mkdir("cards", { recursive: true });
for (const look of looks) await writeFile(`cards/${look}.png`, await welcomeCard({ name: process.argv[2] ?? "Mira", server: "Pixel Harbour", number: 128, look }));
console.log(`Look into the folder "cards": ${looks.join(", ")}`);

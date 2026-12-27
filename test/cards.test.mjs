import assert from "node:assert/strict";
import { test } from "node:test";
import { loadImage } from "@napi-rs/canvas";
import { looks, place, welcomeCard } from "../welcome-card.mjs";
import { greet } from "../bot.mjs";

const NAMES = ["M", "Mira", "W".repeat(32), "名前がとても長い人です、本当に長いです", "😀 party 🎉", "   ", "<b>x</b>"];
for (const look of looks)
  test(`${look}: every kind of name gives a picture of the right size`, async () => {
    for (const name of NAMES) {
      const i = await loadImage(await welcomeCard({ name, server: "Pixel Harbour", number: 7, look }));
      assert.deepEqual([i.width, i.height], [1000, 360]);
    }
  });
test("an avatar that doesn't load becomes a letter", async () => assert.ok((await welcomeCard({ name: "Mira", server: "S", avatar: "http://127.0.0.1:9/no.png" })).length > 1000));
test("the same name gives the same card", async () => assert.ok((await welcomeCard({ name: "Mira", server: "S" })).equals(await welcomeCard({ name: "Mira", server: "S" }))));
test("a look that doesn't exist says which ones do", () => assert.rejects(welcomeCard({ name: "a", server: "b", look: "neon" }), /night, paper, terminal, tide/));
test("numbers", () => assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 102, 111, 113, 1003].map(place), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "102nd", "111th", "113th", "1003rd"]));
test("the bot sends one picture and only mentions the new member", async () => {
  const sent = [];
  const member = { id: "42", displayName: "Mira", guild: { name: "Pixel Harbour", memberCount: 128 }, displayAvatarURL: () => "http://127.0.0.1:9/a.png", toString: () => "<@42>" };
  await greet(member, { send: async (m) => sent.push(m) }, "random");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].content, "<@42>");
  assert.deepEqual(sent[0].allowedMentions, { users: ["42"] });
  assert.equal(sent[0].files[0].name, "welcome.png");
});

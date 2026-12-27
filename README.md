# Welcome Cards

![Welcome cards in four looks: night sky, paper, terminal and waves](docs/picture.jpg)

Draws a picture for everybody who joins your Discord server: their avatar, their name and
which member they are. Four looks: `night`, `paper`, `terminal`, `tide`.

The hills, the stars and the waves are worked out from the name. So everybody has their
own card, and it stays the same when it is drawn again.

## Look at it first, without Discord

You need [Node](https://nodejs.org) 20.6 or newer.

```bash
npm install
npm run try -- "Any name"
```

Then open the pictures in the folder `cards`.

## As a bot

1. Make an app at [discord.com/developers](https://discord.com/developers/applications). Under
   **Bot**, press **Reset Token** and keep the token to yourself.
2. On the same page, switch on **Server Members Intent**. Without it Discord doesn't say who
   joined.
3. Under **OAuth2, URL Generator** choose `bot` with **Send Messages** and **Attach Files**,
   open the address at the bottom and invite the bot.
4. Copy `.env.example` to `.env`, fill in the token and the channel.
5. `npm start`

## In a bot you already have

```js
import { welcomeCard } from "./welcome-card.mjs";

const png = await welcomeCard({
  name: member.displayName,
  server: member.guild.name,
  number: member.guild.memberCount,
  avatar: member.displayAvatarURL({ extension: "png", size: 256 }),
  look: "tide",
  words: { hello: "Bienvenida", line: "Qué bien que estés aquí" },
});
```

## Good to know

- Names from 1 to 32 letters fit, also with emojis and in other scripts. What the font in the
  folder doesn't have is drawn with the fonts of the computer it runs on. On a small Linux
  server you may need `fonts-noto-cjk` and `fonts-noto-color-emoji` for that.
- When an avatar doesn't load, the first letter takes its place.
- `npm test` draws every look with difficult names.
- It was tried with a pretend server, not with yours. Send yourself a first card before you
  announce it.

MIT licence, see [LICENSE](LICENSE). The font is Space Grotesk, see `fonts/OFL.txt`.

## Also on the market

[![Get it on codetrademarket](https://codetrademarket.com/badge.svg)](https://codetrademarket.com/listing/15d41492-a202-44c4-ac60-3bb5a14e46a4)

The same thing as one download, and the place for a question that isn't a bug. Made by
[codetrademarket](https://codetrademarket.com), where people sell and [swap code](https://codetrademarket.com/swap).

An AI helped to make this. What was tried, and what wasn't, stands above.

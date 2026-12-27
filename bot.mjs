/**
 * A small bot that greets new members with a picture. Everything you may want to
 * change stands in the file .env (see .env.example).
 */
import { AttachmentBuilder, Client, Events, GatewayIntentBits } from "discord.js";
import { looks, welcomeCard } from "./welcome-card.mjs";

const { DISCORD_TOKEN, CHANNEL_ID, LOOK = "night", HELLO, LINE } = process.env;

/** What is sent when somebody joins. On its own, so it can be tried without Discord. */
export async function greet(member, channel, look = LOOK) {
  const number = member.guild.memberCount;
  const png = await welcomeCard({
    name: member.displayName,
    server: member.guild.name,
    number,
    look: look === "random" ? looks[Math.floor(Math.random() * looks.length)] : look,
    avatar: member.displayAvatarURL({ extension: "png", size: 256 }),
    words: { ...(HELLO ? { hello: HELLO } : {}), ...(LINE ? { line: LINE.replaceAll("{server}", member.guild.name).replaceAll("{number}", number) } : {}) },
  });
  await channel.send({ content: `${member}`, files: [new AttachmentBuilder(png, { name: "welcome.png", description: `Welcome, ${member.displayName}` })], allowedMentions: { users: [member.id] } });
}

if (import.meta.main ?? process.argv[1]?.endsWith("bot.mjs")) {
  if (!DISCORD_TOKEN || !CHANNEL_ID) {
    console.error("Copy .env.example to .env and fill in DISCORD_TOKEN and CHANNEL_ID first.");
    process.exit(1);
  }
  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
  client.once(Events.ClientReady, (c) => console.log(`Ready as ${c.user.tag}. New members are greeted in the look "${LOOK}".`));
  client.on(Events.GuildMemberAdd, async (member) => {
    try {
      const channel = await client.channels.fetch(CHANNEL_ID);
      if (channel?.isTextBased() && channel.guildId === member.guild.id) await greet(member, channel);
    } catch (e) {
      // one card that can't be drawn or sent must not stop the bot
      console.error("No card for", member.id, "-", e.message);
    }
  });
  await client.login(DISCORD_TOKEN);
}

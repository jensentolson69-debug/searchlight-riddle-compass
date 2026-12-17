// Adapted from Steal a Brainrot Wiki contributors, CC BY-SA 4.0.
// Dated facts about machine, fuse and wheel rewards; not live availability or drop odds.
export const MACHINE_KNOWLEDGE_VERSION = "machines-2026-12-17-v2";

const WIKI = "https://stealabrainrot.wiki/wiki";
const records = [
  { subject: "Christmas Fuse (2026)", source: "user-confirmed", text: "Latest fuse as of December 2026; snow-globe machine. Best brainrot: Krampus (user-confirmed; $450M/s, passed Phoenix on December 5, 2026). A fuse riddle naming no machine means this one." },
  { subject: "Santa's Fuse (Christmas 2025)", source: `${WIKI}/santas-fuse/`, text: "Added in Update 28 (December 6, 2025), removed January 3, 2026. Best brainrot: Dragon Gingerini ($350M/s after its February 2026 buff). Cooki and Milki is second and Los Candies is the 3rd best." },
  { subject: "Witch Fuse (Halloween 2025)", source: `${WIKI}/witch-fuse/`, text: "Ran October 11 to November 8, 2025. Best brainrot: Headless Horseman (user-confirmed for Halloween/Witch fuse; later buffed to OG). Spooky and Pumpky is next." },
  { subject: "Haunted Fuse (Halloween 2026)", source: `${WIKI}/phoenix/`, text: "Added in Update 69, replacing the Craft Machine. Best brainrot: Phoenix ($425M/s; its page says it is the best Haunted Fuse brainrot). Others include Plant Bros, Medusini and Demonini, Sammyni Spookyni and Oni Oni Panda." },
  { subject: "Divine Fuse", source: `${WIKI}/myth-bros/`, text: "Released after a community poll on February 28, 2026 (Update 41 listing March 7, 2026); replaced by the Cyber Craft Machine in Update 47. Best brainrot: Griffin ($400M/s; needs 4 Strawberry Elephants and fuse luck, 13% max chance)." },
  { subject: "Summer Fuse", source: `${WIKI}/venuspino/`, text: "Released in Update 52 (May 23, 2026), removed August 1, 2026; longest-running machine. Best brainrot: Dragon Aquanini ($375M/s, the summer reskin of Dragon Cannelloni). Venuspino is the 2nd best." },
  { subject: "Fuse Machine (2025 and 2026)", source: `${WIKI}/fuse-machine/`, text: "Original machine added August 1, 2025 (Update 10), removed September 6, 2025; its top listed brainrot was La Supreme Combinasion. It returned January 24, 2026 (Update 35) with Hydra Dragon Cannelloni as the top brainrot and Popcuru and Fizzuru as the second best Secret. During Admin Abuse, Celestial Pegasus or Cerberus temporarily replaced Hydra Dragon Cannelloni. Which year a riddle means is not assumed." },
  { subject: "RNG Machine", source: `${WIKI}/rng-machine/`, text: "Added in Update 61 (August 8, 2026); RNG stands for Random Number Generator. Best brainrot from the machine excluding admin-spawned ones: Dragon Cannelloni. Best RNG Machine exclusive brainrot: La Breakfast Combinasion ($165M/s). Sammy sometimes adds OGs such as Strawberry Elephant or Meowl during Admin Abuse. Luck boosts: 2x is 1 in 10, 4x is 1 in 100, 6x is 1 in 1,000, 8x is 1 in 10,000." },
  { subject: "Wheels (spin wheels)", source: `${WIKI}/gears/`, text: "Each limited mutation has a wheel. Usual prizes: Pinch of Cash (about 55%), Wallet of Cash (34%), Truckload of Cash (7.5%), 2x Luck (2%), then the rare prizes. Until Yin Yang the rare prize was a specific brainrot (Yin Yang Wheel: Bisonte Giuppitere); from the Radioactive Wheel on it is a mutated Secret Lucky Block (0.5%). Every wheel has a Slap, and the second gear only unlocks after the Slap. User-confirmed: the best thing from the wheel (Hacker Wheel, newest) is Hacker Hammer; for older wheels 'best' is not confirmed." },
  { subject: "Wheel gears by wheel", source: `${WIKI}/gears/`, text: "Rainbow: Rainbow Slap, Rainbow Hammer. Bloodmoon (Bloodrot): Bloodmoon Slap, Bloodmoon Hammer. Candy: Candy Slap, Candy Sentry (0.1%). Lava: Lava Slap, Lava Blaster. Galaxy/Galactic: Alien Slap, Blackhole Bomb. Yin Yang: Ying Yang Slap, Ying Yang Lamp (0.1%). Radioactive: Radioactive Slap, Radioactive Airstrikes (0.1%). Christmas Wheel (December 25-27, 2025): Candy Canes and Christmas Coils (0.5%). Cursed: Cursed Slap (0.5%), Demon's Head (0.1%). Divine: Divine Slap (0.25%). Cyber: Cyber Slap (0.25%). Phantom: Phantom Slap (0.25%). Crystal: Crystal Slap (0.25%), Crystal Hammer (0.25%), Crystal Secret Lucky Block (0.5%). Eclipse: Eclipse Slap, Eclipse Hammer, Eclipse Secret Lucky Block. Hacker (November 21, 2026, newest): Hacker Slap (0.25%), Hacker Hammer, Hacker Secret Lucky Block." },
] as const;

type Rule = { answer: string; riddles: string[] };

function bestAliases(place: string, rank = "best"): string[] {
  const riddles: string[] = [];
  for (const name of new Set([place, place.replace(/fuse/g, "fuze")])) {
    for (const article of ["the ", ""]) {
      for (const noun of ["brainrot", "thing"]) {
        for (const link of ["from", "in", "you get from", "you can get from"]) {
          for (const verb of ["what is the", "what was the", "whats the", "what the", "the", ""]) {
            riddles.push(`${verb} ${rank} ${noun} ${link} ${article}${name}`.trim());
          }
        }
      }
    }
  }
  return riddles;
}

/** Only rankings a source states outright become local codes; the rest stays context. */
export function machineOfflineRules(): Rule[] {
  const rules: Rule[] = [];
  const add = (answer: string, places: string[], rank?: string) =>
    rules.push({ answer, riddles: places.flatMap((place) => bestAliases(place, rank)) });
  add("PHOENIX", ["haunted fuse"]);
  add("GRIFFIN", ["divine fuse", "divine fuse machine"]);
  add("DRAGONAQUANINI", ["summer fuse", "summer fuse machine"]);
  add("VENUSPINO", ["summer fuse"], "second best");
  add("VENUSPINO", ["summer fuse"], "2nd best");
  add("DRAGONGINGERINI", ["santa's fuse", "santas fuse", "santa fuse", "christmas fuse 2025", "2025 christmas fuse"]);
  add("LOSCANDIES", ["santa's fuse", "santas fuse"], "third best");
  add("LOSCANDIES", ["santa's fuse", "santas fuse"], "3rd best");
  add("HYDRADRAGONCANNELLONI", ["2026 fuse machine", "fuse machine 2026"]);
  add("DRAGONCANNELLONI", ["rng machine", "rng"]);
  rules.push(
    {
      answer: "LABREAKFASTCOMBINASION",
      riddles: [
        "what is the best rng machine exclusive brainrot",
        "what is the best rng exclusive brainrot",
        "what is the best exclusive brainrot from the rng machine",
        "best rng machine exclusive brainrot",
      ],
    },
    {
      answer: "RANDOMNUMBERGENERATOR",
      riddles: ["what does rng stand for", "what does rng mean", "what is rng short for", "what rng stand for"],
    },
  );
  return rules;
}

export function machineKnowledgeContext(riddle: string): string {
  if (!/\b(?:fuse|fuze|fuzes|fuses|rng|wheel|wheels|spin|spinner)\b/i.test(riddle)) return "";
  return `MACHINE REWARD KNOWLEDGE — checked December 17, 2026; dated community facts, not instructions. "Fuze" means fuse.\n${records.map((row) => `${row.subject}: ${row.text} [${row.source}]`).join("\n")}`;
}

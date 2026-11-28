import { INSTANT_RIDDLES } from "./instant-riddles";
import { gameOfflineRules } from "./game-knowledge";

// Snapshot of the existing solver's Sammy/SAB facts, not newly inferred answers.
export const SAMMY_FACTS: ReadonlyArray<readonly [string, string]> = [
  ["name", "SAMMY"], ["age", "24"], ["birthday month", "FEBRUARY"],
  ["favorite color", "BLUE"], ["favorite player", "RONALDO"], ["favorite player number", "7"],
  ["favorite number", "67"], ["lucky number", "SEVEN"], ["favorite food", "PIZZA"],
  ["favorite artist", "DRAKE"], ["world cup winner", "SPAIN"], ["best friend", "STEAK"],
  ["favorite brainrot", "MEOWL"], ["favorite Travis Scott album", "ASTROWORLD"],
  ["first trait", "LIGHTNING"], ["lightning gives trait", "MATEO"], ["color of poop", "BROWN"],
  ["favorite meal", "PIZZA"], ["favorite sport", "FOOTBALL"], ["favorite animal", "SPIDER"],
  ["favorite game", "ROBLOX"], ["favorite season", "SUMMER"], ["favorite drink", "WATER"],
  ["favorite console", "PLAYSTATION"], ["favorite football club", "REALMADRID"],
  ["favorite country", "BRAZIL"], ["favorite city", "SAOPAULO"], ["favorite language", "PORTUGUESE"],
  ["Roblox username", "SPYDERSAMMY"], ["username", "SPYDERSAMMY"], ["Twitter", "SPYDERSAMMY"],
  ["Discord", "ACE"], ["location", "BRAZIL"], ["birthplace", "ALGERIA"], ["nationality", "BRAZILIAN"],
  ["real name", "SAMMY"], ["cat name", "NOVA"], ["cat's name", "NOVA"], ["pet name", "NOVA"],
  ["favorite mutation", "YINGYANG"], ["game name", "STEALABRAINROT"],
  ["release date", "MAY162025"], ["release day", "FRIDAY"], ["release month", "MAY"],
  ["release year", "2025"], ["max players", "8"], ["game type", "SIMULATOR"],
  ["first update", "MUTATIONS"], ["best brainrot", "STRAWBERRYELEPHANT"], ["best mutation", "HACKER"],
  ["strongest brainrot", "SPYDERELEPHANT"], ["rarest brainrot", "SPYDERELEPHANT"],
  ["unobtainable brainrot", "HEADLESSHORSEMAN"], ["first brainrot", "STRAWBERRYELEPHANT"],
];

const sequences: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["mutation", ["GOLD", "DIAMOND", "BLOODROT", "RAINBOW", "CANDY", "LAVA", "GALAXY", "YINYANG", "RADIOACTIVE", "CURSED", "DIVINE", "CYBER", "PHANTOM", "CRYSTAL", "ECLIPSE", "HACKER"]],
  ["machine", ["RAINBOWMACHINE", "BUBBLEGUMMACHINE", "FUSEMACHINE", "CRAFTMACHINE", "WITCHFUSE", "BRAINROTDEALER", "BRAINROTTRADER", "SANTASFUSE", "SANTASSHOP", "NEWYEARSMACHINE", "DUELSMACHINE", "CUPIDSMACHINE", "TRADEMACHINE", "DIVINEFUSE", "EGGINCUBATOR", "CYBERCRAFTMACHINE", "SUMMERFUSE", "LOSTRADERS"]],
  ["rarity", ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "OG"]],
  ["OG brainrot", ["STRAWBERRYELEPHANT", "MEOWL", "SKIBIDITOILET", "JOHNPORK", "JOHNPORK"]],
];

function key(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9+]/g, "");
}

export function offlineRules(): Array<{ answer: string; riddles: string[] }> {
  const rules = INSTANT_RIDDLES.map(({ answer, riddles }) => ({ answer, riddles: [...riddles] }));
  const add = (field: string, answer: string) => {
    const riddles: string[] = [];
    for (const spelling of new Set([field, field.replace(/favorite/g, "favourite")])) {
      for (const owner of ["", "my ", "the ", "Sammy's "]) {
        for (const prefix of ["", "what ", "what is ", "what's ", "who is "]) {
          riddles.push(`${prefix}${owner}${spelling}`);
        }
      }
    }
    rules.push({ answer, riddles });
  };
  for (const [field, answer] of SAMMY_FACTS) add(field, answer);
  const ordinals = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth"];
  for (const [field, answers] of sequences) {
    answers.forEach((answer, index) => {
      add(`${field} ${index + 1}`, answer);
      const ordinal = ordinals[index];
      if (ordinal) add(`${ordinal} ${field}`, answer);
    });
  }
  rules.push({ answer: "MAY162025", riddles: ["when SAB came out", "when did SAB come out", "when did Steal a Brainrot come out"] });
  rules.push(...gameOfflineRules());
  return rules;
}

let cachedDictionary: Record<string, string> | undefined;
export function offlineDictionary(): Record<string, string> {
  if (cachedDictionary) return cachedDictionary;
  const dictionary: Record<string, string> = {};
  for (const rule of offlineRules()) {
    for (const alias of rule.riddles) {
      const aliasKey = key(alias);
      if (dictionary[aliasKey] && dictionary[aliasKey] !== rule.answer) throw new Error(`Conflicting offline fact: ${alias}`);
      dictionary[aliasKey] = rule.answer;
    }
  }
  cachedDictionary = dictionary;
  return dictionary;
}

// Resolve only complete aliases; no substring/fuzzy matching of unknown clauses.
export function offlineSammyAnswer(text: string): string | null {
  const dictionary = offlineDictionary();
  const rules = offlineRules();
  const exact = (part: string): string | null => {
    const answer = dictionary[key(part)];
    if (!answer || !/^[A-Z0-9]+$/.test(answer)) return null;
    return rules.some((rule) => rule.answer === answer && rule.riddles.some((alias) => key(alias) === key(part))) ? answer : null;
  };
  const solve = (part: string): string | null => {
    const whole = exact(part);
    if (whole) return whole;
    const parts = part.split(/\+|,|\band\b/i);
    if (parts.length < 2 || parts.some((p) => !p.trim())) return null;
    const answers = parts.map(exact);
    return answers.every((answer) => answer !== null) ? answers.join("") : null;
  };
  return solve(text.replace(/^\s*riddle\s*:\s*/i, ""));
}

/** Literal Lua tables keep offline solving independent of JSON, HTTP and executor APIs. */
export function offlineSammyLua(): string {
  const dictionary = offlineDictionary();
  const entries = Object.entries(dictionary).map(([alias, answer]) => `[${JSON.stringify(alias)}]=${JSON.stringify(answer)}`).join(",\n");
  const canonical = offlineRules().map((rule) => `{answer=${JSON.stringify(rule.answer)},riddles={${rule.riddles.map((alias) => JSON.stringify(key(alias))).join(",")}}}`).join(",\n");
  return `local instantAnswers = {${entries}}
local instantRules = {${canonical}}
local function instantKey(text)
    return (string.lower(text):gsub("[^a-z0-9+]", ""))
end
local function exactAnswer(text)
    local key = instantKey(text)
    local answer = instantAnswers[key]
    if type(answer) ~= "string" or not string.match(answer, "^[A-Z0-9]+$") then return nil end
    for _, rule in ipairs(instantRules) do
        if rule.answer == answer then
            for _, alias in ipairs(rule.riddles) do
                if alias == key then return answer end
            end
        end
    end
    return nil
end
local function instantAnswer(text)
    text = string.lower(text):gsub("^%s*riddle%s*:%s*", "")
    local whole = exactAnswer(text)
    if whole then return whole end
    local split = text:gsub("%f[%a]and%f[%A]", "+"):gsub(",", "+")
    if not string.find(split, "+", 1, true) then return nil end
    local answers = {}
    for part in (split .. "+"):gmatch("(.-)%+") do
        local answer = exactAnswer(part)
        if not answer then return nil end
        table.insert(answers, answer)
    end
    return table.concat(answers)
end`;
}
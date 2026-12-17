import { INSTANT_RIDDLES } from "./instant-riddles";
import { gameOfflineRules } from "./game-knowledge";

// Snapshot of the existing solver's Sammy/SAB facts, not newly inferred answers.
export const SAMMY_FACTS: ReadonlyArray<readonly [string, string]> = [
  ["name", "SAMMY"],
  ["age", "24"],
  ["birthday month", "FEBRUARY"],
  ["favorite color", "RED"],
  ["favorite colour", "RED"],
  ["pet", "CAT"],
  ["pet type", "CAT"],
  ["favorite player", "RONALDO"],
  ["favorite player number", "7"],
  ["favorite number", "67"],
  ["lucky number", "SEVEN"],
  ["favorite food", "PIZZA"],
  ["favorite fast food", "TACOBELL"],
  ["favorite fast food place", "TACOBELL"],
  ["favorite fast food restaurant", "TACOBELL"],
  ["favorite fast food chain", "TACOBELL"],
  ["favorite chicken tender place", "CANES"],
  ["favorite chicken tenders place", "CANES"],
  ["favorite chicken tender restaurant", "CANES"],
  ["favorite chicken tender spot", "CANES"],
  ["favorite chicken tenders", "CANES"],
  ["favorite chicken tender", "CANES"],
  ["favorite place for chicken tenders", "CANES"],
  ["favorite place to get chicken tenders", "CANES"],
  ["favorite chicken finger place", "CANES"],
  ["favorite chicken fingers place", "CANES"],
  ["favorite chicken place", "CANES"],
  ["favorite chicken food place", "CANES"],
  ["favorite chicken restaurant", "CANES"],
  ["favorite chicken tender fast food place", "CANES"],
  ["favorite chicken tender chain", "CANES"],
  ["favorite chicken tender fast food", "CANES"],
  ["favorite chicken tender fast food restaurant", "CANES"],
  ["favorite chicken tender fast food chain", "CANES"],
  ["favorite chicken fast food place", "CANES"],
  ["favorite chicken fast food", "CANES"],
  ["favorite chicken tenders fast food", "CANES"],
  ["favorite chicken tenders fast food place", "CANES"],
  ["favorite artist", "DRAKE"],
  ["world cup winner", "SPAIN"],
  ["best friend", "STEAK"],
  ["favorite brainrot", "MEOWL"],
  ["favorite developer", "MYGAME43"],
  ["favorite dev", "MYGAME43"],
  ["favorite Travis Scott album", "ASTROWORLD"],
  ["first trait", "LIGHTNING"],
  ["lightning gives trait", "MATEO"],
  ["color of poop", "BROWN"],
  ["favorite meal", "PIZZA"],
  ["favorite sport", "FOOTBALL"],
  ["favorite animal", "SPIDER"],
  ["favorite game", "ROBLOX"],
  ["favorite season", "SUMMER"],
  ["favorite drink", "WATER"],
  ["favorite console", "PLAYSTATION"],
  ["favorite football club", "REALMADRID"],
  ["favorite country", "BRAZIL"],
  ["favorite city", "SAOPAULO"],
  ["favorite language", "PORTUGUESE"],
  ["Roblox username", "SPYDERSAMMY"],
  ["username", "SPYDERSAMMY"],
  ["Twitter", "SPYDERSAMMY"],
  ["Discord", "ACE"],
  ["location", "BRAZIL"],
  ["birthplace", "ALGERIA"],
  ["nationality", "BRAZILIAN"],
  ["real name", "SAMMY"],
  ["cat name", "NOVA"],
  ["cat's name", "NOVA"],
  ["pet name", "NOVA"],
  ["favorite mutation", "YINGYANG"],
  ["game name", "STEALABRAINROT"],
  ["release date", "MAY162025"],
  ["release day", "FRIDAY"],
  ["release month", "MAY"],
  ["release year", "2025"],
  ["max players", "8"],
  ["game type", "SIMULATOR"],
  ["first update", "MUTATIONS"],
  ["best brainrot", "STRAWBERRYELEPHANT"],
  ["best mutation", "HACKER"],
  ["strongest brainrot", "SPYDERELEPHANT"],
  ["rarest brainrot", "SPYDERELEPHANT"],
  ["unobtainable brainrot", "HEADLESSHORSEMAN"],
  ["first brainrot", "STRAWBERRYELEPHANT"],
];

const sequences: ReadonlyArray<readonly [string, readonly string[]]> = [
  [
    "mutation",
    [
      "GOLD",
      "DIAMOND",
      "BLOODROT",
      "RAINBOW",
      "CANDY",
      "LAVA",
      "GALAXY",
      "YINYANG",
      "RADIOACTIVE",
      "CURSED",
      "DIVINE",
      "CYBER",
      "PHANTOM",
      "CRYSTAL",
      "ECLIPSE",
      "HACKER",
    ],
  ],
  [
    "machine",
    [
      "RAINBOWMACHINE",
      "BUBBLEGUMMACHINE",
      "FUSEMACHINE",
      "CRAFTMACHINE",
      "WITCHFUSE",
      "BRAINROTDEALER",
      "BRAINROTTRADER",
      "SANTASFUSE",
      "SANTASSHOP",
      "NEWYEARSMACHINE",
      "DUELSMACHINE",
      "CUPIDSMACHINE",
      "TRADEMACHINE",
      "DIVINEFUSE",
      "EGGINCUBATOR",
      "CYBERCRAFTMACHINE",
      "SUMMERFUSE",
      "LOSTRADERS",
    ],
  ],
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
    for (const spelling of new Set([
      field,
      field.replace(/favorite/g, "favourite"),
      field.replace(/favorite/g, "fav"),
    ])) {
      for (const owner of ["", "my ", "the ", "Sammy's "]) {
        for (const prefix of ["", "what ", "what is ", "what's ", "who is "]) {
          riddles.push(`${prefix}${owner}${spelling}`);
        }
      }
    }
    rules.push({ answer, riddles });
  };
  for (const [field, answer] of SAMMY_FACTS) add(field, answer);
  const ordinals = [
    "first",
    "second",
    "third",
    "fourth",
    "fifth",
    "sixth",
    "seventh",
    "eighth",
    "ninth",
    "tenth",
    "eleventh",
    "twelfth",
    "thirteenth",
    "fourteenth",
    "fifteenth",
    "sixteenth",
    "seventeenth",
    "eighteenth",
  ];
  for (const [field, answers] of sequences) {
    answers.forEach((answer, index) => {
      add(`${field} ${index + 1}`, answer);
      const ordinal = ordinals[index];
      if (ordinal) add(`${ordinal} ${field}`, answer);
    });
  }
  rules.push({
    answer: "MAY162025",
    riddles: ["when SAB came out", "when did SAB come out", "when did Steal a Brainrot come out"],
  });
  rules.push(...gameOfflineRules());
  return rules;
}

let cachedDictionary: Record<string, string> | undefined;
let cachedRuleIndex: Map<string, Set<string>> | undefined;
function ruleIndex(): Map<string, Set<string>> {
  if (cachedRuleIndex) return cachedRuleIndex;
  const index = new Map<string, Set<string>>();
  for (const rule of offlineRules()) {
    const aliases = index.get(rule.answer) ?? new Set<string>();
    for (const alias of rule.riddles) aliases.add(key(alias));
    index.set(rule.answer, aliases);
  }
  cachedRuleIndex = index;
  return index;
}
export function offlineDictionary(): Record<string, string> {
  if (cachedDictionary) return cachedDictionary;
  const dictionary: Record<string, string> = {};
  for (const rule of offlineRules()) {
    for (const alias of rule.riddles) {
      const aliasKey = key(alias);
      if (dictionary[aliasKey] && dictionary[aliasKey] !== rule.answer)
        throw new Error(`Conflicting offline fact: ${alias}`);
      dictionary[aliasKey] = rule.answer;
    }
  }
  cachedDictionary = dictionary;
  return dictionary;
}

// Resolve only complete aliases; no substring/fuzzy matching of unknown clauses.
export function offlineSammyAnswer(text: string): string | null {
  if (text.length > 1000) return null;
  const dictionary = offlineDictionary();
  const index = ruleIndex();
  const exact = (part: string): string | null => {
    const answer = dictionary[key(part)];
    if (!answer || !/^[A-Z0-9]+(?:(?<=[0-9])\.[0-9]+[A-Z0-9]*)*$/.test(answer)) return null;
    return index.get(answer)?.has(key(part)) ? answer : null;
  };
  const memo = new Map<string, string | null>();
  const solve = (part: string): string | null => {
    const whole = exact(part);
    if (whole) return whole;
    if (memo.has(part)) return memo.get(part) ?? null;
    const answers = new Set<string>();
    for (const match of part.matchAll(/\+|,|\band\b/gi)) {
      const left = exact(part.slice(0, match.index));
      if (!left) continue;
      const right = solve(part.slice(match.index + match[0].length));
      if (right) answers.add(left + right);
    }
    const answer = answers.size === 1 ? (answers.values().next().value ?? null) : null;
    memo.set(part, answer);
    return answer;
  };
  return solve(text.replace(/^\s*riddle\s*:\s*/i, ""));
}

/** Literal Lua tables keep offline solving independent of JSON, HTTP and executor APIs. */
export function offlineSammyLua(): string {
  const dictionary = offlineDictionary();
  const entries = Object.entries(dictionary)
    .map(([alias, answer]) => `[${JSON.stringify(alias)}]=${JSON.stringify(answer)}`)
    .join(",\n");
  const canonical = offlineRules()
    .map(
      (rule) =>
        `{answer=${JSON.stringify(rule.answer)},riddles={${rule.riddles.map((alias) => JSON.stringify(key(alias))).join(",")}}}`,
    )
    .join(",\n");
  return `local instantAnswers = {${entries}}
local instantRules = {${canonical}}
local instantRuleIndex = {}
for _, rule in ipairs(instantRules) do
    local aliases = instantRuleIndex[rule.answer] or {}
    for _, alias in ipairs(rule.riddles) do aliases[alias] = true end
    instantRuleIndex[rule.answer] = aliases
end
instantRules = nil
local function instantKey(text)
    return (string.lower(text):gsub("[^a-z0-9+]", ""))
end
local function exactAnswer(text)
    local key = instantKey(text)
    local answer = instantAnswers[key]
    if type(answer) ~= "string" or not string.match(answer, "^[A-Z0-9.]+$") then return nil end
    for position in string.gmatch(answer, "()%.") do
        if not string.match(string.sub(answer, position - 1, position - 1), "%d") or not string.match(string.sub(answer, position + 1, position + 1), "%d") then return nil end
    end
    local checkedAliases = instantRuleIndex[answer]
    if checkedAliases and checkedAliases[key] then return answer end
    return nil
end
local function instantAnswer(text)
    if #text > 1000 then return nil end
    text = string.lower(text):gsub("^%s*riddle%s*:%s*", "")
    local memo = {}
    local function solve(part)
        local whole = exactAnswer(part)
        if whole then return whole end
        if memo[part] ~= nil then return memo[part] or nil end
        local result = nil
        local offset = 1
        while true do
            local a, b = string.find(part, "[+,]", offset)
            local c, d = string.find(part, "%f[%a]and%f[%A]", offset)
            if c and (not a or c < a) then a, b = c, d end
            if not a or not b then break end
            local left = exactAnswer(string.sub(part, 1, a - 1))
            if left then
                local right = solve(string.sub(part, b + 1))
                if right then
                    local candidate = left .. right
                    if result and result ~= candidate then memo[part] = false; return nil end
                    result = candidate
                end
            end
            offset = b + 1
        end
        memo[part] = result or false
        return result
    end
    return solve(text)
end`;
}

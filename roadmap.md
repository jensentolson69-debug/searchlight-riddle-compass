# Riddle speed and AA updates

- [x] Expand offline game knowledge with sourced catalog rarities, recipes, income, gear, mutations, traits, mechanics, rebirths and dated updates; uncertain details stay contextual, not guessed offline codes.
- [x] Verify expanded offline Lua and online game context (145 tests; actual hosted Lua runs with zero solve HTTP; page returns HACKERSLAP without runtime errors).

- [x] Embed all existing Sammy/SAB facts and ordered lists in the Roblox script with offline compound lookup.
- [x] Verify generated and served Lua answers known/compound riddles without HTTP and rejects unknown clauses; all 121 tests pass.

- [x] Add exact, confirmed-answer lookup in the script and solver without guessing unfamiliar wording.
- [x] Share simultaneous identical solve requests and retain double checks for new riddles.
- [x] Test instant lookup, fallback, and the served script (57 tests, mobile page solves, Lua no-network checks); Roblox race performance requires in-game testing.

- [x] Race saved, confirmed riddle answers against the existing website-first solver; Google remains last.
- [x] Save answers only after successful redemption confirmation; preserve user corrections and expire change-sensitive answers.
- [x] Automatically refresh tracker information hourly and preserve Sammy chat capture while AI is on.
- [x] Test repeated solves, confirmation, sync, and existing compatibility responses (41 tests; page NOVA → confirmation → cache; Lua syntax).
- [ ] Live activation: publish the changed app and use the updated script; actual Roblox redemption confirmation cannot be tested here.
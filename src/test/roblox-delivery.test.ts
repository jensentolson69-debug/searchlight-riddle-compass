import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { robloxScript } from "@/lib/roblox-script";

function runLua(assertions: string): void {
  const harness = `
local G = {__SAB_SOLVER_HOOKED=true, AI_ENABLED=true}
-- Luau permits yields inside protected calls; Lua 5.1 needs an equivalent test shim.
function pcall(fn, ...)
  local thread = coroutine.create(fn)
  local args = {...}
  while true do
    local values = {coroutine.resume(thread, unpack(args))}
    if not values[1] then return false, values[2] end
    if coroutine.status(thread) == "dead" then return unpack(values) end
    table.remove(values, 1)
    args = {coroutine.yield(unpack(values))}
  end
end
function getgenv() return G end
function warn() end
local calls, gets, scheduled, redemptions = 0, 0, 0, 0
local reply = {success=true, answer="ESOKGOALA32.5M", confirmation="signed-ticket"}
local lastRequest
local requestBehavior
local service = {}
function service:JSONDecode() return reply end
function service:JSONEncode() return "encoded-riddle" end
function service:UrlEncode(s) return s end
local remote = {}
function remote:IsA(kind) return kind == "RemoteFunction" end
function remote:InvokeServer(code) redemptions=redemptions+1; return {success=true} end
function service:FindFirstChild() return remote end
game = {}
function game:GetService() return service end
local getUrls = {}
function game:HttpGet(url) gets=gets+1; getUrls[#getUrls+1]=url; return "{}" end
local function savedNotes()
  local n = 0
  for _, url in ipairs(getUrls) do
    if string.find(url, "/api/public/aa-notes?message=", 1, true) then n = n + 1 end
  end
  return n
end
function request(options)
  calls=calls+1; lastRequest=options
  if requestBehavior then return requestBehavior(options) end
  return {Body="{}"}
end
task = {}
function task.spawn(fn) scheduled=scheduled+1; fn() end
function task.wait() coroutine.yield() end
${robloxScript("https://example.test")}
${assertions}
print("DELIVERY_VERIFIED")`;
  expect(execFileSync("lua", ["-"], { input: harness, encoding: "utf8" })).toContain("DELIVERY_VERIFIED");
}

describe("Roblox checked answer delivery", () => {
  it("answers confirmed fire-spitting and complete appearance clues without HTTP", () => {
    runLua(`
assert(G.solveRiddle("what a flying brainrot that spits fire") == "DRAGONCANNELLONI")
assert(G.solveRiddle("what brainrot is a dragon made of bones") == "DRAGONSKELETONINI")
assert(G.solveRiddle("what a flying brainrot that spits fire + my age") == "DRAGONCANNELLONI24")
assert(calls == 0 and gets == 0)
`);
  });
  it("loads approved website answers locally, retaining decimals without a solve request", () => {
    runLua(`
reply = {lookup={{riddle="What did Sammy announce today?",answer="BIRDBROS77.5M"}}}
assert(G.refreshReviewedRiddles() == true)
local before = calls
assert(G.solveRiddle("  What did Sammy announce today??? ") == "BIRDBROS77.5M")
assert(calls == before)
reply = {error="temporary outage"}
assert(G.refreshReviewedRiddles() == false)
assert(G.solveRiddle("What did Sammy announce today?") == "BIRDBROS77.5M")
`);
  });
  it("a rejected dictionary answer falls through to one checked solve", () => {
    runLua(`
reply = {lookup={{riddle="What colour is my car",rejected="RED"}}}
assert(G.refreshReviewedRiddles() == true)
reply = {success=true,answer="BLUE"}
assert(G.solveRiddle("What colour is my car") == "BLUE")
assert(calls == 1)
`);
  });
  it("reports a local riddle only after delivery, without delaying redemption", () => {
    runLua(`
local deferred = {}
task.defer = function(fn) deferred[#deferred+1]=fn end
G.__SAB_ONCHAT("spydersammy", "What colour is my car", "Sammy", 2678001507)
assert(redemptions == 1 and calls == 0 and #deferred == 1)
deferred[1]()
assert(calls == 1)
assert(lastRequest.Url == "https://example.test/api/public/riddle-reviews")
`);
  });
  it("delivers known answers without an HTTP request or a scheduled solve", () => {
    runLua(`
G.__SAB_ONCHAT("spydersammy", "What colour is my car", "Sammy", 2678001507)
assert(redemptions == 1)
assert(calls == 0 and gets == 0)
-- Only post-redemption confirmation may be scheduled, never the solve itself.
assert(scheduled == 1)
`);
  });
  it("sends unknown wording directly to the checked solver and preserves decimal codes", () => {
    runLua(`
assert(G.solveRiddle("a previously unseen riddle") == "ESOKGOALA32.5M")
assert(calls == 1 and gets == 0)
assert(lastRequest.Url == "https://example.test/api/public/solve")
assert(lastRequest.Method == "POST")
reply = {saved=true}
assert(G.confirmRiddle("ESOKGOALA32.5M", true) == true)
assert(gets == 1)
`);
  });
  it("does not repeat AI work after a valid no-answer reply", () => {
    runLua(`
reply = {success=false, error="No answer found"}
assert(G.solveRiddle("an unanswered riddle") == nil)
assert(calls == 1 and gets == 0)
`);
  });
  it("falls back to GET only when the executor transport fails", () => {
    runLua(`
requestBehavior = function() error("transport unavailable") end
assert(G.solveRiddle("transport fallback riddle") == "ESOKGOALA32.5M")
assert(calls == 1 and gets == 1)
`);
  });
  it("coalesces concurrent identical solves without persisting unredeemed results", () => {
    runLua(`
requestBehavior = function() coroutine.yield(); return {Body="{}"} end
local a, b
local first = coroutine.create(function() a=G.solveRiddle("concurrent unknown riddle") end)
local second = coroutine.create(function() b=G.solveRiddle("concurrent unknown riddle") end)
assert(coroutine.resume(first))
assert(coroutine.resume(second))
assert(calls == 1)
assert(coroutine.resume(first))
assert(coroutine.resume(second))
assert(a == "ESOKGOALA32.5M" and b == a)
local later = coroutine.create(function() G.solveRiddle("concurrent unknown riddle") end)
assert(coroutine.resume(later))
assert(calls == 2)
`);
  });
  it.each(["32..5M", ".5M", "32.M", "UNKNOWN CODE"])("rejects malformed server code %s", (answer) => {
    runLua(`reply = {success=true, answer=${JSON.stringify(answer)}}
assert(G.solveRiddle("malformed reply riddle") == nil)
assert(calls == 1 and gets == 0)`);
  });
  it("auto-saves Sammy's questions about new stuff and still solves them", () => {
    runLua(`
reply = {saved=true}
G.__SAB_ONCHAT("spydersammy", "Who is ready for the christmas calendar tomorrow?", "Sammy", 2678001507)
assert(savedNotes() == 1)
`);
  });
  it("skips casual Sammy chat and only saves messages about the game, Sammy, updates, or new additions", () => {
    runLua(`
reply = {saved=true}
G.__SAB_ONCHAT("spydersammy", "hello everyone lol", "Sammy", 2678001507)
G.__SAB_ONCHAT("spydersammy", "wait a second", "Sammy", 2678001507)
assert(savedNotes() == 0)
G.__SAB_ONCHAT("spydersammy", "I just added a new secret brainrot!", "Sammy", 2678001507)
assert(savedNotes() == 1)
`);
  });
  it("auto-saves Sammy-tagged system and banner messages", () => {
    runLua(`
reply = {saved=true}
G.__SAB_ONCHAT("SYSTEM", "[SpyderSammy]: The christmas calendar gives a new dragon on day 5", nil, nil)
assert(savedNotes() == 1)
G.__SAB_ONCHAT("SYSTEM", "The advent calendar is now open!", nil, nil)
assert(savedNotes() == 2)
G.__SAB_ONCHAT("SYSTEM", "Player123 stole your brainrot", nil, nil)
assert(savedNotes() == 2)
`);
  });
  it("does not save riddles already in the instant dictionary as notes", () => {
    runLua(`
G.__SAB_ONCHAT("spydersammy", "What colour is my car", "Sammy", 2678001507)
assert(redemptions == 1)
assert(savedNotes() == 0)
`);
  });
  it("does not auto-save system or player messages when Sammy is not in the server and has not spoken", () => {
    runLua(`
reply = {saved=true}
G.__SAB_ONCHAT("SYSTEM", "The advent calendar is now open!", nil, nil)
G.__SAB_ONCHAT("RandomPlayer", "The new update has a dragon", "RandomPlayer", 12345)
assert(savedNotes() == 0)
`);
  });
  it("auto-saves system announcements when Sammy is present in the server", () => {
    runLua(`
reply = {saved=true}
function service:GetPlayers() return {{ Name = "SpyderSammy", DisplayName = "Sammy", UserId = 2678001507 }} end
G.__SAB_ONCHAT("SYSTEM", "The advent calendar is now open!", nil, nil)
assert(savedNotes() == 1)
`);
  });
  it("ignores imposter players using Sammy or SpyderSammy as a display name", () => {
    runLua(`
reply = {saved=true}
function service:GetPlayers() return {{ Name = "RandomFan99", DisplayName = "Sammy", UserId = 99999999 }} end
G.__SAB_ONCHAT("RandomFan99", "What colour is my car", "Sammy", 99999999)
G.__SAB_ONCHAT("AnotherFan", "The new update drops tomorrow", "SpyderSammy", 88888888)
G.__SAB_ONCHAT("SYSTEM", "The advent calendar is now open!", nil, nil)
assert(redemptions == 0)
assert(savedNotes() == 0)
`);
  });
  it("stops auto-saving untagged system announcements after Sammy leaves the server", () => {
    runLua(`
reply = {saved=true}
local players = {{ Name = "SpyderSammy", DisplayName = "Sammy", UserId = 2678001507 }}
function service:GetPlayers() return players end
G.__SAB_ONCHAT("spydersammy", "Christmas update is live!", "Sammy", 2678001507)
assert(savedNotes() == 1)
players = {}
G.__SAB_ONPLAYERREMOVING({ Name = "SpyderSammy", DisplayName = "Sammy", UserId = 2678001507 })
G.__SAB_ONCHAT("SYSTEM", "The advent calendar is now open!", nil, nil)
assert(savedNotes() == 1)
`);
  });
});

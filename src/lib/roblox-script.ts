// The Roblox executor script served at /api/public/script.lua so the user can run
// loadstring(game:HttpGet(".../api/public/script.lua"))() instead of copy-pasting.
// It uses game:HttpGet first (returns the body directly, no status-code checks),
// and falls back to the executor's request() function.
import { offlineSammyLua } from "./offline-sammy";

export function robloxScript(baseUrl: string): string {
  return `-- SAB Riddle Solver + Sammy Admin Abuse notes
-- Load with: loadstring(game:HttpGet("${baseUrl}/api/public/script.lua"))()
local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")
local TextChatService = game:GetService("TextChatService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local G = (getgenv and getgenv()) or _G
local BASE_URL = "${baseUrl}"
local SOLVE_URL = BASE_URL .. "/api/public/solve"
local NOTES_URL = BASE_URL .. "/api/public/aa-notes"
local CONFIRM_URL = BASE_URL .. "/api/public/confirm-riddle"
local REVIEW_URL = BASE_URL .. "/api/public/riddle-reviews"
local pending = {}
${offlineSammyLua()}

local rawRequest = (syn and syn.request) or (http and http.request) or http_request or request or (fluxus and fluxus.request)
local approvedAnswers = {}
local rejectedAnswers = {}
local function reviewKey(text)
    return string.lower(text):gsub("^%s+", ""):gsub("%s+$", ""):gsub("%s+", " "):gsub("[?!.]+$", ""):gsub("%s+$", "")
end
local canonicalInstantAnswer = instantAnswer
instantAnswer = function(text)
    local key = reviewKey(text)
    if approvedAnswers[key] then return approvedAnswers[key] end
    local answer = canonicalInstantAnswer(text)
    if rejectedAnswers[key] == answer then return nil end
    return answer
end

-- Turn any reply text into a Lua table (or nil). Never errors.
local function decode(body)
    if type(body) ~= "string" or body == "" then return nil end
    body = body:gsub("^%s+", "")
    if string.sub(body, 1, 1) ~= "{" then return nil end
    local ok, data = pcall(function() return HttpService:JSONDecode(body) end)
    if ok and type(data) == "table" then return data end
    return nil
end

-- GET a URL and return the decoded JSON. Tries game:HttpGet, then request().
local function getJson(url)
    url = url .. (string.find(url, "?", 1, true) and "&" or "?") .. "_t=" .. tostring(os.time()) .. tostring(math.random(1000, 9999))
    local ok, body = pcall(function() return game:HttpGet(url, true) end)
    if ok then
        local data = decode(body)
        if data then return data end
    end
    if rawRequest then
        local ok2, res = pcall(function() return rawRequest({ Url = url, Method = "GET" }) end)
        if ok2 and type(res) == "table" then
            local data = decode(res.Body or res.body)
            if data then return data end
        end
    end
    return nil
end

-- Refresh approved website answers independently of solving and redemption.
G.refreshReviewedRiddles = function()
    local data = getJson(REVIEW_URL .. "?lookup=1")
    if not data or type(data.lookup) ~= "table" then return false end
    local approved, rejected = {}, {}
    for _, item in ipairs(data.lookup) do
        if type(item.riddle) == "string" then
            local key = reviewKey(item.riddle)
            if type(item.answer) == "string" and #item.answer <= 400 and string.match(item.answer, "^[A-Z0-9.]+$") then approved[key] = item.answer end
            if type(item.rejected) == "string" then rejected[key] = item.rejected end
        end
    end
    approvedAnswers, rejectedAnswers = approved, rejected
    return true
end
if task.defer then task.defer(function() G.refreshReviewedRiddles() end) end
if task.delay and not G.__SAB_REVIEW_TIMER then
    G.__SAB_REVIEW_TIMER = true
    local function refresh()
        G.refreshReviewedRiddles()
        task.delay(15, refresh)
    end
    task.delay(15, refresh)
end

-- Report known local riddles AFTER returning/delivering; never wait for a review write.
local function reportLocalRiddle(riddleText)
    if not task.defer then return end
    task.defer(function()
        if rawRequest then
            pcall(function() rawRequest({ Url=REVIEW_URL, Method="POST",
                Headers={ ["Content-Type"]="application/json" },
                Body=HttpService:JSONEncode({ riddle=riddleText }) }) end)
        end
    end)
end

-- Call this ONLY when Roblox reports that the code was successfully redeemed.
-- A sent request, typed code, or HTTP 200 is not proof of a correct riddle.
G.confirmRiddle = function(code, redeemed)
    if redeemed ~= true then return false end
    local ticket = pending[tostring(code)]
    if not ticket then return false end
    local result = getJson(CONFIRM_URL .. "?redeemed=true&confirmation=" .. HttpService:UrlEncode(ticket))
    if result and result.saved == true then
        pending[tostring(code)] = nil
        print("[AI Solver] Correct answer saved for faster future riddles")
        return true
    end
    warn("[AI Solver] Could not save correct answer: " .. tostring(result and result.error or "no reply"))
    return false
end

-- ============================================================
-- AI BUTTON: G.setAIToggle(true) = ON, G.setAIToggle(false) = OFF
-- ============================================================
if G.AI_ENABLED == nil then G.AI_ENABLED = false end
G.setAIToggle = function(state)
    G.AI_ENABLED = state and true or false
    print("[AI Solver] " .. (G.AI_ENABLED and "ON (listening)" or "OFF"))
end

-- ============================================================
-- REDEEM ANSWER IN-GAME
-- ============================================================
local function redeemAnswer(code)
    print("[AI Solver] Redeeming: " .. tostring(code))
    local ok, result = pcall(function()
        local remote = ReplicatedStorage:FindFirstChild("RedeemCode", true)
            or ReplicatedStorage:FindFirstChild("ClaimCode", true)
            or ReplicatedStorage:FindFirstChild("EnterCode", true)
        if remote and remote:IsA("RemoteEvent") then
            remote:FireServer(code)
            return nil
        elseif remote and remote:IsA("RemoteFunction") then
            return remote:InvokeServer(code)
        end
        if TextChatService.ChatVersion == Enum.ChatVersion.TextChatService then
            local ch = TextChatService.TextChannels:FindFirstChild("RBXGeneral")
            if ch then ch:SendAsync(code) end
        else
            ReplicatedStorage.DefaultChatSystemChatEvents.SayMessageRequest:FireServer(code, "All")
        end
    end)
    -- Only explicit success from the game counts, never pcall success alone.
    return ok and type(result) == "table" and (result.success == true or result.Success == true)
end

-- ============================================================
-- WATCH FOR A BRAINROT SPAWN (confirms the riddle was right)
-- ============================================================
local function isOwnedByLocalPlayer(inst, lp)
    local cur = inst
    local depth = 0
    while cur and cur ~= workspace and cur ~= game and depth < 8 do
        depth = depth + 1
        local name = string.lower(cur.Name)
        if name == string.lower(lp.Name) or string.find(name, string.lower(lp.Name), 1, true) then
            return true
        end
        local okAttr, owner = pcall(function()
            return cur:GetAttribute("Owner") or cur:GetAttribute("OwnerName") or cur:GetAttribute("Player")
                or cur:GetAttribute("OwnerId") or cur:GetAttribute("UserId")
        end)
        if okAttr and owner ~= nil then
            if owner == lp.Name or owner == lp.UserId or tostring(owner) == tostring(lp.UserId) then
                return true
            end
        end
        local ownerVal = cur:FindFirstChild("Owner") or cur:FindFirstChild("OwnerId") or cur:FindFirstChild("Player")
        if ownerVal and ownerVal:IsA("ValueBase") then
            local v = ownerVal.Value
            if v == lp or v == lp.Name or v == lp.UserId then
                return true
            end
        end
        cur = cur.Parent
    end
    return false
end

local function looksLikeBrainrotModel(inst, lp)
    if not inst:IsA("Model") then return false end
    if Players:GetPlayerFromCharacter(inst) then return false end
    if isOwnedByLocalPlayer(inst, lp) then return true end
    local okAttr, hasBrainrotAttr = pcall(function()
        return inst:GetAttribute("Rarity") ~= nil
            or inst:GetAttribute("Mutation") ~= nil
            or inst:GetAttribute("Income") ~= nil
            or inst:GetAttribute("Generation") ~= nil
            or inst:GetAttribute("Brainrot") ~= nil
    end)
    if okAttr and hasBrainrotAttr then return true end
    local parentName = inst.Parent and string.lower(inst.Parent.Name) or ""
    if string.find(parentName, "brainrot", 1, true)
        or string.find(parentName, "animal", 1, true)
        or string.find(parentName, "spawn", 1, true)
        or string.find(parentName, "podium", 1, true)
        or string.find(parentName, "plot", 1, true) then
        return true
    end
    return false
end

local function watchForBrainrotSpawn(code, timeoutSeconds)
    local lp = Players.LocalPlayer
    if not lp then return end
    local conns = {}
    local confirmed = false

    local function cleanup()
        for _, c in ipairs(conns) do
            pcall(function() c:Disconnect() end)
        end
        conns = {}
    end

    local function confirm(reason)
        if confirmed then return end
        confirmed = true
        cleanup()
        print("[AI Solver] Confirmed (" .. reason .. "), saving answer to database...")
        task.spawn(function() G.confirmRiddle(code, true) end)
    end

    table.insert(conns, workspace.DescendantAdded:Connect(function(inst)
        if confirmed then return end
        if looksLikeBrainrotModel(inst, lp) then
            confirm("brainrot spawned: " .. inst.Name)
        end
    end))

    local backpack = lp:FindFirstChildOfClass("Backpack")
    if backpack then
        table.insert(conns, backpack.ChildAdded:Connect(function(inst)
            if not confirmed and inst:IsA("Tool") then
                confirm("tool received: " .. inst.Name)
            end
        end))
    end

    local pg = lp:FindFirstChildOfClass("PlayerGui")
    if pg then
        table.insert(conns, pg.DescendantAdded:Connect(function(inst)
            if confirmed then return end
            if not (inst:IsA("TextLabel") or inst:IsA("TextButton")) then return end
            local ok, text = pcall(function() return string.lower(inst.Text or "") end)
            if not ok or text == "" then return end
            if string.find(text, "wrong", 1, true)
                or string.find(text, "invalid", 1, true)
                or string.find(text, "expired", 1, true)
                or string.find(text, "already", 1, true)
                or string.find(text, "fail", 1, true)
                or string.find(text, "incorrect", 1, true) then
                return
            end
            if string.find(text, "redeem", 1, true)
                or string.find(text, "spawned", 1, true)
                or string.find(text, "correct", 1, true)
                or string.find(text, "claimed", 1, true)
                or string.find(text, "unlocked", 1, true) then
                confirm("game notification")
            end
        end))
    end

    task.delay(timeoutSeconds or 8, cleanup)
end

-- ============================================================
-- SOLVE A RIDDLE (returns the code, or nil)
-- ============================================================
local solving = {}
G.solveRiddle = function(riddleText)
    if type(riddleText) ~= "string" or riddleText == "" or #riddleText > 1000 then return nil end
    local known = instantAnswer(riddleText)
    if known then reportLocalRiddle(riddleText); return known end
    local key = instantKey(riddleText)
    local active = solving[key]
    if active then
        while not active.done do task.wait() end
        return active.answer
    end
    local state = { done = false }
    solving[key] = state
    local ok, data = pcall(function()
        -- One direct request; the server races saved answers against its checked solver.
        -- A valid no-answer reply is final, not a reason to repeat expensive AI calls.
        if rawRequest then
            local sent, response = pcall(function()
                return rawRequest({ Url = SOLVE_URL, Method = "POST",
                    Headers = { ["Content-Type"] = "application/json" },
                    Body = HttpService:JSONEncode({ riddle = riddleText }) })
            end)
            if sent and type(response) == "table" then
                local parsed = decode(response.Body or response.body)
                if parsed then return parsed end
            end
        end
        return getJson(SOLVE_URL .. "?riddle=" .. HttpService:UrlEncode(riddleText))
    end)
    if ok and type(data) == "table" and data.success == true and type(data.answer) == "string" then
        local answer = data.answer
        local valid = #answer > 0 and #answer <= 400 and string.match(answer, "^[A-Z0-9.]+$") ~= nil
        for position in string.gmatch(answer, "()%.") do
            if not string.match(string.sub(answer, position - 1, position - 1), "%d")
                or not string.match(string.sub(answer, position + 1, position + 1), "%d") then valid = false end
        end
        if valid then
            state.answer = answer
            if type(data.confirmation) == "string" then pending[answer] = data.confirmation end
        end
    end
    state.done = true
    solving[key] = nil
    if not state.answer then warn("[AI Solver] No checked answer available") end
    return state.answer
end

local function handleRiddle(riddleText)
    local function deliver(code)
        if redeemAnswer(code) then
            task.spawn(function() G.confirmRiddle(code, true) end)
        else
            watchForBrainrotSpawn(code, 8)
        end
    end
    local known = instantAnswer(riddleText)
    if known then deliver(known); reportLocalRiddle(riddleText); return end
    task.spawn(function()
        local code = G.solveRiddle(riddleText)
        if code then deliver(code) end
    end)
end

-- ============================================================
-- SAVE SAMMY'S UPDATES
-- ============================================================
local function saveSammyNote(text)
    task.spawn(function()
        local data = getJson(NOTES_URL .. "?message=" .. HttpService:UrlEncode(string.sub(text, 1, 1000)))
        if data and data.saved then
            print("[AA-Notes] Saved: " .. text)
        else
            warn("[AA-Notes] Not saved: " .. tostring(data and data.error or "no reply"))
        end
    end)
end

-- ============================================================
-- CHAT LISTENER (only works while the AI button is ON)
-- ============================================================
local SAMMY_USER_ID = 2678001507
local function isSammySpeaker(senderName, displayName, userId)
    if userId == SAMMY_USER_ID then return true end
    local n = string.lower(tostring(senderName or ""))
    return n == "spydersammy"
end

-- Admin messages often arrive as system/banner text like "[SpyderSammy]: ..." or "Sammy: ...".
-- Returns the message without the Sammy tag, or nil when the text is not tagged as Sammy.
local function stripSammyTag(text)
    if type(text) ~= "string" then return nil end
    local plain = text:gsub("<[^>]->", "")
    local lower = string.lower(plain)
    for _, tag in ipairs({ "spydersammy", "sammy" }) do
        local s, e = string.find(lower, "^%s*%[?%s*" .. tag .. "%s*%]?%s*[:%-]%s*")
        if s then
            local rest = string.sub(plain, e + 1):gsub("^%s+", ""):gsub("%s+$", "")
            if rest ~= "" then return rest end
        end
    end
    return nil
end

local function looksLikeRiddle(lowerText)
    return instantAnswer(lowerText) ~= nil
        or string.match(lowerText, "^what%s") ~= nil
        or string.match(lowerText, "^which%s") ~= nil
        or string.match(lowerText, "^who%s") ~= nil
        or string.match(lowerText, "^where%s") ~= nil
        or string.match(lowerText, "^how%s") ~= nil
        or string.find(lowerText, "riddle", 1, true) ~= nil
        or string.find(lowerText, "what my", 1, true) ~= nil
        or string.find(lowerText, "what is", 1, true) ~= nil
        or string.find(lowerText, "what was", 1, true) ~= nil
        or string.find(lowerText, "who is", 1, true) ~= nil
        or string.find(lowerText, "where does", 1, true) ~= nil
        or string.find(lowerText, "how much", 1, true) ~= nil
        or string.find(lowerText, "+", 1, true) ~= nil
        or string.find(lowerText, "?", 1, true) ~= nil
end

local function looksLikeGameOrSammyInfo(lowerText)
    if #lowerText < 6 then return false end
    -- Skip routine gameplay notifications so they don't crowd out real announcements.
    if string.find(lowerText, "stole", 1, true) or string.find(lowerText, "stealing", 1, true)
        or string.find(lowerText, "joined", 1, true) or string.find(lowerText, "left the game", 1, true)
        or string.find(lowerText, "you bought", 1, true) or string.find(lowerText, "purchased", 1, true) then
        return false
    end
    return string.find(lowerText, "update", 1, true) ~= nil
        or string.find(lowerText, "brainrot", 1, true) ~= nil
        or string.find(lowerText, "mutation", 1, true) ~= nil
        or string.find(lowerText, "trait", 1, true) ~= nil
        or string.find(lowerText, "event", 1, true) ~= nil
        or string.find(lowerText, "ritual", 1, true) ~= nil
        or string.find(lowerText, "lucky block", 1, true) ~= nil
        or string.find(lowerText, "sammy", 1, true) ~= nil
        or string.find(lowerText, "code", 1, true) ~= nil
        or string.find(lowerText, "next", 1, true) ~= nil
        or string.find(lowerText, "new ", 1, true) ~= nil
        or string.find(lowerText, "my ", 1, true) ~= nil
        or string.find(lowerText, "christmas", 1, true) ~= nil
        or string.find(lowerText, "calendar", 1, true) ~= nil
        or string.find(lowerText, "advent", 1, true) ~= nil
        or string.find(lowerText, "santa", 1, true) ~= nil
        or string.find(lowerText, "festive", 1, true) ~= nil
        or string.find(lowerText, "present", 1, true) ~= nil
        or string.find(lowerText, "gift", 1, true) ~= nil
        or string.find(lowerText, "dragon", 1, true) ~= nil
        or string.find(lowerText, "reskin", 1, true) ~= nil
        or string.find(lowerText, "admin", 1, true) ~= nil
        or string.find(lowerText, "spawn", 1, true) ~= nil
        or string.find(lowerText, "release", 1, true) ~= nil
        or string.find(lowerText, "coming", 1, true) ~= nil
        or string.find(lowerText, "leak", 1, true) ~= nil
        or string.find(lowerText, "secret", 1, true) ~= nil
        or string.find(lowerText, "machine", 1, true) ~= nil
        or string.find(lowerText, "fuse", 1, true) ~= nil
        or string.find(lowerText, "base", 1, true) ~= nil
        or string.find(lowerText, "tomorrow", 1, true) ~= nil
        or string.find(lowerText, "today", 1, true) ~= nil
        or string.find(lowerText, "added", 1, true) ~= nil
        or string.find(lowerText, "adding", 1, true) ~= nil
        or string.find(lowerText, "made", 1, true) ~= nil
        or string.find(lowerText, "game", 1, true) ~= nil
        or string.find(lowerText, "sab", 1, true) ~= nil
        or string.find(lowerText, "buff", 1, true) ~= nil
        or string.find(lowerText, "nerf", 1, true) ~= nil
        or string.find(lowerText, "rebirth", 1, true) ~= nil
        or string.find(lowerText, "craft", 1, true) ~= nil
        or string.find(lowerText, "favorite", 1, true) ~= nil
        or string.find(lowerText, "favourite", 1, true) ~= nil
        or string.find(lowerText, "cat", 1, true) ~= nil
        or string.find(lowerText, "car", 1, true) ~= nil
        or string.find(lowerText, "age", 1, true) ~= nil
end

local seen = {}
local sammyActive = false
local function isSammyInServer()
    local ok, list = pcall(function() return Players:GetPlayers() end)
    if not ok or type(list) ~= "table" then return false end
    for _, p in ipairs(list) do
        if isSammySpeaker(p.Name, p.DisplayName, p.UserId) then
            return true
        end
    end
    return false
end

local function onChat(senderName, messageText, displayName, userId)
    if not G.AI_ENABLED then return end
    if type(messageText) ~= "string" or messageText == "" then return end
    local clean = messageText:gsub("^%s+", ""):gsub("%s+$", "")
    if clean == "" then return end
    local fromSammy = isSammySpeaker(senderName, displayName, userId)
    local isSystem = (senderName == nil or senderName == "" or senderName == "SYSTEM")
    if not fromSammy and isSystem then
        local tagged = stripSammyTag(clean)
        if tagged then clean = tagged; fromSammy = true end
    end
    if fromSammy then sammyActive = true end
    local t = string.lower(clean)
    if not fromSammy then
        -- Skip auto-updating when Sammy isn't in the server and hasn't spoken (probably not AA).
        if not ((sammyActive or isSammyInServer()) and isSystem and looksLikeGameOrSammyInfo(t)) then
            return
        end
    end
    if seen[t] then return end
    seen[t] = true

    local known = fromSammy and instantAnswer(clean) or nil
    if fromSammy and (known or looksLikeRiddle(t)) then
        handleRiddle(clean)
    end
    -- Only save messages about the game, Sammy, updates, or new additions (skip casual chat).
    if not known and looksLikeGameOrSammyInfo(t) then
        saveSammyNote(clean)
    end
end

local function onPlayerRemoving(p)
    if p and isSammySpeaker(p.Name, p.DisplayName, p.UserId) then
        sammyActive = false
    end
end
G.__SAB_ONPLAYERREMOVING = onPlayerRemoving

if not G.__SAB_SOLVER_HOOKED then
    G.__SAB_SOLVER_HOOKED = true
    if Players.PlayerRemoving then
        Players.PlayerRemoving:Connect(function(p) G.__SAB_ONPLAYERREMOVING(p) end)
    end
    if TextChatService.ChatVersion == Enum.ChatVersion.TextChatService then
        TextChatService.MessageReceived:Connect(function(msg)
            if msg.TextSource then
                local p = Players:GetPlayerByUserId(msg.TextSource.UserId)
                if p then
                    G.__SAB_ONCHAT(p.Name, msg.Text, p.DisplayName, p.UserId)
                else
                    G.__SAB_ONCHAT(msg.TextSource.Name, msg.Text, nil, msg.TextSource.UserId)
                end
            elseif type(msg.Text) == "string" and msg.Text ~= "" then
                local prefix = type(msg.PrefixText) == "string" and msg.PrefixText:gsub("<[^>]->", "") or ""
                if stripSammyTag(prefix .. " " .. msg.Text) then
                    G.__SAB_ONCHAT("SYSTEM", prefix .. " " .. msg.Text, nil, nil)
                else
                    G.__SAB_ONCHAT("SYSTEM", msg.Text, nil, nil)
                end
            end
        end)
    else
        local function hook(p)
            p.Chatted:Connect(function(m) G.__SAB_ONCHAT(p.Name, m, p.DisplayName, p.UserId) end)
        end
        for _, p in ipairs(Players:GetPlayers()) do hook(p) end
        Players.PlayerAdded:Connect(hook)
    end
    local lp = Players.LocalPlayer
    local pg = lp and lp:FindFirstChildOfClass("PlayerGui")
    if pg then
        local watched = setmetatable({}, { __mode = "k" })
        local function isAnnouncementLabel(inst)
            local parentName = inst.Parent and string.lower(inst.Parent.Name) or ""
            local name = string.lower(inst.Name)
            for _, key in ipairs({ "announce", "banner", "global", "admin", "broadcast", "notif", "message" }) do
                if string.find(name, key, 1, true) or string.find(parentName, key, 1, true) then return true end
            end
            return false
        end
        local function readLabel(inst, announcement)
            if not G.AI_ENABLED then return end
            local ok, text = pcall(function() return inst.Text end)
            if not ok or type(text) ~= "string" or #text < 8 or #text > 500 then return end
            if announcement or stripSammyTag(text) then
                G.__SAB_ONCHAT("SYSTEM", text, nil, nil)
            end
        end
        local function watch(inst)
            if watched[inst] then return end
            if not (inst:IsA("TextLabel") or inst:IsA("TextButton")) then return end
            local announcement = isAnnouncementLabel(inst)
            readLabel(inst, announcement)
            if announcement then
                -- Admin banners usually reuse one label and just change its text.
                watched[inst] = true
                inst:GetPropertyChangedSignal("Text"):Connect(function() readLabel(inst, true) end)
            end
        end
        for _, inst in ipairs(pg:GetDescendants()) do pcall(watch, inst) end
        pg.DescendantAdded:Connect(function(inst) pcall(watch, inst) end)
    end
end
G.__SAB_ONCHAT = onChat

-- ============================================================
-- Speed setting is script-only. Both models still double-check in parallel.
-- ============================================================
if G.AI_SPEED_MODE == nil then G.AI_SPEED_MODE = "faster" end
G.setAISpeed = function(mode)
    if mode == "faster" or mode == "fast" then
        G.AI_SPEED_MODE = mode
        print("[AI Solver] Speed: " .. mode)
    end
end

print("[AI Solver] Ready! Turn on with setAIToggle(true)")
`;
}

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Keep the temporary shared worker in its own service-only tables with an atomic RPC for reservations, ticket publication and global quotas; never merge client proposals into trusted solver caches.

- Wiki uploads stay additive and versioned; missing links never become codes, preserving existing answers.

- Keep solve response compatibility fields in the shared `solve-handler.ts`: successful replies expose `success`, `answer`, `code`, `result`, and `response`; failures expose `success: false` and `error` — both solve URLs must serve the same contract for Lua clients.
- Riddle-solving logic lives in `src/lib/solve.server.ts` and is loaded with a dynamic import inside the `/api/solve` handler — keeps the AI key and prompt out of the browser bundle.
- Answer normalisation is a pure helper (`src/lib/solve-answer.ts`) covered by `src/test/solve-answer.test.ts` — change both together.
- Preserve numeric decimal points consistently in normalized answers, exact JS/Lua lookups and signed solve tickets; otherwise valid amount-based redemption codes are corrupted.
- Keep supplementary event relationships in a dated source-attributed module included in offline rules, bounded online context and source-version hashes; event questions need relationships, not just individual catalog stats.
- Riddle lookup races a versioned, redemption-confirmed cache against tracker Ask AI and double-checked database extraction; Google remains last and uncorroborated answers are rejected — preserve correctness while returning repeated answers early.
- Cache writes require a short-lived server-signed solve ticket and explicit script redemption success; exact normalized keys and source-version hashes prevent arbitrary answer injection and stale facts.
- Tracker refresh uses an authenticated managed hourly callback with a database lease, bounded same-origin asset reads, and literal-only parsing; retain the last good snapshot on failure and never execute tracker JavaScript.
- Keep exact user-confirmed riddle aliases in the shared instant-riddles module and generate Lua lookup from it; unknown wording falls through to the full double-checked solver so local speed cannot introduce guessed answers.
- Derive online exact-riddle overrides from the same shared dictionary and include them in facts hashes; corrections must invalidate stale cached answers as well as update Lua.
- Coalesce identical in-flight server solves with a bounded map and delete entries on settlement; saves duplicate AI work without caching unredeemed results.
- Generate shared script/server offline facts and complete-clause compound lookup from `offline-sammy.ts`; verify each exact alias against a pre-indexed canonical rule so both checks are constant-time, and never guess missing clauses.
- Keep sourced game knowledge in the dated, licensed game-knowledge snapshot; generate only unambiguous offline field aliases and send bounded relevant context to both server checks, including its version in cache hashes — expands coverage without overriding user facts, guessing disputes or sending the full catalog on every solve.
- Store sourced appearance prose and curated complete identity clues separately from game field facts; only unique complete clue aliases become offline codes, while bounded appearance context supports both online checks without inferring identities from vague colors.
- Use the AI Gateway SDK with cancellable per-stage waiting budgets and no generation replay; interpret tracker prose alongside database checks but gate replies on database priority and corroboration, with Google only after both fail.
- Claude Sonnet (low effort) is a third checker in the database and web-search stages; reply as soon as any two checkers agree and cancel the rest, never on one checker alone — adds recall without waiting on the slowest model.
- Keep supplementary developer/technical and game research in dated source-attributed snapshots; newer explicitly refreshed source prose replaces older same-source context, canonical codes retain priority, and token posting lists bound retrieval without an added network stage — expands coverage without stale context or archive-wide per-riddle scans.
- Expand paraphrase terms only for bounded research retrieval, not offline matching; better evidence recall must not turn synonyms into guessed redemption codes.
- Merge dated release/origin research through the existing indexed research pipeline and version hash; distinguish actual new-brainrot announcements from existing spawns and accepted riddle codes so enrichment adds no network stage or invented co-release.
- Mark a source refreshed only after retaining its complete relevant sections; search snippets must not erase fuller existing knowledge.
- Script unknowns use one checked online solve, coalescing concurrent identical requests; valid failures never trigger AI replay, and local answers redeem without task scheduling. This removes delivery overhead without bypassing answer checks.
- The Roblox listener saves every Sammy message (questions included, except exact instant-dictionary riddles) plus Sammy-tagged system/banner text as live AA notes, filtering routine gameplay notifications; riddle-like messages are solved in parallel — riddles often ask about something Sammy just said.
- Live AA notes reach solver prompts newest-first with UTC timestamps through a 2-second per-isolate cache invalidated on writes — keeps "what did I just say" riddles current without adding a query wait.

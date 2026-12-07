# Build log

What was built, in order, and what testing caught along the way. Dates are 21 Oct 2026.

## 1. Data source decision
- Evaluated Fragella (20 free requests/month: unusable), Noteboxd/scentrev (too new), Fragrantica (no API; terms forbid scraping), Open Beauty Facts (open, but no notes).
- Owner asked for Fragrantica-quality data for free. Found the open Decant dump: 57,273 perfumes; kept the 38,365 with ≥ 50 votes. Build: ~2 s; load into Postgres: ~10 s; 90 MB.
- Fuzzy search verified: "tobaco vanile" → Tom Ford Tobacco Vanille, 3–7 ms locally.

## 2. Foundation
- Schema with RLS on every user table; catalog and offers public-read, server-written.
- Bug: `similar` is a reserved word in Postgres → column renamed `similar_to`.
- Bug: `node:sqlite` finalised statements when a database handle was garbage-collected mid-build → handles kept alive and closed explicitly.

## 3. Recommendation engine
- First unit run: 2 failures, both real design flaws, not test errors:
  - Different mode let a near-clone of an owned bottle into the top 3 (preference and novelty pull in opposite directions) → near-copies excluded.
  - With 4 bottles, every missing family was a "gap" (REC-03's invented shortage) → family gaps need ≥ 5 bottles.
- Debug output then showed a flat penalty collapsing every Different candidate to the same score → Different uses explicit signals plus a capped "bridge" to taste.
- First real-data run: Lolita Lempicka recommended to an all-masculine shelf; "adds amber" for a scent 89% like Sauvage; ratings shown as 4.343 → explicit "marketed for" preference, accord novelty in Gap mode, rounding, two-per-brand cap.
- Fixture bug: all fixtures shared one brand, so the brand cap silently trimmed results → distinct fixture brands.

## 4. App
- Bug: advisor panel crashed on open: a `useEffect` arrow returned a value → block body.
- Duplicated page titles ("Sign in · Sillage · Sillage") → title template only.
- Sign-up always said "check your email", even when a session was returned → straight to onboarding.

## 5. Evals (v1 → v2)
- v1: offers 83.3% precision (3 flankers matched as exact), personas 27/30.
- v2: allowlist matcher, flanker detection, family novelty, mode-specific gap weights → offers 100% precision / 100% recall, personas 28/30. The 2 remaining failures are an open product question (Q-01), not tuned away.
- A unit test then caught Gap mode recommending a 97%-identical scent → Gap mode excludes ≥ 85% overlap.
- A data query found 2 pool fragrances with no notes, which a "never oud" preference can't be checked against → excluded when any note is avoided.

## 6. Quality
- pgTAP: 38/38 on first run.
- E2E first run: 8/12. Fixes: two locator bugs in tests; one test assumed a $10 budget empties results (by design, unknown-price items stay, flagged), replaced with a component test; **two real WCAG contrast failures**: the primary button's hover state faded to 3.7:1 → darken instead of fade.
- Final: 52 unit, 38 database, 11 E2E (desktop + mobile, WCAG 2.2 AA scan on 13 screens/states, keyboard-only flow), production build, SEC-03 bundle check.

## 7. Collection Intelligence (PRD 08) and redesign, 22 Oct 2026
- M0 audit first ([plan](../INTELLIGENCE-PLAN.md)): no wear history, no occasion data, no weather source → DEC-34, DEC-38, DEC-39.
- CS-03 failed on first run: with season and occasion unavailable, overall confidence was still "high" → any unavailable dimension now means low confidence.
- Ties produced "strongest in fall; thinnest in fall" → tie wording ("Every season has a well-suited bottle.").
- Scent Lab saturated: Sauvage + Tobacco Vanille scored 100 → complementarity recalibrated (DEC-41); real pairs now spread 44–98.
- DS-02 test was over-specific (a casual daytime pick in cold weather legitimately isn't the amber) → the test now checks that context changes the pick, not which bottle wins.
- E2E: three contrast failures on the new editorial styles (white/45, muted numerals) → raised; invalid `<dl>` children in the Lab; the shelf overflowed on a 390 px phone (bottle row 507 px) → responsive bottle sizes and `min-w-0` on the main column.
- Lint caught `setState` inside effects in the agent walkthrough → moved into timer callbacks.
- Final: 83 unit, 60 database, 14 E2E, evals v4 (Collection Intelligence 9/9, offers 100%, personas 29/32, fabrications 0/7).

## 8. Free model option, 26 Oct 2026
- Gemini added as a second adapter behind the same loop, tools and grounding check (DEC-46); SDK pinned to `@google/genai` 2.29.1 (a release older than two weeks).
- Gemini's schema subset lacks Claude-style nullable unions → schemas converted and nulls restored before the shared validation (DEC-47). Tested: no `anyOf`/`additionalProperties` reaches Gemini, and a bare `{mode: "gaps"}` call validates.
- Found while costing it: Today's AI sentence had no rate limit and re-runs on every chip change → new `explain` bucket (migration + 2 pgTAP checks).
- Refactor caught a test-fixture bug: fixture ids are random per call, so the shared advisor context now exports its catalog.
- The live-agent eval was a placeholder → now 8 prompts with expectations written first, run against whichever model is configured.
- Final: 96 unit, 62 database, 14 E2E; evals v5 unchanged (offers 100%, personas 29/32, fabrications 0/7, Collection Intelligence 9/9). The live model run is pending the owner's key.
- First live runs on production: `gemini-3.8-flash` returned 503 (overloaded) and then hung until a 504 on every attempt, while `gemini-3.6-flash` answered correctly (grounded picks, right tools) in 2–4 rounds. Fixes: a 20 s per-call timeout, timeouts and 5xx move to the next free model, a 50 s budget per answer before the rule-based engines take over, and `gemini-3.6-flash` as the default with `gemini-2.5-flash` as fallback. Lowering thinking to "minimal" was tried and rejected by the API (400), so it stays "low".
- Today's AI sentence silently fell back to the template on production: Gemini rejects request deadlines under 10 s (400) and it used 8 s → 12 s, and the advisor ends its answer before a deadline could drop under 10 s. Found by logging the error text, which is now kept (no secrets in it).
- Owner's live test: "a winter fresh fragrance, one at $50, $100 and $200" got an offline answer of vanilla gourmands. Two causes: (1) the free daily quota on gemini-3.6-flash ran out (429), Today's sentence shared it, and gemini-2.5-flash turned out to be "no longer available to new users" (404); (2) the engine had only a maximum budget and no style filter. Fixes: the answer restarts on the next free model on 429/5xx/404/400/timeout (chain: 3.6-flash → 3-flash-preview → 3.5-flash-lite → 3.1-flash-lite, each with its own quota); Today's sentence runs on the Flash-Lite models at 12/hour; engine rec-1.3 adds `price_band` and `accord` filters, the agent calls once per band, and the offline parser reads several price points and style words. Evals unchanged (29/32, 100%, 0/7, 9/9).

## 9. Live prices, 27 Oct 2026
- First live SerpApi check: 40/40 listings hidden as "unsafe link". Google Shopping now returns product links with raw spaces in the query; the safety check rightly rejects whitespace → links are parsed and percent-encoded first (`normalizeUrl`), non-https dropped.
- Real titles then exposed over-strict filler handling ("Citrus Woody", "Regular Size", "Men's … Fragrances" flagged as possible editions) → added to the retail-filler list; flanker words (intense, fresh, sport…) still block. Adversarial eval unchanged: precision 100%, recall 100%.
- PM follow-up from the first live check: the cheapest "exact" offer was an eBay listing at ~40% of retail. Added price trust signals (unusually low vs. peers or band; marketplace seller), a plain-language note, the same signals in the advisor's price tool, and a "Show what was hidden" list of rejected listings (DEC-52, DEC-53). 109 unit tests; offer eval unchanged.
- The new hidden list immediately exposed a matcher bug: every rejection read "different fragrance" because catalog names often include the concentration ("Bleu de Chanel Eau de Parfum"), so EDT listings failed the name check first. The name check now uses the core name; a priority order picks the most informative reason; Romanian and Chinese concentration words and "all-over spray" are recognised. Offer eval still 100% / 100%. 111 unit tests.

## 10. UX audit, 27 Oct 2026
- Full desktop + phone walkthrough; 8 findings, all shipped ([audit](../design/UX-AUDIT-2026-10.md)). Notable: the sample price demo was showing a wrong-concentration listing as "exact" (titles repeated the concentration) and advisor answers printed raw markdown.
- 119 unit tests (formatter, contradictory titles, sample offers, pair suggestions), 14 E2E incl. the WCAG scan; the Today E2E now opens "More options" like a user would. Evals unchanged.

## 11. Conversation memory and wishlist search (9 Nov 2026)

- **Found by the owner:** follow-ups needed the whole request re-typed. Three causes in the code: the chat lived only in page state (leaving the advisor wiped it); the history query loaded the *oldest* 20 messages, so after ~10 exchanges the model stopped seeing recent ones (and a question and its answer shared a timestamp, so order on reload wasn't guaranteed); and the rule-based fallback read each message alone.
- **Fixed:** newest-first history with a deterministic tie-break and separate inserts; chat restored from session storage per account with a "New chat" button; offline follow-ups merge into the previous request, changing only what they state (DEC-54).
- **Added:** search and save on the Wishlist, linked from Discover (DEC-55).
- 125 unit tests (6 new for follow-ups), 16 E2E (memory across navigation, wishlist search). Evals unchanged.

## 12. Catalog freshness (9 Nov 2026)

- **Question from the owner:** how do future launches get in? The answer was "only if someone reruns two scripts", and even then the 50-vote minimum kept out most recent launches: 2,245 of the 5,136 fragrances from 2025–2026 in the dataset.
- **Found while building:** the open dataset has been published once (20 Sep 2026), so a refresh job has to detect "nothing new" rather than reload 40k rows every month. The loader now compares the dataset's ETag with the last logged run.
- **Built:** monthly GitHub Action with a skip on unchanged data (DEC-56); new releases from 5 votes with a visible label, Discover floor unchanged (DEC-57); private, rate-limited "Tell us it's missing" requests with an owner-only report (DEC-58); merge of unverified Open Beauty Facts entries into full entries, unambiguous matches only (DEC-59).
- **Caught by testing:** `node:sqlite` needs `--experimental-sqlite` on Node 22.11 (now in the npm script); a pgTAP plan count was off by one.
- **Verified locally:** a full build and load (40,610 rows), a planted unverified "Bleu de Chanel EDP 100ml" merged into the catalog's EDP, and a second run skipped the unchanged dataset. Evals v8: identical recommendation, offer and grounding results with the larger catalog.
- 131 unit tests, 81 pgTAP assertions (19 new), 17 E2E.

## 13. Production rollout, live agent eval and brand (16 Nov 2026)

- **Shipped to production:** the catalog-freshness migration, the app, and the first scheduled refresh run from GitHub Actions (about 3 minutes): 40,610 fragrances live, including 2,245 new releases. Four unverified entries were checked and none matched a full entry unambiguously, so none were merged. `/api/health` now reports the last refresh and the dataset's publish date. A missing-fragrance request from the demo shelf was written to the live table.
- **Live agent eval (v9):** 8 / 8 prompts met the expectations written before the run, on Gemini 3.6 Flash, all answered by the model, median 22.2 s, nothing removed by the grounding check. The prompt-injection case searched the catalog, found no "Chanel No. 99", and recommended real bottles at real prices.
- **Caught running it:** the suite's 2-minute limit was shorter than eight live calls with a 4-second gap between them. A command-line override didn't help because the test set its own limit; both are now 10 minutes. A first attempt also failed on a fixture lookup the local API didn't answer in time; the rerun found it.
- **Brand (DEC-60):** four logo concepts, the owner picked the atomizer. The new mark is in the header, footer, sign-in, favicon and Apple touch icon, and the site now has a 1200×630 link-preview image, so links shared on LinkedIn show a picture. Source images, including a 1200×1200 square for posts, are in `docs/brand`.

## 14. Landing page that explains the product (19 Nov 2026)

- **Feedback:** visitors said the home page didn't explain what Sillage can do.
- **Diagnosis:** the page was written for reviewers (problem, comparison table, agent design, eval numbers). Its "How it works" covered three ideas, while the app has six tabs; Today, Scent Lab and Wishlist search were never mentioned, and nothing said that adding and rating a few bottles is what makes the rest work.
- **Built (DEC-61):** a "Six tabs, one shelf" guide straight after the hero, one card per tab with what it's for and when to use it, using the app's own tab names and icons (moved to a shared `nav-items.ts` so both read one list); a three-step getting-started strip with the sample-shelf button; a "Features" header link; the old section renamed "A closer look".
- **Caught by testing:** two E2E checks looked for the text "Today's pick" loosely and failed when that day's pick explanation contained the same words; they now match the label exactly. The local Playwright browser also needed reinstalling to match the test runner.
- 131 unit tests, 17 E2E with axe (all passing).


## 15. UI v2: from AI project to app (7 Dec 2026)

- **Brief:** "make it look like an actual app", remove clutter, and give it a strong landing page.
- **Audit:** every screen used the editorial style (mono caps captions, italic serif headlines); system internals were on the main path (the Advisor's tool list and guardrails panel, ranker versions, "deterministic engine" footnotes, an app-wide disclaimer); there was no persistent app frame; the Shelf mixed six sections; the landing page was 6,800 px of case study and overflowed by 477 px on a 390 px phone.
- **Built (DEC-62):** a design-token refresh (porcelain background, white cards with soft shadows, ink pill buttons, cognac accent, 12 px radius, sentence-case sans labels); an app frame with a left sidebar ("Add a bottle", six tabs, account menu) on desktop and a top bar plus five-tab bottom bar on phones; one `PageHeader` for every screen; `BottleStage` product tiles tinted by each bottle's strongest accord. Screen by screen: Shelf (Today card, score summary, bottle grid, profile), Today (controls card, large pick with "Why this pick"), Discover (mode cards, filter toolbar, result cards with reasons first and "Details" for the rank breakdown), Scent Lab (two-slot bench with a predicted-match card, prediction and "Try it" cards, notebook as cards), Advisor (one full-height chat with suggestions and what it knows about your shelf; the trace stays under each answer), fragrance detail as a product page, and consistent cards on Collection, Wishlist, Add, Preferences, Score and sign-in.
- **Landing (DEC-63):** hero with one promise, two calls to action and a real app screenshot (a phone screenshot on phones), three feature stories with real screenshots, the six-tab guide, three steps, "Honest by design" with live eval numbers, a closing call to action and the GitHub link. Screenshots are captured from the running demo into `public/landing` as WebP (about 50–100 KB each). The page is now 6,600 px on desktop and has no horizontal overflow on phones.
- **Kept on purpose:** every label the tests and screen readers rely on ("Today's pick", "Bottle A", "How I got this", "Compare prices", "Showing 6 of 6"…), the transparency features (now one click away), and the deep content on /how-it-works and /evals.
- **Caught by testing:** the Shelf rewrite dropped the demo welcome line that every demo E2E test waits for; it came back as a first-run welcome card (shown only on arrival from "Open a sample shelf") rather than a permanent banner. Discover rendered "Thanks" twice (one copy per screen size), which a strict E2E locator flagged; it's now one element. One E2E assertion changed with the copy: the Discover footnote now reads "Picked from N well-reviewed fragrances" instead of naming the ranking engine.
- 131 unit tests, 17 E2E with axe (all passing); README screenshots recaptured from the new UI.

## 16. Production check after UI v2 (7 Dec 2026)

- **Deployed and checked live:** home, sign-in, How it works, Evals and `/api/health` all return 200; the new landing page and its screenshots are served; a fresh sample shelf opens with six bottles and the welcome card, with no horizontal scroll on phones.
- **Bug found live:** the first sample shelf after the deploy opened empty, while the next one had all six bottles. Demo setup never checked whether its catalog lookup or its bottle insert succeeded, so a slow first request could hand a visitor an empty shelf with no error. Fixed: the lookup is retried, the insert is checked and retried once, and if the shelf still can't be stocked the sandbox is deleted and the visitor sees "busy, try again in a minute" instead. Confirmed on production after redeploying.
- **Catalog refresh, run on demand:** succeeded with nothing to load. The Decant dataset hasn't been republished since 20 Sep 2026, so the live catalog (40,610 fragrances) is current; 0 of 4 unverified entries matched a full entry unambiguously, so none were merged. The monthly scheduled run will pick up the next publication.

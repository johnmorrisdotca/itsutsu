# Keeping the docs true

How Itsutsu's documentation stays correct as the site changes: which doc
describes which code, when a change must touch a doc, what is checked by
machine, and what a person or an agent reviews on a schedule. The same plan,
with its own map, is in UmaKuma at `docs/DOCS_UPKEEP.md`.

**Status: adopted, 2026-09-24.** The owner's decisions are recorded at the end.
The checks listed below are still to be built.

## Why this exists

Itsutsu already holds most of its public pages to the code, and it shows.
The About page may not type a count of games (`about.coverage.test.ts`), and
neither may the home page (`homePitch.coverage.test.ts`). Every game needs full
rules copy, a family, a screenshot and an end-to-end test before it can ship
(`variants.coverage.test.ts`). A board picture drawn from an old board fails
the build (`boardArt.coverage.test.ts`). `/releases` is parsed from
`CHANGELOG.md` rather than kept a second time.

Nothing reads the hand-written docs, though. They drift, even in a repository
this careful:

| Doc | What it says | What is true |
|---|---|---|
| `README.md`, "The backlog" | five statuses: proposed 提案, planned 予定, building 作業中, done 完了, dropped 見送り | four since the board moved to Sumilabu: open, inProgress, done, dropped (`src/lib/backlog/backlog.constants.ts`, which records why `proposed` and `planned` were merged) |
| `README.md`, headline and "Games and puzzles, in families" | no count of games, puzzles or families | worded without a number on 2026-11-02, because a typed count goes stale with the next game; the tests that stop the About and home pages doing this do not read the README, so keep it number-free |

So the plan does two things. It moves as much as it can into the tested group.
For what cannot be tested, it names who changes the doc and when, and it adds a
review on a schedule to catch what slipped.

## Three kinds of doc, held three ways

| Kind | Examples | Ships with a deploy | Held by |
|---|---|---|---|
| **A. Pages on the site** | `/about`, the home page, rules pages, `/learn`, a game's background and history, `/games` | yes, they are code | coverage tests that read the code |
| **B. Generated docs** | `CHANGELOG.md` (written by `pnpm release:take`, read by `/releases`), `docs/japanese-review.md`, `docs/japanese-review-games.md`, `docs/japanese-review-puzzles.md`, `docs/japanese-review-party.md`, the game pictures and thumbnails | yes (`CHANGELOG.md` is the one Markdown file that deploys) | the generator plus a test that fails on drift; never edited by hand |
| **C. Hand-written docs** | `README.md`, `AGENTS.md`, `docs/email.md`, `docs/brand/*`, `docs/plans/*` | no (the `paths` filters skip `*.md` and `docs/**`) | the map below, the release checklist, and the scheduled review |

## Standing conventions

- **No attributions, anywhere.** The owner, 2026-09-24: no mention of Claude, AI or
  any assistant in commits, pull request titles or bodies, code, docs or site
  copy. That means no `Co-Authored-By` trailers, no "Generated with" footers
  and no session links. The scheduled review checks its own pull request for
  them before opening it.
- A number about the site is read from the site, never typed into a sentence.
- Outside data carries the date it was last checked (see "Outside data" below).

## The map: which doc describes which code

When a commit changes a path in the right-hand column, re-read the doc on the
left. If a sentence in it is now false, fix it in the same commit. If every
sentence is still true, leave the doc alone. An edit made only to show the doc
was looked at is the "satisfy the report" failure `AGENTS.md` warns about in
"Nothing Answers What It Cannot Answer".

### Hand-written (kind C)

The README is Itsutsu's main technical doc, so it is mapped by section.

| Doc | Written for | Re-read it when these change |
|---|---|---|
| `README.md`, headline, "What it does", "Games and puzzles, in families" | visitors, engineers | `src/lib/gomoku/gomoku.constants.ts` (`RULE_VARIANT_LIST`), `src/lib/gomoku/families.ts`, `src/lib/gomoku/variants.constants.ts` |
| `README.md`, "Puzzles" | visitors, engineers | `src/lib/puzzles/**`, the `@johnmorrisdotca/kazu` version in `package.json`, `src/components/puzzles/**`, `src/app/api/puzzles/**`, `src/lib/catalogue/gameKeys.ts` |
| `docs/plans/en-ja-everywhere/README.md` and its ENJA files | agents, engineers | `src/lib/i18n/**`, `scripts/check-i18n-strings.mjs`, `docs/japanese-review.md`, the `PENDING_PATHS` list, and the survey numbers (re-read before trusting, dated 2026-10-06) |
| `docs/plans/languages/README.md` | agents, engineers | `src/lib/i18n/i18n.constants.ts` (`LOCALES`), `src/lib/i18n/dictionaries.ts`, `LanguagePicker.tsx` |
| `docs/plans/numbers/README.md` | agents, engineers | `src/lib/puzzles/kazu.ts`, `src/lib/puzzles/{jigsaw,killer,moreOrLess,towers,numberPlace}/*.ts` (the re-exports of Kazu), the `@johnmorrisdotca/kazu` version in `package.json`, `src/lib/puzzles/puzzleCheck.ts`, `src/lib/puzzles/solvedAnswer.ts`, `src/components/puzzles/NumberSolve.tsx` and `e2e/number-place-colossus.spec.ts` (the 25×25) |
| `README.md`, "Games and puzzles, in families" (Party games) | visitors, engineers | `src/lib/party/**`, `src/components/party/**`, `src/lib/gomoku/party/**`, `src/lib/gomoku/familyShelves.ts` |
| `README.md`, "Openings", "Handicaps", "The board…" | engineers, players | `src/lib/gomoku/rules/**`, `src/lib/gomoku/engine.ts`, the `@johnmorrisdotca/narabe` version in `package.json` |
| `README.md`, "Players, ratings and records" | engineers, players | `src/lib/rating/**`, `src/lib/record/**`, `src/lib/xp/**`, `src/lib/legacy/**` |
| `README.md`, "The computer players" | engineers, players | `src/lib/bots/**` |
| `README.md`, "The backlog" | engineers | `src/lib/backlog/**`, `src/lib/sumilabu/**` |
| `README.md`, "Getting in", "Who gets in", "Invite codes", "Rate limits" | engineers | `src/proxy.ts`, `src/lib/invite/**`, `src/lib/auth/**`, `src/lib/api/rateLimit.ts` |
| `README.md`, "Games played from two devices" | engineers | `src/app/(site)/games/[slug]/match/**`, seat-token code |
| `README.md`, "Embedding the board", "Embed tokens" | integrators | `src/app/(site)/embed/**`, `src/app/api/embed/**`, `src/lib/embed/**` |
| `README.md`, "The API" | integrators | `src/app/api/**` (new or removed routes) |
| `README.md`, "Deploying", "Scripts", "Getting started" | engineers | `.github/workflows/**`, `package.json` scripts, `.env.example`, `next.config.ts` |
| `README.md`, "Getting in" (the open pages kept for strangers); `AGENTS.md`, "Open Pages Are Kept For Strangers" | engineers | `src/lib/stranger/**`, `src/app/(site)/stranger/**`, `src/proxy.ts` (the open lists), `src/components/auth/JoinDoor.tsx` |
| `docs/ARCHITECTURE.md` | engineers | `src/app/api/**`, `src/proxy.ts`, `src/lib/gomoku/engine.ts`, the `@johnmorrisdotca/narabe` version in `package.json`, `src/lib/i18n/**`, `.github/workflows/**`, `next.config.ts` |
| `docs/CORE_CONCEPTS.md` | anyone new to the code | `src/lib/gomoku/**`, `src/lib/puzzles/**`, `src/lib/party/**`, `src/lib/catalogue/gameKeys.ts`, `src/lib/catalogue/gameSettings.ts`, `src/lib/rating/**`, `src/lib/bots/**`, `src/lib/xp/**`, `src/lib/auth/**` |
| `docs/DATA_MODEL.md` | engineers | `prisma/schema.prisma` and `prisma/migrations/**`, every time |
| `docs/email.md` | the operator | `src/lib/mail/**` |
| `docs/brand/*` | anyone writing copy or art | a brand decision by the owner; nothing in the code |
| `docs/plans/dominoes/README.md` | agents, engineers | `src/lib/party/mexicanTrain/**`, `src/lib/party/online/onlineTrain.ts`, `src/components/party/online/TrainOnline.tsx`, `src/components/party/Train*.tsx`, `src/components/party/train*.ts`, `src/components/party/DominoFace.tsx`, `src/lib/gomoku/families.ts` (`FAMILY_ABSORBED`, Party games) |
| `docs/plans/hitotsu/README.md` | agents, engineers | the `@johnmorrisdotca/hitotsu` line in `package.json`, `src/lib/party/hitotsu/**`, `src/components/party/hitotsu/**`, `src/lib/party/online/onlineHitotsu.ts`, `src/components/party/online/HitotsuOnline.tsx`, `src/app/api/tables/route.ts` (the size bound), `src/lib/gomoku/families.data.ts` (Table cards), `src/app/(site)/games/table-cards/page.tsx` |
| `docs/plans/sugoroku/README.md` | agents, engineers | the `@johnmorrisdotca/sugoroku` line in `package.json`, `src/lib/party/sugoroku/**`, `src/components/party/sugoroku/**`, `src/lib/party/online/onlineSugoroku.ts`, `src/components/party/online/SugorokuOnline.tsx`, `src/lib/legacy/gameAliases.ts` (the backgammon names), `src/lib/gomoku/families.data.ts` (Tables) |
| `docs/plans/meikyuu/README.md` | agents, engineers | the `@johnmorrisdotca/meikyuu` line in `package.json`, `src/lib/puzzles/meikyuu/**`, `src/lib/puzzles/server/meikyuuRecords.ts`, `src/components/puzzles/Meikyuu*.tsx`, `src/components/puzzles/Solid*.tsx`, `src/components/board/solidMarkLines.ts`, `src/components/puzzles/meikyuu*.ts`, `src/lib/puzzles/puzzles.constants.ts` (`meikyuu`), `src/lib/gomoku/families.data.ts` (Numbers), `e2e/meikyuu.ts`, `e2e/meikyuu-solid.ts`, `e2e/meikyuu-solid.spec.ts`, `e2e/meikyuu.spec.ts` and `e2e/meikyuu-wallpaper.spec.ts`, `e2e/meikyuu-colours.spec.ts`, `e2e/meikyuu-tall.spec.ts`, `e2e/meikyuu-touch.spec.ts`, `e2e/meikyuu-progress.spec.ts`, `e2e/meikyuu-colossal.spec.ts`, `e2e/meikyuu-stones.spec.ts`, `src/lib/points/ladder.constants.ts` (the Meikyuu rungs), `src/lib/record/boardSnapshot.ts`, `src/components/history/Mosaic*.tsx` |
| `docs/plans/tobiishi/README.md` | agents, engineers | the `@johnmorrisdotca/tobiishi` line in `package.json`, `src/lib/puzzles/tobiishi/**`, `src/lib/puzzles/server/tobiishiRecords.ts`, `src/components/puzzles/Tobiishi*.tsx`, `src/components/puzzles/tobiishi*.ts`, `src/lib/puzzles/puzzles.constants.ts` (`tobiishi`), `src/lib/gomoku/families.data.ts` (Numbers), `src/lib/gomoku/familyShelves.ts` (Small boards), `e2e/tobiishi.ts` and `e2e/tobiishi.spec.ts` |
| `docs/plans/pencil/README.md` | agents, engineers | the `@johnmorrisdotca/kazu` line in `package.json`, `src/lib/puzzles/pencil/**`, `src/lib/puzzles/hitofude/**`, `src/lib/puzzles/jirai/**`, the `@johnmorrisdotca/jirai` line in `package.json`, `src/components/puzzles/pencil/**`, `src/components/puzzles/{Pencil,Jirai}*.tsx`, `src/lib/puzzles/puzzles.constants.ts` (the pencil kinds), `src/lib/gomoku/families.data.ts` (Pencil puzzles), `e2e/pencil.ts`, `e2e/pencil.spec.ts`, `e2e/jirai.spec.ts` and `e2e/jirai-huge.spec.ts` |
| `docs/plans/suido/README.md` | agents, engineers | the `@johnmorrisdotca/suido` line in `package.json`, `src/lib/puzzles/suido/**`, `src/lib/puzzles/server/suidoRecords.ts`, `src/components/puzzles/Suido*.tsx`, `src/components/puzzles/suido*.ts`, `src/lib/puzzles/puzzles.constants.ts` (`suido`), `src/lib/points/ladder.constants.ts` (`suido`), `scripts/suido-level-hashes.ts`, `e2e/suido.spec.ts`, `e2e/suido-huge.spec.ts`, `e2e/suido-squares.spec.ts` and `e2e/suido-big-levels.spec.ts` |
| `docs/plans/mahjong/README.md` | agents, engineers | `src/lib/puzzles/mahjong/**`, `@johnmorrisdotca/jarajara` (the package), `src/components/puzzles/Mahjong*.tsx`, `src/components/puzzles/mahjong*.ts`, `src/components/mine/MahjongTableCard.tsx`, `src/lib/puzzles/puzzles.constants.ts` (`mahjong`), `src/lib/gomoku/families.ts` (`FAMILY_ABSORBED`, Logic puzzles) |
| `docs/plans/casual-games/README.md` | agents, engineers | `src/lib/casual/**`, `src/components/casual/**`, `src/app/(site)/games/[slug]/page.tsx` (the family page branch), `src/lib/catalogue/gameKeys.ts`, `src/lib/gomoku/families.ts` (`familyKeepsRecords`, `familyPagePath`), `src/lib/catalogue/openSource.ts`, the `@johnmorrisdotca/karakuri` release in `package.json` |
| `docs/plans/houseki/README.md` | agents, engineers | `src/lib/houseki/**`, `src/components/houseki/**`, `src/lib/points/housekiLadder*.ts`, `src/app/api/houseki/**`, `src/app/(site)/games/[slug]/page.tsx` (the family page branch), `src/lib/catalogue/gameKeys.ts`, `src/lib/gomoku/families.ts`, `src/lib/catalogue/openSource.ts`, the `@johnmorrisdotca/houseki` release in `package.json` |
| `docs/plans/party-games/README.md` | agents, engineers | `src/lib/party/**`, `src/components/party/partyKindTables.ts`, `src/components/party/diceTable/**`, `src/components/party/yacht/**`, `src/components/party/pachisi/**`, `src/components/party/diceWar/**`, `src/components/party/gunjin/**`, `src/components/party/PartyHandOver.tsx`, `src/components/party/PartyDie.tsx`, `src/components/party/keptInBrowser.ts`, `src/components/party/keptRecord.ts`, `src/app/api/kept-games/**`, `src/app/(site)/games/[slug]/kept/**`, `src/lib/history/everyGame.ts`, `src/lib/catalogue/gameKeys.ts`, `src/lib/gomoku/families.ts` (`HOME_FAMILIES`, `RECORDED_FAMILIES`, `familyPagePath`) |
| `docs/plans/game-controls/README.md` | agents, engineers | `src/components/play/**`, `src/components/party/*Offer.tsx`, `src/components/party/**/*Offer.tsx`, `src/lib/party/resign*.ts`, `src/components/party/**/*Play.tsx`, `src/components/party/*Game.tsx`, `src/components/puzzles/PuzzlePlay.tsx`, `src/components/puzzles/PuzzleNewGame.tsx`, `src/components/puzzles/SolveHeader.tsx`, `src/components/puzzles/PuzzlePlayOrResume.tsx`, `src/components/puzzles/PatienceControls.tsx`, `src/components/live/SharedGameFooter.tsx`, `src/components/game/GameControls.tsx`, `src/components/games/GamePlayOrContinue.tsx`, `src/lib/history/goingAt.ts`, `src/components/mine/ResignButton.tsx`, `docs/plans/plain-english/GLOSSARY.md` (Ending a game and starting another) |
| `docs/plans/cards/README.md` | agents, engineers | `src/lib/cards/**`, the Toranpu version in `package.json`, `src/components/cards/**`, `src/lib/puzzles/solitaire/**`, `src/lib/puzzles/freecell/**`, `src/lib/puzzles/spider/**`, `src/components/puzzles/Solitaire*.tsx`, `FreeCell*.tsx`, `Spider*.tsx`, `Patience*.tsx`, `src/lib/gomoku/families.ts` (the Cards family) |
| `docs/plans/points/PTS-05-puzzle-ladder.md` | agents, engineers | `src/lib/points/ladder*.ts`, `src/lib/points/ladderSql.ts`, `src/lib/points/ipBoards.ts`, `src/lib/sim/journeyPuzzles.ts`, `src/app/(site)/points/page.tsx`, a new `PuzzleKind` in `src/lib/puzzles/puzzles.types.ts` |
| `docs/plans/family-cards/README.md` | agents, engineers | `src/lib/cardGames/**`, the Toranpu version in `package.json`, `src/components/party/cards/**` (War: `warAdapter.tsx`, `src/lib/cardGames/war/`), `src/lib/party/party.constants.ts` and `party.types.ts` (the card games as party kinds), `src/lib/party/party.coverage.test.ts` (the family line) |
| `docs/plans/party-online/README.md` | agents, engineers | `src/lib/party/online/**`, `src/components/party/online/**`, `src/app/api/tables/**`, `src/app/(site)/games/[slug]/tables/**`, `prisma/schema.prisma` (`PartyTable`, `PartySeat`, `PartyAction`), `src/components/live/pollCadence.ts`, `src/components/live/live.constants.ts` |
| `docs/plans/plain-english/GLOSSARY.md` | agents, anyone writing a label | any button, tab, heading, table header or page title in `src/app/**`, `src/components/**` or `src/lib/i18n/i18n.constants.ts`: a new label uses the word the glossary already chose, and a changed one gets its row; `src/lib/i18n/plainEnglish.coverage.test.ts` reads its "Was" columns |
| `README.md` and `AGENTS.md`, the "Making a change and shipping it" procedures block (between the `procedures` markers) | every agent and engineer | any change to a procedure: the ticket rule, the release chain, the push cadence, the gates, ports, migrations, package releases, and any change to `package.json` scripts, `scripts/preflight.mjs`, `scripts/release-take.ts`, `scripts/tasks.ts` or `.github/workflows/**` (the commands in it must stay real); `src/lib/docs/procedures.coverage.test.ts` fails if the two copies differ or if a `pnpm` script it names does not exist |
| `docs/plans/*` | agents | the tickets the plan covers; a plan is finished when its tickets are done, then it is kept as history |
| `docs/research/*` | The owner, agents | the site it describes; each page carries the date it was read, and is re-read before a game or language it names is built |
| `AGENTS.md` | agents | a rule changes; the agent that changes the rule changes the file |
| `docs/AGENTS_BACKGROUND.md` | agents | a rule is added to `AGENTS.md` or changed there: its story (the incident, the measurement, the owner's words) goes here under the same heading, and only the rule goes in `AGENTS.md` |
| `AGENTS.md`, "Function Size" | agents | `src/lib/functionSizeGate.mjs`, `scripts/check-function-sizes.mjs`, `scripts/function-sizes.baseline.json`, `src/lib/pageFunction.coverage.test.ts`, `src/lib/pageFunctionGraph.ts`, `next.config.ts` (the tracing lists) |
| `AGENTS.md`, "Nothing Moves When The Language Does" | agents | `e2e/language-steady.spec.ts`, `e2e/playSurvey.ts`, the `ROOM_FOR_*` constants in `src/components/ui/ui.constants.ts` |
| `AGENTS.md`, "Playing Offline" | agents | `public/sw.js`, `src/lib/offline/`, `src/components/offline/`, `playwright.config.ts` (`serviceWorkers`) |
| `AGENTS.md`, "Every Word Goes Through The Phrase Table" | agents | `scripts/check-i18n-strings.mjs` (its allowances and `PENDING_PATHS`), `src/lib/i18n/inlineEnglish.coverage.test.ts` (`RECORDED`), `src/lib/i18n/phrases.*.constants.ts` and `PHRASE_AREAS` in `i18n.constants.ts`, the `i18n` leg of `verify` in `.github/workflows/vercel-deploy.yml`, the `English in phrases` lane in `scripts/preflight.mjs` |

### On the site (kinds A and B)

| Page | Source | Re-read it when | Already tested by |
|---|---|---|---|
| `/about` | `src/app/(site)/about/**` | a feature a visitor would notice ships, a family is added, the bots change | `about.coverage.test.ts` |
| home page | `src/app/(site)/page.tsx` | the same, plus any change to invites or beta testing | `homePitch.coverage.test.ts` |
| `/thanks` | `src/app/(site)/thanks/page.tsx`, `src/lib/thanks/testers.ts` | a tester asks to be listed or taken off, or the gate's open list changes | `testers.test.ts`, `proxy.test.ts` |
| `/privacy` | `src/lib/i18n/phrases.privacy.constants.ts` (the sentences), `src/app/(site)/privacy/privacy.constants.ts` (their order and the date); its Japanese is `ja.drafted.privacy.constants.ts`, changed in the same commit and listed for a native read | `prisma/schema.prisma` gains or loses a column about a member, a cookie is added, `src/lib/mail/**` sends something new, the gate's open list or `OPERATOR_ACTIONS` change, a service is added; move `PRIVACY_CHANGED` with the sentence | `privacy.coverage.test.ts`, `legalJapanese.coverage.test.ts`, `proxy.test.ts`, `e2e/privacy.spec.ts` |
| `/terms` | `src/lib/i18n/phrases.terms.constants.ts` (the sentences), `src/app/(site)/terms/terms.constants.ts` (their order and the date); its Japanese is `ja.drafted.terms.constants.ts`, changed in the same commit and listed for a native read | the ban, the ignore list, what ignoring stops, Report a problem, account removal or a game's clock rules change, or the gate's open list does; move `TERMS_CHANGED` with the sentence | `terms.coverage.test.ts`, `legalJapanese.coverage.test.ts`, `proxy.test.ts`, `e2e/terms.spec.ts` |
| rules pages, a game's background and history | `src/lib/gomoku/variants.constants.ts`, `src/app/(site)/games/[slug]/**` | a game is added or its rules change | `variants.coverage.test.ts`, `gameLinks.coverage.test.ts`, `gamePictures.coverage.test.ts` |
| `/learn` | `src/lib/learn/**`, `src/components/learn/**` | the strategy advice depends on a rule that changed; the cube method's steps or the way a step is played change | `cubePractice.test.ts`, `cubeLesson.test.ts`, `e2e/cube-guide.spec.ts`, `e2e/cube-method-replay.spec.ts`, `e2e/cube-method-show-turns.spec.ts` |
| `/games` | `src/app/(site)/games/PublicCatalogue.tsx` | a game or family is added | `publicCatalogue.coverage.test.ts` |
| game pictures | `public/art/games/*`, from `pnpm screenshots:games` | the board drawing changes | `boardArt.coverage.test.ts` |
| puzzle pictures | `public/art/games/<puzzle>.jpg`, from `pnpm screenshots:puzzles` | the puzzle grid's drawing changes | `puzzleArt.coverage.test.ts` |
| party game pictures | `public/art/games/<party game>.jpg`, from `pnpm screenshots:party` | a party game's board drawing changes | `party.coverage.test.ts` |
| Tenka's map | the `@johnmorrisdotca/tenka` release in `package.json`, made in github.com/johnmorrisdotca/tenka by `pnpm map` (Natural Earth, public domain) | a new release of the package is taken; never edit the files by hand. A MAJOR release also retires the games kept by the one before (read its CHANGELOG, and see `retiredSaves.ts` and "A saved game a release can no longer read" in `docs/plans/party-games/README.md`) | the package's own tests, `tenkaView.test.ts`, `tenkaOldSave.test.ts`, `e2e/tenka-old-saves.spec.ts`, then `pnpm screenshots:party` |
| About screenshots | `public/art/about/*`, listed in `src/app/(site)/about/about.shots.ts` | a page one of them shows changes shape: the board, the replay panel, the picture window, the set-up screen, a player's page | `about.coverage.test.ts` (each file exists, at the size the page reserves) |
| `/releases` | `CHANGELOG.md` | written by `pnpm release:take`; never by hand | `releases.test.ts` |
| `docs/japanese-review.md` | `src/lib/i18n/dictionaries/**` | regenerate; never edit | `japanese.coverage.test.ts` |
| `docs/japanese-review-games.md` | `src/lib/i18n/dictionaries/*.ja.*` (games, openings, computer players, families, attribution) | regenerate; never edit | `gameCopyReview.coverage.test.ts` |
| `src/lib/i18n/jaText.generated.json.br` | the authored Japanese: `src/lib/i18n/dictionaries/**`, `src/lib/xp/xpAwardCopy.ja.constants.ts`, `src/lib/xp/levelNames.ja.constants.ts` | any Japanese sentence is added or changed: run `pnpm i18n:text`; never edit by hand | `jaText.coverage.test.ts` |
| `src/lib/packed/*.json.br` | the data each is written from: Suido's level hashes, Tenka's outlines, Tsunagi's boards and the kana lists (the table in `packedData.coverage.test.ts`) | that data changes, or a package that holds it is bumped: run `pnpm data:pack`; never edit by hand | `packedData.coverage.test.ts` |
| `docs/japanese-review-puzzles.md` | `src/lib/i18n/dictionaries/puzzles.ja.*` (every puzzle's tagline, origin and rules, and the tables its screens are made of) | regenerate; never edit | `puzzleCopyReview.coverage.test.ts` |
| `docs/japanese-review-party.md` | `src/lib/i18n/dictionaries/party.ja.*` and the packages' own words (every party, card and casual game's tagline, origin and rules; the tables its screens are made of; Tenka's territory names; Hitotsu's colours and cards) | regenerate; never edit | `partyCopyReview.coverage.test.ts` |

When a new doc lands, it gets a row here in the same commit. A doc without a
row has no trigger, so nothing will ever make anybody re-read it.

## When a change must touch the docs

One step before `pnpm release:take`, for every release:

1. List what the release changed: `git diff --name-only origin/main...HEAD`.
2. For each path, find its rows in the map. Re-read those docs.
3. Fix what is now false in the feature's own commit, before `release:take`.
   The tool commits only `package.json` and `CHANGELOG.md`, and refuses when
   either has changes of its own, so a doc fix cannot ride in the release
   commit.
4. If the release adds something a visitor would notice, ask whether `/about`
   or the home page should say so. That is a judgement, not a rule. The
   About page's Playing here chapter is where a feature used during a game
   belongs; the move slider and the picture of every position shipped on
   2026-09-23 and were on no page until the owner asked where they were.
5. If the release renames or removes something a doc might name (a route, a
   status, a script, a family), grep `README.md` and `docs/` for the old name.

A change to the docs alone costs nothing here: `vercel-deploy.yml` and `ci.yml`
both skip a push or pull request that changes only `*.md` and `docs/**`. It can
go up on its own, as "Fewer Pushes" in `AGENTS.md` allows.

## Checks worth adding, in order of value

None of these is built yet. Each is one test file or one script.

1. **The README counts nothing from the catalogue.** Extend the About page's
   no-counts-in-prose rule to `README.md`. The README is Markdown and cannot
   interpolate, so the test takes a different shape: it reads the README and
   fails on a number word or digit placed before "games", "puzzles" or
   "families" (the headline and "Games and puzzles, in families" were reworded
   to carry none on 2026-11-02). When game 46 lands, nothing in the README
   goes stale.
2. **Retired words.** One test that reads `README.md` and `docs/**/*.md` (not
   `docs/plans/`, which are history) and fails on any word from a list of names
   the code no longer uses: the backlog's `proposed` and `planned` statuses,
   `middleware.ts`, `/api/backlog`. Each entry carries the date and what
   replaced it. This file and `AGENTS.md` are exempt, since both name retired
   words on purpose. When a rename lands, its old name goes on the list in the same
   commit. It would have caught the backlog drift above.
3. **The map cannot rot.** A test that parses the map tables in this file and
   fails when a path in the right-hand column matches no file, so a moved folder
   breaks the map loudly instead of silently removing a doc's trigger.
4. **`release:take` prints the docs to re-read.** Before it writes anything, it
   prints the docs whose map paths the release touched. Advisory, never a
   failure: most code changes leave every sentence of a doc true.
5. **Commands in docs exist.** A test that finds every `pnpm <script>` in the
   README and `docs/` and fails when `package.json` has no such script (a
   command documented for UmaKuma's checkout, like `db:backup:archive`, is
   listed as an exception). It finds nothing wrong today (checked 2026-09-24),
   which is the reason to add it now, while it is green.

## The scheduled review

A test can say a doc names something that is gone. It cannot say a doc is
missing what is new. That needs reading, on a schedule.

**Weekly, Monday morning Vancouver time.** A scheduled routine, one per repository:

- reads the releases since the last review (`CHANGELOG.md` headings newer than
  the version recorded under "Last review" below);
- for each release, reads its diff against the map and checks the mapped docs
  for sentences that are now false or areas that are now missing;
- opens **one** draft pull request with the fixes, or posts "nothing drifted"
  in the UmaKuma Documentation project if there are none;
- updates "Last review" in that same pull request.

It reads code and writes prose only, never pushes to `main`, and its pull
request runs no Actions minutes, because prose-only pull requests skip CI here.

**Monthly, first Monday.** The same routine goes further:

- reads `/about`, the home page and `/learn` on the live site against the
  month's releases, for what a visitor would now expect to see;
- lists `docs/plans/*` whose tickets are all done, so they can be marked as
  history;
- lists docs with no row in the map, and docs whose rows have had no trigger in
  ninety days, as candidates to retire.

## Outside data

Some of what the site shows was copied from somewhere else, and that somewhere
can change or vanish. The owner, 2026-09-24: outside data is re-checked on a
schedule, and each source shows the date it was last checked, so anybody can
see how fresh or stale it is.

| Source | Where it lives | What re-checking means |
|---|---|---|
| Famous games (Andries Brouwer's Go database, and any source added to `FAMOUS_SOURCES`) | `src/lib/famous/famous.constants.ts`, `famousGames.data.ts` | the source is still up, still says the games are free to republish, and still records the same moves and results |
| Records copied from other sites (ItsYourTurn and the rest) | `src/lib/legacy/legacyPlayers.data.ts`, `legacyGames.data.ts` | the site is still up and each kept figure still matches what it shows; a site that has gone is noted, and its record stays |

**How it is shown.** Each entry in `FAMOUS_SOURCES` and each `LegacySource`
gets a `checkedOn` date (`YYYY-MM-DD`). Wherever the site credits a source
(the famous games' "Record:" line, a player's record from another site), it
prints "checked <date>" beside it. A test fails when a source has no date.
It does not fail when a date is old, because a build must not go red just
because time passed. Staleness is the scheduled review's job.

**How often.** The monthly review lists every source whose `checkedOn` is more
than ninety days old, re-checks them, and moves the date forward in its pull
request. A source that no longer matches is reported in the project and never
quietly rewritten.

## Who owns what

| Doc | Owner |
|---|---|
| Kind A and B pages | whoever ships the code; the tests enforce it |
| Kind C docs mapped to code | whoever ships the code that triggers the row |
| The scheduled review and this file | the UmaKuma Documentation project |
| `docs/brand/*` | The owner |

The release session ("ITS: Agent") ships every release, so in practice it
follows the checklist. Documentation threads in the project open draft pull
requests and hand them to that session. They never push to `main`.

## Last review

- Plan written at 0.270.2 (2026-09-24). No scheduled review has run yet.

## Decisions

The owner, 2026-09-24:

1. The re-read step is a rule in `AGENTS.md`: adopted.
2. Checks 1, 2, 3 and 5 are to be built as failing tests, and check 4 as an
   advisory line printed by `release:take`.
3. The scheduled review runs weekly while the docs are being rewritten, then
   monthly once they settle.
4. The README's backlog section was fixed in 4aa56f2e.
5. Outside data is re-checked on a schedule and shows its last-checked date
   (see "Outside data").

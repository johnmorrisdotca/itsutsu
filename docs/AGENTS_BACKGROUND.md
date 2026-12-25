# AGENTS.md, with the reasons

The full text of `AGENTS.md` as it stood on 2026-11-16, before it was cut to
the rules alone. Every rule in `AGENTS.md` keeps the heading it had here, so
search this file by that heading for the incident, the measurement or the owner's
words behind it. This is background, not guidance: where the two disagree,
`AGENTS.md` is current. A new rule's story goes here, under the same heading,
and the rule itself goes in `AGENTS.md` in a line or three.

---

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- procedures:start -->
## Making a change and shipping it (read this first)

AGENTS.md and the README carry this same checklist, so a reader of either one
has it. It is commands, in order, from "somebody asked for something" to "it is
live". The section named in brackets after a step has the reasons; you do not
need them to follow the step. A test fails if the two copies differ, or if a
`pnpm` script named here does not exist.

**How to use it.** Do the steps in order and skip none. Replace every word in
`<angle brackets>`: `<branch>` is a short kebab-case name for your work
(`its-dice-sound`); `<key>` is the board row's short id (`ITSUTSU-12`), copied exactly from `pnpm
task:prod`; `$SCRATCH` is a folder outside the repository for your temporary
files (`SCRATCH=/tmp/its-<branch>; mkdir -p $SCRATCH`, or the scratchpad your
tool gives you). Each command you run starts a fresh shell, so put `WEB_PORT=…`
and the like in front of the command that needs them and do not rely on an
earlier `export`. If a command fails and this list does not say what to do,
STOP and tell the owner the command and the last lines it printed. Do not work round
a failing check, and do not loosen one to make it pass.

**Who lands.** Steps 1 to 5 are for every agent. Steps 6 to 8 (taking a
release, pushing to `main`, watching the deploy) are done only by the session
the owner has told, in this conversation, that it is the one that lands. If that is
not you, finish step 5 and hand over: your branch name, the head commit, the
ticket key, the one-line summary you would give the release, the specs you ran
(and on what: Mac, Linux image) and any Japanese you drafted. Do not take a
release number and do not push to `main`.

### 1. Ticket before any work

No file is touched, and no agent is started, before the work has a row on the
live board. A request made in conversation becomes a row first. Run these from
the main checkout, whose `.env` holds the live board token:

```sh
cd /Users/john/Projects/itsutsu
pnpm task:prod
pnpm task:prod add "<what a person gets, 120 characters or fewer>" --kind feature --detail "<what is wanted in the owner's own words, where to look, what done looks like>" --by "<your name>"
pnpm task:prod grade <key> --priority normal --effort medium
pnpm task:prod claim <key> --by "<your name>"
```

`--kind` is `feature`, `fix` or `chore`. The first command lists the board: if
a row already covers the work, use its id and skip `add`. Run `grade` only if
the owner said how urgent it is. If a command says a token is missing, STOP and tell
the owner; never paste or print a token. Never close or edit a row any other way:
`release:take:prod --done <key>` (step 6) is the only door to `done`.
[Work Starts With A Ticket, Board Gate]

### 2. Your own worktree, database and port

Never work in the shared checkout. Copy `.env` in BEFORE `pnpm install`, or the
Prisma client never loads it.

```sh
git -C /Users/john/Projects/itsutsu fetch -q origin
git -C /Users/john/Projects/itsutsu worktree add .claude/worktrees/<branch> -b <branch> origin/main
cd /Users/john/Projects/itsutsu/.claude/worktrees/<branch>
cp /Users/john/Projects/itsutsu/.env .env
pnpm install --frozen-lockfile
pnpm db:generate
grep -n "^ADMIN_EMAILS\|^RATE_LIMIT_RELIEF" .env
```

The last line must show `operator@example.test` at the END of `ADMIN_EMAILS`
and `RATE_LIMIT_RELIEF=20`; add what is missing. Ports are 6700 to 6799 only
(Itsutsu's block: 6700 is the main checkout's dev server, worktrees take 6701
upwards). A port is free when this prints nothing:

```sh
lsof -nP -iTCP:6701 -sTCP:LISTEN
```

If it prints a line, try 6702, 6703 and so on. Take three: `<web>` for the
site, `<db>` for your database and `<pw>` for step 4's Linux browser. Your own
throwaway database, so that nothing you run touches the shared one on 55434 or
another session's rows:

```sh
docker run -d --name its-<branch>-db -e POSTGRES_USER=itsutsu -e POSTGRES_PASSWORD=itsutsu -e POSTGRES_DB=itsutsu -p <db>:5432 postgres:17-alpine
```

Edit the worktree's `.env` so that `DATABASE_URL` AND `DIRECT_URL` both read
`postgresql://itsutsu:itsutsu@localhost:<db>/itsutsu` (migrations use
`DIRECT_URL`, so setting only one points two places at once). Then:

```sh
pnpm db:deploy
WEB_PORT=<web> pnpm dev
```

Run the server in the background. Stop it by process id (`lsof -nP
-iTCP:<web> -sTCP:LISTEN` shows it, then `kill <pid>`), never with `pkill` or
`killall`, which stop other sessions' servers. After a `git rebase` or merge
that changes `prisma/schema.prisma`, run `pnpm db:generate`, `pnpm db:deploy`
and restart the server, in that order. A `next dev` or Playwright run with no
`WEB_PORT` is a bug. [Three Things A Worktree Gets Wrong, Local Ports]

### 3. Make the change

- **Read the rule for the area first**, in AGENTS.md "Workspace Gates": the
  engine, a new game, dead ends and counts, XP columns, set-up heights, Just the
  board, the proxy, function size. `git grep -n "<name>"` and `ls <folder>`
  before creating a file: the one you think is new may exist (`src/proxy.ts`).
- **Every word a person reads goes through the phrase table, in English and
  Japanese.** The English is a key in `src/lib/i18n/phrases.<area>.constants.ts`
  (the area is the first word of the key). The Japanese is an entry for the
  same key in `src/lib/i18n/dictionaries/ja.drafted.<area>.constants.ts` with
  `text`, `back` (what it literally says, in English) and EITHER
  `review: { by: "agent", on: "<today>" }`, only after the `japanese-reviewer`
  agent has passed it, OR `ask: "Written by <you> on <date>; nobody has read it."`
  and no `review`. Never invent a `review`. Copy that belongs to a game, puzzle,
  opening, computer player or family is not a phrase: it goes in the sibling
  Japanese table beside it (AGENTS.md "Every Word Goes Through The Phrase
  Table" says which). Then run, and commit what they write:

  ```sh
  pnpm i18n:text
  WRITE_JAPANESE_REVIEW=1 DATABASE_URL=postgresql://x:x@127.0.0.1:1/none pnpm exec vitest run src/lib/i18n
  pnpm i18n:check
  ```

  `pnpm i18n:text` writes `src/lib/i18n/jaText.generated.json.br` and the second
  command rewrites the `docs/japanese-review*.md` sheets: neither is ever edited
  by hand. If `pnpm i18n:check` objects to a sentence, put the sentence in the
  phrase table; do not reword it until the check stops seeing English, and do
  not add an allowance or shorten a `PENDING_PATHS` list to get past it.
- **Pictures and generated files** are written by a command, never by hand.
  After a change to how a board, a puzzle, a party or casual game, or a Houseki
  game is drawn: `WEB_PORT=<web> pnpm screenshots:games` (or `:puzzles`,
  `:party`, `:casual`, `:houseki`), which takes the pictures, cuts the
  thumbnails and writes the stamp that `*Art.coverage.test.ts` compares. Run
  the stamp alone (`node scripts/board-art-stamp.ts`, `puzzle-art-stamp.ts`,
  `party-art-stamp.ts`, `casual-art-stamp.ts`, `houseki-art-stamp.ts`) only
  after you have looked at a picture and your edit to a fingerprinted file
  cannot change how anything is drawn. Also: `pnpm art:thumbs` after replacing a
  `public/art/games/*.jpg`; `pnpm games:added` once a new game's picture is
  committed; `pnpm data:pack` after the data behind `src/lib/packed/*.json.br`
  changed or a package holding it was bumped; `pnpm functions:size --record`
  only for a deliberate change in a server function's size (AGENTS.md
  "Function Size"). Do not edit the ten bot files in `LADDER_FINGERPRINT_FILES`
  unless the ticket is about the bots: any edit, a comment included, silences
  the measured ladder until it is measured again.
- **A new game, puzzle, party or casual game** is not finished until every item
  of AGENTS.md "New Game Gate" is true; its coverage tests name what is missing.
- **A package** (an `@johnmorrisdotca/…` library) is changed in its own
  repository, never here: `gh repo clone johnmorrisdotca/<name>`, read its
  `CONTRIBUTING.md`, `pnpm install --frozen-lockfile`, `pnpm check`, push to its
  `main`, watch its CI to success, set the version and its `CHANGELOG.md`, then
  either push the tag `vX.Y.Z` or run `gh workflow run release.yml --repo
  johnmorrisdotca/<name> --ref main` (trusted publishing, no token), and wait
  until `npm view @johnmorrisdotca/<name> version --prefer-online` shows it.
  Here, `pnpm add @johnmorrisdotca/<name>@<X.Y.Z> --save-exact`, under its own
  ticket. [Engine Is Pure, each package's CONTRIBUTING.md]
- **A schema change** is step 9. **Nothing may run on a timer under about 15
  seconds**, repeat work per request, or wake the database on a schedule; a
  server call, a search or a replay inside something that repeats is a finding.

### 4. Check it locally

Everything in this step runs in your worktree. First the whole static gate,
with a database that does not exist, exactly as CI has none (a unit test that
forgot a stand-in passes here against a real database and fails there):

```sh
rm -rf .next
DATABASE_URL=postgresql://x:x@127.0.0.1:1/none pnpm quality:check
```

That is lint, the 500-line file gate (`pnpm loc:check`), `pnpm i18n:check`,
`pnpm typecheck` and the unit tests; about four minutes. One test file alone:
`DATABASE_URL=postgresql://x:x@127.0.0.1:1/none pnpm exec vitest run <path>`.

The local gate does not open a browser, and CI's browser suite decides whether
the deploy happens, so: grep `e2e/` for every old count, name, label and
address your change moves (`git grep -n "<old text>" e2e/`), then run the specs
for the area you touched, and the specs below if you changed a layout, a
width, a set-up screen, a board, a picture or a play page, on a PRODUCTION
build (`E2E_SERVER=start`), because that is what CI runs:

```sh
rm -rf .next && WEB_PORT=<web> ITSUTSU_SUITE_SERVER=1 pnpm build
WEB_PORT=<web> E2E_SERVER=start pnpm exec playwright test e2e/<one>.spec.ts e2e/<two>.spec.ts --output $SCRATCH/pw
```

`ITSUTSU_SUITE_SERVER=1` is on the build as well as the server: the browser's copy of the suite's relief is written into it at build time (`next.config.ts`), and a build without it polls a live board at 3 seconds where specs expect 2.5, as `party-online.spec.ts` did on 2026-11-02.

Always `pnpm exec playwright test …`, never `pnpm test:e2e -- …` (pnpm passes
the `--` on and Playwright then runs the wrong files). The layout and sweep
specs: `e2e/set-up-steady.spec.ts`, `e2e/bare-board.spec.ts`,
`e2e/wide-mode.spec.ts`, `e2e/page-shape.spec.ts`, `e2e/page-width.spec.ts`,
`e2e/phone-overflow.spec.ts`, `e2e/phone-header.spec.ts`,
`e2e/game-pictures.spec.ts`, `e2e/language-steady.spec.ts`, and for anything that loops over every puzzle
`e2e/puzzle-checks.spec.ts` and `e2e/puzzle-hints.spec.ts`. Do not edit source
while a run is going, and keep to one browser run at a time on the Mac. Your
own database means the run's setup may sweep it freely.

CI runs on Linux, and layout specs have passed on the Mac and failed there. Run
the layout specs a second time in Playwright's own Linux image, which draws
the browser in a container and reaches your server on the Mac:

```sh
V=$(pnpm exec playwright --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
docker run -d --rm --name its-<branch>-pw -p <pw>:<pw> --ipc=host mcr.microsoft.com/playwright:v$V-noble /bin/sh -c "npx -y playwright@$V run-server --host 0.0.0.0 --port <pw>"
sleep 15
PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:<pw>/ PW_TEST_CONNECT_EXPOSE_NETWORK='*' WEB_PORT=<web> E2E_SERVER=start pnpm exec playwright test e2e/<layout spec>.spec.ts --output $SCRATCH/pw-linux
docker rm -f its-<branch>-pw
```

(`--host 0.0.0.0` is needed: without it the container listens only inside
itself and the connection is reset.) Look at what you built at a phone's width
(390px) and a desk's (1280px), in light and dark. A green run of specs you
chose is not "the suite is green": only CI's run is, so say which one you
mean. [Running the end-to-end suite, Deploys Are Fast By Design]

### 5. Commit

```sh
git status --short
git add <path> <path>
git commit -m "<what changed and why, one line>" -m "Ticket: <key>"
git log -1 --format='%an <%ae>%n%B'
```

Read every line of `git status` first: each file must be yours. Stage by name,
never `git add -A` or `git add .`, and never `git stash` (the stash is one
stack for every worktree). One concern per commit. The last command must show
the repository's configured git identity and no trailer, no session link and no "Generated with" line.
Temporary files live in `$SCRATCH`, never in the repository. If you are not
the landing session, STOP here and hand over (see "Who lands"); a branch
needs no push for that, because every worktree shares one repository.

### 6. Landing (the landing session only)

**6.1 One deploy at a time.** A push cancels the deploy still running, so
check the last one is finished:

```sh
gh run list --workflow vercel-deploy.yml --branch main --limit 1 --json status,conclusion,headSha
```

If `status` is not `completed`, STOP and wait for it (step 7); push about once
an hour with the ready work batched, and a fix for something broken live may
go sooner. Several finished features are several releases and ONE push.

**6.2 Bring the branch up to date and re-read the docs.**

```sh
git fetch -q origin && git rebase origin/main
pnpm install --frozen-lockfile && pnpm db:generate
git diff --name-only origin/main...HEAD
```

To land a branch another agent handed over, `git merge --no-edit <their-branch>`
into your worktree first, one branch at a time, oldest first, and run the lines
above after each.

Find each changed path in the map in `docs/DOCS_UPKEEP.md`, re-read the docs
it names, and fix a sentence your change made false in its own commit (step 5)
BEFORE taking the release: the tool commits only `package.json` and
`CHANGELOG.md`. After a rebase, list the files your branch added
(`git diff --name-status origin/main...HEAD`) and check none is a file `main`
deleted or moved. [Documentation Upkeep, A Merge Cannot Conflict With A File
That No Longer Exists]

**6.3 Take one release per feature, oldest first.** The tree must be clean.

```sh
pnpm release:take:prod --summary "<one line a player would read, lower case, continuing the dash>" --done <key>
pnpm release:take:prod --patch --summary "<a fix>" --summary "<another fix>" --done <key>
```

The first form is a minor (something a player would notice: a game, a page, a
capability) and takes exactly ONE `--summary`; the second is a patch (a fix, a
rewording, a refactor, a chore) and may take several. Use whichever fits each
feature, once per feature. It takes the next number, dates `CHANGELOG.md`,
commits both files with no trailer and closes the row `<key>`; it prints
`marked done`. Every release needs a `--summary`. Never write the version into
`package.json` or `CHANGELOG.md` yourself. If closing a row fails, the release
commit is still right: with a clean tree, run `pnpm release:take:prod --done
<key>` alone. [Every Landed Commit Bumps The Version]

**6.4 The one chain.** The gate, the fetch, the ancestor check and the push are
ONE command joined by `&&`: never `;`, never a pipe (a pipe's status is the
last command's, so a red gate pushed), never a push typed on its own.

```sh
rm -rf .next && test -z "$(git status --porcelain)" && DATABASE_URL=postgresql://x:x@127.0.0.1:1/none pnpm preflight:prod > $SCRATCH/gate.log 2>&1 && git fetch -q origin && git merge-base --is-ancestor origin/main HEAD && git push -q --atomic origin HEAD:main && echo "PUSHED $(git rev-parse HEAD)"
```

`pnpm preflight:prod` runs lint, sizes, unit tests, audit, the attribution
check, the English check, types and the build side by side, about two minutes.
The answer is the last line: `PUSHED <sha>` means it is on `main`. Anything
else means the chain stopped before the push, and nothing was pushed:

- **The tree was dirty:** `git status`, stage or remove, commit, and run it again.
- **The gate is red:** `tail -60 $SCRATCH/gate.log`. Take the release commit(s)
  back off with `git reset --keep HEAD~<number of releases you took>`, fix the
  cause in a new commit (step 5), and go again from 6.3. The number is free again.
- **`origin/main` moved** (the ancestor check failed): somebody pushed first. Take
  your release commit(s) off the same way, `git fetch -q origin && git rebase
  origin/main`, and go again from 6.2. A row already closed at a version that
  did not ship is the owner's to hear about.

### 7. Watch the deploy

A push to `main` starts `vercel-deploy.yml`: five check legs and fourteen
browser shards side by side, then, only if all pass, the `deploy` job. Nothing
is live until the `deploy` job succeeds, about fifteen minutes after the push.
Find the run by your commit:

```sh
SHA=$(git rev-parse HEAD)
gh run list --workflow vercel-deploy.yml --branch main --limit 10 --json databaseId,headSha -q ".[] | select(.headSha==\"$SHA\") | .databaseId"
```

It prints nothing for the first seconds after a push (wait 30 seconds, ask once
more) and nothing for ever if every changed file was Markdown or under `docs/`
(no run is started for those, and none is needed). With the number as `RUN`,
ask GitHub once a minute and stop at the FIRST failed job, not only at the
`deploy` job, because a red browser shard skips the deploy and looks like a
wait:

```sh
RUN=<run id>
while true; do
  JOBS=$(gh run view $RUN --json jobs -q '[.jobs[] | {id: .databaseId, name, status, conclusion}]')
  echo "$JOBS" | jq -e 'any(.[]; .conclusion=="failure" or .conclusion=="cancelled")' >/dev/null && break
  echo "$JOBS" | jq -e 'any(.[]; .name=="deploy" and .status=="completed")' >/dev/null && break
  sleep 60
done
echo "$JOBS" | jq -r '.[] | select(.conclusion=="failure" or .conclusion=="cancelled" or .name=="deploy") | "\(.id) \(.name) \(.status) \(.conclusion)"'
```

Run it from your worktree (`gh` needs a repository around it; outside one the
loop would wait for ever). If your tool cannot hold a command for that long,
run the loop in the background and read its output. Never ask faster than once
a minute.

- **`deploy completed success`:** go to step 8.
- **A job failed.** Read its log (the number is the first column above), fix
  forward, and do not retry blind:

  ```sh
  gh api --allow-escape-sequences repos/johnmorrisdotca/itsutsu/actions/jobs/<job id>/logs | perl -pe 's/\e\[[0-9;]*m//g' > $SCRATCH/job.log
  grep -n -E "[0-9]+\) \[chromium\]|[0-9]+ failed|Error:|error TS|FAIL" $SCRATCH/job.log | head -40
  ```

  A real failure gets a new ticket (step 1), a new worktree (step 2), the fix
  and a `--patch` release, and the chain again: never a force-push, never a
  revert pushed over a running deploy. `gh run rerun $RUN --failed` is for a
  failure that is not yours: a spec in a file you did not touch that failed on a
  timeout or a network error, never an assertion about what you changed. Rerun
  once; a second red is real. A rerun repeats only the failed jobs, and a push
  repeats everything.
- **`deploy` failed with `api-deployments-free-per-day`:** the whole Vercel team
  is allowed 100 deployments a day. The refusal costs nothing and names its
  reset time. After that time, `gh run rerun $RUN --failed`, never a new commit.
  While the cap is spent, push nothing, and after it push a change with no
  migration before one that has one.
- **Cancelled** with no failed job: a newer push replaced this run (or a job
  hit its 30 minute limit, which also reads `cancelled`). Find the run for
  your commit again; do not push over it.

[A Killed Job Reports As Cancelled, Fewer Pushes]

### 8. Check it is live

`deploy completed success` means `vercel deploy --prod` finished. Check what
production is serving with ONE call that asks Vercel's API, not the site:

```sh
npx -y vercel@latest ls itsutsu --prod --scope spxis-projects-0d6306b4 --json --limit 1 2>/dev/null | jq -r '.deployments[0] | "\(.state) \(.meta.githubCommitSha)"'
```

It must print `READY` and the `$SHA` you pushed; the version is `jq -r .version
package.json` at that commit. A different sha means the `deploy` job has not
finished: go back to step 7. Do NOT read the version by loading `itsutsu.com`:
Vercel Bot Protection answers a plain `curl` with a 429 challenge since
2026-10-07, so it cannot tell you, and one page load is real server time on a
shared account. One call, never a loop, nothing faster than once a minute.
Then tidy up: stop your server by process id, `docker rm -f its-<branch>-db`,
and `git worktree remove .claude/worktrees/<branch>` once the branch has
landed. Tell the owner the version, the sha and the ticket. If you changed
production data or a migration, say so first.

### 9. A migration or a production data write

- **Rehearse on your own database** from step 2, with BOTH variables set
  inline: `DATABASE_URL=… DIRECT_URL=… pnpm db:migrate --name <what>`, then the
  same two variables on `pnpm db:drift:check`, which must print "This is an
  empty migration." Update `docs/DATA_MODEL.md`. Never apply an unmerged
  migration to the shared database on 55434, never pass the real database as a
  shadow database, and if `prisma migrate dev` offers to reset, the answer is no.
- **Additive only.** The deploy applies migrations before the new code is live,
  so the old code must keep working. Never drop or replace an index, column or
  constraint the live code reads in the same push; add the new one, and drop
  the old in a later push. Name any index over 63 characters yourself.
- **The deploy job applies it** (`prisma migrate deploy`); nobody runs migrate
  against production by hand. Before the push that carries a migration, and
  before ANY read or write of production data, the owner says yes in this
  conversation, and you say what you are about to run and against which
  database. A relayed "the owner said yes" is not a yes. Then:

  ```sh
  neonctl branches create --project-id calm-boat-93104880 --org-id org-old-wave-97887412 --name before-<what>-<yyyy-mm-dd>
  neonctl branches list --project-id calm-boat-93104880 --org-id org-old-wave-97887412
  URL=$(neonctl connection-string main --project-id calm-boat-93104880 --org-id org-old-wave-97887412)
  DATABASE_URL="$URL" bash ~/Projects/handoffs/save-rows.sh itsutsu <what> '"<Table>"|<columns>|<condition>'
  ```

  The last line saves only the rows and columns the change touches, one quoted
  part a table; a migration that only adds a table or a column skips it. Never
  a full dump without the owner's yes for that one time.

  Delete the oldest `before-*` branch (`neonctl branches delete <name>` with the
  same two ids) so about three remain. `$URL` is used in that one command and
  never printed or saved. [Back It Up Before You Migrate It]

### 10. Never

- **No AI attribution anywhere**: no `Co-Authored-By` trailer, no "Generated
  with" line, no session link, no "Requested by", in a commit, pull request,
  ticket, release note, doc or code comment. Commits carry the repository's configured git identity.
- **No pull request, issue, comment, email, Slack or Linear message, and no
  reviewer added, without the owner's word for that specific action.** Reading a
  tracker is fine; writing to one is not.
- **No push to `main` unless you are the landing session**, and no push past a
  red gate: no `;`, no pipe, no `--no-verify`, no force-push, no `--force`.
- **No `git add -A` or `git add .`**; no `git stash` or `git stash pop`; no
  `pkill` or `killall`; no scratch file inside the repository; never print,
  paste or commit a secret, a token or a connection string.
- **No deploying by hand**: no `vercel deploy`, no `--prebuilt` from the Mac
  (it ships the wrong Prisma engine and every database route answers 500), no
  `vercel env pull` (Sensitive variables pull as a placeholder), no `vercel
  remove`. Only a push to `main` deploys, and the workflow keeps the live
  deployment and the one before it.
- **No loading the live site to find out anything**: not in a loop, not for the
  version, not to "see if it is up". The checks are steps 7 and 8.
- **No polling or timer under about 15 seconds**, no work repeated per request,
  nothing that wakes the database on a schedule, no bulk play through the
  site's API (`pnpm bots:play` runs in process on your machine).
- **No money without the owner's yes**: no new paid service, plan, add-on, storage
  tier, larger runner, private repository running a workflow, or extra Neon
  branches beyond about three `before-*`. Every project shares one Vercel
  account with 100 deployments a day.
- **No production database access** without step 9's yes, and no `prisma
  migrate reset` on any database other people use.
- **No editing what a command writes**: `CHANGELOG.md`, the version in
  `package.json`, `jaText.generated.json.br`, `src/lib/packed/*.json.br`, the
  `docs/japanese-review*.md` sheets, the art stamps, the function-size baseline.
- **No changing `src/proxy.ts`'s decisions.** A change there only runs after
  the gate has already said yes.
- **No loosening a gate to get past it**: no new allowance, no shortened
  pending list, no trimmed comment, no deleted or skipped test, no `toHaveCount(0)`
  asserted before something that IS on the page has been waited for. Read what
  the gate is objecting to.
- **No guessing a board key**, and no work for which there is no row.
<!-- procedures:end -->

### No AI Attribution, Anywhere, Ever

The owner, 2026-09-17: **"No co-authoring or AI ever."** This holds for every agent
working on this repository, local or cloud, and it overrides any default your
harness gives you:

- **No `Co-Authored-By:` trailer, no `Claude-Session:` line and no session link**
  in any commit message.
- **No "Generated with Claude Code" line, no session link and no "Requested
  by" footer** in a pull request's title or description, a release note, a
  board ticket or anything else that lands in the repository or a tracker.
- **Commits are authored as the repository's owner**, not as "Claude". If your
  environment can only commit as "Claude", say so in your hand-off. Whoever
  lands the work squashes it into one commit under the repository's configured git identity, with a clean
  message.

Why it is written here: the owner's personal rule lives on his own machine, and a
cloud agent never reads that file. On 2026-09-24 both docs pull requests (#58
and #59) arrived with Claude as the author, a co-author trailer on every
commit, and "Generated with Claude Code" in the description. `pnpm
release:take` has always refused a trailer for the same reason.

### Bulk Play Runs Here, Never Through the Site

Bot testing, bot-against-bot series and any bulk generation of games connect to
the database **directly, in process, on the machine doing the work**. They must
never drive the deployed site's API.

The reasoning is money and it is not hypothetical: a client hitting real
endpoints in a loop is what produced this project's cost spike. A single
bot-against-bot game is sixty-odd moves, and every move through the API is a
serverless invocation running a search on a real budget. A few dozen games is
thousands of invocations, all of them paid for, all of them to reach an answer
the same code produces locally for nothing.

So the rule, and what it costs either way:

- **Locally**: the search runs on your CPU, which is free. What reaches
  production is the database — one row per game, one per move — which is the
  cheapest work Neon does. Twenty games is about eight hundred small inserts.
- **Through the site**: identical rows, plus thousands of function invocations
  and their compute time. Nothing is gained.

`src/lib/bots/botSeries.play.test.ts` is the runner: it imports `createLiveGame`
and `playBotTurns` and calls them in process, with Prisma pointed at whichever
database is intended. **`pnpm bots:play`** invokes it, and it writes nothing
unless asked twice.

```sh
pnpm bots:play                                     # report only, writes nothing
BOT_GAMES_RUN=1 BOT_GAMES_ALL=1 BOT_GAMES_EACH=2 pnpm bots:play        # your database
BOT_GAMES_RUN=1 BOT_GAMES_ALL=1 BOT_GAMES_EACH=2 pnpm bots:play:prod   # the live site
```

**Two commands rather than one and a flag, because the name is the warning.**
`bots:play` writes to whatever your `.env` points at; `bots:play:prod` writes
to the live site. Nothing about the two can be confused at a glance, and no
argument decides which. The safety property is that forgetting something can
only ever leave you on your own database — production is reached by asking for
it by name, never by omission.

`bots:play:prod` needs nothing set up. It asks **Neon** for the connection
string every run and hands it to one process, so it is never pasted into a
shell, written to disk, or left in a scrollback — and there is no file to go
stale pointing somewhere it should not. It prints the host it is about to use
before writing anything.

**Do not reach for `vercel env pull` for this.** `DATABASE_URL` is marked
Sensitive in Vercel, so a pull writes the literal string `[SENSITIVE]` into the
file however it is invoked. The failure is quiet and reads as a wrong flag, a
permission problem, or a redaction by your own tooling — this cost an evening
between two people, and one of them concluded from that placeholder that the
environment was withholding production access. It was Vercel doing what
sensitive variables do. Neon is where the database is, so Neon is what to ask.

`BOT_GAMES_ALL=1` is every ladder grade against every other across three
unalike boards; without it, only the specialists at their own game.
`BOT_GAMES_EACH=N` is games per pairing, and colours alternate, so an even
number is the fair one. Two per pairing is 80 games and about eighty minutes on
one machine — the grades that search are most of the cost.

It is a `.test.ts` because `@/` aliases do not resolve in a plain node script,
and it runs under vitest for the same reason. `--disable-console-intercept` is
in the pnpm script deliberately: without it vitest swallows every line of the
report, and a runner that prints nothing for eighty minutes is one nobody can
tell apart from a hung one.

**The games it writes are rated.** An unrated game is invisible to the ladder
this exists to fill — `liveGame.ts` only calls `recordResult` when the row says
rated — so an unrated batch plays out perfectly and leaves the ladder exactly as
empty as it found it. That is safe because the pool is decided by the seats:
two programs make a computer-pool game, which can never touch where a person
stands among people.

Before writing anything it prints how many games the database it reached already
holds. Read that line. Production and a development database are not close in
size, so it settles in one number what no amount of re-reading the command line
can.

Two things worth knowing before running one:

- **Check which database you actually reached, do not assume.** `.env` has
  silently overridden an inline `DATABASE_URL` here before. Count the rows
  first: production and a development database are not close in size, so one
  query settles it.
- **Rehearse locally first.** The first attempt at this failed against a real
  row because it passed the engine's `GameSettings` to a function wanting
  `LiveGameSettings` — two types describing different things, neither a superset
  of the other. Better to find that on a database nobody is looking at.

### The Gate Is `src/proxy.ts`

Next 16 renamed the middleware convention, so the file that decides who gets
into this site is `src/proxy.ts` and there is no `middleware.ts`. The docs in
`node_modules/next/dist/docs/` say so; training data says otherwise, and code
written from memory here half-works in a way nothing reports.

That rename set a trap, and one session walked into it: knowing the convention
as `middleware.ts`, it went to create `proxy.ts` as a NEW file for some cookie
logic — and `proxy.ts` already existed, holding the invite gate. Writing it
would have replaced the gate with a cookie helper. Nothing said so; it was
caught because `proxy.test.ts` stopped typechecking.

So, whatever you are about to create: **look before you write.** A file you
believe is new, in a framework whose conventions have moved, is the one case
where the belief and the filesystem most easily disagree — and the file most
likely to be sitting there is the one the framework told you to name.

If you do have business in that file, the rule is that the gate's decisions are
not yours to touch. Additions belong on paths that already let the request
through: wrap the `NextResponse.next()` a decision has already arrived at,
never the deciding. A change that only ever runs after "yes" cannot turn a no
into one.

**The sanctioned exceptions are narrow, its-own-secret credentials for specific
paths, not sessions**, and there are two, both in `src/lib/auth/ownCredentials.ts`.
The first is the embed token for `/embed` and `/api/embed/`.
It exists because the caller has no browser to hold a session cookie in, it is
checked by its own dedicated function (`verifyEmbedToken`), it grants nothing
beyond letting the request continue to the route — which re-checks the same
secret itself, plus the embed's `data` scope the gate does not know about — and
it never removes a way through that already existed; a wrong or missing
credential falls through to the ordinary session check exactly as before.

The second is the stop link every member email carries (`src/lib/mail/mailStop.ts`),
for `/stop/<token>` and `/api/mail/stop`: Canada's anti-spam law wants a way out
of every such email that works without signing in, so the link carries a token
of its own kind naming one member and one kind of email, checked by
`verifyStopToken`, and the page and route re-check it and can do nothing but
switch that member's email off or back on. Neither exception is shuttered for
maintenance. The page reads the language of the member its token names, and a
language chosen there is remembered like anywhere else, on the yes side of the
decision (`rememberLanguage`); it decides nothing.

**The open pages are answered from a kept copy, after the gate's yes.** A reader
with no session who asks for one of the pages the gate opens is rewritten, by
`answerOpenPage` inside `carryOn`, to a copy of that page drawn at most once an
hour (`app/stranger/[[...path]]`); see "Open Pages Are Kept For Strangers" below.
It wraps the `next()` a decision had already reached, reads no database, and can
only ever send a request to a page it was already allowed to read.

There was a third, until the board moved to Sumilabu: the board token for
`/api/backlog` and `/api/backlog/[id]` (board convergence ITS-02), so an agent's
terminal could work the backlog. It is gone, and so are those routes. `pnpm task`
talks to Sumilabu with a token of Sumilabu's, the page writes through Server
Functions under the operator's session, and `proxy.test.ts` pins that a bearer
token on the old addresses opens nothing. A NEW exception needs the same shape
as the embed token and the same reasoning stated beside it, not a shortcut that
skips the dedicated check or grants more than "continue".

## Workspace Gates

### File Size Gate

- Code files under `src/` must stay at or below 500 lines.
- Gate command: `pnpm loc:check`, run as part of `pnpm quality:check`.
- If a file approaches the limit, split by responsibility (`components/`, `lib/`, domain modules) rather than adding flags or nesting.
- `*.constants.ts` and `*.test.ts` are reported when long but do not fail the
  gate. A data table split in half becomes two files that must be kept in
  step, and a suite of forty focused cases is not complexity — the limit is
  there to catch a file doing too many jobs, which is a property of logic.

### Types And Constants Pattern

- Shared `type` and `Props` declarations live in adjacent `*.types.ts` files (for example `board.types.ts`), not inline in components.
- One constants module per component group (`Board.constants.ts`), not one per component.
- Domain values (`Stone`, `RuleVariant`, `GameStatus`) are compared through the constants in `src/lib/gomoku/gomoku.constants.ts`, never inline string literals. Display text for domain values comes from `STONE_DISPLAY` / `RULE_VARIANT_DISPLAY`.

### Every Word Goes Through The Phrase Table

The owner, 2026-10-06: **"we should make sure all apps are EN/JP support and then
add the next ones once we're ready for it."** Until then nothing stopped a new
sentence being typed straight into a component, so the site grew English faster
than it was translated: about 5% of what a member reads came from `PHRASES`
when this was written, and the rest was typed where it was drawn. This is the
rule that stops the gap growing, and the gate that holds it.

- **New visible text goes into `PHRASES` in English and Japanese.** The English
  is a key in the file for its area, `src/lib/i18n/phrases.<area>.constants.ts`
  (nav, rules, setup, xp and so on, the first word of the key); a new area is a
  new file and one line in `i18n.constants.ts`, and `phrases.coverage.test.ts`
  fails a key said twice or a file nobody joined. A component reads it with
  `useSpeaker()`, a server page with `say`. Copy that belongs to data, a game's
  rules or a level's name, gets a sibling table per language typed
  `Record<Locale, …>` beside the data, never a second copy of the data. For a
  game's words that sibling is `src/lib/i18n/dictionaries/` (`variants.ja.*`,
  `openings.ja`, `bots.ja`, `families.ja`, `attribution.ja`): a line is
  `["日本語", "literal English"]` and an entry carries a `review` stamp. Readers
  ask `variantCopy`, `openingCopy`, `botProfile`, `familyBlurb` and `gameCopyFor`
  for the speaker's locale, never the English table directly. The English row
  stays in its own file, which is allowed in `ALLOWED_FILES` as the English half
  of a pair, and only while the coverage tests hold a Japanese line beside every
  line of it. A name is not copy: a game's, family's or colour's Japanese name is
  its `kanji`, and a computer player's name and `native` are not translated.
  `opponent.constants.ts` and `analysis.constants.ts` are hashed by the measured
  ladder's fingerprint (`ladderFingerprint.ts`): a word is never edited in
  either, for a translation or anything else, so their Japanese sits beside them.
  A puzzle's words are the same pair: `puzzleCopy` reads its tagline, origin
  and rules, and the tables its screens are made of (`mazeWords.ts`,
  `gridWords.ts`, `cardWords.ts`) lay a Japanese overlay from
  `src/lib/i18n/dictionaries/puzzles.ja.*` over the English table, which stays
  in its own file because the pictures' stamp hashes several of them
  (`puzzleArtFingerprint.ts`): a word is never edited in a stamped file, so its
  Japanese sits beside it. The screens' sentences are phrases (`pset.*`,
  `pword.*`, `pgrid.*`, `pmaze.*`, `pkumi.*`, `pcard.*`, `puzzle.*`).
- **A refusal is a key and its values, never a sentence (ENJA-13).** A route, a
  library or a puzzle's check that says no names the phrase (`err.*` for the API
  and the tables, `chk.*` for why a puzzle's check will not take an answer) and
  fills its gaps: `badRequest("err.name.short")`, `refuse(409, "err.sit.taken",
  undefined, { reason })`, `no("chk.noMoveMade")`, `said("err.game.limit", { count,
  limit })`. The answer keeps its shape and grows two fields: `error` is still
  the sentence in English, for a script, a test and a log (`src/lib/api/refusal.ts`
  reads it from the catalogue, so no route types it), and `code` and `values` are
  the key the page says in the reader's language (`refusalText`, `refusalOr`,
  `sayRefusal` in `src/lib/api/refusalText.ts`; a page that shows `body.error`
  directly shows English to a reader of Japanese). The status is not touched.
  A key inside a value is said the same way (`Not solved: {reason}`), and a
  schema's `message` is a key too (`issueCode` reads it). **Operator-only routes
  are the exception**: `src/app/api/admin` and the five routes beside it that
  `currentAdmin` shuts (members, invites, invites/[code], site, embed-tokens) are
  listed in `EXCLUDED_PATHS` in the gate and answer in English through
  `operatorRefusal`, as the Admin pages do. The proxy says its two refusals the
  same way and leaves what it decides alone. **A check from a package has no key:**
  Kazu's six, Awase and Kumimoji give a `reason` in the package's English, and a
  page shows it as it came, the one place a refusal is still English to a reader of
  Japanese, until those packages take their words as an option. A new game's check says
  `no("chk.<game>.<why>")`, never `speaker(DEFAULT_LOCALE).say(…)`
  (`src/lib/api/refusal.test.ts`).
- **The Japanese is drafted with `back`, and the `japanese-reviewer` agent
  checks it before the change lands.** The owner does not read Japanese and both
  sites publish it under his name, so a phrase that no reader has passed does
  not ship. The process, and each ticket's part in it, is
  `docs/plans/en-ja-everywhere/README.md`.
- **A reader is given the Japanese as text alone, and `pnpm i18n:text` makes
  it.** The authored files (`dictionaries/`, `xpAwardCopy.ja.constants.ts`,
  `levelNames.ja.constants.ts`) keep every sentence beside its `back`, `review`
  and `ask`, and only the review sheets and the tests read them. What the site
  runs on is one generated file of sentences alone, packed with Brotli,
  `jaText.generated.json.br`, read off disk by a server for a reader of Japanese
  and never imported (see Function Size): **after editing any Japanese, run
  `pnpm i18n:text` and commit the file**, or `jaText.coverage.test.ts`
  fails with that instruction (on a merge, run it again rather than resolving
  the generated file by hand). Code reads the words through `jaText()`
  (`src/lib/i18n/jaText.ts`) and never imports an authored file or a generated
  one: a server build reads them itself, and a browser is handed them as a prop
  of `JaLocale` only when the reader's language is Japanese, so an English
  reader downloads none of it and no `back` reaches any browser or page
  function. The root layout draws `JaLocale` for every language and never a
  different component for another: a different component at the same place
  makes React rebuild the whole page when the language is chosen (the account
  menu refreshes the router), which shut the menu the reader had just used. That test holds both halves (nothing a client module or a page
  reaches imports the review data, and none holds a back-translation), and
  `next.config.ts`'s `turbopack.resolveAlias` for `jaText.server` is what keeps
  the words out of a browser build. A new table of Japanese copy beside data
  adds its text to `jaText.types.ts` and `jaText.build.ts` in the same change.
- **The gate is `pnpm i18n:check`** (`scripts/check-i18n-strings.mjs`). It reads
  every `.ts` and `.tsx` file under `src/` and fails on a JSX sentence, on a
  prose attribute (`title`, `aria-label`, `placeholder`, `alt`, `label`), and on any
  string literal that reads as English: a ternary's branches, an object's
  values, a list of rule bullets, an API's refusal. It runs in `quality:check`,
  as its own lane in `scripts/preflight.mjs` and as a step of the `static` leg of `verify`,
  and it reads files only, so it takes about a second and the same on every
  machine. What it does not count is a thrown `Error`, a console line, a path,
  a class name, a test and the phrase catalogue itself.
- **What is allowed without a phrase is written in the script with its reason**:
  the brand (Itsutsu, XP), a format's name (SGF, PDN), board coordinates, the
  operator's own pages (admin and the board), names copied from other sites'
  records, and tables of boards and word lists. Anything else is a phrase.
  **Tables of copy that belong to data** (what each XP award is called, the
  hundred level names) are the one other thing: they are listed in `COPY_TABLES`
  in the script, each with its reason and where its Japanese is, and a coverage
  test holds every row answered in both languages. The English in one is the
  site's English, so a table is added there only by a ticket that writes its
  Japanese beside it.
  Adding an allowance because the gate is in the way is the move "Nothing
  Answers What It Cannot Answer" describes: read what it objects to first.
- **The pending list is empty and stays empty.** `PENDING_PATHS` in the script
  held every folder or file with English on 2026-10-06, and the ENJA tickets took
  them off one by one, the last with ENJA-13.
  `src/lib/i18n/inlineEnglish.coverage.test.ts` fails if a path is ever put back.
  A new path is never the way out of a red gate: the text goes through `PHRASES`.
- **Dates, numbers, lists and counts follow the reader, with no `Intl` and no
  locale typed in.** The months, weekdays, thousands mark, list joins and date
  shapes of each language are one table, `src/lib/i18n/format.constants.ts`,
  and the `Speaker` carries them: `say.day(key, style)` and `say.month(key)`
  ("6 Oct 2026", "2026年10月6日"), `say.number(n)`, `say.list(items)` ("a, b and
  c", "a、b、c"), `say.words(n)`. A moment in the reader's own zone is
  `LocalTime` or, for a bare day after hydration, `readerDay` in `ui/when.ts`.
  **A count is a phrase pair**, `count.move.one` and `count.move.other` in
  `phrases.count.constants.ts`, read with `say.count("count.move", n)`: English
  has a singular, Japanese counts with a counter word (3手, 5人, 2局) and
  answers both forms alike. The gate also fails on `.toLocale*String(` (any
  locale, typed or the runtime's), on a plural made by hand (`n === 1 ? "game" :
  "games"`, `+ "s"`), and on `countText(n)` with no locale; they count against a
  pending path like a sentence, so a path comes off the list only when it holds
  none of them. A new language is a row in `FORMATS`, which `format.test.ts`
  demands of every offered one.
- **It is a sweep, not a parser.** Prose is told from code by the function
  words it carries (the, a, is, you) and by short capitalised phrases, so it
  can miss a one-word label in lower case and can flag a code word. Do not
  reword a sentence until it stops looking like English to turn the gate green:
  that satisfies the report and hides the text.

### Engine Is Pure

- Game rules live only in the engine, Narabe (`@johnmorrisdotca/narabe`, an open-source package in its own repository, github.com/johnmorrisdotca/narabe, since 2026-09-30): `src/engine.ts` there and the `src/rules/` modules it delegates to (winning lines, forbidden shapes, captures, turn length, openings), each unit tested beside its source. The site depends on it at a released version, the tarball the repository's release workflow attaches to a `v*` tag; a change to a rule is a commit there, a new version and tag, and a one-line bump of that URL here. The package ships its source and tests beside the build, so the gates below read them from `node_modules`. The site reaches it through the modules at the old paths, `src/lib/gomoku/engine.ts`, `gomoku.constants.ts`, `gomoku.types.ts` and `rules/*.ts`, which re-export it, so every import and every name below still holds; a rule is changed in the package, never in a re-export. Components and hooks never inspect the board to decide outcomes; they call the engine.
- Every engine function returns a new `GameState` and leaves its input untouched.
- A rule variant is a row in `VARIANT_SPECS` (Narabe's `src/constants.ts`, reached through `gomoku.constants.ts`) plus its copy in `variants.constants.ts`. Words for players never go in the package: `gomoku.constants.ts` keeps the site's own (`STONE_DISPLAY`, `DRAW_LIMIT_DISPLAY` and the rest). The engine reads the spec and never switches on a variant's name. Analysis (`threats.ts`, `analysis.ts`) is advisory and sits above the engine: it filters through the rules, never the other way round.
- Anything that asks "may this colour…" reads `rulesFor(settings, stone)` in `rules/handicap.ts`, which lays the handicap over the variant's spec. Never read `VARIANT_SPECS[...].lineRule`, `.forbidden`, `.captures` or `.stonesPerTurn` directly for a colour.

### New Game Gate

A rule variant is cheap to add and expensive to finish. The engine will play anything
you put in `VARIANT_SPECS`, so the work that gets skipped is everything that makes it a
game a person can find, understand and trust. None of that is optional.

**A game is not done until all of these are true.** They are enforced by
`src/lib/gomoku/variants.coverage.test.ts`, which runs in `pnpm test:unit`, so a game
that is missing any of them fails the build rather than shipping quietly.

- **It is tested.** At least one unit test under `src/lib/gomoku/` names the variant and
  exercises what makes it different. A variant that only rides the shared simulation
  loop is untested: the loop proves the engine does not crash, not that the rule is
  right. Test the rule that is new — the capture size, the wrap, the losing condition.
- **It survives the simulator.** Narabe's `src/simulation/` plays every variant automatically,
  and its `checks.ts` / `scan.ts` restate the rules by hand as an
  independent check. A new mechanism means extending the checker too. If the simulator
  cannot decide who won, neither can a player.
- **It is a solid game, not a rule.** Before it ships, play it out: it has to end, it
  has to be possible for either side to win, and it must not be decided in the opening
  by a move anyone would find. A variant that is a forced win, or that random play
  cannot finish, is a puzzle — say so on its rules page or leave it out.
- **It has a screenshot.** `public/art/games/<variant>.jpg`, from `pnpm screenshots:games`.
  The rules page, the games index and the family cards all show it. Regenerate after any
  change to board or branding.
- **It says where its stones sit.** `grid` on its `VARIANT_SPECS` row: `lines` for a game
  drawn on the crossings, as gomoku and go are; `cells` for one drawn in the squares, as
  tic-tac-toe, Othello and checkers are. Declared, never inferred — tic-tac-toe and gomoku
  share their mechanics and are not drawn alike — and a row without it does not compile.
  The traditional view reads it, so a guess here is a wrong picture on every page.
- **It has full copy.** `RULE_VARIANT_DISPLAY` needs a label, a kanji name, a tagline, an
  origin, board advice, and at least three rule bullets; `rulesPageFor` must fill every
  section. If the game is our version of a published game, set `inspiredBy` — see
  `RULES_ATTRIBUTION`.
- **It reads in Japanese.** The owner, 2026-10-06: every word on the site in English and
  Japanese. `VARIANT_COPY_JA` (`src/lib/i18n/dictionaries/variants.ja.constants.ts`, one
  file per family, `Record<RuleVariant, …>` so a game without one does not compile)
  holds the tagline, the origin, one line for each English rule bullet and the board
  advice, each as `[日本語, literal English]` with a `review` stamp, in the words of
  `docs/plans/en-ja-everywhere/TERMS.md`; the game's name is its `kanji` and is not
  repeated. A new opening is a row in `openings.ja.constants.ts`, a new computer
  player one in `bots.ja.constants.ts`, a new family one in `families.ja.constants.ts`
  (its blurb; its name is its kanji). `variants.coverage.test.ts` and
  `gameCopyJa.coverage.test.ts` fail for a game, opening, program, family or shelf
  reason without them, for a line with no back-translation, and for a rules page that
  does not read in Japanese from top to bottom. A sentence the rules page builds from
  the game's spec rather than its copy is a `rulespage.*` phrase.
- **It belongs to a family.** Add it to `GAME_FAMILIES` in `families.ts`. A game in no
  family appears on no index page, so nobody will ever meet it. That family is its one
  HOME — its family page, its siblings, the family's counts and figures, and the XP
  for a family all read the home. It may also be shown on another family's shelf for
  discovery, through `ALSO_LISTED_IN`, with the reason beside it: the same game, never
  a copy, saying "also under" its home wherever it is shown. The owner, 2026-09-15: "a
  family is a way of finding a game, not a filing cabinet" — and a shelf, not a
  complete list, so list only what a person looking there would want to find.
- **It decides its names on other sites.** A kept record prints the source site's own
  name for a game, and `GAME_ALIASES` in `src/lib/legacy/gameAliases.ts` is what turns
  that name into a link; `NO_GAME_HERE` names the ones with no game here, each with its
  reason. `src/lib/legacy/gameAliases.coverage.test.ts` (the alias gate) fails when a
  recorded name is in neither, when a record uses a name one of our games goes by
  without leading to it, or when a name is in both — Checkers shipped without one.
- **It has an end-to-end test.** One Playwright case that opens the game and plays the
  move that shows its rule working. Enforced since 2026-09-22: the gate greps `e2e/`
  for each game's key or address, and five games had none when it first ran.
- **It says the day it arrived.** `pnpm games:added` dates every game from the day git
  first added its picture, into `src/lib/catalogue/gameAdded.data.ts`, and the Everyone
  feed announces each day's new games in one line (the owner, 2026-09-26: "post a message
  when a new game is introduced to the site"). Run it once the picture is committed.
  `gameAdded.coverage.test.ts` fails the build for a game with no date — and the
  table is a `Record<GameKey, …>`, so a new key without one does not compile either.
- **Its words are read at every end.** Its copy (set-up, play, every ending:
  win, loss, give up, out of time, draw, its finished page and its record) has
  been read on a real screen at a phone's width and a desk's, and uses the
  words in `docs/plans/plain-english/GLOSSARY.md`. Text built from data counts
  too: a size and a level joined into "draw 1 easy" is nobody's English (the owner,
  2026-09-29: "Did we NOT have an English review to prevent crap words like
  this???"). `src/lib/i18n/plainEnglish.coverage.test.ts` fails the build on
  any label the glossary retired, read from the glossary itself.

TypeScript already forces the `VARIANT_SPECS` and `RULE_VARIANT_DISPLAY` rows, because
both are `Record<RuleVariant, …>`. The gate covers what types cannot see.

**A puzzle is not a variant, and has a gate of its own.** Number Place and the
Numbers family (2026-09-24) are a `PuzzleKind` under `src/lib/puzzles/`, never a
row in `VARIANT_SPECS`: one solver, no turns, no colours, nothing the engine, the
simulator, the bots or a ladder can do anything with. The catalogue joins the two
kinds through `GameKey` (`src/lib/catalogue/gameKeys.ts`), so a puzzle is in a
family, has a front door at `/games/<slug>` with `/rules`, `/family`, `/new` and
`/play` under it, a picture (`pnpm screenshots:puzzles`, stamped by
`puzzleArt.coverage.test.ts`) and a browser test, and `puzzles.coverage.test.ts`
asks it every question above in its own terms — plus that its generator makes a
puzzle with exactly one answer at every size and level it offers, in a browser's
time, and that `checkSolution` refuses a wrong grid. The six Numbers puzzles (Number Place,
Jigsaw, Diagonal, Sum Cages, More or Less, Towers) are made, solved and checked
by Kazu (`@johnmorrisdotca/kazu`, github.com/johnmorrisdotca/kazu), reached
through `src/lib/puzzles/kazu.ts` and the one-line re-exports at their old paths;
a change to how one is made is a commit there, a new version, and a bump here
only after `kazu.test.ts` shows every puzzle made as before, because a kept
solve, a race and a day's puzzle are made again from kind, size, level and seed. Everything that thinks about
a puzzle runs in the browser; the server checks a finished grid in O(cells) and
pays. The reasoning is in `docs/plans/numbers/README.md`.
**Nor is a party game, and it has a gate of its own too.** Dots and Boxes
and Tenka (2026-09-28) are `PartyKind`s under `src/lib/party/`: a table of two to six
round one device, kept only in that browser — or, played on several devices,
as a table on the server (`docs/plans/party-online/README.md`) — never rated. Each is
joined into `GameKey` beside the other two, lives in Party games (a family no
award counts: `RECORDED_FAMILIES`), has a front door, rules and a table at
`/games/<slug>/pass-and-play`, waits on My games through its row in
`PARTY_KIND_TABLES`, and `party.coverage.test.ts` plays its rules out at every
table it offers and asks it every question above in its own terms. The
reasoning, and how to add the next one, is in `docs/plans/party-games/README.md`.
**Nor is a casual game, and it has a gate of its own too.** Karakuri's eight
(2026-10-05) are `CasualKind`s under `src/lib/casual/`: one person, a level at a
time, played by the open-source package `@johnmorrisdotca/karakuri` on a canvas
in the browser. Each is joined into `GameKey` beside the other three, lives in
the Karakuri family (one no award counts: `RECORDED_FAMILIES`, with a page of its
own at `/games/karakuri`, answered by the game page's route to spare the server function a route), has a front door, rules, a set-up of its levels and a
play page at `/games/<slug>/play?level=N`, waits on My games through
`CasualCards`, and is kept for offline play. It is never rated and earns no points
and no XP: what it remembers, the levels won and the one in progress, is in the
browser's storage and nowhere else, and `casual.coverage.test.ts` fails the
build if anything under `src/lib/casual/` or `src/components/casual/` reaches for
the database or an API. Its board is `CasualBoardClient` (`ssr: false`, so the
package is in no server function). The reasoning, and how to add a ninth, is in
`docs/plans/casual-games/README.md`.
**Nor is a Houseki game, and it has a gate of its own too.** Houseki's first five
(2026-10-06), and Tsumiki a sixth (2026-10-30), are `HousekiKind`s under `src/lib/houseki/`: gem and stone puzzles
for one person, a level at a time, played by the open-source package
`@johnmorrisdotca/houseki`. Each is joined into `GameKey`, lives in the Houseki
family (one no award counts: `RECORDED_FAMILIES`), has a front door, rules, a
set-up and a play page, waits on My games through `HousekiCards`, and is kept for
offline play. It is played in the browser and kept there until it is finished, but
unlike a casual game a won level or Daily is worth points, so what the browser
sends is the finished game's save and `housekiVerify.ts` plays it again through
the package before it counts (`HousekiWin`, one row for each thing won). A lesson
and a free game earn nothing and are never sent. It earns no XP.
`houseki.coverage.test.ts` plays every level's recorded winning plan through that
check. The reasoning, and how to add another, is in `docs/plans/houseki/README.md`.
**A language or a word list is a setting of a game, never a game of its own.**
The owner, 2026-09-28, at five Gomoji cards on one shelf (English, Kana, French,
German, Pop): "just have 1 and allow language selection", then "this is the
correct way we should handle our language variants or corpus variants." So a
new language or corpus for an existing game is a choice on that game's set-up
(as Kumimoji chooses English or Japanese), with one card, one front door and
one family entry; records, fastest tables and kept runs may stay apart
underneath.
A word puzzle's list in any language comes from a real dictionary of that
language, with a frequency count only ranking it: a count of film subtitles
alone once made RUDD a French word (the owner, 2026-09-26), and
`wordLists.coverage.test.ts` in Kotoba (`@johnmorrisdotca/kotoba`, where the
lists live since 2026-09-30) holds the words that got through.

**Every board is the same board, and a preview is always a live one.** The owner,
2026-09-24, finding a screenshot where every game draws its wooden board:
"Why did it not follow the rules of every single other board. This must not
have been written down somewhere." It was not; this is where it is. The wood,
the rim, the coordinates and the shadow are `BoardFrame`, and `Board` and every
puzzle grid (`PuzzleBoard`: white paper inside the same wood) are drawn inside
it. A size picture is `BoardSizeMark` in `BoardPicker`, nothing else. The
set-up screen's preview is the live board at the chosen size, for a puzzle
(`PuzzleBoardPreview`) as for a game (`BoardPreview`), in the one box
`SET_UP_PREVIEW_BOX`, so choosing another family never moves the page.
Held by `boardFrame.coverage.test.ts` and `boardSizeMark.coverage.test.ts`.
Before a new kind of thing that draws a board, a size or a preview ships, find
the component that already draws it and use that.

Inside that frame, Tsunagi's board is the package's own drawing and nothing of
the site's (the owner, 2026-10-01: "bridges for Tsunagi don't look like the ones in
Itsutsu... are bridges rendered differently per consumer?"): `TsunagiGrid` lays
`tsunagiDrawing(layout, { surface: true })` on `PuzzleBoard` and brings only the
colours for the wood (`tsunagiBoardLook`), the words and the pressing. A spec
finds what is on the board by the drawing's own classes (`.tsu-line`,
`.tsu-marble`, `.tsu-bridge`). Held by `tsunagiOneDrawing.coverage.test.ts`.

**And nothing on the set-up screen changes height when something is chosen.**
The owner, 2026-09-24: "We cannot have the heights change in Mobile or Desktop."
A family, a game and a board size are one tile (`PICK_TILE`, fixed width and
height); a shelf shows at most eight games and a game or puzzle offers at most
four boards (`picker.test.ts`); the games' panel, the preview's caption and the
line naming the game each keep the room their longest wording takes; and a
puzzle's own settings sit under a heading below, where a game's opponent is.
`e2e/set-up-steady.spec.ts` presses every family, game and board at three
widths and fails if the chooser ends anywhere else.

**Anything a person plays is kept until it is finished, and waits in My
games.** The owner, 2026-09-24, having paused a puzzle and clicked away: "why is it
not showing up in my current games list?… that seems like a BIG MISS". Games
were always kept; the puzzles lived only in their tab, and the Are-you-there
note said so as though it were a feature. A new kind of play answers, before it
ships: what happens when the player leaves half way, and where do they find it
again? A puzzle is kept through `useSolve` → `useKeptRun` (one write when it is
paused or left, none while it is played) and listed by `MyPuzzleRuns`; held by
`idleWatch.coverage.test.ts` and `e2e/puzzle-kept.spec.ts`.

### Every Game In Progress Offers The Same Controls

The owner, 2026-10-02, at Tenka's front door (a lone "Continue →") and table (a
small New game in a corner): "Where is the option to start a new game, rather
than Continue/Resume? Where is the quit game or lose button, aka Resign? … We
have to be consistent for all games where there is an ongoing game." A front
door with a game in progress is `GameInProgressOffer`: **Continue →** and a
labelled **New game** that says what happens to the one in progress. Under the
board is one row, `GameEnding` (`src/components/play/`): **Resign** against
somebody or something that can win, **Give up** for a game played alone,
**New game** beside it, each asking in place before it ends anything. Resume is
only for a clock. A new kind of play draws these, never its own; the words are
`GAME_ENDING_COPY` and the gate is `gameEnding.coverage.test.ts`. What is not
yet on them, and why, is `docs/plans/game-controls/README.md`.

### Nothing Is A Dead End

Two rules, in the owner's words, and one principle underneath them.

- **"If you see a name of a game, it's clickable."**
- **"If you see a W/L/T record, each number you see should be clickable —
  when it's for this site."**

The principle: **any number that refers to games links to a page showing
exactly that set of games.** A count is a filter, not a display. "7 games of
Reversi" is a promise that those seven can be seen; printing the 7 and stopping
breaks it. This has been got wrong on four separate pages, which is why it is a
gate and not a habit.

**Before a page that lists games or players is done**, walk this list by eye —
it is short, and every line on it has been missed at least once:

- **Every game's name leads to that game**, through `GameName`. It goes to
  the game's own page — the address `gamePath` in `slugs.ts` builds, and the
  one place that builds it — which is the front door, with the rules, the
  record and the ladder each one document under it. A name in a list is a
  reference to the game, not an instruction to start one.
- **Every count of games leads to those games**, through `GameCount`, filtered
  to exactly what was counted — that player, that game, how it went, and which
  ladder was counting.
- **Every player's name leads to their page**, through `PlayerName`.
- **Every opponent you are shown offers what you would want to do about them:**
  invite, challenge, buddy, ignore.
- **Every page a link lands on says what it was narrowed to**, and lets it be
  taken off. A link that filters silently gives a reader eleven games and calls
  it the record. `/history` says so in chips above the filter bar.

**A count must link to the set it counted, not a set that contains it.** This is
the part that is easy to get half right. A ladder's record is RATED games in ONE
POOL; a player's own page counts every finished game either way. Linking a
ladder's "7W" to every game with that name in it shows a longer list than the
number came from — which is the same fault as no link at all, wearing a link.
The filters exist so the promise can be kept exactly: `player`, `outcome`,
`pool`, `rated`, and the game in the path.

**The one exception, and it is not a loophole.** A figure from another site has
no game here to open — an ItsYourTurn record is a number somebody copied down,
not a row with moves in it. Those do not link, and must not: a link that cannot
keep its promise is worse than a plain number, and the page already says these
came from elsewhere. Say it with `of={{ here: false }}` rather than by leaving
the link off, so the exception is a decision in the source and not an oversight
that looks identical to one.

**Enforced by `src/components/games/gameLinks.coverage.test.ts`**, which runs in
`pnpm test:unit` and fails the build when a page prints a game's name with
nothing behind it, prints a record as a string, or shows a table of records
without saying whose games it is counting. It checks the RULE rather than the
import: a name already inside a link passes, because the family line under a
game linking its siblings to their own ladders is the rule kept, not broken.

A select's `<option>` and a game named inside a sentence — a hover note, a page
title, a line of advice — are not links and cannot be. Both are exceptions in
the test with their reason written beside them, rather than a pattern loose
enough to let a real one through.

It earned its place the hour it was written: it found six more dead ends nobody
had noticed, including the rules page itself — where every game name on this
site led at the time, before a game became one address — which reached the
board and Wikipedia and had no way to the record or the ladder.

**And a game named in a list shows its picture.** A card, a row or a table
cell that names a game draws that game's board beside the name, through
`GameThumb`, and a family's icon is drawn on every page that shows a family.
The owner: "Looks like we aren't showing the icons for all the variant games in a
family!… Strange how we don't see icons in the Player pages, etc... that's a
BUG too."

**Every picture is one of three sizes: small for tables and lists, regular, and
large = 2× regular.** The owner, 2026-09-15, on a set-up page drawing family tiles,
game chips and board tiles at three sizes: from multiple icon sizes to exactly
two, with the large one "exactly DOUBLE the regular size, for symmetry" — and
then, of tables whose rows had grown to hold a regular picture: "Tables keep
small pictures". Regular is the set-up page's board tile, 70px, and stays on
the set-up tiles and chips, /games and a family's cards, and the family icon
heading a game page's panel. Small is half of it, 35px, for every table, ledger
and row of a list. Large is the doorstep's board. Both are written from regular
in `PICTURE_PX` (`games.constants.ts`) — `/ 2` and `* 2` — never as numbers of
their own. `GameThumb`, `FamilyMark`, `BoardSizeMark`, `OpeningMark`, `SeatMark`
and the rated tiles' icons each take `size: "small" | "regular" | "large"` and
read their side through `pictureBox`; no per-surface class or pixel count. A
label under a picture is one language on one line, through `OneName` — except
on the set-up screen's tiles, which are one fixed box (`PICK_TILE`) so the
screen never moves, and where a name too long for a family's width takes a
second line in room every tile keeps (`OneName wrap`), never cut short.
**Enforced by `src/components/games/gamePictures.coverage.test.ts`**, which
fails the build for a name with no picture near it, for a picture at any size
but the three, for a picture drawn at a size other than its file is classified
for in `SURFACE_SIZES` — a new file that draws a picture fails until it is
classified — and for a retired per-surface size coming back. A page title, a
heading or a sentence naming a game, and a picture that must differ from its
file's size, are exceptions written there by line, with their reason.
**A word beside its kanji is drawn by `Paired`, `OneName` or the speaker's
`pairName`, never by hand.** A `font-mincho` span written next to an English
word shows a reader of Japanese the same word twice, so the components choose:
English and its kanji for an English reader, the Japanese once for a Japanese
one. `src/components/games/handPairs.coverage.test.ts` fails on a hand-written
span the speaker did not decide, and each file it allows (a glyph drawn as a
picture, the site's name in a sentence, the operator's pages) is listed there
with its count and why none of its spans is a pair.

### Every Game Offers Just The Board

The owner, 2026-09-28: "all games should offer the standalone modal option/mode
where it's in a modal with just bare minimum stuff (like scrubber) and a few
buttons." `BareBoard` (`src/components/layout/BareBoard.tsx`, with `bare.ts`
and the `data-bare` rules in `globals.css`) is that mode: the page's column
becomes a modal holding the board, the scrubber where the game has one, and
only the presses play needs; Close sits top right and Esc leaves, because a
mode you cannot leave is a trap. Every play page offers it — board games,
puzzles, Gomoji, Tsunagi, Kumimoji, every party table — and a new kind of play
is not finished until it does; a coverage check holds it (board row
every-game-offers-the-just-the-board-mode). The same goes for the desktop
board size (Regular, Large, Full), remembered per kind of device.

**The modal has no dead half, and a wide board is laid out wide.** The owner,
2026-09-29, at Tenka on a desk: "some games on desktop should have full
width/height option… notice in Modal mode it also doesn't even make sense to
have the empty space." Whatever holds a board's column (`data-bare-board`) is
one column in the modal, so hidden side matter leaves no empty column. A board
wider than it is tall declares itself (`data-scale-wide` on that column; Tenka's
map is the one, and `boardScale.ts` says which others were judged and why not):
on a desk nothing sits beside it at Regular, Large or Full — it is the page's
width at Regular and past it at the other two — and the modal is as wide as
the map, as large as the window's height allows. Set-up furniture goes once
play starts: a table's colour choice is one small control, the place's marble
and "Change colour", that opens the picker when asked (`PartySeatColour`).
And nothing in the modal scrolls on a desk (the owner: "is so big we see
scrollbars in desktop. It should probably be slightly less."): from a laptop's
width the board is sized from the window's height, and what would run past its
foot goes beside it inside the modal — a puzzle's controls in the column they
take at Large and Full, the practice board's and Block Five's side column, a
live game's whose turn and move being made, Mexican Train's hand
(`data-bare-beside`), a card table's seats.
**The stylesheet's `:has()` rules have a shape, because the wrong shape styles
the whole page again.** The browser re-checks every `:has()` whenever anything is
added, removed or has an attribute changed, and a rule that reads `:has(…) > *`,
`:has(…) > :not(…)`, or names `[data-testid=…]` beside a `:has()` or a sibling
combinator restyles every element it could match: 180 ms a move on a Mahjong
Palace at four times slowdown, 530 in just the board, until 2026-10-05. A
neighbour is found as a sibling (`board ~ :not(board)`, `:has(~ board)`), never as
"the child of whatever has a board"; `globals.css` says why above the first of
them, and a new rule is measured on `/games/mahjong/play?size=26` before it ships.
Held by `boardScale.coverage.test.ts`, `e2e/wide-mode.spec.ts`, and the survey
in `e2e/bare-board.spec.ts`, which opens every play at 1280×800 and 1920×1080
and fails on a scroll or an empty column; `bareSurvey.coverage.test.ts` holds
its list to the catalogue, so a new play joins it.

### Nothing Moves When The Language Does

The owner, 2026-10-31, switching Colour Chains from English to Japanese: the board,
the goal panel and the controls jumped, because the words around them are a
different width. The board and the presses stay where they are; the words
around them change.

- **Reserve room by what the longer language needs, never fix a size.** A
  minimum, not a width, so a longer translation wraps or grows and is never cut
  off: `ROOM_FOR_A_WORD`, `ROOM_FOR_TWO_WORDS`, `ROOM_FOR_TWO_LINES` and
  `ROOM_FOR_THREE_LINES` in `ui.constants.ts`, and `min-h-[2lh]` on a line of
  words over something that must stay put (a status line, a note, a hint). A
  press that holds its place in a row names its room (`ControlButton`'s `wide`).
  Where a desk's width holds the words on one line in both languages, the room
  is dropped there (`md:min-h-0`, `lg:min-h-8`): the modal of Just the board
  has no height to spare.
- **A heading is never shorter than one of its own lines, and the kanji beside
  its word never makes it taller** (`globals.css`, `line-height: 1` on the span
  and `min-height: 1lh` on the heading).
- **`e2e/language-steady.spec.ts` holds it.** It opens every play in
  `e2e/playSurvey.ts` (the list `bare-board.spec.ts` walks too, held to the
  catalogue by `bareSurvey.coverage.test.ts`), chooses Japanese by clicking the
  account menu's picker, then English again, and fails if the board moved, a
  press slid, words were cut off, the page scrolled sideways or anything did not
  come back. Each play is read at one of three widths and a few at all three
  (`LANGUAGE_STEADY_EVERY_WIDTH=1` runs every play at every width); the few
  also take large counters and long labels written into the page. A link inside
  a sentence is text, not a press, a name shortened with an ellipsis is cut on
  purpose, and the welcome toast stands on the window, not on the page.

### Playing Offline

The owner, 2026-09-30: "Allow the user to play certain games off-line", then "So
the site needs an offline mode." The practice board, every pass-and-play
table, the card and party games at one device and every puzzle solved alone
ask nothing of the site once their page is open, so what makes them play on a
train is keeping the page. `public/sw.js` (the keeper) does that, registered
by `OfflineKeeper` in the root layout, in a production build only.

- **A page is asked of the network first, always**; the kept copy answers only
  when the network does not. Pages are kept from answers fetched anyway, on
  first visit, and only the pages a game is found and played from
  (`KEPT_PAGE`). `/api/` is never answered from the device.
- **A new kind of play** that runs in the browser is kept if its address is
  under `/games/<slug>/play` or `/pass-and-play`; anywhere else, add it to
  `KEPT_PAGE` and to `keptGamesFrom` (`src/lib/offline/offlineKeeper.ts`),
  which the games list's "Ready offline" marks read.
- **"Keep every game offline"** on /games (`KeepAllOffline`) keeps the whole
  list in `offlineGameAddresses` at once, one page at a time — about a
  hundred pages and 15 MB on 2026-09-30, a hundred server renders paid once
  when pressed and never on a visit. A new kind of play belongs in that list,
  and `offlineKeeper.test.ts` fails if a game is missing from it.
- **Every spec but `e2e/offline.spec.ts` blocks the keeper**
  (`serviceWorkers: "block"` in `playwright.config.ts`), because a request a
  service worker makes is not one `page.route` sees.
- **A cache renamed** is a new `VERSION` in `sw.js`, and
  `offlineKeeper.test.ts` holds the page side's spelling to it.

### Every Table Of Players Shows XP, And The Programs Are Players

The owner, 2026-09-14, looking at a site where the members list had an XP column
and nothing else did: **"Make sure all STATS tables actually show the userXP
in them too… after the Rating column… This means everywhere in the site. why
are some pages now showing it???"** It was the third time a column had been
added to one table and not the rest, and nothing failed, because nothing
knew that "a table of players' records" was a kind of thing with a rule.

Then, at 0.178.0, looking at a site where every program read "–" and drew no
level: **"i still don't see Levels for all equally and bots don't have XP"**.
That dash was a reading of his earlier "Everyone is level 1 if 0xp." as
"everyone who is a person", carried through the awarder, the standing rule,
the board, the rungs and the backfill. He has said the opposite, and added
how the two kinds of player differ: **"people will have to earn XP through
other means which the Robots don't do."**

The rule, and where it is kept:

- **A program earns from its games under the same rules as a person, and
  stands where its total puts it** — Level 1 at nought, like anyone. `awardXp`
  pays it from the same game-end writes; `levelShown` takes a total and
  nothing about what kind of member holds it; the board (`xpBoard.ts`) and
  the rungs (`levelMembers.ts`) list programs among everybody; the backfill
  replays their finished games too.
- **What only a person can earn is stated, in `XP_PEOPLE_ONLY`
  (`src/lib/xp/xp.constants.ts`)**: joined, dailyVisit, the four day-streak
  milestones, backFromAway, firstBuddy, buddyAdded, wonVsBuddy,
  challengeSent, challengeAnswered, rematchPlayed, forkPlayed, timeGiven,
  applauseGiven, nameSet, countrySet, bioSet, wordsSet, seatClaimedElsewhere
  — each for an act a program never performs. `awardXp` holds these back from
  a member with an engine name and says why (`peopleOnly`), and the backfill
  plans none for one, so nothing reaches a program through a path that forgot
  to ask. Everything else — a finish, a win, a first, a streak, an upset, a
  grade beaten, a family completed, a weekend game — is a fact about a
  finished game, and a program earns it. Not a place to invent new
  people-only awards: that is the owner's to ask for.
- **`RecordTable` draws the XP column unless a caller says `xp: false`**, and
  the only honest reason to is that the rows are not players — a person's
  by-game breakdown, a per-site total. The column sits directly after
  Rating, where the owner put it. The one dash left is a name nobody has claimed,
  which has no member behind it to have earned anything.
- **A table built from rating rows reads the total in one query per page**,
  never one per row: `xpByMemberId` in `src/lib/xp/xpOfMembers.ts`, over the
  page's member ids, already decided by `xpShown`.
- **A player's page opens with their name, their record, and their standing**
  — level number and name, the total, the distance to the next rung — through
  `MemberLevel`, for a program as for a person.

**Credit for another site is experience too, and it is kept apart.** The owner,
2026-09-14: **"people that are imported from other sites should get that XP!
but of course, we will show filters, that show worldwide XP with a
justification that they have put in their time or mileage on other sites) and
the Itsutsu only XP as well.. this means on import we will calculate and assign
XP for people too. another reason to use ITS site since we give you credit for
other experience."** The rule, and where it is kept:

- **Two totals, three columns.** `Member.xp` is Itsutsu only and stays what it
  was — `awardXp` is its one writer. `Member.xpImported` is the credit for a kept
  record, written only by `importedXpPay.ts`. `Member.xpEverywhere` is the sum,
  a column because the board pages, ranges and ranks over an index. Both writers
  move `xpEverywhere` in the same update, and the payer's runner checks all three
  against the ledger before and after it writes.
- **The deploy window drifts it, and the runner repairs that first.**
  `vercel-deploy.yml` runs `prisma migrate deploy` before the new build is
  live, so for those minutes the OLD `awardXp` moves `xp` and not
  `xpEverywhere`: anybody who earns then is left short on every badge. The
  payer's runner RECONCILES before it pays — it lists every member whose
  `xpEverywhere` is not `xp + xpImported` with both figures, and with the run
  asked for sets exactly those rows back from their own current values, reads
  again, and refuses to pay while any still disagrees. So after this deploy,
  one authorised run of `node scripts/xp-imported-prod.mjs` repairs and pays
  together. Any later migration that adds a column the old code cannot keep
  has the same window, and needs the same step.
- **Imported awards are their own types** (`IMPORTED_XP_TYPES` in
  `importedXp.constants.ts`), never an `XpEventType`, and the backfill's ledger
  check leaves them out. Their subject is `stake@figure=points`, so a second run
  pays nothing, grown figures pay the growth, and a record that now comes to less
  is reported, never clawed back.
- **The amounts the owner approved** are the site's own prices: ordinary games 25 and
  wins 50 with no daily cap, tournaments at 1.5 times, a year on a site at a
  year's price with 10,000 at five and 25,000 at ten (counted only with a hundred
  games there), and the milestones at one game read from the record's by-game
  detail. Anniversaries of membership pay the same year awards here. Games come
  from a class's `record`; milestones from its `detail`, which understates where
  `detailComplete` is false — the safe direction.
- **Eligibility is one function**, `importedXpEligible`: there is no verification
  in this code, and the owner said "all people on the site right now are verified",
  so every curated record is eligible.
- **"On import" means the payer runs after the import.** A record is imported by
  a commit to `legacyPlayers.data.ts`; its last step is
  `XP_IMPORTED=1 pnpm exec vitest run src/lib/xp/importedXpPay.play.test.ts`
  (and `node scripts/xp-imported-prod.mjs` for the live site, with the owner's word
  and a Neon branch first).
- **Showing it.** `/xp` and the rungs offer Everywhere 通算 / Itsutsu only 五
  beside People / Computers / Everyone, remembered on `xpScope`. Wherever a total
  includes imported credit, `ImportedXpNote` says how much, for how many games,
  and where — the games count drawn with `here={false}`. The level badge beside
  a name everywhere else reads `xpForBadge` in `xpScope.ts`, which is Everywhere;
  the directory's XP order reads the same column, so a table sorts by what it
  prints.

**Enforced by `src/components/players/xpColumn.coverage.test.ts`**, which
runs in `pnpm test:unit` and fails the build when a `RecordTable` switches
the column off without being named there with its reason, when a table that
draws the column never fills it, when a hand-built table with a Rating
heading has no XP heading after it, when the player's page draws the
standing anywhere but under the figures, or when the standing rule, the
board, the rungs or the awarder keep programs out again. **And by
`src/lib/xp/xp.coverage.test.ts`**, which holds every priced award to one
side of the people-only line, so a new award has to be sorted the day it is
priced — and holds every imported award to its own side: no shared type, no
write to `Member.xp`, no place in the Itsutsu ledger check. Both read the
source, like the dead-end gate, and every exception is a line with a reason
beside it.

### Show The Data, Not The Way To It

The companion rule to the one above, and it pulls the other way: a count must
lead to the games behind it, AND a page about a thing must show the thing
rather than a link to where the thing is kept.

A nav panel listing seven facets of a game is not the same as a page that
answers what a reader came for. The ladder belongs on the game's page, not one
click under it; the last few games belong there too. A link is the way to MORE
of something already on the page — never the page's answer to the question it
exists to answer.

**And an empty table is data.** This is the owner's, and it is the half that gets
got wrong:

> "empty tables are fine! show the table. Show nothing has been played yet…
> and that's a change to have a link saying - be the first to play!"

So an empty panel **shows its headings and its shape**, says plainly that
nobody has played this game here yet, and offers the way in as a link — BE THE
FIRST TO PLAY. It does not hide itself, and it does not replace itself with a
sentence apologising for the absence.

Three reasons it is the better answer, because they decide how to build it:

- It shows a reader the SHAPE of what this site keeps, before there is any data
  to fill it. A hidden panel teaches nothing; an empty one teaches the form.
- Thirty-nine of the games here have barely been played. Hiding every empty
  table turns those into a wall of apologies; showing them turns the same
  thirty-nine into invitations.
- It is the same instinct as this rule rather than an exception to it. "Nobody
  has played this yet" is a true fact about the game, and suppressing it is the
  same failure as printing a count with nothing behind it.

**One thing to get right for a signed-out reader.** Reading is open here and
playing is gated, so "be the first to play" takes a stranger to `/join`. That
is the intended path, not a bug — but it must read as an invitation and not a
bait-and-switch. Word it so that somebody who follows it feels they were told
what the site wants from them. Do not reuse the signed-in label.

**And "reading is open" means the GAMES, not the people.** The owner decided it on
2026-09-22, asked in so many words what a visitor with no invite may see of
the people who play here: games only, as it stands. So a stranger reads the
catalogue, every game's page, its rules, family and background, `/about` and
`/learn`; the players, the ladders, the champions, XP, the record and anything
naming a member need an invite. The reason is that a member's page carries
their whole name in its address and some members are children — see the
`OPEN_PATTERNS` note in `src/proxy.ts`, which is where the line is enforced.

What this means for a builder: an empty table on a page a stranger can reach
invites them to `/join`, as above; a panel that would show a stranger members
shows the shut state instead (`GameLadder`'s "who is winning … needs an
invite", with its "No invite? Ask for one" beside it), never a table with the
names left out. A page that is open to strangers must be checked with no
session, because the member's view of it proves nothing about theirs.

### Open Pages Are Kept For Strangers

The owner, 2026-10-07, with the Hobby account at 7h51m of its 4h of Fluid Active CPU
in 30 days and Itsutsu's own 2h25m of it mostly crawlers and passers-by on the
open pages (in twelve hours: `/join` 87 invocations and 16 s of CPU,
`/games/[slug]` 35 and 10 s, its rules 37 and 7 s, `/` 31 and 7 s): every page
was a server render, a cold start (20% of them) and a few queries per visit,
for a page that had not changed since the last one.

**What is kept.** The pages `OPEN_PATTERNS` and its siblings let a stranger read,
as listed by `strangerRouteFor` (`src/lib/stranger/strangerRoutes.ts`): `/`,
`/join`, `/about` and its chapters, `/learn` and its guides, `/games` and its
cards and list views, `/games/<slug>` with its rules, family and background,
`/privacy`, `/terms`, `/thanks` and `/dice`. A request for one of them with no
session cookie, no Google sign-in cookie, and with no query that changes the
page, is rewritten by the gate to
`/stranger/<the same address>`: one optional catch-all route
(`src/app/(site)/stranger/[[...path]]`), `force-static`, `revalidate = 3600`, which
draws the same page function the live route does (`strangerPages.tsx`) and
keeps the result. A visit costs no render and no query; the CDN serves it. The
address in the reader's bar never changes.

**Why `force-static` is the whole trick.** Inside a route drawn ahead of time a
cookie and a header read as empty, so `currentSession()` says nobody, which is
exactly what the gate guarantees about a request it sends there. No page was
made cacheable by editing it; a member, the operator, a reader with a stale
cookie, and anybody on an address that reads its query are answered live.

**Rules for anyone touching this.**

- **A kept page never reads a request.** No `cookies()`, `headers()` or
  `searchParams` of its own in what `strangerPages.tsx` calls, and a thing that
  must differ for a reader (a stamp that says when a form was drawn, where to go
  after sign-in) is asked for in the browser, as `AskForInvite`'s `stampOnOpen`
  and `JoinForm`'s `nextFromAddress` do. `strangerCache.coverage.test.ts` holds
  the route's shape; reading the page as a stranger with no session is the check
  for the rest.
- **An open page has one address a language** (`src/lib/i18n/addresses.ts`):
  English plain, the rest under `/<code>`, and the address alone decides, for a
  stranger and a member. Before it, only English was kept and every other reader
  cost a render per visit, and one address said two things to a search engine.
  The pages live in `app/(site)`, with `app/in/[lang]` as a second root layout:
  a copy has no request to read a language from, so its route says it
  (`next/root-params`). A move inside the browser between pages in two languages
  keeps the old root layout, so `AddressLanguage` reloads it.
- **A new open page is added in three places or it stays live:** the gate's
  list (`proxy.ts`), `strangerRouteFor`, and `strangerPageFor`, and in
  `isOpenPage` or it has no address in another language. Only slugs the
  site has are kept, so an address that is no page cannot grow the store; a page
  that reads its query is `READS_QUERY` and kept only with none.
- **Read the pathname with `useSitePathname`**, never `usePathname`: inside a
  copy the server may say `/stranger/…` where the browser says `/…`
  (`strangerPath.ts`). Held by `strangerCache.coverage.test.ts`.
- **Freshness is the hour,** plus the tags the data already carries (the door
  clears with the site's settings, `SITE_SETTINGS_TAG`). A count a copy shows can
  be an hour old, as the stranger's catalogue figures already were. The home
  page's "here now" is cached for an hour in `siteNumbers` and was before.
- **The suite's own build answers every open page live unless a request asks**
  (`x-itsutsu-kept-copy: 1`, `ASK_FOR_KEPT_COPY`), for the same reason
  `strangerCatalogueStats` is not kept there: a spec seeds a game and reads the
  page as a stranger in the same minute. `e2e/stranger-cache.spec.ts` sends the
  header and is the one that proves a stranger gets the copy, a member does not,
  and each language gets its own.
- **Measure before and after** with a production build: send a request with no
  cookie and another with `Cookie: itsutsu_session=x` (a stranger the gate must
  answer live) and compare the server's CPU and the database's statements.

### Back It Up Before You Migrate It

**As it stood on 2026-09-15, plan details updated 2026-10-07** — worth
re-reading with `neonctl` rather than trusting if the numbers matter to a
decision.

The production database is Neon project `calm-boat-93104880` ("itsutsu"),
Postgres 18 in `aws-us-east-2`. Its `main` branch is **not protected**, and its
history retention is **six hours** since the org moved to Neon's Free plan on
2026-10-07 (it was twenty-four on Launch). What there is to recover from:

- **Point-in-time recovery: yes, but only for six hours.** Neon can restore or
  branch from any moment in the last six hours. A mistake noticed the next
  morning is past the window, which is why the branch and the saved rows below come
  first.
- **A few `before-*` branches, and only a few.** A branch taken before a change
  outlives the window. The Free plan allows 10 branches a project and bills
  nothing; on Launch each one past ten cost $1.50 a branch-month, and twenty
  had piled up before 2026-09-15, when they were pruned to `main` and three
  `before-*`. About three is the number to keep. The owner: "we will almost never
  need backups... store them on DiskStation server... so just keep a few
  going?" The Free plan also pauses a project that uses its 100 compute-hours
  in a month, so nothing may wake the database on a timer (the owner's global "Money
  watch").
- **No full dumps since 2026-12-24.** Until then each change also sent a dump of
  the whole database to the DiskStation. A dump is read out uncompressed and
  counts against the plan's monthly transfer, and another site of the owner's
  went down twice when that ran out. The owner: "don't do full backups as that
  wastes our limits... back up strategically". The dumps already on DS1 stay.
- **`main` is unprotected**, so nothing at the Neon end refuses a destructive
  operation on it.

**So, before any migration or data write against production:**

1. **Take a branch first.** It is one command, copy-on-write, and the quickest
   way back if the change goes wrong today:
   `neonctl branches create --project-id calm-boat-93104880 --org-id org-old-wave-97887412 --name before-<what>-<yyyy-mm-dd>`
2. **Delete the oldest `before-*`, so about three remain.** A branch nobody will
   restore from is clutter against the Free plan's ten, and the saved rows below
   are what covers the long run. `neonctl branches list` with the same two ids shows them
   and when each was made.
3. **Save only the rows and columns the change touches.** The script reads and
   never writes, counts and checksums the copy it made, and writes the
   `restore.sql` that puts the rows back. `$URL` comes from
   `neonctl connection-string main` with the same ids, and goes into this one
   command and nowhere else:
   `DATABASE_URL="$URL" bash ~/Projects/handoffs/save-rows.sh itsutsu <what> '"<Table>"|<columns>|<condition>'`
4. **A migration that only adds a table or a column needs no copy of rows.** The
   branch is enough, and the old structure is in `prisma/migrations/`.
5. **Say what you are about to run, and to which database, before running it.**
   Verify which one you are actually connected to by counting rows — an
   inline `DATABASE_URL` is silently overridden by `.env`, which has caught
   this project before.
6. **Never pass the real database as `--shadow-database-url`.** Prisma drops
   and recreates a shadow database.
7. **If `prisma migrate dev` offers to reset, the answer is no.** "Applied to
   the database but missing from the local migrations directory" means a
   migration file is on a branch that has not merged yet. The fix is to merge
   that branch. It is never to reset a database other people are using.

The near-miss this is written from: a migration was applied to the shared
database while its migration file lived only on an unmerged branch, and every
other worktree would have been offered the reset.

### Plans In The Repository

**A multi-ticket plan lives in `docs/plans/<plan>/`, one file per ticket, and
a board row that says `Plan: docs/plans/…` is implemented from that file.**
Read the plan, its folder's `README.md` and `BOARD_RULES.md` in full before
starting. The first is `docs/plans/board-convergence/`, which brings this
board and UmaKuma's to one contract; its README says which rows exist and
in what order to take them.

### Board Gate

The features board at `/backlog` is where a request lives once the conversation that
raised it is over: what was asked for, what is planned, what is being built, what is in.
A board is only worth taking work from if every line on it says something, so the same
checks are made in three places and stated once.

- **The rules are pure and in one module.** `src/lib/backlog/backlog.ts` decides what a
  usable request is (`draftProblems`), what may follow what (`canMove`, `movesFrom`), and
  how a board is filtered and ordered. It returns new items and never writes to the one
  it was given, the way the engine does.
- **The rows live on Sumilabu**, the one board every site shares, under Itsutsu's
  project. Every caller uses the `@johnmorrisdotca/sumilabu-client` package
  (`pnpm task` is its command; `pnpm release:take --done` and the page, through
  `backlogStore.ts` and its Server Functions in `backlog.actions.ts`, import it, with
  Itsutsu's words for a row in `src/lib/sumilabu/boardTickets.ts`), and the service enforces the contract,
  `docs/plans/board-convergence/BOARD_RULES.md`: the caps, the table of moves, the lease
  and the claim condition. The old `BacklogItem` table was dropped on 2026-09-30,
  with a Neon branch and a DS1 dump taken first.
- **A status move is checked, not trusted.** The row's select is built from `movesFrom`,
  the page's Server Function asks `moveProblems` before it writes, and Sumilabu refuses
  anything its own table forbids — so a proposal cannot reach `done` without having been
  built, whatever calls it.
- **An unreadable board is never an empty one.** `/backlog` and Admin show an alert when
  Sumilabu cannot be read, and `pnpm task` exits non-zero with the reason. "Nothing is
  wanted" and "nothing could be read" are different facts.
- **The gate runs in `pnpm test:unit`.** `src/lib/backlog/backlog.coverage.test.ts` fails
  the build when a status cannot be left or reached, when a status, kind, priority or
  effort is missing its label, kanji or blurb, or when a cap in code is not the
  contract's number.
- **The release history is parsed, never copied.** The same page lists every release,
  read from `CHANGELOG.md` at request time by `releasesFile.ts` — a second list kept by
  hand would drift within a day. `releases.test.ts` parses the real file, so a changelog
  that stops being readable fails the build, and it refuses a changelog naming a version
  newer than `package.json`. The build's tracer ships the file to the pages that read it,
  because `releasesFile.ts` names it in a string it can follow; never name it in
  `outputFileTracingIncludes`, which ships every package's changelog too
  (`changelogTracing.coverage.test.ts`). The operator reaches both halves from the Admin
  page.

Whether work is *taken* from the board is the site owner's rule to make, not this file's.
The gate only guarantees the board is worth making that rule out of.

**WRITE THROUGH THE BOARD'S DOOR, NEVER AROUND IT.** Every check above lives on
Sumilabu, behind its API. Before the move, two sessions wrote about forty rows
straight to the local table on 2026-09-11, walking past every rule — thirteen of
them `open → done` moves the table forbids — and eleven rows ended up past the
detail cap, which the board's own owner could then never save. The move keeps the
cure: the only writers are the client and Sumilabu's own import, and the caps are in
Sumilabu's database as well as its code.

**Which board you reach is the safety property.** Every Sumilabu caller here works on
`itsutsu-dev` unless it is told otherwise (`sumilabuTarget`, and the Sumilabu block of
`.env.example`; the two `task` scripts name their board in `package.json`, and also read
a board key this Mac has saved), the way `bots:play` stays on your own database. `pnpm task:prod` is the
live board, and a checkout's `.env` holds only the dev tokens, so nothing run from one
can reach it; the command that can is typed by name.

```
pnpm task                              what is open and who holds it, on itsutsu-dev
pnpm task:prod <command> …             the same commands, on the live board
pnpm task add "<title>" [--detail "…"] [--kind feature|fix|chore] [--by "<who>"]
pnpm task claim <id> --by "<who>"      open -> inProgress; a lapsed hold is freed, then taken
pnpm task release <id> --by "<who>"    inProgress -> open
pnpm task drop <id> --by "<who>"       -> dropped
pnpm task reopen <id> --by "<who>"     dropped -> open
pnpm task grade <id> --priority high|normal|low|none --effort small|medium|large|none
pnpm task edit <id> [--title "…"] [--detail "…"] --by "<who>"   not on a done row
pnpm task note <id> "<text>" --by "<who>"   a note, on any row, done included; `notes <id>` reads them
pnpm task history <id>                 the revisions of a row's title and detail
pnpm task link <id> --parent <id|none> --by "<who>"
pnpm task link <id> --related <id> [--remove] --by "<who>"
```

`<id>` is the short id (`ITSUTSU-12`), the whole id or the key; `pnpm task --help`
lists every command.
`stamp` is retired: the release stamps written onto rows closed by hand came across with
the import, and Sumilabu writes a stamp only when the release tool ships a row.

In progress is a claim with a six-hour lease (board convergence ITS-01), not
only a status: `claim` on a row somebody else holds is refused with their
name, and cannot be taken over inside the lease. A hold nobody has renewed
past six hours is free again — `claim` puts it back to open and takes it, both
under the claim condition — and `pnpm task`'s list prints it as `stale hold: <who>`, because
somebody started it, and a reader should know that before starting again.


### Work Starts With A Ticket

The owner, 2026-10-02, to the agent that had started work without one: **"Did you not
follow the standard rules of our site which is you make tickets before doing any
work?"** The board is where a request lives, so every piece of work has a row
before the first file is touched: a feature, a fix, a chore, a follow-up that a
review or a failed run turns up, and each task handed to a sub-agent. A request
made in conversation becomes a row first; an agent is never started on a task
that has no row. Work that already shipped without one gets a row after the
fact, closed against the release that carried it, so the board matches the
changelog.

**How to write one** (`pnpm task:prod add` for the live board, `pnpm task add`
for the development board; see the Board Gate for the rest of the commands):

```sh
pnpm task:prod add "<title>" --kind feature|fix|chore --detail "<detail>" --by "<who>"
pnpm task:prod grade <id> --priority high|normal|low --effort small|medium|large
```

- **The title** is at most 120 characters (longer is refused) and says what a
  person gets, not how it is built: "Meikyuu can be coloured", not "add a
  palette module".
- **The detail** holds the rest: what is wrong or wanted, the constraints the
  owner gave in his own words, where to look, and what done looks like. A
  stranger reading only the row should be able to do the work.
- **One row per deliverable.** Two things that ship as two versions are two rows.
- **Grade it** when the owner says how urgent it is; leave it ungraded rather
  than guess (a default is a judgement nobody made).
- **Cite a row by its short id** (`ITSUTSU-12`), copied exactly from
  `pnpm task:prod`; a typed guess closes nothing. Put the id in the prompt of
  any agent that works the row and in the commit body.
- **Never close a row by hand.** `pnpm release:take:prod --done <key>` closes it
  at the release that ships it; with `--done` and nothing else it closes at the
  release commit HEAD is, so a row can be closed after the fact from a checkout
  of that release.

**How a change ships** is the numbered checklist at the top of this file (and
the README), "Making a change and shipping it", with the reasons in "Every
Landed Commit Bumps The Version" below and the README's "Deploying". Two habits
that cost a deploy each when they were skipped: the local gate (`pnpm
preflight:prod`) does not run the browser suite, which gates the deploy, so
grep `e2e/` for any count or name the change moves before pushing; and after a
push, watch the run's jobs for the first failure rather than only the `deploy`
job, because a red shard skips the deploy and reads as a wait.

### Deploys Are Fast By Design

**A standing goal, not a one-off tuning.** The owner, 2026-09-22: "we should have
goal to have the fastest deploy times possible with means shards and testing
and making sure things happen in parallel. Make that happen and make that part
of our documentation and instructions for the agents so that it's always
thinking about better performance." So every change to how this project is
checked, built or released is judged by one number as well as by whether it
works: **how long from `git push` to the site reading the new version.**

**Where the time goes, measured 2026-09-22** (read it again with the recipe
below before trusting it — these numbers move):

- The browser suite is the critical path. About 45 minutes of tests over 181
  spec files, no one file over two minutes, so the time is spread thin and the
  lever is SHARDS. Four shards made the slowest fourteen minutes, eight 8.6
  and twelve 6.9; there are fourteen now (`e2e.yml`). Dividing by test instead
  of by file (`fullyParallel`) was tried and measured no faster (PR #51). Inside a shard, setup — the database container and the
  browser download — is about a minute; everything else is tests.
- The checks (`verify`) were one job running lint, sizes, types, unit tests,
  audit and build in a line: 5.3 minutes. They are five parallel jobs now, and
  the unit tests are the longest of them.
- The deploy itself is under two minutes of small steps, and is not worth
  restructuring.
- The local gate before a push (`pnpm preflight:prod`) ran its checks in a line
  too, 151 seconds; `scripts/preflight.mjs` runs them side by side, 103.

**The rules that fall out, for anybody touching a workflow, a gate or a spec:**

1. **Parallel by default.** A new check is a new lane in `preflight.mjs` and a
   new leg of the `verify` matrix — never another `&&` on the end of a chain.
   Two things run in sequence only when one reads what the other wrote (types
   and the build share `.next`, so they share a lane).
2. **Never run the same suite twice for one push.** A push to `main` started
   the deploy's browser suite AND `ci.yml`'s copy of it until 2026-09-22:
   thirty-one jobs against a cap of twenty, half the gate's shards queued, and
   push-to-live 13.1 minutes over a slowest shard of 6.5. `ci.yml` runs on pull
   requests only now. Before adding a workflow, count the jobs one push starts.
3. **Keep the slowest shard short.** When it passes about eight minutes, add
   shards — they are free on this public repository — or rebalance the files.
   The one ceiling is GitHub's twenty concurrent jobs on a free account: five
   checks and fourteen shards are nineteen (the deploy waits for them rather
   than running beside them), so an overlapping pull-request run queues for a
   while and costs nothing. A quick check is a step of an existing leg, as
   `pnpm i18n:check` is of `static`, never a leg of its own: a leg pays a
   runner's whole set-up on every push.
4. **Shards are balanced by time, not by count.** `e2e.yml` gives each shard
   the files `scripts/e2e-shard.mjs` deals it from `e2e/shard-times.json`
   (heaviest first, each to the lightest shard). Refresh the times from a run
   that was green first time: `gh run view <run> --log | node
   scripts/e2e-times.mjs > e2e/shard-times.json`. A new spec counts as a
   median one until then.
5. **Measure, don't guess.** Step timings of a run:
   `gh api repos/johnmorrisdotca/itsutsu/actions/runs/<run>/jobs` and read each
   step's `started_at`/`completed_at` (the REST field is `id`, not
   `databaseId`). Per-file test time: the gap between consecutive `[n/N]` lines
   in a shard's log. Prove a shard split with `playwright test --shard=N/M
   --list` before pushing it — every test in exactly one shard.
6. **A spec's wall time is paid on every release.** Wait on a condition, never
   on a clock, unless the clock IS the subject (the invite form's three-second
   stamp is). A spec that adds a minute adds it to every deploy after it.
7. **Follow the tools' own advice** rather than folklore: one Playwright worker
   per shard in CI and no caching of Playwright's browser download (both
   Playwright's CI guidance), package installs cached (`setup-node`'s `cache`).
8. **The suite runs against the production build**, as Next.js recommends
   (2026-09-26): each shard builds while its browser downloads, and
   `E2E_SERVER=start` points Playwright at `next start`. One shard's files
   took 177 seconds on the dev server and 97 on the build. The reliefs the
   suite needs are refused in production except on a server started with
   `ITSUTSU_SUITE_SERVER=1`, which only `e2e.yml` sets and which Vercel
   ignores outright (`src/lib/suiteServer.ts` and its test). Locally,
   `pnpm dev` is still the server a spec runs against unless you build and
   set `E2E_SERVER=start` yourself.

### Fewer Pushes

The owner, 2026-09-23, to every project: "let's make sure UK, ITS, SumiLabu, WazaDB
all think about less pushes and even though some are public, really try to
crack down on this metric." Itsutsu used 20,813 Actions minutes in September
2026, and that costs nothing: this repository is public and its workflows run
on standard GitHub-hosted runners, which are free for a public repository
(`e2e.yml` says why they must stay on one, and a private repository or a larger
runner would bill; see the owner's "Money watch"). What a push does cost is time and
a shared allowance: it starts nineteen jobs (five checks and fourteen browser
shards, then the deploy) against GitHub's twenty at once, takes about fifteen
minutes to reach the site, and spends one of the Vercel team's hundred
deployments a day, shared by every project. The count of pushes is the cost.

- **Batch finished work into one push**: at most about one an hour while
  features are flowing. Several releases go out in one push (one feature, one
  version still holds, see the next section); a fix for something broken on the
  live site may go sooner.
- **Retry a flaky run with `gh run rerun <id> --failed`**, never with a new
  commit. A rerun repeats only the failed jobs; a push repeats everything.
- **Prose alone deploys nothing.** `vercel-deploy.yml` and `ci.yml` filter on
  `paths`: a push whose every file is Markdown or under `docs/` starts no run.
  `CHANGELOG.md` is the exception, because the site reads it at runtime. So an
  edit to this file can go in the next code push, or on its own at no cost.
- **One suite per push.** `ci.yml` runs on pull requests only, because the
  deploy already runs the whole gate on `main`. Before adding a workflow or a
  trigger, count the jobs one push starts.
- **Open a pull request only when you need its run**: a branch touching many
  routes, judged on a fresh database (see "Running the end-to-end suite"). Each
  push to an open PR is another full run.

### Function Size

The owner, 2026-09-23, after UmaKuma's server functions reached 278 MB and failed to
deploy: "is this something that will never grow like that again? ... should be
part of our tests for all our sites." Every function Vercel runs counts
against the Functions Storage the whole account shares, and each kept
deployment carries a copy.

- **Jisho's words are fetched in the browser, on a tap, and nowhere else.** The kana Gomoji's quiet "what this guess
  means" line (`guessMeaning.ts`) imports `@johnmorrisdotca/jisho/words` inside `typeof window !== "undefined"`, so no
  function carries it (measured 2026-11-03: every function exactly the size it was), and its 363 small pieces are static
  chunks, about 29 MB of `.next/static` that a visit never fetches and a tap fetches one of. `meaningLine.ts` imports its
  types only. A new use of Jisho follows the same shape.
- **The deploy job measures before it uploads.** `scripts/check-function-sizes.mjs`
  (`pnpm functions:size`) reads `.vercel/output/functions` after `vercel build`
  and fails any function over **39 MB**, or more than 20% and more than 5 MB
  over its size in `scripts/function-sizes.baseline.json`. The rules are in
  `src/lib/functionSizeGate.mjs`, tested beside it. The ceiling only ever comes
  down.
- **A deliberate change in size is recorded in the same commit**, with
  `pnpm functions:size --record` after a local `vercel build` (give it
  `.vercel/project.json` of `{"projectId":"local","orgId":"local","settings":{"framework":"nextjs","nodeVersion":"26.x","installCommand":"true"}}`;
  `pnpm dlx vercel@latest build --yes`). A Mac's build measures the same as the
  runner's once the other engines are excluded.
- **Only the engine the site runs on.** Prisma's library engine on Vercel is
  `rhel-openssl-3.0.x`. `next.config.ts` includes that one file, never the
  client folder, and excludes the WebAssembly engines and the build machine's
  own. On 2026-09-23 that took the largest function from 127 MB to 44. **In this
  build an include beats an exclude**, and an include is matched against every
  folder, not just the root: an include naming `CHANGELOG.md` packed all 808
  changelogs under `node_modules` (13.9 MB in two functions) until 0.280.2 took
  it out and let the tracer carry ours. Name one file by its full path, and
  measure after any change to either list.
- **A disk read names its folder.** `src/lib/serverFileTracing.test.ts` fails on
  `join(process.cwd(), variable)` and on a read rooted at the whole of `public`
  or `src`: the tracer cannot follow them, and packs everything that might
  match. Spell the folder out and join the variable part after it.
- **The pages' function carries only what a server reads.** Every page is one
  function, and on 2026-09-30 it was 38.2 MB: 18.4 of Prisma's engine, which
  stays, and 4.2 there for no reader, which went (34.1 at 0.467.1).
  `src/lib/pageFunction.coverage.test.ts` reads what a page reaches from the
  imports and fails, by name, for each way those megabytes got in. A client
  component is drawn on the server too, so a dynamic `import()` in one is
  compiled into the function: a word list or level file a browser fetches is
  imported inside `if (typeof window !== "undefined") { … }`, which the build
  removes from the server's copy, and the server reads it through a module of
  its own (`wordDataModule.ts` and its four siblings, all of them in
  `everyListModule.ts`) that a page imports only where it prints from that
  list. A module that checks an answer (`prepareOnServer.ts`) needs every list,
  so it sits apart from the reads a page makes (`puzzleRaceChecks.ts` beside
  `puzzleRaces.ts`). A client component names a plain value from a constants
  module, never from a request schema, or zod goes to the browser and into the
  function twice. A file over 64 KB, or a game package (`@johnmorrisdotca/…`),
  that a page's server build reaches is written down there with what the
  server prints from it; a new party table is loaded with
  `dynamic(…, { ssr: false })`, as `yachtClient.tsx` is. And the build keeps
  one copy of what the root layout reaches but one for each group of pages of
  what only pages reach (eleven, for the header's reads), so `layout.tsx`
  names `headerCounts.ts` and `SiteHeader.tsx` (0.7 MB more, 2026-10-05);
  measure before moving anything every page uses. **A font cut into slices is
  never preloaded**: Zen Old Mincho's hundred slices were each a preload, 74
  font files (1.7 MB) in every page's head and 1 MB of the build's font
  manifest in every function, so any `next/font/google` face but Geist and
  Geist Mono says `preload: false` (`pageFunction.coverage.test.ts`). Together
  these took the pages' function from 38.9 MB to 37.2.
  **The site's words are packed once per layer, and the Japanese not at all.**
  A module imported by both a server component and a client component is
  compiled twice (the server layer, and the layer that draws client components
  on the server), and a route handler's bundle holds its own copies on top, so
  naming a module from the layout cannot make it one (the rule above is about
  groups of pages, and the phrase catalogue was already one copy per layer; a
  side-effect import from the layout, or from a client module behind
  `typeof window`, was tried on 2026-10-06 and moved nothing, as did
  `turbopackChunking` and `turbopackServerSideNestedAsyncChunking`, which touch
  the browser's chunks only). Measured 2026-10-06: the Japanese, 0.5 MB, was in
  two chunks of the pages' function and four of the API's. It is now one file,
  `jaText.generated.json.br`, read off disk by `jaText.data.ts` the first time a
  reader of Japanese asks, by a path the tracer can follow, and imported by
  nothing (`pageFunction.coverage.test.ts` fails by name for an import, a path
  it cannot follow, a file that is not packed, or a page-reachable module
  holding more than 300 kana). **The file is Brotli at its best setting**
  (`src/lib/packed/pack.ts`): 0.47 MB of text is 0.10 MB on disk and two
  milliseconds to open, once for the life of the process; `pnpm i18n:text`
  leaves a file that already unpacks to the right text alone, since Brotli's
  bytes can differ between Node's builds.
  **Data a server needs is read from a packed file, never imported.** An
  import is copied into the build's chunks once for each group of pages that
  reaches it and again for each route (Suido's level hashes were four copies,
  Tenka's outlines three), so a big table a server reads sits in
  `src/lib/packed/` as a Brotli file, written by `pnpm data:pack` from the data
  the site already has, read by one reader that names the file literally
  (`join(process.cwd(), "src/lib/packed", "<file>.json.br")`) the first time it
  is asked and once for the life of the process, and imported by nothing else.
  Where a browser needs the same data (Suido's hashes, Tenka's outlines) it
  keeps its data module and `next.config.ts`'s `turbopack.resolveAlias`
  (`browser`) swaps the server's reader for it in a browser build, so the reader
  is imported by its `@/` address and no other way. Where only a server reads it
  (Tsunagi's boards, the kana lists) there is no alias, and a client component
  must not reach the reader. `packedData.coverage.test.ts` holds each file to its
  data, its one reader and its alias, and `pageFunction.coverage.test.ts` fails,
  naming the chain, when a page's server build imports the data again. A new row
  is a line in both. Together these took the pages' function from 37.9 MB to
  36.2 and the API's from 30.8 to 29.6, with the browser's first-load JavaScript
  identical on every route. What is still compiled twice is the English: the
  phrase catalogue (about 125 KB a copy, 60 KB for each thousand phrases) and the
  copy tables beside data (`variants.constants.ts` and the like, about 200 KB a
  copy), and `puzzles.constants.ts` (70 KB, four copies); they are code and copy
  as much as data, so moving them is the next lever if the ceiling closes in,
  with the kana pools and Meikyuu's levels (one copy each, 0.2 MB) behind them.

### Every Landed Commit Bumps The Version

**`pnpm release:take` takes the number and commits it, immediately before
pushing, chained with `&&` so a refusal or a red gate stops the push:**

```sh
pnpm release:take:prod --summary "a new game a player would notice." --done <key> && \
  rm -rf .next && test -z "$(git status --porcelain)" && \
  DATABASE_URL=postgresql://x:x@127.0.0.1:1/none pnpm preflight:prod > "$SCRATCH/gate.log" 2>&1 && \
  git fetch -q origin && git merge-base --is-ancestor origin/main HEAD && \
  git push -q --atomic origin HEAD:main && echo "PUSHED $(git rev-parse HEAD)"
```

(The checklist at the top of this file, step 6, has the same chain with what to
do when it stops. `release:take` without `:prod` closes rows on the development
board, which is what the `--done` below explains.)

A **minor** (the default) is something a player would notice — a game, an
opening, a page, a capability — and needs EXACTLY ONE `--summary`, written
for the person reading `/releases`, not for whoever picks the ticket up next.

**One feature, one version.** The owner, 2026-09-21, reading 0.221.0 — a new game,
a rewritten set-up screen, a move flow, an About page and a board-naming
change, all under one number: "Did you miss the basic rule where each feature
is a version increase? Look at all the other releases." The number is what a
reader points at, and a release carrying five things names none of them. The
tool refuses a minor with a second `--summary`; **a patch may carry several**,
because a night of small fixes is one release by nature and nobody points at
the version a typo went out in.

So three features are three runs of the chain, oldest first (each run takes
the next number), and then ONE push. **That costs no extra deployment** —
Vercel counts the push, not the version — so this rule and the batching rule
in `CLAUDE.md` do not pull against each other. 0.221.0 was split into 0.221.0
through 0.225.0 afterwards, all dated the day they shipped; see the note at
the top of `CHANGELOG.md` for what that does and does not claim.
A **patch** (`--patch`) is a fix, a rewording, a refactor or a chore, and
**needs a `--summary` too**: every release writes its dated heading and at least
one line. A patch used to need none and got no heading, and 0.186.1 shipped
that way — in `package.json`, missing from `/releases`, and closed onto a row
at a version the changelog never named. A stock line would restore the heading
and say nothing true, so the tool refuses a release without one instead.
`--done <key>` ships a row on Sumilabu's board with the version just taken;
see board convergence ITS-04 and the Board Gate section above. **Rows on the
live board are closed by `pnpm release:take:prod`**, the same tool opted in to
the live project by its name. Plain `release:take` closes on `itsutsu-dev` and
says so, so forgetting the name can never close a live row by accident: the key
is not found there, the run exits non-zero, and the `&&` stops the push. `done`
has no other door: the page and `pnpm task` cannot offer it, and a row already
done does not move again. If closing a row fails, the release commit is still
right: run `pnpm release:take:prod --done <key>` again with nothing beside it,
on that release commit with a clean tree. It takes no number and closes the row
at the release HEAD already is, and it refuses, closing nothing, when HEAD is
not a release commit.

**The tool commits the release; there is no commit step to remember.** It
writes `package.json` and `CHANGELOG.md` and commits exactly those two, as
`0.x.y — <first summary>` and no trailer of any kind (the owner: "No co-authoring or AI ever"), so the commit the push
carries is the one that names the version. It used to stop at writing, and
the step it printed went straight to the push. On 2026-09-14 that step was
followed to the letter: the merge `4c96876` reached `main` at 0.173.3 with
0.173.4 still uncommitted in the tree, and `563d2bd` had to follow carrying
nothing but the number. A printed hint is a habit, and a habit fails once.

It refuses before writing anything if either file already has changes of its
own, or a merge is still open — the commit takes those two paths as they
stand, so it would sweep somebody's edit into the release, and git will not
make a partial commit mid-merge. A write or commit that fails puts both files
back and says so. And if the gate goes red after it has committed,
`git reset --keep HEAD~1` takes the release commit back off, leaves every
other edit where it is, and the next run takes the same number again.

This replaces two things that used to go wrong by hand, both written down
here because this file is the one you open when you are already thinking
about releases. `CHANGELOG.md` had 151 releases and dated none of them —
nothing recorded when they shipped, so nothing could be dated afterwards.
And fifteen commits once landed in one night with no version bump at all,
because nothing forced one: `releases.test.ts` only refuses a changelog
naming a version NEWER than `package.json`, so shipping real work with the
changelog never mentioning it passed every gate there was.

The cost is not tidiness. **The version and the changelog are how the site's
owner knows something shipped.** A night of real fixes went out unversioned,
and from the outside that is indistinguishable from a night where nothing was
deployed — which is exactly what he concluded, and said.

**THE NUMBER IS NEVER WRITTEN ON THE BRANCH.** A session working in a
worktree does not know what will land before it, so a number written into
`package.json` while the work is still in progress is a guess about the
order of other people's commits — two branches once guessed the same one in
a single night. `pnpm release:take` fetches `origin/main` first and refuses
outright if the version it would take is already there, which is the whole
safety property: the number is only ever taken at the moment it is checked,
immediately before the push that makes it real, and a taken one is caught
rather than collided with. Leave `package.json` alone on a branch; the tool
is what claims a number, and it does that once, right before pushing.

### Documentation Upkeep

**`docs/DOCS_UPKEEP.md` maps every doc to the code it describes.** Before
`pnpm release:take:prod`, list what the release changed
(`git diff --name-only origin/main...HEAD`), find those paths in the map, and
re-read the docs they name. Fix a sentence that is now false in the feature's
own commit, since `release:take:prod` commits only `package.json` and
`CHANGELOG.md`. Leave a doc that is still true alone: an edit made only to
show it was read is the "satisfy the report" failure described below.

A rename or a removal (a route, a status, a script, a family) means grepping
`README.md` and `docs/` for the old name: the README still listed the
backlog's five old statuses after the board moved to four. A new doc gets a row
in the map in the same commit, or nothing will ever prompt anybody to re-read
it. Pages on the site are code and are held by their coverage tests; a count of
the site is read from the site, never typed into a sentence. No doc, commit or
pull request mentions Claude, AI or any assistant: no trailers, footers or
session links (the owner, 2026-09-24). Outside data (the famous games' sources, the
records kept from other sites) carries the date it was last checked.

### Nothing Answers What It Cannot Answer

A gate, a name and a return value are all reports. When one of them will not
fit, the difficulty is information: something is holding two things that do not
belong together, or is being asked a question it cannot answer. The failure
mode is to satisfy the report instead of hearing it — and it happens in every
layer, so it is worth recognising by shape rather than by symptom.

Four instances, all found on the same day, all shipped or nearly shipped:

- **A gate trimmed rather than heard.** `engine.ts` reached the 500-line limit,
  and the answer was to shave its comments until it went green. Twice. The
  limit is there to catch a file doing too many jobs; removing prose removes
  no job, only the explanation of one.
- **A gate routed around.** The same limit stopped a one-line change, which
  went in through another module instead. Milder, same move.
- **A name compromised rather than split.** `settleDrawLimit` grew a second
  rule and no name covered both. The first instinct was a vaguer name; the
  right answer was that "the players agreed to at most N moves" and "nobody is
  getting anywhere" are two functions.
- **A guard returning a plausible value for "I do not know."** A distance
  measure could not read one variant's camps and returned 0 — a perfectly
  valid distance that also means *every piece is already home*. It would have
  drawn every game of that variant for a reason that was never true.

The last is the dangerous one, because it does not fail. **A rule that cannot
measure must not fire: silence is the safe answer, zero is the dangerous one.**
Where a value can mean both "this" and "nothing said", it will eventually be
read as the wrong one — a stored `flipped: false` meant both "I chose the
ordinary way round" and "I have never touched this", so the seat-aware default
could not arrive for anybody until a third state existed. The board's grades
are nullable for the same reason: a default of "normal" would be a judgement
nobody made, written onto every row and indistinguishable from a real one.

So: prefer null, undefined or a refusal over a value that happens to be in
range. Prefer two functions over a name that covers both. And when a gate
objects, read what it is objecting to before making it stop.

## Stack

- Next.js 16 (App Router), React 19, TypeScript 5, Tailwind v4.
- Node 26.x, **pnpm** (never npm/yarn).
- Vitest for unit tests.

## Local Ports: 6700–6799

Itsutsu's block on this Mac is **6700–6799**, from the table in the owner's global
`CLAUDE.md` ("Local ports: one block of 100 per project"): the dev server on
6700, and every worktree's dev server and e2e server on the next free port from
6701 up. **Never a 66xx port**: 6600–6699 is Onibako's, whose Docker stack runs
live on this machine (the owner, 2026-09-24: "ITS needs to get out of Onibako
stuff"). The shared local Postgres stays on 55434, and a throwaway Postgres
container for a worktree (the checklist's step 2) takes a free port from this
block too, checked with `lsof -nP -iTCP:<port> -sTCP:LISTEN`, as does the Linux
browser of step 4. A `next dev` without a port is a bug — pass `WEB_PORT` or
rely on the package script's default.

## Scripts

| Task | Command |
| --- | --- |
| Dev server (port 6700, override with `WEB_PORT`) | `pnpm dev` |
| Lint / fix | `pnpm lint` / `pnpm lint:fix` |
| Typecheck | `pnpm typecheck` |
| Unit tests | `pnpm test:unit` |
| All gates | `pnpm quality:check` |
| The release gate, checks side by side | `pnpm preflight:prod` |
| English outside the phrase table | `pnpm i18n:check` |
| Rewrite the Japanese the site reads / the packed data | `pnpm i18n:text` / `pnpm data:pack` |
| Board and release rows (live) | `pnpm task:prod` / `pnpm release:take:prod` |
| End-to-end | `pnpm test:e2e` (or `pnpm exec playwright test e2e/<spec>.spec.ts`) |

### Running the end-to-end suite

`RATE_LIMIT_RELIEF=20` must be in your `.env`. Without it the suite fails a
dozen tests with 429s: it drives the whole site from one address and creates a
game in most of its three hundred tests, which trips a limit meant for one
household. The relief multiplies only the limits that exist to bound a cost —
never the guessing paths, and never in production except the suite's own
build (`ITSUTSU_SUITE_SERVER=1`, never on Vercel — `src/lib/suiteServer.ts`),
all of which are tested in `src/lib/api/rateLimit.test.ts` and beside it.

**The same relief also shortens a live board's poll outside production.**
`next.config.ts` hands it to the browser as `LIVE_POLL_RELIEF`, and `pollEvery`
divides whichever cadence the board is on by it, never faster than every two
and a half seconds, so the two-seat specs do not wait out a production poll for
every move the other seat makes. There are two cadences since 2026-09-26:
fifteen seconds (`POLL_MS`), and three (`POLL_FAST_MS`) while the player the
board waits on was seen on the site in the last two minutes — the owner, playing a
friend phone to phone: "Waiting 15 seconds is too long", then "don't you know
if they've accessed the site within the past minute or two? That tells you
they are active", then "Ok 3". It is the one exception to "no client polling
faster than about fifteen seconds", and it is kept that narrow: a game in play,
a board looked at and awake, the other seat's member present, never a
computer player. At the suite's relief both come out at the floor, so a spec
that needs to see the choice reads `data-poll-hurrying` on the board. Both
numbers are defaults the operator can change on Admin's site panel ("Live
board, other player here", 2 to 15 seconds; "Live board, ordinary", never under
15), read once per board page through a tagged cache and never on the poll. It never applies on the live site — `pollEvery` refuses it in
production before reading it, the suite's own build excepted, because every
ask is a paid function call — and
`src/components/live/pollCadence.test.ts` fails if that refusal goes.

**It does not touch the twenty-game cap.** It used to — one knob for both —
which made the cap 400 on any server the suite drives, so no browser test could
ever reach it and one written anyway would have passed over nothing. The cap is
twenty for every member everywhere; the suite's own operator, who plays all of
its games, is let past it outside production by being in `ADMIN_EMAILS`, which
the suite already requires. `e2e/active-game-cap.spec.ts` reaches the real
twenty with a member of its own.

It is written here because `.env` is gitignored, so a fresh clone or a
worktree does not get one, and the failure gives no hint of its own cause.
Three sessions lost time to it, twice after it had already been fixed. See
`.env.example`, which carries it with the reasoning.

**The suite's server keeps the site's settings in its own memory, never on
Sumilabu** (2026-10-01). The twelve shards, and every developer running the
suite, used to share one `itsutsu-dev` settings store, so `site-settings.spec.ts`
closing the door on one shard showed up as "not taking new members" in
`control-names.spec.ts` on another (0.484.2's deploy, run 36929045514). A server
started with `ITSUTSU_SUITE_SERVER=1` — `playwright.config.ts` and `e2e.yml` set
it, `suiteServerOwnsSettings` in `src/lib/suiteServer.ts` refuses it in
production without the marker and on Vercel always — swaps the three calls at
the bottom of the store for a Map on `globalThis`, and keys the settings cache
by a random per-server id (`src/lib/site/siteSettingsBackend.ts`). A fresh
server starts with nothing chosen. So a spec may change any site setting freely
and must still put it back for the specs after it on the same server; a server
you start yourself with plain `pnpm dev` still reads Sumilabu, and a spec run
against it is back to the shared store. The real round trip is
`e2e/sumilabu-settings.spec.ts`, on a key of its own that no setting reads.

Three other things produce failures that look exactly like code bugs, and are
worth ruling out in this order before believing any of them:

1. **A stale dev server.** Running `pnpm build` in the same directory corrupts
   the Turbopack cache — the symptom was every seat link on the site answering
   404, including specs that had passed an hour earlier. Clear `.next` and
   restart before believing anything.

   The same cause has a second, less recognisable face. `prisma generate`
   rewrites the client on disk while a running `next dev` keeps the old one in
   memory, so every query fails against the **new** schema and names the new
   value as though it were the invalid one — `Value 'open' not found in enum
   'BacklogStatus'` — which reads like a bad write rather than a stale
   process. Any page touching that model 500s, and a suite against it times
   out rather than failing, so it costs minutes per run. A schema change means
   restarting the server, and telling the other sessions: the server is shared,
   so one session's `prisma generate` breaks everybody's specs until it is.

   **It lies in both directions, and waiting is not the remedy.** An ordinary
   source edit is enough to cause it: restore a file, re-run at once, and watch
   a test fail on code that is no longer there. That reads as "my fix was
   wrong" and gets investigated, which is the harmless case.

   The dangerous one is the reverse. Deliberately put a bug back to check that
   a test catches it, and watch the test PASS — over code that is not running.
   That reads as "my test is weak", and a good test is then a minute away from
   being rewritten to catch a bug that was never there. **A false pass is most
   convincing at exactly the moment it is least questioned**, which is while
   you are proving a test works. Put another way: a false failure gets
   investigated, a false pass gets committed.

   Sleeping does not settle it — one restore went on being served stale
   through sixty seconds of polling while the file plainly had the change.
   `kill` the server, `rm -rf .next`, start it again and wait for the port to
   answer: about fifteen seconds, and nothing left to argue with.

   Two rules fall out, and both were broken here on the day this was written.
   Never conclude anything from a run in the seconds after editing source. And
   never edit source while a suite is running — the rebuild lands mid-run, and
   every failure after it is about a tree that no longer exists.
2. **Two runs against one database.** Foreground specs while a full suite runs
   in the background: the setup deletions of one race the fixtures of the
   other, and every failure looks real. Two Playwright runs also share
   `test-results/`, so the second one deletes the first one's traces and both
   report ENOENT on artefacts rather than on anything you wrote. Say in the
   shared channel before starting a full suite, and stop your own runs by task
   id — never `pkill -f playwright`, which is machine-wide and will kill
   another session's suite mid-run. Its exit code is a signal rather than a
   failure, and it reads as a mystery at whatever test was in flight.

   A migration is the same hazard one layer down. Applying one to the shared
   local database puts it **ahead** of every worktree whose schema predates it:
   rows come back carrying enum values that worktree has never heard of. No
   restart fixes that, because nothing there is stale — the only fix is the
   migration reaching `main` and the worktree rebasing, then `prisma generate`,
   then restarting its server. Four steps, and the symptom looks identical
   after each of the first three. And the other direction has its own face: after
   rebasing PAST a schema change, the first typecheck shows dozens of
   `Property 'offeredAt' does not exist` errors across files you did not
   touch — a stale generated client, cleared by `pnpm db:generate`, that reads
   exactly like a broken merge.
3. **Database litter.** `e2e/tidy.ts` clears abandoned seats, seeded members,
   the games a run left unfinished and the ones with nobody on either seat.
   Each spec removes what it made. A local database that has grown past the
   two-hundred-row list cuts pushes real rows off the end of them and fails
   lobby specs on each other's leavings.

   It has three faces, and all three were met in one night. Too MANY rows: the
   suite had left **8,566 active games**, one member holding 1,925, which was
   harmless until a twenty-games-at-once limit landed and then failed a dozen
   specs with a message about a cap in files testing something else. Too FEW:
   the pool leak on the ladder of people could not be seen locally at all,
   because a development database has no computer-pool rows to leak. And rows
   that simply OUTLIVE what made them — a `Player` row keyed to a name a game
   was played under stays after the game is swept, so the name is taken for
   ever and `PATCH /api/me` answers 409 to anybody asking for it. That last
   one is the API being right; the test asking for a common name was the thing
   that was wrong.

   The rule that falls out of it: **a spec must not assert anything about a
   name, a count or a row it did not itself create.** Generate the name, seed
   the standing, clear the variant first. Anything else is a test about this
   machine's history wearing a test about the code.

**A branch that changes many routes gets its full run on a PULL REQUEST, not
on the shared machine.** `ci.yml` runs on `pull_request` against a throwaway
Postgres with its own concurrency group, so a big branch can have the whole
browser suite run on a fresh database — the real green — without `auth.setup.ts`
sweeping the shared one under four other sessions. Push the merge to a branch,
open a PR, read the run, and push to `main` only once you can tell a real
regression from the noise. That is how 0.156.0 shipped: three PR runs
separated one genuine bug this branch introduced from twelve standing
environment failures and four that were already red on `main`.

**Since 2026-09-22 the browser suite GATES THE DEPLOY** (`vercel-deploy.yml`:
`needs: [verify, e2e]`), on the owner's word. A push to `main` is about eighteen
minutes from the site, not six, and a red suite stops it — whether the page is
broken or the spec is. So a change that renames or re-measures something a
spec asserts is not finished until `e2e/` has been grepped for the old value
(0.245.0 renamed Flips and 0.245.1 re-measured the ladder; both left a spec
red over a correct site, and under this gate neither would have deployed). The
PR run is still where a big branch is judged before it reaches `main`; the
gate is what stops one that was not.

**To run ONE spec without taking the database out from under every other
session**, there is a route, found by the Checkers agent and used twice since:

```sh
pnpm exec playwright test e2e/<one>.spec.ts --no-deps --output /tmp/<scratch>
```

`--no-deps` skips the `setup` project, which is where `auth.setup.ts` sweeps
the shared database; `--output` somewhere private keeps `test-results/` out of
another run's way. The spec still needs a signed-in state, so mint
`.auth/admin.json` yourself with a throwaway script that posts to
`/api/session` — never by running the setup project. Mint it as
`operator@example.test` (listed in your worktree's `ADMIN_EMAILS`), never as a
real address, and give that address a member row with `ensureMember` first, as
the setup would. Two caveats, and the
second is the one to say out loud when reporting: a spec that creates rows
still creates them, so read what it seeds before running it against a
database holding real accounts (the profile specs `PATCH /api/me` on the
operator's row, which every session on this machine shares); and **a spec run this way has not been run
by the runner** — it verifies the behaviour, and it is not the same claim as a
green suite. Say which one you are making.

**And before any `--no-deps` run, confirm the listener on your `WEB_PORT` is
your own worktree's process, not merely that something answers.** Playwright's
`reuseExistingServer: true` will happily run your spec against whatever is on
the port — another agent's dev server took 6651 between two of one agent's
runs, and the next run would have been a green over code that was not running.
`lsof -i :<port>` and check the PPID is your checkout's; move ports if not.

A fourth is not a false failure but a false *pass*, which is worse, and it has
now been found five times in one day: **a browser test that races hydration.**
A server-rendered control is a real control before React attaches, so waiting
for an element the server also renders proves the HTML arrived and nothing
more. A choice made in that window is dropped, and a timer started on hydration
does not exist yet — so a spec that drives `page.clock` before then finds
nothing to fire. Both fail somewhere else entirely: "started on 9×9 when I
chose 19×19" is a bug about timing wearing a bug about boards, and "the modal
never appeared" is the same thing wearing a modal.

**`Intl` in render is a bug; `Intl` in a handler is the only correct place
for it.** The 0.146.1 fault was `Intl.DisplayNames` called while a client
component rendered: Node and Chromium spell four regions differently, so the
server drew one form and the browser drew another. The fix moved the list to
a server prop. But the "use this device's time zone" link still calls
`Intl.DateTimeFormat().resolvedOptions().timeZone` — in its click handler —
and that is right, not a leftover: the server cannot know the device, the
browser is the only honest source, and a handler runs after hydration where no
mismatch is possible. A merge gate that greps `ProfileForm.tsx` for `Intl`
will find it and stop. Read where the call sits before "fixing" it; removing
that one would break the link to fix a bug it does not have.

Wait on the marker, never on an element: `{...readyMark(useHydrated())}` from
`src/lib/ui/hydrated.ts` on the component, and `ready(page, testId)` from
`e2e/support.ts` in the spec. The fifth instance was written by somebody who
had diagnosed the fourth, which is the argument for reaching for this first
rather than remembering it afterwards.

The corollary matters as much as the list: do not write a failure off as
litter without looking. On the day this was written, the failure that looked
most like local noise was the computer players falling off the players page,
which was real and would have reached production.

### A Test That Does What A User Would Not Do

The hydration race above is one instance of a wider shape, and the shape is
worth naming because it produces PASSING tests over broken sites.

**A test that reaches its subject by a route no reader takes proves nothing
about the route they do take.** The language picker is the clearest case this
project has had. Choosing a language was verified thoroughly: `?lang=es` sets
the cookie, `Accept-Language: ja` renders Japanese, an unknown tag falls back,
a POST is never redirected. Every one of those was true. Every one of them
reached the feature by typing an address or sending a header — and a reader
reaches it by CLICKING, which nobody had done in a browser.

Clicking was the whole bug. `next/link` made the switch a client-side
navigation, the proxy set the cookie and redirected to the clean address, and
the App Router answered that address out of its own cache — rendered before
the language changed. The cookie was right, the server would have rendered the
new language, and the reader was shown the old one. Reading the code said it
worked, because the code did work; what did not was the path through it.

Three rules fall out, and they cost nothing to follow:

- **Drive the control, not the mechanism.** If a reader clicks it, a test
  clicks it. A test that sets the cookie the click would have set has tested
  the cookie.
- **Never reload to make an assertion pass.** A reload throws away exactly the
  client state these bugs live in, so it converts a broken feature into a
  green test. `e2e/language.spec.ts` reloads nowhere on purpose, and says so.
- **Test the way back, not just the way there.** The review went TO a language
  every time and came BACK from one never. A one-directional test finds
  one-directional bugs, and "I can't get out of it" is a whole class of fault
  that only the return trip sees. The same applies to any remembered answer:
  setting it, changing it, and clearing it are three different tests.

Worth knowing why the sibling feature was fine, because the difference is the
diagnosis: the players filter was remembered by the same file at the time and
had no such bug, because it set its cookie on `next()` WITHOUT a redirect. The
query stayed part of the address, so there was no clean address for a cache to
answer stale. (It has since moved off the cookie onto the account — the page
remembers it through the preferences registry, see `memberFilter.ts` — and
still redirects nowhere.) **A redirect to a cleaned-up address is what makes a
client-side cache able to be wrong** — if you add one, drive it with a click.

### A Merge Cannot Conflict With A File That No Longer Exists

It re-creates it. Silently, with no conflict marker, because from git's point
of view nothing is contested: one side deleted a file, the other side changed
it, and "changed" wins by default on a branch that never saw the delete.

**So a branch that predates a move re-creates every file that move deleted.**
This is not theoretical. On 2026-09-11 the address restructure moved the
seat-claim route from `src/app/games/[slug]/[id]/seat/[token]/route.ts` to
`.../match/[id]/seat/[token]/route.ts`. A branch cut before it added the
active-game cap to the OLD path. Merged as it stood, the site would have had
two seat-claim routes: a live one under `/match/` with no cap on it, and a
resurrected one at a dead address carrying the cap somebody had just written.
The check would have been present in the tree, tested, green, and never once
executed by a real request.

That is worse than either forgetting it or breaking the build, and it is the
same family as the entry above: **a test that reaches its subject by a route no
reader takes**. A route handler's unit tests import the module directly, so
they pass on a resurrected file exactly as they would on a live one. Nothing in
the suite can tell you which of the two a seat link actually reaches.

What to do, and it is cheap:

- **Rebase a branch onto main before finishing it, not after** — especially any
  branch touching `src/app/`, where this codebase moves addresses.
- **After merging a branch older than a move, list the files it added or
  changed and check each path still exists on main.** `git diff --name-status`
  against the merge base says it in one line.
- **Then prove the code is REACHED, not merely present.** Drive the real
  address — the one a link, a seat token or a redirect actually produces —
  rather than importing the module. "It is in the tree" and "it runs" are two
  claims, and a resurrected file satisfies the first only.

### Two More Ways A Clean Merge Is Wrong

The section above is about a file. Both of these are about everything AROUND
the file, they produce no conflict marker either, and both happened on
2026-09-11 in the space of three merges.

**A rename leaves dead links in files the rename never touched.** `/my-games`
became `/play`, and the branch that did it updated every caller it knew about.
Two were missed: one in a file nobody had listed, and one in a branch that had
merged **twenty minutes earlier** and could not have known. That second one is
the nasty shape — it was written against a tree where the old address existed,
it was correct when written, it was correct when merged, and it was dead by the
next commit.

No ordering constraint can catch that, because the file did not exist in the
queue when the queue was written. **The only thing that finds it is grepping
the OLD name across the whole tree after the rename lands**, which by
definition cannot be the list of files the rename touched.

**A generated artefact whose source another branch rewrites.** One branch cut a
96-pixel thumbnail for every game out of `public/art/games/<variant>.jpg`. The
next branch replaced eight of those pictures. The merge was perfectly clean —
**git does not know one file is made of the other** — so eight lists would have
shown the old board beside the new one, in the same release that introduced
both. Nothing failed; nothing could.

So, when a merge brings in a file that something else is DERIVED from, re-run
the derivation rather than reading the diff. Here that is `pnpm art:thumbs`,
and it takes seconds. The general question to ask of any merge: **what in this
tree was made out of a file this branch just changed?**

**And now a gate asks it for you, because the rule above was written down and
then broken.** On 2026-09-21 the Chinese Checkers star was refitted from half
its board to the whole of it, and forty-five pictures of the old board stayed
in the repository — on /games, the family cards and every rules page — with
every test green. The owner found it on the games page.
`src/lib/record/boardArt.coverage.test.ts` hashes the files that decide how a
board is drawn and compares it with the stamp `pnpm screenshots:games` leaves
behind, so a board change now FAILS the build until the pictures are re-taken.
It fails rather than going quiet, unlike the bot ladder's fingerprint: a stale
table can be left blank, and a stale picture is already being served.

### A Tolerant Assertion Enumerates What It TOLERATES

A test that accepts more than one answer must list the answers it accepts,
never the ones it rejects — because the answer you forget to exclude is always
"nothing happened at all".

`e2e/seat-token-privacy.spec.ts` guards a creation that may legitimately fail:

```ts
if (made.status() !== 201) {
  expect([400, 404, 422]).toContain(made.status());
  return;
}
```

On a fresh database that call answered **401**, which is not in the list, so the
spec failed loudly and the whole investigation below started. Had it been
written the other way round — `expect(status).not.toBe(500)`, or with 401 added
to be accommodating — the security regression test for 0.133.1 would have
reported green on a runner where it had **never once created a game**.

The same rule in one line: a green test must be a statement about the code, and
"I could not get far enough to look" is not one.

### A Fixture Must Make The Row It Signs In As

The browser suite signs in as the operator, and the operator **was never a
member**. `/api/session` with `kind: "admin"` mints a session and nothing else;
a member is something Google makes, and `touchMember` returns early when there
is no row rather than inventing one. So every route asking `currentMemberId()`
answers 401 to the operator — challenging somebody, taking a seat, reading your
own record, being badged on your own row.

It was true from the day the suite was written and never showed once, because
the default `ADMIN_EMAILS` is the site owner's own address and the shared
development database has held his real Member row for months. **The suite was
leaning on a row no fixture had ever made.** The first fresh database it met
turned that into twenty-odd failures, in files testing something else entirely,
none of which named the cause.

This is the database-litter rule from the other end. That one says a spec must
not assert anything about a row it did not create. This says the same thing
about the row it *authenticates as*, which is easy to miss precisely because
nothing asserts anything about it — it is scenery, until it is absent.

**And the trap in fixing it.** The obvious remedy is the `seedMember` helper
that already exists. It upserts, and its `update` writes a name, a country and
a bio over whatever it finds — so on a developer's machine it would have
quietly rewritten the owner's own profile on every run. `ensureMember` is
create-only, with a deliberately empty `update`, for that reason. **A fixture
that repairs a missing row must not also edit a present one.**

**And the row it signs in as must be nobody's.** The suite used to sign in as
the first `ADMIN_EMAILS` entry, which on a developer's machine is the owner, so
every spec signed in as the operator wrote to his real row: a test city and bio
from the profile specs, his zone moved by a test Chromium, games against Dan on
his ladder row, his name on a seat another spec claimed. Create-only protected
nothing, because the writes came through the API as him. The operator is now
`operator@example.test` (`suiteOperator()` in `e2e/operator.ts`, overridable by
`E2E_OPERATOR_EMAIL` within `@example.test`), its row is swept and remade each
run, and `auth.setup.ts` refuses to start when that address is not in
`ADMIN_EMAILS` — add it to the END of your `.env`'s list. A spec needing the
operator's address reads `suiteOperator()`, never `ADMIN_EMAILS` or a literal.

### A Killed Job Reports As Cancelled, Not Failed

`timeout-minutes` firing shows up as `cancelled` in `gh run list`, which is
indistinguishable from a person pressing the button. The first run of the
browser suite on a runner died at 30m18s having reached [539/517] with retries
— essentially the whole suite — and read as though somebody had stopped it.

The companion, one layer up: **`concurrency: cancel-in-progress` on the deploy
workflow means a push kills the deploy under it.** That is right in the middle
of a queue, where each push supersedes the last and costs nothing. It is
dangerous at the END of one: push, something cancels it, nothing follows, and
the site stays a version behind while every job reads green-or-cancelled rather
than failed.

**So after the last push of a session, check what production is serving rather
than the run — once.** Since 2026-10-07 the site is behind Vercel Bot Protection
set to Challenge, so a plain `curl https://itsutsu.com/games` answers 429 and
reads nothing (it used to be the check, `curl … | grep -oE '0\.[0-9]+\.[0-9]+'`).
Ask Vercel's API instead, which loads no page:
`npx -y vercel@latest ls itsutsu --prod --scope spxis-projects-0d6306b4 --json --limit 1 2>/dev/null | jq -r '.deployments[0] | "\(.state) \(.meta.githubCommitSha)"'`
must print `READY` and the sha you pushed. It is a check, never a wait: not in a
loop, not on a timer. One load of `/games` was about 2.9 seconds of server
render with database reads, billed as Fluid Active CPU, and on 2026-09-15 the
Vercel account stood at 6h29m of that against an allowance of 4h. The owner: "we
have to stop doing things like that that will eat up CPU time." Do not try to
get round the challenge with headers or a changed user agent: it is there on
purpose.

**To wait for a deploy, ask GitHub, and ask about the one job that deploys.**
Poll the vercel-deploy run's `deploy` job once a minute with
`gh run view <id> --json jobs`, and read that job's status rather than the
run's: the run also carries the e2e job, which takes about thirty minutes and
says nothing about whether the site is live. When `deploy` has finished, make
the one call above.

Nor is a superseded deployment kept: after each production deploy the
`Remove superseded deployments` step in `vercel-deploy.yml` removes every
deployment but the live one and the one before it (the instant rollback, the owner:
"really you should be keeping 1 previous backup, no?"), because Vercel counts
them all against the
account's storage, which had reached 144 GB of a 10 GB allowance on 2026-09-15
(the owner: "we don't need to keep deployments!!") — so that step is not one to
soften, skip or make optional.

The same distinction decides the two concurrency groups, which are deliberately
opposite. `vercel-deploy.yml` cancels in progress, because **a superseded
deploy is worthless**. `ci.yml` gave every push to main a group of its own
(it runs on pull requests only now, but keeps the rule),
because **a superseded test run is evidence** — it is the only record of
whether the commit it was started for was sound, and it is the thing a bisect
goes looking for. It used to share one group per branch with
`cancel-in-progress: false`, which reads as queuing and is not: GitHub keeps
one running and one PENDING run per group, and a new run cancels the pending
one whatever that flag says. On 2026-09-14 that left most releases `cancelled`
with no job ever started. A CI run reading `cancelled` with no jobs was
replaced, not stopped; pull requests still share a group per PR, where a
push may replace a run that has not started.

### An Absence Is Only Meaningful After A Presence Has Been Waited For

`toHaveCount(0)` passes the instant it is asked. So does `not.toContainText`.
Neither can tell "this is not offered" from "I asked before the page had
answered", and the second one is always true for a moment on every page.

This is the hydration race again, but it needs naming separately because the
remedy people reach for does not cover it. A spec waiting on a marker before
asserting something is PRESENT is the well-known case. A spec asserting
something is ABSENT often waits on nothing at all, because there is nothing
obvious to wait for — and it goes green immediately, for ever, whatever the
page does.

**So: wait for something that IS on the page before asserting that something
else is not.** Usually a sibling — the form the control would have been in,
the list the row would have been in. Then the absence is a statement about a
rendered page rather than about the speed of the request.

Three instances found in one night, all green, all saying nothing:

- `e2e/opponent-actions.spec.ts` counted `computer-player-name` immediately
  after `page.goto` in two tests — in a file whose own header warns about
  "a skip that read as 'this player has no opponents' and meant 'I asked
  before the page had answered', which is the quietest way for a test to say
  nothing at all". The author fixed the count below and missed the two above.
- A new spec asserted the variant chooser is not offered where the address
  already names the game. It would have been green whether or not the chooser
  was there.
- Ten specs skip on database CONTENTS — "no computer players on this
  database", "no finished games on this database" — and report green when they
  skip. On a richer database they run; on a leaner one they assert nothing.
  A skip is an absence too.

**And the corollary, which is the reason this is a section rather than a
footnote:** `ready()` appeared in 2 of 102 spec files when this was written; the 0.170.2 sweep took it to 37 of 122 spec files calling `ready()` or `readyHere()` directly, 42 counting the two support helpers that call it inside (`openSetUpPage`, `startAndBegin`) — a spec that waits through a helper waits — and `readyMark` from 13 to 27 components, with every one of the 122 accounted for in `docs/plans/e2e-ready-sweep.md` — 57 drive nothing hydrated, 22 drive the practice board (`ssr: false`, so the board and its handlers arrive in one commit), and one is left with its reason. Five hydration races
were found in a single day against that adoption. **A documented remedy
nobody applies is worse than an undocumented problem, because it lets
everybody believe the problem is handled.** The finding is the 2%, not the
races. Do not add a remedy to this file and consider the matter closed; go
and apply it, or say plainly that it is not applied.

### One Session Owns The Browser, And Verifies Rather Than Relays

The database is the lock, not the port. Every worktree shares
`localhost:55434` and every Playwright run shares `test-results/`, so two runs
on two different `WEB_PORT`s collide exactly as badly as two on one. The
setup deletions of one race the fixtures of the other and every failure looks
real, which is the expensive part: the collision is cheap, the hours spent
believing its failures are not.

Three double-assignments happened in one night — a ticket, a fix, and the
browser — and all three had the same shape: **two people with authority
answering the same question minutes apart, neither knowing the other had.**
More care does not fix that. One owner does.

So one session owns the browser and hands it on; everybody else asks that
session, including when it is urgent, and including when somebody else has
just said it is free. A second-hand "it is free" is how the third one
happened.

**And the holder is established by looking, not by asking.** `ps aux | grep
playwright` answers in one line who is actually running, from which checkout.
A relayed release is a claim about the past; the process table is the present.

The checklist at the top of this file takes most of the sting out of this: step
2 gives every worktree a Postgres of its own, so a run there cannot sweep
anybody else's rows, and the lock only matters for a run against the shared
database on 55434.

### A Spec Should Bring Its Own World

The rule already exists above — a spec must not assert anything about a name,
a count or a row it did not itself create. This is here because **three
sessions rediscovered it independently in one night, from three directions**,
which makes it a gate problem rather than a documentation problem:

- A spec asserted it landed on the second game IT had created. It landed on a
  real waiting game eight moves old, left behind by the full-suite run. **The
  feature was working correctly the whole time** — the queue is drawn from
  seat cookies AND the account, the suite plays as one member, so a spec
  signed in as that member inherits every unfinished board four hundred other
  tests left behind.
- Ten specs across six files skip on database CONTENTS — "no computer players
  on this database", "no finished games on this database" — and report green
  when they skip. On a rich database they run; on a lean one they assert
  nothing and nobody is told.
- A `toHaveCount(0)` that could not tell "not offered" from "asked too early".

**The dangerous fix in the first case was to loosen the assertion until it
passed.** That ships a feature whose test cannot tell working from broken, and
it looks like diligence while doing it. The remedy that worked instead was
cheap: the spec claims its own seats as a browser holding an invite and no
account, so its queue holds exactly the games it created and nothing else.

**What this costs us to ignore:** a full suite of 472 passing specs was run on
a clean checkout on 2026-09-11 and reported green with no retries. That number
is honest, and it is a statement about THAT DATABASE as much as about the
code. It does not travel. Neither does any green that rests on rows a previous
run happened to leave behind.

### A Scratch File In The Shared Checkout Is Somebody Else's Commit

Two sessions ran `git add -A` in `/Users/john/Projects/itsutsu` while a
one-off runner was sitting untracked in `src/`, and both swept it into their
branches. It had been deleted an hour earlier and never committed by the
session that wrote it — and it came back twice, at two different merges, as a
file in `src/**` that `pnpm test:unit` then ran.

Nothing conflicts, nothing warns, and the author who deleted it has no reason
to look for it again. It is the same family as the entry above — a thing you
removed reappearing through somebody else's tree — with the difference that
here **the file was never yours to delete from their branch**, because it was
in their working directory the moment they staged everything.

So:

- **Temporary files go in the session's scratchpad**, never in the repository,
  even when it is inconvenient. The one case that makes it inconvenient is a
  runner that needs `@/` aliases and `server-only`, which only resolve under
  vitest from inside the project — put it in `src/`, run it, and **delete it
  in the same breath**, before anything else can stage it.
- **`git add -A` in a shared checkout stages other people's work in progress.**
  Prefer naming the paths you mean. If you do stage everything, read the list
  before committing: a file you have never heard of is somebody else's.
- **After merging a branch, check for files it added that you did not expect** —
  `git diff --name-status` against the merge base, the same sweep the entry
  above already asks for, reading it for additions as well as for paths that
  have moved.

### A Raw Control Byte In Source Makes The File Opaque

The XP ledger used a NUL as the separator inside a map key — `${type}\0${subject}`
— which is a sound choice, since nothing in either half can contain one. It was
typed as the RAW BYTE rather than the escape, and that made `awardXp.ts` and its
test binary to every tool that looks at source: `file(1)` said "data", grep
answered "Binary file matches" and nothing else, and `git diff --numstat`
showed `-/-`, which means every future diff of the ledger would have printed
"Binary files differ" and shown nobody the change. TypeScript compiled it and
the tests passed, so nothing failed.

**How it stays unnoticed is the reason this is written down:** the agent's own
greps on its own file returned nothing, which reads as "the pattern is not
there" rather than "the file is unreadable". Two rules, both cheap:

- **Write a control character as its escape, never as the byte** — `\0`,
  `\t`, `\u001f`. Identical at runtime; text on disk.
- **A grep that returns nothing on a file you know contains the thing is a
  fact about the file, not the pattern.** `file <path>` settles it in one
  line, and `git diff --numstat` showing `-` for a source file is the same
  signal from git.

### Three Things A Worktree Gets Wrong Before Any Code Runs

All three were found by different agents on 2026-09-12, each cost a wrong
diagnosis before the cause, and none of them is about the code.

- **A worktree installed before its `.env` is copied in gets a Prisma client
  that loads no `.env`, for its whole life.** The generated client records
  the `.env` path at `prisma generate` time (`relativeEnvPaths`), and
  `pnpm install`'s postinstall generates it. Installed at 05:56, `.env`
  copied in at 06:14: every vitest runner in that worktree then fails with
  `Environment variable not found: DATABASE_URL`, which reads as a missing
  file rather than a stale generate — and the agent "fixed" a script line
  that was never wrong. Copy `.env` in BEFORE `pnpm install`, or run
  `pnpm db:generate` after. (The main checkout's client loads `.env` itself:
  a bare `vitest run` there reaches the database with nothing passed, and an
  inline `DATABASE_URL` wins over it — checked both ways.)
- **`.auth/player.json` must be its own identity, never a copy of the admin
  state.** A copy makes every "two player" case one account: `seatsToSitAt`
  filters the stranger's seat out as the reader's own, and a spec about two
  people passes over one. Mint it by redeeming an invite, as `auth.setup.ts`
  does — the `--no-deps` route skips that setup, so it is on you.
- **The session scratchpad is shared between the agents of one session.** An
  agent's `mint-player.mjs` collided with another's file of the same name and
  RAN THEIRS — pinned to their worktree and their port. It threw on first
  read and wrote nothing; the bad version is a script that succeeds and
  writes into somebody else's worktree. Prefix every scratchpad filename with
  something of yours, and never trust a generic name you did not just write.

### The Stash Stack Is One Stack For Every Worktree

Worktrees are isolated — checked by inode, not reasoned about: the same file
in two agent worktrees is two files. **The stash is not.** `git stash` from any
worktree pushes onto the one stack the repository has, so a bare `git stash
pop` in one worktree can pop an entry some other session made in another, and
the edit it was holding is gone. That cost the PLAYED-column agent a
working-tree change it then had to rewrite.

The rule this repository already has — never a bare `pop`; name the stash and
`git stash apply <sha>` — was written for the shared checkout. It holds for the
same reason in every worktree, and this is the reason: **the stack is shared
even when the working directory is not.**

Two smaller things from the same night, since they read as broken branches
and are not:

- **A worktree with no `node_modules` fails `pnpm typecheck` with "next:
  command not found".** `pnpm install` there, once. The `npx` equivalents work
  because they resolve from the main checkout, which is how this hides.
- **"A file changed under me" in a worktree is your own rebase pulling in a
  change that landed on main**, not another session in your directory. Read
  the diff before assuming an intruder.

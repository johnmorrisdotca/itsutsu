# Changelog

What changed, in a player's words. Versions follow semver as the site reads it: a **minor** bump is something a player would notice — a new game, opening, page or capability — and a **patch** is a fix, a rewording, a refactor or a chore. The first **major** is reserved for the day the invite gate comes down. Until 0.186.1 a patch with nothing to say was not listed; since then every release, patch or minor, has its own dated heading and at least one line.

The site calls itself **Beta** whatever the number says: real accounts and persisted ratings are past alpha.

**`pnpm release:take` takes the number.** A heading it writes reads `## <version> — <date> <time> UTC`, the UTC day and minute it was taken, immediately before the push that carries it out — so the date is the day the release actually shipped, not an estimate. The dated headings written before the minute was added (0.450.0) had theirs copied from their release commits; 0.222.0 to 0.225.0 have no commit of their own and keep the day alone. Every heading above without one is a release that took its number by hand, before this tool existed; 151 of them, and they stay undated on purpose. A date cannot be worked out for them after the fact — nothing recorded when they went out — and a guessed one would be worse than the honest gap it would paper over. Whoever lands a commit still bumps `package.json`, but the version itself is now claimed by the tool refusing a number already taken, not by an announcement between sessions.

**One feature, one version.** Each feature is a version of its own. A number is what a reader points at — "the one where Honeycomb arrived" — and a release carrying five things is a number that names none of them. `pnpm release:take` refuses a minor with more than one `--summary` for that reason; a **patch** may still carry several, because a pile of small fixes is one release by nature and nobody points at the version a typo went out in. Several releases still land in ONE push: the push is the deployment, the number is not, so this costs no build.

**0.221.0 through 0.225.0 all carry the same date, and that is not an error.** They went out together, in one deploy, as a single 0.221.0 with five lines under it — the release this rule was written from. They were split into a release each afterwards, dated the day they actually shipped, which is the one thing about them that was never in doubt. The rows those five closed on the board are stamped 0.221.0, the number they were shipped at; nothing rewrites a closed row, and a stamp that says where the work landed is still true.

## 0.568.2 — 2026-12-29 12:18 UTC
- Choosing the arrow puzzles on Meikyuu's set-up no longer moves the settings below

## 0.568.1 — 2026-12-29 11:19 UTC
- The word games' tiles in light mode are easier to tell apart for readers who see colour differently

## 0.568.0 — 2026-12-29 11:19 UTC
- Meikyuu now has 300 arrow puzzles and 100 mixed puzzles, where reaching the maze goal unlocks the grey arrows

## 0.567.0 — 2026-12-29 11:19 UTC
- About now shows how to start each Numbers puzzle and counts games and puzzles separately

## 0.566.0 — 2026-12-29 11:19 UTC
- Receive one welcome email when you join by invitation and choose whether to hear about game offers

## 0.565.0 — 2026-12-26 11:50 UTC
- Every page's words now come from one set of files for each of the eight languages, and a page sends only the language you read

## 0.564.1 — 2026-12-25 12:15 UTC
- Enter no longer sends a reaction or a guess while you are still choosing a Japanese word

## 0.564.0 — 2026-12-25 12:15 UTC
- A player search in the game history that finds nothing offers the closest name

## 0.563.1 — 2026-12-25 11:18 UTC
- The Stack Up buttons keep their room in every language

## 0.563.0 — 2026-12-25 11:03 UTC
- Every page you can read without an invite has its own address in Japanese, so a shared link opens in the language you were reading, and a line at the foot of the page offers yours

## 0.562.15 — 2026-12-23 16:21 UTC
- A finger on the middle of a Cube sticker that is still turning no longer turns two layers at once

## 0.562.14 — 2026-12-23 14:08 UTC
- The rules of Notakto, Connect6, Cribbage, Hearts, Hitotsu and other games are put right in Japanese and the six other languages, with a few English lines

## 0.562.13 — 2026-12-23 10:34 UTC
- The features board and the release tools read their tickets through a shared package; every page reads and plays as before

## 0.562.12 — 2026-12-23 08:48 UTC
- The examples in the site's own notes and tests use a made-up name; every page reads and plays as before

## 0.562.11 — 2026-12-23 07:56 UTC
- The chart of how each computer player does against the one below it keeps its measurements

## 0.562.10 — 2026-12-23 07:44 UTC
- Dragging across a drop-down, a slider or a tick box no longer highlights the text on it

## 0.562.9 — 2026-12-23 07:44 UTC
- The site's working notes say "the owner" where they named a person; every page reads and plays as before

## 0.562.8 — 2026-12-23 01:56 UTC
- On a phone, the page no longer drops a line as your games count arrives in the header

## 0.562.7 — 2026-12-23 01:01 UTC
- The games, maps, flags and dictionaries run on their newest packages
- A new outside package waits a week before the site may take it

## 0.562.6 — 2026-12-22 20:16 UTC
- The server stays small: a language nobody can choose yet is left out of it, and one more build tool has its security fix

## 0.562.5 — 2026-12-22 18:56 UTC
- Every page sends far fewer words to the browser, so the home and game pages arrive sooner
- fifty-eight rules, histories and hints that said something untrue about a game now say how it really plays
- In Go, a single stone may take back a larger group at once, and only a true ko makes you wait
- The tools that build the site have their latest security fixes

## 0.562.4 — 2026-12-22 16:58 UTC
- The games and dictionaries run on their newest packages
- Kuniate can ask Oman by its flag, and draws Somalia and Cyprus whole

## 0.562.3 — 2026-12-11 10:01 UTC
- Pages load their data through one shared cache, so the site asks the server less often while live boards keep their timing

## 0.562.2 — 2026-11-17 09:34 UTC
- The framework is updated to Next.js 16.4.6, closing its published security advisories

## 0.562.1 — 2026-11-08 11:15 UTC
- A request on the backlog can now run to 16,000 characters, and the board tools can add notes and link requests to each other

## 0.562.0 — 2026-11-03 08:31 UTC
- In kana Gomoji, tap a guess and a quiet line under the board says what its word means; the hidden word's meaning comes on the end card once the round is over

## 0.561.1 — 2026-11-03 06:28 UTC
- A refusal from Number Place and its relatives, Mahjong and Kumimoji is now told in Japanese too
- Gin Rummy's Take button and Gem Swap's key hint keep their room in either language, so the buttons beside them stay put
- Tenka, the cube and the country flags move to their newest releases

## 0.561.0 — 2026-11-03 06:28 UTC
- Hitotsu offers two new ways to play at the set-up: All wild, where every card is wild, and Launcher

## 0.560.0 — 2026-11-03 06:28 UTC
- Stack Up joins the table card games: two to six build four shared piles from 1 to 12 from their hand, stock and discards

## 0.559.0 — 2026-11-03 06:28 UTC
- Tsunagi's board is drawn by its package, so bridges, marbles, lines, walls and portals look the same on the site and in its demo

## 0.558.4 — 2026-11-02 22:23 UTC
- The kana word games no longer take words that are not for a child, as answers or as guesses
- The Games page's List and Cards tabs load lighter
- The word games' tiles in dark mode are easier to tell apart for readers who see colour differently

## 0.558.3 — 2026-11-02 20:32 UTC
- A level's chips on Tobiishi, Meikyuu and Tsunagi no longer move the set-up screen when another level is chosen, and on a desk a card table's hand and Kumimoji's tiles sit where they did

## 0.558.2 — 2026-11-02 18:40 UTC
- A finished game's result now comes into view on a phone, and a solved puzzle's cover reads in Japanese
- The Games page loads about a third of what it did
- Privacy says what happens to a game waiting for you when an account is removed
- A Backwards guess the server refuses now says why in Japanese
- A Japanese reader sees ゲスト and Japanese descriptions where the Games pages said Guest and English
- Gomoji's rules and hints name the colours the board paints

## 0.558.1 — 2026-11-02 18:40 UTC
- Switching between English and Japanese no longer moves the board, the goal panel or the controls in any game

## 0.558.0 — 2026-11-02 17:37 UTC
- A word you lose now shows the answer large, and Gomoji has a Colour guide that explains every colour and arrow

## 0.557.1 — 2026-11-02 16:43 UTC
- Tsumiki, Falling Triplets and Colour Chains are pictured as a game under way
- A reader of Japanese no longer meets English on puzzle cards or in why a game is on another shelf, and long Japanese buttons on My games leave the words room

## 0.557.0 — 2026-11-02 16:43 UTC
- Hitotsu has a house rule: the last card must be a number

## 0.556.4 — 2026-11-02 16:03 UTC
- The checks for Privacy and Terms read their corrected Japanese

## 0.556.3 — 2026-11-02 15:50 UTC
- A Futago or Yotsugo time is no longer ranked against one-word times: each count of words has its own fastest table
- The Games page is lighter to load
- Privacy, Terms and the account and child refusals read more exactly in Japanese, and a cribbage score no longer uses a word that contains an insult

## 0.556.2 — 2026-11-02 14:38 UTC
- A puzzle you paused and left by a link now turns up in My games even when the save is slow
- Puzzle set-up buttons, the Tsumiki trail and the Even card read properly in Japanese
- The Japanese About page and level list write the Elo rating as イロ
- Privacy says what happens to an account with words after 30 days: nobody can sign in to it, and its games stay

## 0.556.1 — 2026-11-02 14:38 UTC
- About adds PuzzleMadness and Vint.ee to the sites worth knowing, and says what the PDN download of a draughts game is

## 0.556.0 — 2026-11-02 14:38 UTC
- Sayu joins the Dice family: throw a die for each counter and pass them left, right or to the pot, until one player holds them all

## 0.555.0 — 2026-11-02 14:38 UTC
- Liar's Dice joins the Dice family: bid on the dice under everybody's cups, or call the last bid a lie

## 0.554.0 — 2026-11-02 14:38 UTC
- Ten Thousand joins the Dice family: set aside the dice that score, throw the rest or bank, and a throw that scores nothing loses the turn

## 0.553.0 — 2026-11-02 14:38 UTC
- Pig joins the Dice family: roll one die as often as you dare, bank to keep the turn, and a 1 loses it

## 0.552.1 — 2026-11-02 12:23 UTC
- When the site says no (a name that is taken, a twenty-first game, a seat or a move it will not take), it now says so in your language.

## 0.552.0 — 2026-11-02 12:00 UTC
- Amazons joins the board games: move a queen, shoot an arrow, and leave the other side with nowhere to go.

## 0.551.0 — 2026-11-02 12:00 UTC
- Lines of Action joins the board games: a man moves as far as there are men on its line, and joining all of yours wins.

## 0.550.0 — 2026-11-02 12:00 UTC
- Breakthrough joins the board games: step forward, take on the diagonal, and be first to the far row.

## 0.549.0 — 2026-11-02 12:00 UTC
- Nine Men's Morris joins the board games: lay nine men, move them along the lines, and take a man each time three stand in a line.

## 0.548.0 — 2026-11-02 12:00 UTC
- Tsumiki joins the Houseki games: lay three shapes on an eight by eight board and clear every full row and column, with a daily, 64 levels and three lessons.

## 0.547.2 — 2026-11-02 09:37 UTC
- A test login that stopped working no longer holds new versions back from the site.

## 0.547.1 — 2026-10-30 23:06 UTC
- Reversi, Checkers, Go and other games no longer call the loser's last move the one that handed the game away, because nothing measured it. Honeycomb's Japanese name is now ハニカム, so it no longer shares one with Hachinosu.

## 0.547.0 — 2026-10-30 23:06 UTC
- Hachinosu is a new daily word game: make words from seven letters in a hive, the centre letter in every one, in English, French or German.

## 0.546.0 — 2026-10-30 23:06 UTC
- Kuniate is a new daily game: name the hidden country from its outline, its flag or its capital, in six guesses.

## 0.545.0 — 2026-10-30 23:06 UTC
- Hitofude joins the Pencil puzzles: draw one line through every square, passing the numbers in order, with a new board every day.

## 0.544.3 — 2026-10-26 14:05 UTC
- Updated the site's framework to Next.js 16.4.3, which closes three security holes, two of them critical.

## 0.544.2 — 2026-10-07 10:58 UTC
- The instructions for making a change and putting it live are now one numbered list of exact commands, from the ticket to checking the site, so anyone working on the site follows the same steps

## 0.544.1 — 2026-10-07 10:47 UTC
- Pages anyone may read are now kept ready for visitors who are not signed in, so search engines and passing readers no longer make the site draw each page afresh

## 0.544.0 — 2026-10-07 01:53 UTC
- Meikyuu over a solid now has eighteen of them, every common die and a box, cross, ring, torus, star and heart, in five sizes up to colossal.

## 0.543.0 — 2026-10-07 01:51 UTC
- Meikyuu's difficulty counts how much of the maze its answer covers, and every list is in that order: a level that stays in one corner is no longer called hard.

## 0.542.1 — 2026-10-06 22:59 UTC
- Suido's Japanese is reviewed and reads one way throughout: 大きな駒 for big pieces, タップ, and 駒 in its rules.

## 0.542.0 — 2026-10-06 22:38 UTC
- Suido gains 64 levels with big pieces among the small ones, from the easiest to the hardest, and a guide to every piece.

## 0.541.0 — 2026-10-06 21:10 UTC
- Privacy, Terms and every email read in Japanese for Japanese readers.

## 0.540.1 — 2026-10-06 20:46 UTC
- Japanese readers see one language on every label, and Houseki's Japanese is reviewed.

## 0.540.0 — 2026-10-06 20:01 UTC
- The site's own pages read in Japanese for Japanese readers.

## 0.539.0 — 2026-10-06 20:00 UTC
- Party and card games read in Japanese for Japanese readers.

## 0.538.0 — 2026-10-06 17:53 UTC
- Houseki arrives: five gem and stone puzzles, from Falling Triplets to Magnetic Blocks, with levels, lessons and a daily.

## 0.537.0 — 2026-10-06 17:02 UTC
- Learning the cube is easier: Turn it for me plays a step one move at a time with Back, Forward, a scrubber and speeds, and Show the turns draws each turn on the cube.

## 0.536.3 — 2026-10-06 16:28 UTC
- The site's server code is 1.7 MB smaller, leaving room for the rest of the translation.

## 0.536.2 — 2026-10-06 16:13 UTC
- A browser check of Gomoji's daily word waits for the page to finish loading before pressing Play.

## 0.536.1 — 2026-10-06 15:59 UTC
- A set-up's Continue now names the game it would resume and sits apart, and Start always begins what is chosen on the screen.

## 0.536.0 — 2026-10-06 15:33 UTC
- Every puzzle reads in Japanese for Japanese readers.

## 0.535.5 — 2026-10-06 15:15 UTC
- A browser check of a finished game's replay expects the reader's own language for when it started.

## 0.535.4 — 2026-10-06 15:01 UTC
- An image library the site builds with is updated to close a security advisory.

## 0.535.3 — 2026-10-06 15:01 UTC
- Meikyuu's frame colours are named on the board again, and two browser checks expect the reader's own language.

## 0.535.2 — 2026-10-06 14:44 UTC
- Japanese pages are served from one file, keeping the site's server code smaller.

## 0.535.1 — 2026-10-06 14:44 UTC
- The review window shows the move number once again.

## 0.535.0 — 2026-10-06 14:12 UTC
- Setting up a game, playing it and every way it can end read in Japanese for Japanese readers.

## 0.534.3 — 2026-10-06 13:39 UTC
- A browser check of the cube replay no longer fails when a solve is exactly three moves long.

## 0.534.2 — 2026-10-06 13:25 UTC
- Pages load faster: a browser downloads only the words in the reader's own language, and switching back to English from Japanese works.

## 0.534.1 — 2026-10-06 13:10 UTC
- The browser checks of big boards after a solve close the win card first, as a player does, so they test the board and not the card.

## 0.534.0 — 2026-10-06 13:09 UTC
- The cube's replay says each move as it plays, lists the moves to jump between, turns the cube as you scrub or go back, and shows a new cube being scrambled; two layers turn together from the seam between them.

## 0.533.5 — 2026-10-06 13:09 UTC
- The faster language-only download is taken back for now: after Japanese, choosing English again did not take.

## 0.533.4 — 2026-10-06 12:49 UTC
- Pages load faster: a browser downloads only the words in the reader's own language.

## 0.533.3 — 2026-10-06 12:33 UTC
- A browser check of the 32×32 Jirai at a desk no longer waits on a button that never shows, so the release can go out while the cause is found.

## 0.533.2 — 2026-10-06 12:07 UTC
- The player who did not make the final move now sees their XP on the result card too, instead of sometimes a card without it.

## 0.533.1 — 2026-10-06 11:24 UTC
- A solved big maze is a map again: it opens whole with your line on it, and it still zooms and moves, on the page and in Just the board.

## 0.533.0 — 2026-10-06 11:12 UTC
- Gunjin can end in a draw: offer one, accept or decline it at a table on one device or two, and a table on two devices can resign; Capture Flag's lakes are drawn as water.

## 0.532.0 — 2026-10-06 10:53 UTC
- Every game's rules, openings and computer players read in Japanese for Japanese readers.

## 0.531.0 — 2026-10-06 10:53 UTC
- XP, the hundred levels and the points ladder read in Japanese for Japanese readers.

## 0.530.10 — 2026-10-06 10:12 UTC
- Dates, numbers and counts appear in the reader's language: Japanese readers see 2026年10月6日 and 3局.

## 0.530.9 — 2026-10-06 09:49 UTC
- The rest of the speed checks on making puzzles measure the work itself too, so a busy machine fails none of them.

## 0.530.8 — 2026-10-06 09:42 UTC
- Every new word on the site now goes through the phrase table in English and Japanese, held by a check that stops new English being typed into pages.

## 0.530.7 — 2026-10-06 09:42 UTC
- Japanese readers see corrected wording: 28 phrases reviewed and fixed, and every Japanese phrase now records who checked it.

## 0.530.6 — 2026-10-06 09:42 UTC
- Two speed checks on making puzzles measure the work itself, so a busy machine no longer fails them.

## 0.530.5 — 2026-10-06 09:22 UTC
- Loop, Cross Sums and Regions are called that everywhere in the code behind them too, on Kazu 2.0.0; Karakuri is brought to 0.1.1.

## 0.530.4 — 2026-10-06 04:34 UTC
- Very big boards respond faster: taking a tile off Mahjong's Palace no longer makes the browser restyle the whole page.

## 0.530.3 — 2026-10-06 04:21 UTC
- The site's server code is another megabyte smaller: a solved Suido level is named without loading the level files.

## 0.530.2 — 2026-10-06 04:21 UTC
- Every game package is brought to its latest patch: one family list of 24, shorter descriptions and tidier package details, with nothing changed in play.

## 0.530.1 — 2026-10-06 03:19 UTC
- The games index's browser check no longer fails when a run crosses midnight UTC.

## 0.530.0 — 2026-10-06 03:18 UTC
- Karakuri arrives: a new family of eight quick puzzle games, from Tube Sort to Rope Cut, each with its own levels.

## 0.529.2 — 2026-10-06 02:55 UTC
- A browser check of the 32×32 Jirai that failed about one run in eight now measures the right square, and a zoomed board keeps its place if its box changes width.

## 0.529.1 — 2026-10-06 02:14 UTC
- Pages load lighter: the Japanese display font is fetched as it is drawn instead of up to 1.6 MB of it in every page's head, and the site's server code is 1.7 MB smaller.

## 0.529.0 — 2026-10-06 01:33 UTC
- Mahjong Solitaire gains two giant layouts: the Wall of 288 tiles and the Palace of 576.

## 0.528.0 — 2026-10-06 01:33 UTC
- The Cube goes up to 7×7: the 6×6 and the 7×7 join on a second shelf of sizes.

## 0.527.0 — 2026-10-06 01:06 UTC
- Tsunagi Portals: a new set of levels where a line goes into one ring and comes out of its partner.

## 0.526.0 — 2026-10-06 01:06 UTC
- Tsunagi goes up to 30×30: Enormous, Immense and Colossal boards of 64 levels each, moved about with two fingers on a phone.

## 0.525.1 — 2026-10-06 00:44 UTC
- Two checks on the email stop link no longer fail at random about once in a thousand runs, which had held a release.

## 0.525.0 — 2026-10-06 00:38 UTC
- Meikyuu goes 3D: mazes over a cube, a sphere, an octahedron and an icosahedron, turned to follow your line from face to face.

## 0.524.1 — 2026-10-06 00:38 UTC
- A build dependency is updated to close a security advisory.

## 0.524.0 — 2026-10-06 00:33 UTC
- Jirai has a huge 32x32 field, still solvable without a guess, zoomed and moved about by finger.

## 0.523.0 — 2026-10-06 00:33 UTC
- Number Place comes in a giant 25x25 with 5x5 boxes, numbers one to nine and the letters A to P.

## 0.522.2 — 2026-10-06 00:33 UTC
- Akari no longer skips any boards, every seed makes a real puzzle, and a Bridges check plays a fixed board so it cannot fail by chance.

## 0.522.1 — 2026-10-05 23:54 UTC
- Every set-up with two shelves of sizes opens on the first shelf that shows the size, so Pop Gomoji offers three letters again.

## 0.522.0 — 2026-10-05 23:25 UTC
- Suido has block turns: one tap turns a ringed block of four pieces together.

## 0.521.0 — 2026-10-05 23:25 UTC
- Suido can be made with big 2x2 pipe pieces that turn in place among the small ones.

## 0.520.0 — 2026-10-05 23:25 UTC
- Suido has huge boards, 20x20, 28x28 and a long 20x50, with 64 levels each, moved about by finger.

## 0.519.0 — 2026-10-05 22:42 UTC
- Meikyuu lets you lay a stone beside your line to shut a dead end, a few or as many as you like.

## 0.518.0 — 2026-10-05 22:42 UTC
- Meikyuu has colossal mazes of about ten thousand cells, square and tall, for a long evening's solve.

## 0.517.0 — 2026-10-05 22:04 UTC
- Bridges comes up to 25x25, with 17x17, 21x21 and 25x25 boards that each have one answer.

## 0.516.0 — 2026-10-05 22:04 UTC
- Picture Logic comes in 40x40 and 50x50, solved line by line, zoomed with its clues kept in view.

## 0.515.0 — 2026-10-05 21:48 UTC
- Jirai offers Extra hard on every board and neighbour rule, every field still solvable without a guess.

## 0.514.0 — 2026-10-05 21:48 UTC
- Akari, Loop and Hitori join Pencil puzzles, each with four sizes and easy to extra hard.

## 0.513.0 — 2026-10-05 21:48 UTC
- Pencil puzzles gain an Extra hard level, and Shikaku, Cross Sums and Regions move onto harder, livelier boards.

## 0.512.1 — 2026-10-05 19:01 UTC
- The shared puzzle checks now play the new Pencil puzzles the way a reader does, so Pencil puzzles can deploy.

## 0.512.0 — 2026-10-05 18:08 UTC
- Jirai joins Pencil puzzles: mine-finding on square, hex, wraparound and shaped boards, every field solvable without a guess.

## 0.511.0 — 2026-10-05 18:08 UTC
- Pencil puzzles is a new family: Shikaku, Cross Sums and Regions, grid puzzles with exactly one answer each.

## 0.510.0 — 2026-10-05 17:48 UTC
- Gunjin joins Party games: hidden-rank military chess for two, passed round one device with each side's pieces kept hidden, or played on two devices.

## 0.509.1 — 2026-10-05 17:48 UTC
- A board game pays at most 150, every result is rounded to 5, and none pays more than 200.

## 0.509.0 — 2026-10-05 17:48 UTC
- Puzzle points follow one ladder: about 50 for the smallest and easiest, around 100 for a standard solve, up to 150 for the hardest and 200 for the biggest levels.

## 0.508.1 — 2026-10-05 17:30 UTC
- Tobiishi's set-up no longer moves when a level's details take three lines, and a tap right after dragging a peg on a phone now counts.

## 0.508.0 — 2026-10-05 16:49 UTC
- Tobiishi joins the puzzles: peg solitaire with 81 named levels on nine boards, jumped by tap or drag.

## 0.507.1 — 2026-10-05 16:49 UTC
- A browser check of Meikyuu's page margin now swipes with a real touch, so the Meikyuu releases can deploy.

## 0.507.0 — 2026-10-05 16:12 UTC
- Every Meikyuu size shows how many of its 256 levels you have solved, and marks a size you have finished; every level stays open.

## 0.506.0 — 2026-10-05 16:12 UTC
- Big Meikyuu mazes are easy to get about with a finger: zoom out to leave page beside the board for scrolling, Move to pan, and two fingers to pan and pinch.

## 0.505.0 — 2026-10-05 16:12 UTC
- Meikyuu has Tall levels: portrait mazes in six sizes that fit a phone held upright and lie down on a wide screen.

## 0.504.0 — 2026-10-05 16:12 UTC
- Meikyuu has 256 levels in every size, ordered by a real difficulty score, and its easy levels are no longer too easy.

## 0.503.1 — 2026-10-02 21:38 UTC
- The agent documents now say every task starts with a ticket and how to write one, and AGENTS.md and the README open with the same list of procedures.

## 0.503.0 — 2026-10-02 21:23 UTC
- Meikyuu can be coloured: choose the frame, the paper and the maze from ready-made sets or your own, with combinations that always stay readable.

## 0.502.0 — 2026-10-02 21:23 UTC
- A game's wallpaper now fills the picture on iPhone and Safari instead of a tiny board in the corner, and a played game can be viewed full screen.

## 0.501.0 — 2026-10-02 21:00 UTC
- A game's front door offers Continue with a quiet New game when you have one going there, and the practice board has Resign.

## 0.500.0 — 2026-10-02 20:53 UTC
- Yacht's and Pachisi's dice are drawn and tumbled by Korokoro, landing on the face the game threw, like Tenka's.

## 0.499.1 — 2026-10-02 20:49 UTC
- The backgammon boards without a cube are drawn whole instead of cut off at the bottom, and the party pictures for the seven backgammon games are retaken.

## 0.499.0 — 2026-10-02 17:02 UTC
- Tenka's dice and territory cards are drawn by Korokoro and Toranpu: dice tumble onto the face the game threw, and each card shows its territory's outline, name and kind.

## 0.498.0 — 2026-10-02 16:29 UTC
- Meikyuu joins the Numbers puzzles: a thousand mazes in four sizes, drawn through with a finger or a mouse, kept half drawn until you finish.

## 0.497.0 — 2026-10-02 16:23 UTC
- Tenka is played on the classic world board: forty-two territories in six continents with the classic connections, and a Europe board of forty-nine areas; games kept on the old map end cleanly.

## 0.496.1 — 2026-10-02 16:18 UTC
- The six Numbers puzzles now play from the open-source Kazu package, with the same puzzles, checks and daily boards as before.

## 0.496.0 — 2026-10-02 11:00 UTC
- Resign is on every pass-and-play table: the player to move resigns after a question that names them, and the table ends showing who resigned.

## 0.495.1 — 2026-10-02 11:00 UTC
- The New game link on a puzzle moves beside Pause, so Kumimoji's board stays in view and the Number Place front door check no longer depends on leftover games.

## 0.495.0 — 2026-10-02 09:57 UTC
- Games in progress now offer the same controls everywhere: Continue with a clear New game beside it, and Resign or Give up asked for in the same place and words, from party tables to puzzles.

## 0.494.0 — 2026-10-02 08:51 UTC
- A Gomoji replay animates each word's letters in, quickly and subtly, and out again when you step back or scrub.

## 0.493.4 — 2026-10-02 08:51 UTC
- A finished puzzle's replay header shows the day it was played instead of [object Object].

## 0.493.3 — 2026-10-02 07:06 UTC
- A browser check that counted five Logic puzzles now counts the eight the shelf holds, so the regroup can deploy.

## 0.493.2 — 2026-10-02 06:34 UTC
- Gomoji and Kumimoji have new title pictures: large tiles spelling GO MO JI in white, yellow and green, and KUMI, MOJI and KUMI joined.

## 0.493.1 — 2026-10-02 06:34 UTC
- The set-up screen leaves less empty room under a short shelf of games on a phone.

## 0.493.0 — 2026-10-02 06:34 UTC
- The cube can be zoomed in and out on the solve and the replay: buttons, a pinch or Alt and the wheel, and it is remembered on your device.

## 0.492.0 — 2026-10-02 06:34 UTC
- Stepping through a cube replay now turns the layer on the cube and names the turn beside the move counter.

## 0.491.0 — 2026-10-02 06:34 UTC
- The games are regrouped into fourteen families of four to eight: Word games replaces Solo games, Mahjong Solitaire and the cube join Logic puzzles, Mexican Train joins Party games, and Dots and Boxes joins Small boards.

## 0.490.0 — 2026-10-02 02:41 UTC
- Backgammon and six relatives (Nackgammon, Long Gammon, Hypergammon, Backgammon race, Anti-backgammon, Tabula) join as Tables games, against the computer or on two devices, and Chibi's kept backgammon records now lead to them.

## 0.489.0 — 2026-10-02 02:41 UTC
- Dice games join Party games, and the Other shelf becomes Solo games: seven party games on one shelf, and the puzzles for one person under their own name.

## 0.488.0 — 2026-10-02 02:40 UTC
- Tricks and Colour cards become Table cards: Hearts, Spades, Euchre, Oh Hell, Cribbage, War and Hitotsu on one shelf.

## 0.487.0 — 2026-10-02 02:40 UTC
- Mahjong, Dominoes and the cube become one Tiles family: Mahjong Solitaire, Mexican Train and the cube share a shelf, a picture and a page.

## 0.486.1 — 2026-10-01 22:46 UTC
- The site moves to the newest Hitotsu, Narabe, Tane, Suido and Tsunagi packages, which now need Node 22 or later; every game plays exactly as before

## 0.486.0 — 2026-10-01 22:21 UTC
- Dice War joins the dice games: two to eight round one device, everybody rolls, the highest total scores, and a tie rolls again for all the points

## 0.485.0 — 2026-10-01 22:21 UTC
- War joins the card games: two piles, one press to turn the cards over, the higher card takes both, and a tie goes to war

## 0.484.3 — 2026-10-01 22:01 UTC
- Browser checks no longer fail at random when one check closes the sign-up door: each test server keeps the site's settings to itself

## 0.484.2 — 2026-10-01 21:27 UTC
- The site moves to the newest Kyuubu, Jarajara, Tenka and Kumimoji packages, every game playing exactly as before

## 0.484.1 — 2026-10-01 20:46 UTC
- A Suido level you have solved now shows on its set-up as you solved it, every pipe turned into place, instead of its starting pieces painted blue

## 0.484.0 — 2026-10-01 20:30 UTC
- Tsunagi goes up to 15×15: 128 levels each at 13×13, 14×14 and 15×15, on a third shelf of sizes, played with the zoom pad on a phone

## 0.483.1 — 2026-10-01 20:25 UTC
- The site moves to the newest Hitotsu, Narabe, Domino, Kotoba and Tsunagi packages, every game playing exactly as before

## 0.483.0 — 2026-10-01 19:27 UTC
- Suido has levels: 256 at every size from 5×5 to 14×14 and three long pipe boards, easy to hard, opening a block of sixteen at a time, with locked pieces, walls, edges that join and a single path from inlet to outlet among their twists

## 0.482.1 — 2026-10-01 18:49 UTC
- The Dice tab's die chooser draws every shape the same size and centred, and the row of dice to be thrown is called This roll and says how to change it

## 0.482.0 — 2026-10-01 17:48 UTC
- Mahjong's Hint finds the match of the tile you have chosen first, and a new Find switch lights every tile that matches the one you point at or choose, telling the ones you could take now from the held ones

## 0.481.2 — 2026-10-01 17:30 UTC
- Hidden Stones and Black and White move from Numbers to Logic puzzles, since neither has a number in it

## 0.481.1 — 2026-10-01 13:04 UTC
- Toranpu 2.13.2 and Tsunagi 1.1.0 under the site: Toranpu's realistic cards are drawn properly, and Tsunagi now draws and plays its boards on any page, with numbers or colours; every game here plays as before

## 0.481.0 — 2026-10-01 12:57 UTC
- Suido 水道, a pipe puzzle, joins the Logic puzzles: turn the pieces until the water from the pump reaches every drain and nothing leaks, on boards from 5×5 to 12×12, with a network version that uses every piece

## 0.480.6 — 2026-10-01 12:44 UTC
- Every member can be kept as a buddy now, the computer players and the kept records on the Honors roll too: the star is on their pages, in the lists and beside each name on Honors

## 0.480.5 — 2026-10-01 11:48 UTC
- The game packages under the site move to their latest releases, every game playing exactly as before: Jarajara 1.3.0, Kyuubu 1.6.0, Korokoro 1.14.0, Hitotsu 1.1.0, and the documentation releases of the rest

## 0.480.4 — 2026-10-01 10:41 UTC
- Toranpu 2.13.0 under the cards: its rules unchanged, and its new hand controls (turn a card over, part a hand, mark and spin a card), extras, realistic design and ready-to-play table now ship with the site

## 0.480.3 — 2026-10-01 10:28 UTC
- Mahjong now runs on its own open-source package, Jarajara 1.0.0, with every deal and table game exactly as before; the credit under the game says so

## 0.480.2 — 2026-10-01 06:33 UTC
- Tsunagi now runs on its own open-source package, Tsunagi 1.0.0, with every level and rule exactly as before; the credit under the game says so.

## 0.480.1 — 2026-10-01 05:06 UTC
- A card's letters and pips can no longer be highlighted by a drag or a long press, on a card table or anywhere a card is drawn.
- The card package the tables run on, Toranpu, is now 2.8.1: a hand closes back where it lay, and a pile keeps one size however messy it is.

## 0.480.0 — 2026-10-01 03:45 UTC
- Choose the back of the cards: the Itsutsu back, or a classic red, a classic blue or ink dots, picked at any card table and worn by every face-down card on the site, Solitaire's stock included.

## 0.479.0 — 2026-10-01 03:45 UTC
- Card games let you choose the felt: the same colour patches the boards offer sit beside every card table, Colour cards included, from your own board's wood to green, blue, red or black.

## 0.478.0 — 2026-10-01 03:33 UTC
- Card games can make a sound: the shuffle and the deal, a card drawn and a card played, from real recorded cards. Turn it on with Card sound at any card table, Colour cards included; it stays off until you do.

## 0.477.0 — 2026-10-01 03:09 UTC
- Tenka can be played on a map of Europe: thirty-seven territories in eleven regions, from Iceland to the Urals, chosen on the set-up

## 0.476.1 — 2026-10-01 02:38 UTC
- Two of Kumimoji's browser checks scroll to the table before tapping it, so a taller page no longer trips them

## 0.476.0 — 2026-10-01 02:21 UTC
- Games built on our open-source packages say so under the board and on their rules page, with the version this site runs: Narabe, Kyuubu, Kotoba, Toranpu, Domino and the rest

## 0.475.0 — 2026-10-01 02:01 UTC
- Show me how can now show each move on the cube itself: the layer to turn lit up, an arrow the way to drag it, and the move in words

## 0.474.1 — 2026-10-01 01:47 UTC
- Mexican Train now runs on Domino, our open-source dominoes package
- Gomoji's dictionaries and word rules now come from Kotoba, our open-source word-list package; every word and every daily puzzle is the same

## 0.474.0 — 2026-10-01 00:16 UTC
- The cube's corners are rounded like a real cube's plastic

## 0.473.3 — 2026-10-01 00:16 UTC
- Solitaire, FreeCell and Spider now run on Toranpu, our open-source card package; every deal, kept game and fastest time plays exactly as before

## 0.473.2 — 2026-09-30 22:57 UTC
- The dice page passes the site's width check again, with the roller's two columns side by side
- Development tools use the fixed versions of brace-expansion

## 0.473.1 — 2026-09-30 22:40 UTC
- The site runs on Next.js 16.3.8, which closes a security hole found in the framework this week

## 0.473.0 — 2026-09-30 22:38 UTC
- The dice roller knows the dice of 44 games and their exact odds, reads full dice notation (successes, explosions, rerolls, sums), and saves your rolls to a file

## 0.472.0 — 2026-09-30 22:37 UTC
- The cube follows your finger: drag a layer and it turns with you, let go early and it goes back; on a phone a drag on the cube never scrolls the page, and the cube is never drawn flat

## 0.471.3 — 2026-09-30 22:37 UTC
- Hitotsu's draw pile, the card in play and the colour to follow now sit in the middle of the table, with their words below them

## 0.471.2 — 2026-09-30 13:34 UTC
- Setting up a table for up to eight no longer leaves a tall empty gap under the players: only the seats in play are drawn
- The Cube's code now comes from npm like the other seven open-source packages

## 0.471.1 — 2026-09-30 13:00 UTC
- Browser checks that failed at random now set up their own tables and clean up after themselves, so a release is no longer held by chance.

## 0.471.0 — 2026-09-30 13:00 UTC
- A dice roller joins Games as a Dice tab: up to ten dice from a d4 to a d100, a d30 too, tapped to roll, with the exact odds of every throw, real dice sounds, a history and stats kept on your device.

## 0.470.1 — 2026-09-30 13:00 UTC
- The rules engine, the card games, Tenka, Kumimoji and the seeded random now come from their own open-source packages on npm; nothing about how they play has changed.

## 0.470.0 — 2026-09-30 13:00 UTC
- The Cube can show you how: a step-by-step solve for the 2×2 and 3×3 on the play page, and the layer-by-layer method taught in Learn with a practice cube for each stage.

## 0.469.0 — 2026-09-30 13:00 UTC
- The Cube arrives in a new Cubes family: a turning cube in 3D from 2×2 to 5×5, turned by drag, mouse wheel, touch or the cubers' notation.

## 0.468.0 — 2026-09-30 13:00 UTC
- Hitotsu 一つ arrives on a new Colour cards shelf: a colour-card game for two to eight (our own take on UNO), with Classic and Party modes, house rules, a computer for any seat, on one device or several.

## 0.467.2 — 2026-09-30 13:00 UTC
- The site's pages load lighter on the server: word lists now load in the browser only, and the shared server function is 34 MB, down from 38.

## 0.467.1 — 2026-09-30 10:40 UTC
- Plain English, second pass: the screens after a game ends, and the words built from a game's settings, read naturally; a check keeps retired words from coming back.

## 0.467.0 — 2026-09-30 10:40 UTC
- Every result carries a mark: a tick for a win or a solve, a cross for a loss or a give-up, a bar for a draw or an unfinished game; and a replay's move count stays on one line.

## 0.466.0 — 2026-09-30 10:40 UTC
- The home page's opening no longer repeats the header's buttons: it counts the whole catalogue, and the game families follow straight after.

## 0.465.1 — 2026-09-30 10:40 UTC
- Tenka's map: N. America opens again, every continent fills the view, the way from Alaska to Russia's Far East is drawn at both edges, and the sea routes round Greenland and into Europe are clear.

## 0.465.0 — 2026-09-30 10:40 UTC
- A buddy's page lists every game they have played, of every kind, and you can open each one to watch it or look back at it.

## 0.464.1 — 2026-09-30 10:40 UTC
- The old features-board table, unused since the board moved to Sumilabu, is removed from the database.

## 0.464.0 — 2026-09-30 10:40 UTC
- Race a chosen opponent: offer a puzzle race to a buddy by name; they are told in their inbox and find it on My games.

## 0.463.1 — 2026-09-30 10:40 UTC
- A race seat whose word runs out of guesses counts as given up at once, so the race settles then instead of two hours later.

## 0.463.0 — 2026-09-30 09:43 UTC
- Pachisi arrives in the Dice family: the race game of the cross and circle, with two dice, four pawns each, captures, blockades and safe squares, for two to four.

## 0.462.0 — 2026-09-30 09:43 UTC
- Yacht arrives in a new Dice family: five dice, three rolls and a score sheet of thirteen boxes, played alone, round one device or against the computer.

## 0.461.0 — 2026-09-30 08:38 UTC
- Oh Hell arrives on the Tricks shelf: three or four players bid exactly how many tricks they will take, the hands growing from one card to seven, and the dealer may never let the bids add up

## 0.460.1 — 2026-09-30 08:38 UTC
- The new Tricks shelf's page is checked for its width and shape like every other page, which had held back the four card games above from going out

## 0.460.0 — 2026-09-30 08:00 UTC
- Cribbage arrives on the Tricks shelf: lay two to the crib, peg fifteens, pairs and runs as the cards go down, and every hand and crib is counted for you, to 121 or 61

## 0.459.0 — 2026-09-30 08:00 UTC
- Euchre arrives on the Tricks shelf: four players in two partnerships make trumps from the turned card, the jacks are the highest trumps, and the dealer must name trumps if everyone passes

## 0.458.0 — 2026-09-30 08:00 UTC
- Gin Rummy arrives in the Cards family: draw, throw and knock against the computer or a friend on one device, with your melds found and your deadwood counted for you

## 0.457.0 — 2026-09-30 08:00 UTC
- Spades arrives with a new Tricks shelf beside Cards: four players in two partnerships bid their tricks and play them out, with a computer in any empty seat, and Hearts moves to Tricks with it

## 0.456.0 — 2026-09-30 07:27 UTC
- Completed on My games can be narrowed to one family or one game, from two controls at the top of the list; the choice stays in the address, and a chip says what the list is narrowed to and takes it off.

## 0.455.0 — 2026-09-30 07:06 UTC
- Gomoji Sakasa 逆さ: Gomoji played backwards, where every row must be filled without ever typing the hidden word, chosen on Gomoji's set-up in every language, with a Sakasa of the day at every length.

## 0.454.0 — 2026-09-30 07:06 UTC
- Gomoji Nige 逃げ: a word that dodges every guess until your guesses leave it nowhere to hide, chosen on Gomoji's set-up in every language, with a Nige of the day at every length.

## 0.453.0 — 2026-09-30 06:47 UTC
- Completed on My games is one list of everything you have finished, newest first: games, tables, card and party games passed round one screen and puzzles side by side, so nothing is buried under another section.

## 0.452.0 — 2026-09-30 06:29 UTC
- Games play offline: a practice board, a pass-and-play table, a card or party game or a puzzle opened once loads again with no connection, a new puzzle can be started offline at any size, and one finished offline is handed in once you are back online. The games list marks each game Ready offline and can keep every game at once, and every page says when you are offline.

## 0.451.1 — 2026-09-30 06:09 UTC
- The browser checks measure the page a game kept on one screen opens to, so the History tab's release can reach the site.

## 0.451.0 — 2026-09-30 05:29 UTC
- My games has a History tab with every game you have played, of every kind: games against people and computers, card and party games passed round one screen (filed as you play them, and sent up later when you played offline), tables on several devices and puzzles. Each opens to carry on with it, or to look back at how it ended, on any of your devices.

## 0.450.1 — 2026-09-30 05:11 UTC
- The game record leaves out games played by test members, unless the operator has Test Mode on.

## 0.450.0 — 2026-09-30 04:51 UTC
- Touching a release's date on the What's new page writes out the day and time it was released, in your own time zone

## 0.449.1 — 2026-09-30 04:50 UTC
- A browser test no longer leaves Gomoji drawn as Tiles for the tests after it, which had held back the FreeCell and Spider release.

## 0.449.0 — 2026-09-30 03:59 UTC
- Spider arrives in the Cards family: two decks in ten columns, played with one, two or four suits, making eight runs from King down to Ace, and every deal one that can be won.

## 0.448.0 — 2026-09-30 03:59 UTC
- FreeCell arrives in the Cards family: every card face up in eight columns, with four, three or two free cells to work with, and every deal one that can be won.

## 0.447.0 — 2026-09-30 03:48 UTC
- Itsutsu can live on a phone's home screen like an app: it opens full screen on the games list with its own icon and launch screen, and the games list shows how to add it, with the phone's own steps.

## 0.446.0 — 2026-09-30 03:36 UTC
- Mexican Train can be played on several devices: seat buddies, anyone with the link or the computer, and each player lays from their own phone or computer, seeing only their own tiles.

## 0.445.0 — 2026-09-30 03:36 UTC
- Tenka can be played on several devices: choose Several devices at its set-up, seat a buddy or anyone with the link, and each player takes their turns on their own phone or computer, seeing their own cards.

## 0.444.0 — 2026-09-30 03:12 UTC
- Gomoji, Tsunagi, Kumimoji and Koushi can be chosen on the New game screen, under Other, beside every other game and puzzle.

## 0.443.4 — 2026-09-30 03:12 UTC
- Test members are left out of the players list, here now, every game's ladder and standings, the champions and the puzzles' fastest tables, unless the operator has Test Mode on.
- A Japanese Kumimoji table on several devices is held by tests, starting and playing like an English one.

## 0.443.3 — 2026-09-30 01:58 UTC
- Kumimoji's try-it on the front door lists the word a blank wild makes, as the letter it was read as

## 0.443.2 — 2026-09-30 01:39 UTC
- While a game is played, My games and Report a problem stay in the bar, so a game left half way can be found and a problem met in play reported

## 0.443.1 — 2026-09-30 01:05 UTC
- Tsunagi bridges: the line going down passes under the bridge

## 0.443.0 — 2026-09-30 01:05 UTC
- While a game is played the site steps back: the sections, New game, your figures, a table's title and the footer hide, and come back for set-up and the finished table

## 0.442.3 — 2026-09-30 01:05 UTC
- Kumimoji tables side by side start level, and an empty hand says it has no tiles

## 0.442.2 — 2026-09-30 01:05 UTC
- Kumimoji at a table: one trade a turn

## 0.442.1 — 2026-09-30 01:04 UTC
- Kumimoji: a wild laid without a letter reads as whichever letter makes the word, so D, a blank wild, O, N, E is DRONE rather than refused

## 0.442.0 — 2026-09-29 15:32 UTC
- Every finished game now offers its wallpaper, for a desk or a phone: puzzles, card games, Solitaire, Mahjong and the tables, not only the board games.

## 0.441.1 — 2026-09-29 15:32 UTC
- Just the board no longer scrolls on a desk for any game: the board fits the window's height and its controls sit beside it.

## 0.441.0 — 2026-09-29 15:32 UTC
- Winning is marked on the board: it flashes once, then a card over the board says you won, with your time, the XP and the next step, in the puzzles, card games, Solitaire, Mexican Train, Tenka and the other tables.

## 0.440.1 — 2026-09-29 15:32 UTC
- In the players tables, Play and ⋯ no longer take a column: they float over the end of a row when you hover it with a mouse or tap it on a phone, so every figure shows whole.

## 0.440.0 — 2026-09-29 15:32 UTC
- Wide mode on a desk: Tenka's map takes the page's width once play starts, and the colour picker shrinks to a small control beside whose turn it is.

## 0.439.2 — 2026-09-29 15:32 UTC
- A board opened on its own (⤢) now fits a desk's window with nothing to scroll, a finished puzzle included.

## 0.439.1 — 2026-09-29 15:32 UTC
- The puzzles' middle board size is called Standard, not Usual.

## 0.439.0 — 2026-09-29 10:29 UTC
- Five family card games round one device: Hearts, Big Two, President, Go Fish and Crazy Eights, with a computer in any seat

## 0.438.1 — 2026-09-29 10:18 UTC
- The piece colour buttons are big enough for a finger on a phone

## 0.438.0 — 2026-09-29 10:04 UTC
- Choose the colour of your own pieces, Deep Red, Blue, Green, Plum and more, at set-up or on your first move, and change it whenever you like

## 0.437.0 — 2026-09-29 09:51 UTC
- Mexican Train: dominoes for two to eight round one device, with computer players in any seat

## 0.436.0 — 2026-09-29 09:51 UTC
- Solitaire: classic Klondike on our own cards, draw one or three, every card draggable, winnable deals by default

## 0.435.0 — 2026-09-29 09:51 UTC
- Mahjong Solitaire 牌合わせ: clear the tiles in matching pairs from four layouts, alone or taking turns with up to three others

## 0.434.0 — 2026-09-29 09:51 UTC
- Buttons, labels and titles across the site say things the way you would expect: Leaderboard, Game history, Objective, Practice board, Online now

## 0.433.2 — 2026-09-29 09:32 UTC
- The site's largest server function is 4 MB smaller: the header no longer carries a whole validation library nine times, and the word lists a browser fetches stay out of the server

## 0.433.1 — 2026-09-29 08:46 UTC
- The browser checks that held 0.433.0 now scroll Picture logic's rows into view before dragging, and accept each Gomoji mode's number of guesses

## 0.433.0 — 2026-09-29 08:25 UTC
- Pair Go, Kumimoji, Superghost and Mancala can be played on several devices, with a Go program or a Kumimoji computer in a seat

## 0.432.0 — 2026-09-29 08:25 UTC
- Gomoji is one game: choose English, French, German or Japanese, and the pop-culture word list, on its set-up

## 0.431.0 — 2026-09-29 08:25 UTC
- Every game and puzzle offers Just the board: the board and its few controls, nothing else

## 0.430.0 — 2026-09-29 08:25 UTC
- On a wide screen every board can be drawn Regular, Large or Full, and the choice is remembered for that kind of screen

## 0.429.0 — 2026-09-29 08:25 UTC
- Tenka 天下: take the world a territory at a time, for two to six round one phone or tablet

## 0.428.0 — 2026-09-29 08:25 UTC
- Picture logic 絵解き: shade the squares the clues ask for and a picture appears, from 5×5 to 20×20, every puzzle with one answer

## 0.427.0 — 2026-09-29 07:34 UTC
- Dots and Boxes, Chinese Checkers, Halma and Block Five can be played on several devices: invite buddies or send a link to each seat

## 0.426.4 — 2026-09-29 07:34 UTC
- On a phone the account menu sits at the top right beside the logo, and New game shares the row with the tabs

## 0.426.3 — 2026-09-29 07:34 UTC
- Gomoji gives every word length the same number of rows at each level, and Futago on a phone is one board whose letters fit their squares

## 0.426.2 — 2026-09-29 07:34 UTC
- Buttons, labels and the pieces you play with no longer turn blue when you drag across them or press Select All; words you might copy still can be

## 0.426.1 — 2026-09-29 07:34 UTC
- Bridges' Check, Show and Hint are tested the way a reader uses them, by laying a bridge

## 0.426.0 — 2026-09-29 07:00 UTC
- Mancala 種まき for two, by Kalah or Oware rules, round one device

## 0.425.0 — 2026-09-29 07:00 UTC
- Bridges 橋, a new logic puzzle: join numbered islands with bridges, in a new family, Logic puzzles 理詰め

## 0.424.2 — 2026-09-29 07:00 UTC
- Tsunagi's marble numbers fit inside their marbles on every board, 4x4 to 12x12

## 0.424.1 — 2026-09-29 07:00 UTC
- In dark mode, tiles, puzzle paper and board coordinates read again: letters on white were drawn in the dark theme's pale ink

## 0.424.0 — 2026-09-29 06:22 UTC
- Superghost 幽霊 for two to eight, in English or Japanese: add a letter to either end, never finish a word, challenge a bluff

## 0.423.1 — 2026-09-29 05:41 UTC
- Dots and Boxes reaches the site: a set-up check looked for it where only board games are offered

## 0.423.0 — 2026-09-29 05:30 UTC
- Dots and Boxes 陣取り for two to six, round one device: close a box to claim it and draw again

## 0.422.1 — 2026-09-29 05:20 UTC
- A puzzle can be kept once on each clock, the old key without the clock removed

## 0.422.0 — 2026-09-29 05:20 UTC
- Block Five for four 四人積み: a corner each, twenty-one pieces each, touching your own only corner to corner, round one device

## 0.421.1 — 2026-09-29 05:00 UTC
- The suite's own build reads the games list fresh, as the live site's hour-long cache must not be tested; the untimed fastest times lead to untimed solves only

## 0.421.0 — 2026-09-29 04:42 UTC
- Gomoji Yotsugo 四つ子: four hidden words at once, every guess marked against all four

## 0.420.1 — 2026-09-29 04:42 UTC
- Reading the games list or the front page without an account no longer wakes the database, which costs less to run

## 0.420.0 — 2026-09-29 04:42 UTC
- A countdown on every puzzle: no clock, Tortoise 亀 5:00, Fox 狐 3:00 or Rabbit 兎 1:00, each with its own fastest table

## 0.419.0 — 2026-09-29 04:42 UTC
- Halma for two or four players, passed round one device, each racing to the far corner

## 0.418.2 — 2026-09-29 04:18 UTC
- A kept puzzle's old database key, replaced when Kumimoji's Diagonals arrived, is removed

## 0.418.1 — 2026-09-29 04:18 UTC
- Signing up and the join page ask for the site's settings once in ten minutes instead of every time, which costs less to run

## 0.418.0 — 2026-09-29 04:17 UTC
- Pair Go ペア碁: two teams of two take turns at Go on one device, no talking

## 0.417.1 — 2026-09-29 02:37 UTC
- A Full or Double Kumimoji is made in about a second; one could take minutes on 'Making your puzzle…'

## 0.417.0 — 2026-09-29 02:16 UTC
- Kumimoji's Diagonals: a set-up choice where words also run corner to corner, three letters and up

## 0.416.0 — 2026-09-29 01:34 UTC
- Kumimoji: six or more players choose the Double set's 288 tiles, marked recommended

## 0.415.0 — 2026-09-29 01:34 UTC
- Kumimoji pass and play: any seat can be a computer, playing its turn in your browser

## 0.414.0 — 2026-09-29 01:34 UTC
- Kumimoji pass and play: players join and leave between turns, and a leaver's tiles go back in the bag

## 0.413.0 — 2026-09-29 01:06 UTC
- Party games 団欒: a shelf of the games a group plays round one device, starting with Chinese Checkers and Kumimoji

## 0.412.0 — 2026-09-29 01:06 UTC
- Chinese Checkers for two, three, four or six players, passed round one phone or tablet

## 0.411.0 — 2026-09-29 01:06 UTC
- Kumimoji's page shows it being played, lets you try a hand right there, and its rules count every English and Japanese tile

## 0.410.0 — 2026-09-29 00:45 UTC
- Kumimoji pass and play: two to eight players round one device, every table face up, a last turn for everyone once somebody goes out

## 0.409.1 — 2026-09-29 00:21 UTC
- Kumimoji's settings reach the site: its saved-game index is given the name the database check expects

## 0.409.0 — 2026-09-29 00:11 UTC
- Kumimoji's table zooms out much further, to see a big crossword whole

## 0.408.0 — 2026-09-29 00:11 UTC
- The move-and-zoom arrows on Kumimoji's table and Tsunagi's big boards stay out of sight until you ask for them

## 0.407.0 — 2026-09-29 00:11 UTC
- A wallpaper of the Kumimoji crosswords you have built, to download for a desktop or a phone

## 0.406.0 — 2026-09-29 00:11 UTC
- Kumimoji's Turn turns the table a quarter at a time, and every tile stays upright

## 0.405.0 — 2026-09-29 00:11 UTC
- Kumimoji's Help, chosen before the game, arranges your hand into a word, a different one each press

## 0.404.0 — 2026-09-29 00:11 UTC
- Tap a Kumimoji tile on the table twice and it goes straight back to your hand

## 0.403.0 — 2026-09-29 00:11 UTC
- Kumimoji's Sort puts your hand in order, A to Z or あいうえお, and the / key does the same

## 0.402.0 — 2026-09-29 00:11 UTC
- Kumimoji's wild tiles, the 五 of the logo over its five stones: plenty at Easy, fewer at Medium, none at Hard

## 0.401.0 — 2026-09-29 00:11 UTC
- Kumimoji in Japanese: 144 hiragana tiles, each playing as its voiced and small forms, and every word from JMdict

## 0.400.0 — 2026-09-29 00:10 UTC
- Kumimoji plays Short, Medium or Full games, and in English a Double set of 288 tiles

## 0.399.1 — 2026-09-28 22:56 UTC
- Gomoji's word lists load only when a puzzle needs them, one copy each, so the site's server code is smaller.

## 0.399.0 — 2026-09-27 02:44 UTC
- Tsunagi's set-up shows the chosen level's own board as you pick it from the block below, and Start plays that level.

## 0.398.1 — 2026-09-27 02:24 UTC
- A puzzle's header keeps its width while you play, so the board never jumps under your finger when the attempts or the clock tick over.

## 0.398.0 — 2026-09-27 01:50 UTC
- Tsunagi at 12×12: 128 levels with every lesson but wrap, four more colours to sixteen, and the board sizes shown four to a page.

## 0.397.0 — 2026-09-27 00:19 UTC
- Tsunagi has Allow cheating at set-up and a Cheat button that draws one line for you; a cheated solve counts but earns no points and stays off the fastest tables.

## 0.396.0 — 2026-09-27 00:19 UTC
- Tsunagi's explosions can be softened or switched off at set-up; a solve made that way counts but earns no points, and with them off it opens no new block.

## 0.395.0 — 2026-09-26 23:43 UTC
- Tsunagi has a stroke limit and sparse boards of few, long lines, two more lessons up the ladder.

## 0.394.0 — 2026-09-26 23:14 UTC
- Tsunagi has hexagon boards: six neighbours a cell, a later lesson at 5×5, 7×7 and 9×9.

## 0.393.0 — 2026-09-26 22:48 UTC
- Tsunagi has explosions: every so many strokes a drawn line breaks, the fifth lesson up the ladder.

## 0.392.2 — 2026-09-26 22:33 UTC
- Tsunagi's locked level numbers are readable on every board colour.

## 0.392.1 — 2026-09-26 22:14 UTC
- A Tsunagi solve's page shows its board: the marbles as dealt while its answer is kept back, and its lines once you have solved that level.

## 0.392.0 — 2026-09-26 22:14 UTC
- Tsunagi at 10×10 and 11×11, with buttons to zoom, move and fit the board, and the wheel zooming it.

## 0.391.3 — 2026-09-26 21:40 UTC
- The checks give Tsunagi's level proofs the time they need on the build machines.

## 0.391.2 — 2026-09-26 21:37 UTC
- The checks give Tsunagi's level proofs the time they need on the build machines.

## 0.391.1 — 2026-09-26 21:30 UTC
- Tsunagi's 9×9 levels with walls keep their solves again: since 0.388.0 thirteen of them were refused as too long.

## 0.391.0 — 2026-09-26 21:17 UTC
- Tsunagi has wrap-around boards: a line leaving one edge comes back on the other, the fourth lesson up the ladder.

## 0.390.0 — 2026-09-26 21:17 UTC
- Tsunagi has waypoints: a ring its colour's line must pass through, the third lesson up the ladder.

## 0.389.0 — 2026-09-26 20:48 UTC
- Every Tsunagi level shows its difficulty and its challenges in a row of chips, and the board of levels marks each block's new lesson and its test.

## 0.388.0 — 2026-09-26 20:48 UTC
- Tsunagi has walls and blocked cells, the next lesson up the ladder.

## 0.387.0 — 2026-09-26 20:48 UTC
- Tsunagi has bridges: a cell where one line crosses another, taught at a block's 15th level and tested at its 16th.

## 0.386.0 — 2026-09-26 20:08 UTC
- Tsunagi has 256 levels at each size (192 at 4×4), in blocks of 16, ranked easiest to hardest by a measured difficulty; every solve stays on the board it was played on.

## 0.385.3 — 2026-09-26 19:51 UTC
- Admin's members list keeps each member's buttons in their row on every width.

## 0.385.2 — 2026-09-26 19:42 UTC
- My games: each row's main button is Your move or Open, and Resign is in a small menu, never one tap away.
- Admin's Access and Members pages fit a phone.
- A game's full-screen review shows only the board and its scrubber, centred.

## 0.385.1 — 2026-09-26 19:24 UTC
- Tsunagi's next level is always the lowest one you have not finished, and it says so.
- A player's page keeps its tab when the Include worldwide box is pressed.

## 0.385.0 — 2026-09-26 19:24 UTC
- Tsunagi has a Check button that flashes every pair not yet joined.

## 0.384.0 — 2026-09-26 19:24 UTC
- Tsunagi: a solved level opens on its finished board, Restart plays it again, and your attempts at each level are counted.

## 0.383.2 — 2026-09-26 19:06 UTC
- My games' rows keep their Resign question inside the card on every page width.

## 0.383.1 — 2026-09-26 18:56 UTC
- Admin's tabs have short, plain names: Access, Settings, Members, Bots, Tickets, Reports, Log.
- Open seats on a phone: a game's name and its time limit no longer overlap.
- My games on a phone: the Resign question wraps inside its card.

## 0.383.0 — 2026-09-26 18:56 UTC
- Every tab has an address of its own: /admin/settings, /me/profile, /players/bots, /play/completed, /games/list, a player's /goldtoken.

## 0.382.0 — 2026-09-26 18:56 UTC
- A master switch for game emails on Admin's settings, off by default and locked off wherever email is not set up.

## 0.381.1 — 2026-09-26 11:29 UTC
- Tsunagi's page names every board it offers, up to 9×9.
- Tsunagi's board sizes never run off the page: they wrap under the board of levels where there is no room beside it.
- The email a finished game will send says who won and why, how long it took, and links to the final position and a rematch.

## 0.381.0 — 2026-09-26 11:29 UTC
- Choose what Itsutsu emails you about, one kind at a time, in Settings and when you join.

## 0.380.0 — 2026-09-26 11:29 UTC
- Every email from Itsutsu says how to stop getting it: one press, no sign-in, and your mail program's own Unsubscribe works too.

## 0.379.0 — 2026-09-26 11:29 UTC
- Pop Gomoji: find a hidden pop-culture word of three to seven letters, with its category as the clue.

## 0.378.0 — 2026-09-26 11:29 UTC
- Tsunagi fills every line with marbles of its colour, so a finished board is a board of marbles; turn it off with Lines.

## 0.377.0 — 2026-09-26 10:36 UTC
- Every player's name looks the same in every list: name, flag, badge and level, on Buddies and the ladder too.

## 0.376.1 — 2026-09-26 10:31 UTC
- A puzzle's set-up screen leads with Resume when you have one of it going, as its own page does.
- Kumimoji's picture shows its ruled light-brown board.
- Every board-colour picker lists your own gold board first.

## 0.376.0 — 2026-09-26 10:31 UTC
- Kumimoji has buttons beside Fit to move and zoom the table.

## 0.375.0 — 2026-09-26 10:31 UTC
- Kumimoji's table is a Reversi board to its edges, with Gomoku as a choice.

## 0.374.1 — 2026-09-26 10:17 UTC
- The Families tab remembers which families you opened and which you closed.
- A puzzle's set-up keeps the board, level and options chosen when the page is reloaded.
- Hidden Stones and Black and White draw the site's real stones, not flat circles.
- Tsunagi's board of levels is ruled on all four sides.

## 0.374.0 — 2026-09-26 10:17 UTC
- Hidden Stones has Lines beside Hint: a line from every stone along its row and column, so the cells it rules out show at a glance.

## 0.373.0 — 2026-09-26 10:17 UTC
- Hidden Stones comes in a 4×4 for beginners and a 12×12 for a long evening.

## 0.372.0 — 2026-09-26 10:17 UTC
- Koushi: six words woven into a lattice with their letters scrambled; swap two at a time to put every word right before the swaps run out.

## 0.371.0 — 2026-09-26 10:17 UTC
- Gomoji Futago: two hidden words at once, every guess going to both boards, in every Gomoji language and with its own daily pair.

## 0.370.1 — 2026-09-26 09:34 UTC
- A game's Fastest solves panel fits its narrow desktop column: names stay on one line and nothing runs off the edge.

## 0.370.0 — 2026-09-26 09:34 UTC
- This week's points open exactly that week's games and solves, with a chip saying which week.

## 0.369.1 — 2026-09-26 09:25 UTC
- Gomoji's picture spells GOMOJI on every row, going green a row at a time.

## 0.369.0 — 2026-09-26 09:25 UTC
- Every table that shows a player's XP now shows their IP beside it: the members list, the ladders, each game's standings, the bots, the champions, open seats and the level rungs.

## 0.368.1 — 2026-09-26 09:14 UTC
- Players and XP: 'Include worldwide' is one checkbox instead of a second row of tabs, and computer players are called bots.
- The Players tabs read Champs, Bots and Honors, short enough for a phone.
- Every tab shows the pointer on hover.
- A finished Kumimoji keeps showing where each tile stands.
- Times on the daily-word and Tsunagi tables open the solve they came from.

## 0.368.0 — 2026-09-26 09:14 UTC
- A Gomoji word a day at every length, with a Today's button for each on the game's page, and a page of past days' words by week and month that can be searched.

## 0.367.0 — 2026-09-26 09:14 UTC
- Gomoji 6: six-letter words in English, French and German.

## 0.366.0 — 2026-09-26 09:14 UTC
- Every puzzle's fastest solves are a proper table: rank, player, time, guesses for a word, points, and a Replay.

## 0.365.0 — 2026-09-26 09:13 UTC
- Played games and puzzles can be opened from everywhere they are counted, and a finished puzzle replays from its first step to its answer, with a scrubber and a window of its own.

## 0.364.2 — 2026-09-26 08:31 UTC
- Gomoji's keyboard shows a small count on a letter the guesses prove is in the word more than once

## 0.364.1 — 2026-09-26 08:31 UTC
- IP won shows in both feeds, a day at a time, and beside XP on the XP board

## 0.364.0 — 2026-09-26 08:31 UTC
- A new word game, Kumimoji 組文字: build your own crossword from a hand of letter tiles, drawing more until the bag is empty

## 0.363.0 — 2026-09-26 08:31 UTC
- A new puzzle, Tsunagi 繋ぎ: join each pair of marbles with a line and fill the board, a hundred levels at each size from 4x4 to 9x9

## 0.362.2 — 2026-09-26 07:59 UTC
- My games has three tabs: puzzles in progress are under Going and finished ones under Completed, beside the games
- The Games tabs read Families, Cards, List, Learning and Famous, the kind filter says Puzzles, and About's tabs are one word each
- Obstacle Five's and Hot Drop's rules say what the game does: a stone counts only for its own colour

## 0.362.1 — 2026-09-26 07:59 UTC
- The strip under the menu shows your IP beside your XP

## 0.362.0 — 2026-09-26 07:59 UTC
- Every leaderboard shows all time, this month and this week side by side, three columns on a wide screen

## 0.361.0 — 2026-09-26 07:22 UTC
- Gomoji at Easy offers a Head start: as many letters as the word is long are greyed out on the keyboard before the first guess

## 0.360.0 — 2026-09-26 07:14 UTC
- A new game, Rockfall 落石五目: five in a row on an open board until twenty rocks and two hotspots fall after the eighth stone

## 0.359.0 — 2026-09-26 07:14 UTC
- A new game, Scattered Rocks 乱石五目: five in a row around twelve rocks and two hotspots laid before the first move

## 0.358.1 — 2026-09-26 06:46 UTC
- In Gomoji, a letter typed where an earlier guess already found it green shows green straight away

## 0.358.0 — 2026-09-26 06:26 UTC
- A live board shows the other player's move within about three seconds while they are on the site, and the operator can change both of a board's intervals on the site panel

## 0.357.6 — 2026-09-26 06:16 UTC
- A page view no longer asks the server who is signed in a second time, except for a browser from before accounts, which is made a member

## 0.357.5 — 2026-09-26 06:08 UTC
- A Gomoji solved on the seventh guess or later, or lost, is kept and paid again; since 25 September those were refused with 'Not a grid of that size'

## 0.357.4 — 2026-09-26 06:02 UTC
- The header's game counts come with the page instead of a second request on every page view
- A player from before accounts is made a member on their next visit again, which 0.357.3 had stopped

## 0.357.3 — 2026-09-26 05:37 UTC
- A page view no longer asks the server again for the sign-in it has just drawn, one call fewer on every page

## 0.357.2 — 2026-09-26 05:31 UTC
- The puzzles' pictures on the games pages show the board alone, with no letters or numbers round it, like the games' pictures

## 0.357.1 — 2026-09-26 05:21 UTC
- Links no longer prefetch every page in the header and footer on each page view, which cut sixty-odd server requests from every visit
- The browser suite that gates each deploy runs against a production build, about two minutes faster

## 0.357.0 — 2026-09-26 05:20 UTC
- The game wallpaper window carries the Itsutsu logo and a title, shows the picture in the middle with its choices under it, and can show the opening moves

## 0.356.3 — 2026-09-26 05:13 UTC
- Gomoji's board letters and on-screen keys can no longer be selected as text

## 0.356.2 — 2026-09-26 05:07 UTC
- Gomoji's French and German words come from real dictionaries, so names and English words like RUDD are never the answer and cannot be guessed
- Gomoji's English and Kana answers leave out slurs, insults and English written in katakana

## 0.356.1 — 2026-09-26 04:47 UTC
- The retired test-player column is dropped from the database

## 0.356.0 — 2026-09-26 04:47 UTC
- The Everyone feed tells the site's news: each day's new games, a game's first player, a new first place, a top computer player beaten, first wins and losses, and new best times, naming only players 18 or over

## 0.355.1 — 2026-09-26 04:36 UTC
- The board preview on every set-up screen is the full width of a phone
- Member.isTest stays one more release, read by nothing, so the deploy can drop it safely next time

## 0.355.0 — 2026-09-26 04:36 UTC
- A player's page shows the IP they have won and their place on the site's board, all time and this month

## 0.354.1 — 2026-09-26 04:16 UTC
- The Gomoji games' pictures show the board as it is drawn now

## 0.354.0 — 2026-09-26 04:11 UTC
- A Gomoji's set-up Options choose Reversi, Gomoku or Tiles; the preview shows that style in the chosen colour, and the game opens in both

## 0.353.3 — 2026-09-26 04:11 UTC
- Gomoji's play area border stands round the tiles in Tiles style, centred, instead of starting at the board's left edge
- Simulated test players are a kind of member with their own badge, rather than a separate flag

## 0.353.2 — 2026-09-26 03:56 UTC
- The learning shelf's cards show the picture of the game each guide is about, as the cards on Games do

## 0.353.1 — 2026-09-26 03:49 UTC
- The game as one picture carries the Itsutsu logo on its title bar instead of words typed in a font

## 0.353.0 — 2026-09-26 03:49 UTC
- Every puzzle board has row numbers and column letters down its sides, as a game's board does

## 0.352.2 — 2026-09-26 03:49 UTC
- On a set-up screen the Play buttons sit at the top right, not low down beside the options

## 0.352.1 — 2026-09-26 03:49 UTC
- Gomoji's Reversi and Tiles styles keep the board colour inside a dark play-area border

## 0.352.0 — 2026-09-26 03:49 UTC
- Gomoji boards take a board colour like Gomoku and Reversi, with dark corner spots on the start and end rows and a dark border round the play area

## 0.351.0 — 2026-09-26 03:36 UTC
- Admin can see a year of 1000 simulated players' XP and IP, and a Test mode keeps simulated members out of every list unless it is switched on.

## 0.350.3 — 2026-09-26 03:13 UTC
- A finished puzzle offers the way back: its own page and its family, beside Another.

## 0.350.2 — 2026-09-26 03:13 UTC
- Play on a game's page leads to its set-up, and Start begins the game, one size on every set-up screen.

## 0.350.1 — 2026-09-26 03:13 UTC
- Every page under a game starts its trail with Games, so the way back to the catalogue is never lost.

## 0.350.0 — 2026-09-26 03:12 UTC
- Puzzle set-up screens show the live preview board, and Gomoji's board colours under it.

## 0.349.1 — 2026-09-26 03:12 UTC
- Board colour choices are small squares of the board, and every colour or picture choice shows a pointer.

## 0.349.0 — 2026-09-26 03:11 UTC
- A board shown on its own carries a small Itsutsu header saying what it is, the game, and where it was played or recorded.

## 0.348.2 — 2026-09-26 02:49 UTC
- Every Gomoji time says how many guesses it took: 3/6 guesses.

## 0.348.1 — 2026-09-26 02:44 UTC
- A board's corner button no longer confuses the check that boards are drawn A1 at the bottom left.

## 0.348.0 — 2026-09-26 02:27 UTC
- An IP leaderboard on every game's page, every family's, and the whole site's at /points.

## 0.347.0 — 2026-09-26 02:27 UTC
- Every finished game now pays IP, Itsutsu Points: a score for results only, shown on each game in My games.

## 0.346.0 — 2026-09-26 02:27 UTC
- The game as one picture has a title bar, comes in landscape and phone shapes, and ends on its last move.

## 0.345.0 — 2026-09-26 02:27 UTC
- Any board opens on its own: the button in the corner of a board's box makes the board, its scrubber and its controls a full-screen view.

## 0.344.3 — 2026-09-26 01:47 UTC
- Admin's site settings are one condensed control panel: access, notices and modes, a row each.

## 0.344.2 — 2026-09-26 01:45 UTC
- The simple champions table shows each leader's level, as every table of players does.
- The computer ladder is measured again for Chinese checkers, domino five and drop four.

## 0.344.1 — 2026-09-26 01:33 UTC
- Every choice of what a page shows is drawn as tabs, from who is listed to how a record is written.
- The computer ladder is measured again for block five and checkers.
- Written up for later: the games vint.ee has that we lack, and a plan for eleven more languages.

## 0.344.0 — 2026-09-25 17:49 UTC
- Champions open as a simple table, a line a game: game, leader, rating and XP, with the full table one press away.

## 0.343.0 — 2026-09-25 17:43 UTC
- Draughts games download as PDN, and a capture is written with a colon, the whole jump shown.

## 0.342.2 — 2026-09-25 17:21 UTC
- The record's filters sit on one row, the player search included.
- A game with one move says 1 move, not 1 moves.

## 0.342.1 — 2026-09-25 17:17 UTC
- Play from move N sits under Advanced at the foot of a finished game, and its set-up screen shows the position it starts from.

## 0.342.0 — 2026-09-25 17:17 UTC
- Hex Five: five in a row on a hexagon of hexagons, at four sizes.

## 0.341.0 — 2026-09-25 16:57 UTC
- Star a finished game and it stays at the top of My games' Completed tab.

## 0.340.1 — 2026-09-25 16:47 UTC
- Deploys reach the site sooner: the browser tests are shared out by how long each takes.

## 0.340.0 — 2026-09-25 16:39 UTC
- Reversi boards are green felt, and a row of colour patches under the board picks green, blue, red, black or your own wood.

## 0.339.1 — 2026-09-25 16:34 UTC
- A finished game remembers Show move numbers after a refresh.
- A finished game's moves can be written in each format the live record offers: Itsutsu, IYT or GT style.
- A finished game's moves fold away, and stay folded on the next game.

## 0.339.0 — 2026-09-25 16:21 UTC
- Gomoji in French and German: Gomoji Mot and Gomoji Wort, with AZERTY and QWERTZ keys.

## 0.338.1 — 2026-09-25 16:21 UTC
- Gomoji's clock starts at the first letter you type, on the keys or a keyboard.

## 0.338.0 — 2026-09-25 15:58 UTC
- Gomoji boards are at least eight rows tall, easy uses every row as a guess, medium gets one more guess, and Strict is a choice at every level.

## 0.337.2 — 2026-09-25 15:55 UTC
- About describes Just the board as the modal it now is.

## 0.337.1 — 2026-09-25 15:43 UTC
- The Numbers and Other family pictures draw their digits and letters in their squares on an iPhone.

## 0.337.0 — 2026-09-25 15:43 UTC
- Just the board is a modal: the board alone over the page, a finished game's scrubber under it, and Esc or Close to leave.

## 0.336.2 — 2026-09-25 15:40 UTC
- A replay's buttons stay on one line: arrows to step, Play in words.

## 0.336.1 — 2026-09-25 15:17 UTC
- Gomoji's disc style and the site's own labels say Reversi, not Othello.

## 0.336.0 — 2026-09-25 15:01 UTC
- WordDrop is now Gomoji (五文字), and Gomoji Kana; every word you have played comes with it.

## 0.335.1 — 2026-09-25 14:52 UTC
- On a phone the letters you type stay in view, and 小 and ゛゜ show the kana they will make.

## 0.335.0 — 2026-09-25 14:45 UTC
- In WordDrop a key used more than once in the word you are typing carries a count.

## 0.334.1 — 2026-09-25 14:45 UTC
- The WordDrop board fills a phone's width like every other board.

## 0.334.0 — 2026-09-25 14:33 UTC
- When a WordDrop ends, the keyboard stays and a scrubber replays your guesses.

## 0.333.0 — 2026-09-25 14:33 UTC
- WordDrop rings the keys of the letters you are typing, in English and kana.

## 0.332.0 — 2026-09-25 14:33 UTC
- WordDrop boards are ruled whole: the places in play dark, the rest of the board faint.

## 0.331.3 — 2026-09-25 14:33 UTC
- A finished puzzle opens as it ended, from My games, Your solves and Your words.
- In WordDrop Kana a key takes the best colour its kana has had on the board, yellow included.

## 0.331.2 — 2026-09-25 14:14 UTC
- A puzzle picked up again from My games keeps its steps, so the scrubber goes back past the moment it was left

## 0.331.1 — 2026-09-25 13:58 UTC
- Deploys are quicker: the checks and browser tests run in more, shorter lanes side by side

## 0.331.0 — 2026-09-25 13:28 UTC
- WordDrop Kana: find a hidden Japanese word in six guesses, with colours for the right kana and its column, and arrows for the wrong size or mark

## 0.330.0 — 2026-09-25 12:49 UTC
- Puzzles have a scrubber under the board, with its controls under it and the steps folded until you open them

## 0.329.1 — 2026-09-25 12:49 UTC
- On a puzzle the clock sits left of Pause, and Pause is there from the start, so it never moves

## 0.329.0 — 2026-09-25 12:30 UTC
- WordDrop keeps every word you have played, with your guesses and what each scored

## 0.328.0 — 2026-09-25 12:25 UTC
- WordDrop scores every word you play: each letter found, sooner for more, and a word not found still counts

## 0.327.0 — 2026-09-25 12:09 UTC
- In WordDrop a typed letter can be tapped and changed, or cleared with Space or Delete, before the guess goes in

## 0.326.0 — 2026-09-25 12:04 UTC
- WordDrop's letter keys are out on a phone and can be put away on a computer

## 0.325.0 — 2026-09-25 12:03 UTC
- WordDrop can be drawn as Othello discs, Gomoku stones or letter tiles, and remembers which

## 0.324.0 — 2026-09-25 11:53 UTC
- Every rated game now records what it did to both players' ratings, shown as +10 or −10 on My games' Completed rows and on the result card

## 0.323.0 — 2026-09-25 11:32 UTC
- Puzzles have Check, Show and Hint: Check counts mistakes, Show marks them, and Hint puts in one right cell

## 0.322.0 — 2026-09-25 11:32 UTC
- Today's word and today's puzzle: one grid a day, the same for everybody, from each puzzle's page

## 0.321.1 — 2026-09-25 11:32 UTC
- A race's seat link no longer loops for a signed-in reader with no account; the race says the seat needs one
- A puzzle you have started says Resume on its page, and opens the grid where you left it

## 0.321.0 — 2026-09-25 11:16 UTC
- Each completed game on My games shows the XP it earned you

## 0.320.0 — 2026-09-25 11:16 UTC
- My games' Puzzles tab shows the puzzles you have going and the ones you have solved, each with its points, time and help

## 0.319.0 — 2026-09-25 11:16 UTC
- Step through a famous game's moves on its card: the board at any move, a scrubber and the move list

## 0.318.0 — 2026-09-25 11:16 UTC
- A famous game's picture opens in a window of its own, with an expand icon on its corner, Close, and Esc to come back

## 0.317.0 — 2026-09-25 11:16 UTC
- The move list can be written our way, IYT style or GT style, and remembers which you chose

## 0.316.1 — 2026-09-25 11:16 UTC
- The Games page's Families, Cards and Plain list are tabs, with the Learning shelf and Famous games as two more
- The game page holds still: the banner over the board is always there, and the panel above the record keeps its height, so the board and scrubber never jump
- A game's page and its rules page share one picture size and one right-hand column
- A level's page says which level you are on, and leads there
- A game's own page shows the trail, Games / its name, as the pages under it do
- Play alone 独 and Play a friend 友

## 0.316.0 — 2026-09-25 10:51 UTC
- WordDrop, a word puzzle of our own, opens the Other family: find the hidden word in six guesses, each coloured letter by letter

## 0.315.1 — 2026-09-25 10:50 UTC
- Every name shows its flag and, for a computer player, a BOT badge, the same on every page
- Champions is a tab of Players
- On a phone every tab is in view, and My games rows keep Resign and the arrow together under the game
- My games' Completed tab shows twenty games a page with Older and Newest arrows

## 0.315.0 — 2026-09-25 09:43 UTC
- My games is in tabs: Going shows your move beside theirs with big counts, and Completed, Pass and play and Puzzles each have a tab of their own

## 0.314.0 — 2026-09-25 09:24 UTC
- In a game or a puzzle, Rules open over the board instead of taking you away from it

## 0.313.1 — 2026-09-25 09:24 UTC
- A puzzle you Continue from My games starts running straight away instead of opening paused
- While a puzzle is paused its number keys are switched off too, not just Check and Hint

## 0.313.0 — 2026-09-25 09:24 UTC
- Every game's page and rules page has one big Play button under its picture, and a puzzle's set-up is just Options beside two big buttons, Play alone and Play a friend

## 0.312.0 — 2026-09-25 07:05 UTC
- Sudoku comes in a Giant size: 16×16, with boxes four by four and the letters A to G after 9

## 0.311.0 — 2026-09-25 07:05 UTC
- The puzzles go by the names you know: Sudoku, Jigsaw Sudoku, Diagonal Sudoku, Killer Sudoku, Futoshiki and Skyscrapers

## 0.310.0 — 2026-09-25 06:09 UTC
- Every puzzle's page leads with its leaderboard, all time and this month: five points a cell you fill, less fifty a Check or Hint.

## 0.309.1 — 2026-09-25 05:24 UTC
- The Number Place picture no longer has XP notices across its grid.

## 0.309.0 — 2026-09-25 05:10 UTC
- Number puzzles can have a Hint: choose it when you set the puzzle up, and it marks which cells are wrong.

## 0.308.1 — 2026-09-25 04:26 UTC
- Each release on the releases page is its number and date on one line and its title under them, and opens when it has more to say.

## 0.308.0 — 2026-09-25 04:26 UTC
- A feed of what you and your buddies have been playing, and a page of finished games from everyone, one line each.

## 0.307.1 — 2026-09-25 04:00 UTC
- The local development server moves to port 6700, out of the range another of the owner's projects uses.

## 0.307.0 — 2026-09-25 04:00 UTC
- Three clear places: My games for the games you have going, New game as the button that starts one, and Games as the library of every game.

## 0.306.0 — 2026-09-25 04:00 UTC
- My games shows how many games you have going, and the line under the header says it too, instead of Nothing waiting.

## 0.305.0 — 2026-09-25 04:00 UTC
- Black and White joins Numbers: fill the grid with black and white stones, half of each in every line and never three in a row.

## 0.304.0 — 2026-09-25 04:00 UTC
- Towers joins Numbers: every number is a tower's height, and the clues around the edge say how many you can see.

## 0.303.0 — 2026-09-25 04:00 UTC
- Sum Cages joins Numbers: our Killer Sudoku, with nothing printed but the sums of dashed cages.

## 0.302.0 — 2026-09-25 02:54 UTC
- An unfinished puzzle is kept when you pause it or leave, waits in My games, and opens where you left it.

## 0.301.0 — 2026-09-25 02:26 UTC
- Number puzzles let you choose how many Checks you get: no limit, three or one. Running out takes the help away; the puzzle goes on.

## 0.300.1 — 2026-09-25 02:04 UTC
- A solved 9×9 Jigsaw or 7×7 More or Less is now kept and paid; the site had been refusing them.

## 0.300.0 — 2026-09-25 01:50 UTC
- Live games and puzzles now ask "Are you still there?" after a couple of quiet minutes, as practice games always have; a puzzle pauses while you are away.

## 0.299.0 — 2026-09-25 01:50 UTC
- Number puzzles have a Pause: the clock stops and the grid is covered until you resume.

## 0.298.0 — 2026-09-25 01:50 UTC
- In a number puzzle, tapping the chosen cell again counts it up: 1, 2, 3 … then empty, then 1 again.

## 0.297.0 — 2026-09-25 01:50 UTC
- A game's page puts its champions, family and links level with the game's name at the top, instead of below it.

## 0.296.0 — 2026-09-25 01:14 UTC
- The set-up screen no longer moves when you choose a family, a game or a board: every tile is the same size, a family's games sit in one row on a desk, and a puzzle's level has its own section below.

## 0.295.1 — 2026-09-24 22:55 UTC
- A browser-free test of the email rules now runs the way the checks do, so the last release can go out.

## 0.295.0 — 2026-09-24 22:14 UTC
- Members under 13 are kept private: no city, country or bio, never shown as online, never emailed, and only the friends on their own buddy list can write to them or offer them a game.

## 0.294.0 — 2026-09-24 21:38 UTC
- Diagonal joins the Numbers family: Number Place where the two long diagonals must hold each number once as well.

## 0.293.0 — 2026-09-24 21:38 UTC
- Jigsaw joins the Numbers family: Number Place with its boxes cut into irregular regions, at five, six, seven or nine.

## 0.292.1 — 2026-09-24 21:38 UTC
- The puzzles are drawn on the same wooden board as every game, with white paper to write on, and the set-up screen previews the chosen puzzle at the chosen size, in the same place as a game's board, so the page no longer jumps.

## 0.292.0 — 2026-09-24 17:54 UTC
- Your account has a Settings tab beside Profile: Profile is who you are, Settings is how the site behaves for you, and the account menu offers both.

## 0.291.0 — 2026-09-24 17:44 UTC
- Terms of play, beside the privacy page: one account each, your own moves, kindness at the board, and how an account is shut or ended.

## 0.290.0 — 2026-09-24 17:44 UTC
- Your own page lists what Itsutsu holds about you, and you can remove your account from it; the operator can do the same on request.

## 0.289.0 — 2026-09-24 17:14 UTC
- Race a friend at any puzzle: the same grid, two clocks kept by the site, and the faster correct solve wins. Every solve is kept, with the fastest on the puzzle's page.

## 0.288.0 — 2026-09-24 16:51 UTC
- A new member is asked their age band before anything else, and a member under 13 needs a parent's or guardian's consent to keep an account.

## 0.287.2 — 2026-09-24 16:46 UTC
- A puzzle's sizes are chosen from the same tiles as every board on the site: the big number in the board's grid, a check on the chosen one, and a word for what the size is for.

## 0.287.1 — 2026-09-24 16:36 UTC
- Choosing Numbers on the set-up screen now turns the screen to the puzzle: its name at the top, its picture where the board preview was, and its size, level and Solve in place of the opponent, the rules and Begin.
- A puzzle's set-up marks the size that is chosen.

## 0.287.0 — 2026-09-24 15:41 UTC
- A finished game's replay, and a game played on one screen, have Start, Back, Play, Forward and End beside the scrubber. Play steps through the game on its own and stops at the last move.

## 0.286.2 — 2026-09-24 15:41 UTC
- A browser test expects the Numbers family on the set-up screen, where the last release put it; that test had stopped the release going live.

## 0.286.1 — 2026-09-24 15:27 UTC
- A browser test counts all eight families on the set-up screen, Numbers included.

## 0.286.0 — 2026-09-24 15:13 UTC
- More or Less joins Numbers: fill the square so every row and column holds each number once and every more-than mark between two cells is true, at 4×4 to 7×7.

## 0.285.2 — 2026-09-24 15:13 UTC
- The set-up screen shows Numbers as its eighth family, and each puzzle there leads to its own set-up.
- Two browser tests bring their own games, so a fresh test database no longer fails them.

## 0.285.1 — 2026-09-24 14:39 UTC
- Two browser tests make a member of their own, so two runs at once no longer take each other's away.

## 0.285.0 — 2026-09-24 14:39 UTC
- Hidden Stones joins Numbers: one black stone hides in every row, column and region, no two touch, made and timed in your browser at 5×5 to 10×10.

## 0.284.0 — 2026-09-24 14:39 UTC
- Every page now opens the same way: one title at one size, its tabs under it, and its tables and lists in panels.

## 0.283.1 — 2026-09-24 14:19 UTC
- A browser test chooses its family among the games the set-up screen offers, now that the Numbers family holds a puzzle.

## 0.283.0 — 2026-09-24 14:06 UTC
- A new family, Numbers, opens with Number Place, our Sudoku: 4×4, 6×6 and 9×9 at three levels, made and timed in your browser, and paid in XP when the site checks it.

## 0.282.1 — 2026-09-24 13:20 UTC
- The line under the header sits the same distance from it on every page, and the home page no longer shows it.
- The account menu's items have room between them.
- My games no longer repeats the Games link, and offers the inbox only when something in it is unread.

## 0.282.0 — 2026-09-24 13:19 UTC
- Halma and Chinese Checkers join Go and Hex in one family, Territory and races.

## 0.281.1 — 2026-09-24 13:03 UTC
- The browser test for the XP toast in Japanese reads it the moment it appears; 0.280.2 kept the toast's place on the page but was not what made that test fail.

## 0.281.0 — 2026-09-24 12:44 UTC
- A line under the header shows your games waiting, your record, your level and your XP, each one a link.

## 0.280.3 — 2026-09-24 12:00 UTC
- A browser test finds the game's warning banner by what it is, now that every page carries the XP announcer.

## 0.280.2 — 2026-09-24 11:48 UTC
- An XP toast is no longer taken off the screen when the page it is on is drawn again.
- The site's server code is a third smaller again, carrying its own changelog and no other package's.

## 0.280.1 — 2026-09-24 07:27 UTC
- Choosing a language in the account menu no longer closes it, and the menu offers About and Profile and points at its button.

## 0.280.0 — 2026-09-24 07:12 UTC
- A Privacy page says what the site keeps about you, who can see it and how to have it removed, open to anyone.

## 0.279.0 — 2026-09-24 06:38 UTC
- A report of a problem can carry a screenshot, added or pasted, and the operator sees it beside the report.

## 0.278.2 — 2026-09-24 06:38 UTC
- The Report a problem window uses the site's own buttons and shows the page, version and date that go with the report.

## 0.278.1 — 2026-09-24 05:28 UTC
- The Report a problem link is easy to tap on a phone.

## 0.278.0 — 2026-09-24 05:14 UTC
- Anybody can report a problem from the foot of any page, and the operator reads the reports on the Admin page.

## 0.277.1 — 2026-09-24 05:13 UTC
- A computer player's page opens even before anybody has visited the list of players.

## 0.277.0 — 2026-09-24 05:13 UTC
- Every page is one width, with text running across it, and the offer of a game says Play everywhere.

## 0.276.0 — 2026-09-24 04:28 UTC
- The About page has a Playing here chapter, with pictures of the board, the move slider, a game as one picture, and playing with people.

## 0.275.0 — 2026-09-24 03:18 UTC
- The Beta badge leads to the thank-you page, which now also says how to help test and how to ask for an invite.

## 0.274.0 — 2026-09-24 03:00 UTC
- The thank-you page for the beta testers is open to everybody, and the front page links it.

## 0.273.1 — 2026-09-24 02:05 UTC
- The XP awards for playing every game now say how many games there are, instead of a number that went out of date.

## 0.273.0 — 2026-09-24 02:04 UTC
- The About page explains how to get started, charts the games, and adds a glossary, the XP ladder and how the computer players think.

## 0.272.0 — 2026-09-24 02:04 UTC
- A thank-you page credits the beta testers by name, and the front page says people are helping test.

## 0.271.0 — 2026-09-24 02:04 UTC
- The front page says what is on the site, shows every family of games, and says how to ask for an invite or help test the beta.

## 0.270.2 — 2026-09-24 00:30 UTC
- The site's server code is about a third of the size it was, and each release checks it stays small.

## 0.270.1 — 2026-09-23 22:37 UTC
- Release notes use the full width of their panel instead of stopping part of the way across.

## 0.270.0 — 2026-09-23 22:23 UTC
- Your name in the header now opens one menu with your page, your inbox, the language, the version and signing out, so the header is the same for everybody.

## 0.269.0 — 2026-09-23 21:54 UTC
- A game from ItsYourTurn or GoldToken can be pasted onto the practice board and walked through, read by that site's own lettering.

## 0.268.3 — 2026-09-23 21:47 UTC
- A game's picture of every position opens in a window from beside the move list, instead of standing under the board.
- A game played on one screen has a slider from the first move to the last, and its picture of every position.

## 0.268.2 — 2026-09-23 21:34 UTC
- The Beta mark sits beside the wordmark, on the same row.

## 0.268.1 — 2026-09-23 21:10 UTC
- A game's picture of every position is always there, drawn by itself after every move, on a game in play and a finished one.
- A live game's moves sit in the panel beside the board.
- Just the board shows the board, centred, and what it takes to play — nothing else — and stays on from game to game.

## 0.268.0 — 2026-09-23 21:10 UTC
- A small Beta mark in the home page's hero and in the header of every page, so everybody knows the site is still being built.

## 0.267.1 — 2026-09-23 20:34 UTC
- Famous games now shows only games from records whose owners allow it: the Othello championship games are taken out until permission is asked for.

## 0.267.0 — 2026-09-23 20:22 UTC
- A game in play can show every position so far as one picture, from under its move list.

## 0.266.0 — 2026-09-23 20:11 UTC
- Famous games: world Othello finals, AlphaGo against Lee Sedol and more, each replayed here and made into a picture of every move.

## 0.265.0 — 2026-09-23 19:48 UTC
- Your games of one kind, each as it ended, on one picture — won, lost or all — drawn in your browser from your own page.

## 0.264.0 — 2026-09-23 19:33 UTC
- A finished game can be made into one picture of every move, drawn in your browser and yours to download.

## 0.263.1 — 2026-09-23 19:12 UTC
- At Go the computer no longer fills in ground it has already walled in.
- A live board that is checking for a move no longer makes the server rebuild the whole game when nothing has changed.
- The computer players' code is kept apart from the rest of the site, and the strength tables are measured again.

## 0.263.0 — 2026-09-23 19:12 UTC
- Connect6 gets a specialist of its own: Ichen Wuyi, who counts the stones it would take to stop every threat.

## 0.262.0 — 2026-09-23 19:12 UTC
- Go gets a specialist of its own: Shūsaku Hondō, who counts ground rather than lines.

## 0.261.0 — 2026-09-23 19:12 UTC
- Checkers and every draughts game get a specialist of their own: Marion Tinsdale, who reads the board as a draughts player does.

## 0.260.0 — 2026-09-23 19:12 UTC
- The computer players open from a book, so no two games against them start the same way.

## 0.259.0 — 2026-09-23 18:50 UTC
- Each game's page shows the game made of its own games: the final positions of the last twelve played here, each one a way into that game.

## 0.258.0 — 2026-09-23 18:30 UTC
- Messages between members: write to another player from their page, and it reaches their inbox. Ignoring somebody stops their messages both ways.

## 0.257.0 — 2026-09-23 18:12 UTC
- An inbox: what happened in your games while you were away — a game finished, a challenge asked or answered, a seat you posted taken, a note sent to you — kept for thirty days.

## 0.256.0 — 2026-09-23 17:45 UTC
- The front page says how many players and games there are and who is here now, as an early release by invitation, counting people only.

## 0.255.0 — 2026-09-23 17:45 UTC
- A note to your opponent can go with your move: pick an emoji and write a line beside Submit, and it arrives with the move.

## 0.254.0 — 2026-09-23 17:33 UTC
- Go marks the board for a beginner: a cross where a stone may not go, and a ring on the point that captures or saves a group in atari.

## 0.253.0 — 2026-09-23 17:21 UTC
- Go helps a beginner: the board says when your opponent has passed and the game can end, names any group about to be captured, and warns before a stone fills your own eye or leaves your group in atari.

## 0.252.1 — 2026-09-23 16:45 UTC
- The computer players judge Halma and Chinese Checkers by the real number of steps each piece has left, instead of a count that was wrong on both boards.

## 0.252.0 — 2026-09-23 15:52 UTC
- Paired games: play a match of two, four or six games at once against the same player, taking each colour in turn so neither side keeps the advantage of moving first.

## 0.251.1 — 2026-09-23 14:38 UTC
- A member who is already signed in is no longer asked for an invitation at the bottom of the home page.

## 0.251.0 — 2026-09-23 07:41 UTC
- The computer players now look ahead in the piece games and the twist games, so a higher grade is a stronger opponent there too.

## 0.250.3 — 2026-09-23 07:15 UTC
- A browser check that could close its own message before reading it no longer stops a release from reaching the site.

## 0.250.2 — 2026-09-23 07:03 UTC
- Sixty-five finished requests on the board now say which release shipped them; forty-four that could not be matched with confidence are left blank rather than guessed.

## 0.250.1 — 2026-09-23 06:44 UTC
- Releases reach the site faster: each push runs its browser tests once instead of twice.

## 0.250.0 — 2026-09-23 06:33 UTC
- Against the computer, you can have a move go down as soon as you touch the board: a switch on the board turns confirming off or on, and it is remembered.

## 0.249.4 — 2026-09-23 06:27 UTC
- Releases reach the site faster again: the browser tests now run in twelve parts at once.
- The README and the email notes describe the site as it is now.

## 0.249.3 — 2026-09-23 05:43 UTC
- Releases reach the site faster: the checks run side by side and the browser tests are split eight ways instead of four.

## 0.249.2 — 2026-09-23 05:27 UTC
- A release now reaches the site only after its browser tests pass.
- What a visitor with no invite may see is written down: the games, not the people.

## 0.249.1 — 2026-09-23 02:54 UTC
- An account made with an invite code is reminded on its own page, after the welcome too, that it lives in one browser until Google is linked.

## 0.249.0 — 2026-09-23 02:51 UTC
- A visitor with no invite can ask for one from the join page, the games page or a game's ladder, and the request is emailed to the site's owner.

## 0.248.1 — 2026-09-23 02:04 UTC
- No family shows more than eight games; Chinese Checkers is no longer also listed under Strange boards.

## 0.248.0 — 2026-09-23 02:04 UTC
- On a big screen a live game's board fits the screen by default, and S, M and L let you pick another size, remembered on your account for your other desks.

## 0.247.3 — 2026-09-23 01:59 UTC
- On a desk, the set-up screen's first row is symmetrical: families on the left, the board in the middle, its sizes on the right.
- After pressing Begin, Back returns to the set-up screen again, instead of sometimes skipping it and leaving the site.

## 0.247.2 — 2026-09-23 01:51 UTC
- On a desk, the set-up screen's first row is the families in two columns, the board, and its sizes, so the board no longer moves as you browse families.
- Opening the rules, the handicap or a list of opponents keeps every answer in its column, with the choices opening underneath the row.

## 0.247.1 — 2026-09-23 01:37 UTC
- On a phone, a big board's row numbers stay beside the board instead of running on past its bottom edge.
- A browser test that still expected the family called Flips now reads the family's name from the catalogue.

## 0.247.0 — 2026-09-23 01:24 UTC
- On a tablet or desk, who you play sits in one row, and the rules and handicap in another; opening one of them shows its choices underneath the row.

## 0.246.0 — 2026-09-23 01:24 UTC
- On a tablet or desk, the set-up screen shows the games first and the board beside its sizes, so you can see the board while you choose how big it is.

## 0.245.2 — 2026-09-23 01:23 UTC
- The About page's computer-ladder figure is checked by its half line again, after three measured pairings came out exactly level.

## 0.245.1 — 2026-09-23 00:45 UTC
- The measured strength tables now cover twelve boards instead of six, so more games show how the graded players actually did against each other.

## 0.245.0 — 2026-09-23 00:41 UTC
- The games are grouped into eight families instead of eleven: Reversi and Ninuki sit together under Turn and take, the queue and twist games join the strange boards, and Go and Hex share Territory.

## 0.244.1 — 2026-09-22 23:42 UTC
- The coordinates on Hex's biggest board fit their tiles instead of running into each other.
- The letters and numbers around every board stand a pixel clear of the frame rather than touching it.
- Hex, Hexversi and Chinese Checkers are on the Strange boards shelf, and Chinese Checkers is on the Checkers shelf too.

## 0.244.0 — 2026-09-22 21:57 UTC
- Halma and Chinese Checkers have a player of their own: Howard Monkton counts the steps every piece has left, gives each one a square of the far camp to aim for, and plays for the piece you leave behind.

## 0.243.1 — 2026-09-22 13:38 UTC
- The hexagons on the star, the honeycomb, Hexversi and Hex are hexagons again, and so is the honeycomb behind them: every cell was drawn with a five-degree lean and three different edge lengths.

## 0.243.0 — 2026-09-22 12:14 UTC
- The board says when it will next check for your opponent's move.

## 0.242.0 — 2026-09-22 12:14 UTC
- Choose which seat you take when you make a game: black, white, or drawn by lot.

## 0.241.0 — 2026-09-22 12:14 UTC
- The games you have going with one person are a page of their own, and the count beside their name leads to it.

## 0.240.2 — 2026-09-22 12:13 UTC
- The browser suite runs as four shards, so a whole run takes about thirteen minutes instead of fifty.
- Five games that had shipped with no browser test have one, and the gate that asks for one now checks.
- From somebody's own page, starting a game with them is two presses, and a case says so.
- The specs that page the record and the ladder play the games they page through, rather than relying on rows other tests left behind.

## 0.240.1 — 2026-09-22 10:12 UTC
- Three browser specs brought up to date: two that still asserted the site as it was two releases ago, and one that raced itself.

## 0.240.0 — 2026-09-22 10:12 UTC
- The three hexagon boards — Chinese Checkers, Honeycomb and Hex — are drawn one way: a faint lattice across the whole board, the playable shape in tiles, Hex's edges as a ring of them, and the coordinates on the board in the ring.

## 0.239.0 — 2026-09-22 10:12 UTC
- Who is here now folds past the first few, and the fold says how many more — /games is half the phone screens it was.

## 0.238.0 — 2026-09-22 10:12 UTC
- A graph of the computer ladder on the About page: how often each grade beat the grade below it, at every game that has been measured.

## 0.237.0 — 2026-09-22 10:12 UTC
- Begin sits you down at a stranger's seat that matches exactly what you chose, instead of a page that says it all again.

## 0.236.0 — 2026-09-22 10:12 UTC
- The practice board lists its moves where you can find them, takes a pasted game in the formats these games are published in — however badly it is formatted — and says plainly that nothing on it is a match.

## 0.235.0 — 2026-09-22 10:12 UTC
- Every game's picture is a picture of the board as it is drawn now, and the build fails when it is not.

## 0.234.0 — 2026-09-22 00:17 UTC
- The About page reads a chapter at a time — the story, the games, where they came from, Japan, the numbers and the programs — instead of thirty-four phone screens in one scroll.

## 0.233.0 — 2026-09-22 00:17 UTC
- The board and the Send button fit one phone screen: while a move waits, the row that sends it stays at the bottom of the screen.

## 0.232.0 — 2026-09-22 00:17 UTC
- Every button, list and box on a phone is now big enough to hit with a thumb.

## 0.231.0 — 2026-09-22 00:17 UTC
- A stone placed on a phone says which point it landed on, and four arrows move it a point at a time before you send it.

## 0.230.0 — 2026-09-22 00:17 UTC
- Chinese Checkers fills its board: the star was drawn at half the width and under a third of the wood, with seventeen column letters pointing at nothing.

## 0.229.1 — 2026-09-21 23:24 UTC
- One feature, one version: 0.221.0 is split into the five releases it carried, and a release names one feature from here on.
- A release commit carries no co-author trailer.

## 0.229.0 — 2026-09-21 23:24 UTC
- Nothing pushes a phone sideways any more: the honeycomb board and every table of records fit a 390-pixel screen, so no page is shrunk to fit.

## 0.228.0 — 2026-09-21 23:24 UTC
- No way into a game takes more than two presses — from the front door, a game's card, the members list or a buddy — and "Be the first to play" now starts a real game.

## 0.227.0 — 2026-09-21 23:24 UTC
- A buddy list page: the people you know, whether they are about, the games running between you and how many wait on you, and Play beside each name.

## 0.226.0 — 2026-09-21 23:24 UTC
- The honeycomb fills its board at every size instead of floating in a square frame, and every list of boards is in numerical order.

## 0.225.0 — 2026-09-21
- Place a stone and look at it before you send it, with a setting to turn that off — and when a move goes, straight on to the next game waiting on you.

## 0.224.0 — 2026-09-21
- Starting a game is one screen now. It states the whole game — the board, who you play, every rule and which colour you take — and one press begins it; it fits a phone, and the button is one you can hit with a thumb.

## 0.223.0 — 2026-09-21
- The About page says what the site actually is, with a new section on the computer players: how they think, that they think in your own browser, and what happened when they were made to play each other.

## 0.222.0 — 2026-09-21
- A new game: Honeycomb 蜂の巣, Reversi on a hexagon of hexagons — six directions to bracket a run along instead of eight, six corners that can never be turned, and four boards from 37 cells to 127.

## 0.221.0 — 2026-09-21 19:38 UTC
- A board is named for the shape it really is — a hexagon says how many cells it has rather than pretending to be a square.

## 0.220.0 — 2026-09-21 14:39 UTC
- The computer players now say what they actually do at each game: a measured round robin against the rungs above and below, shown on each one's page and beside the opponent you are choosing — and where two grades are level, it says level rather than pretending one is stronger.

## 0.219.1 — 2026-09-21 14:10 UTC
- The site now has one way of sending email, with the caps on it: game notices go through the same sender as an invitation, and cannot grow a way out of their own.

## 0.219.0 — 2026-09-21 13:23 UTC
- Computer players keep to the time they are given: the check that stops a program handing you the game now shares the move's clock instead of running before it, so a move costs what it says it costs.
- A game against a computer is answered with one reading of the board rather than two.

## 0.218.0 — 2026-09-18 18:27 UTC
- Setting a game up is shorter: a choice you have already made — the opening, who you play, whether it counts — folds to one line saying what it is, with Change beside it.

## 0.217.0 — 2026-09-18 13:13 UTC
- A game against a computer player no longer stalls when you close the tab mid-move: the move is made in your own browser the moment you open your games again.
- The board no longer shows a seat link or a QR code for a seat somebody already holds — a computer player's chair, or a player you challenged by name.

## 0.216.1 — 2026-09-17 20:52 UTC
- When the strongest computer players have to refuse the move they first chose, they now fall back on the next move their own reading liked, rather than on the best-looking shape.

## 0.216.0 — 2026-09-17 19:54 UTC
- The strongest computer players find a forced win faster, reading it on the board they are already thinking on: against the grade they replace, fifteen wins to four over twenty games.

## 0.215.0 — 2026-09-17 17:02 UTC
- The strongest computer players think about nine times faster: they keep one board up to date as they read ahead instead of rebuilding it for every position, and spend the time they save looking further — the top grade now reads twelve moves deep.

## 0.214.0 — 2026-09-17 16:04 UTC
- In a sharp position the strongest computer players now read only the moves that answer the threat, so they see forcing sequences many moves deeper — they stop throwing away won games and stop walking into lost ones.

## 0.213.0 — 2026-09-17 11:59 UTC
- The strongest computer players now see wins built from open threes as well as fours — theirs to play, and yours to stop — several moves before anything is forced.

## 0.212.1 — 2026-09-17 11:22 UTC
- The practice board no longer stutters after each move: reading the position for threats is about six times faster, and it is worked out once instead of twice.

## 0.212.0 — 2026-09-17 02:24 UTC
- The strongest computer players now see a win by fours coming — theirs to play, and yours to stop — however many moves away the chain ends.

## 0.211.0 — 2026-09-17 01:56 UTC
- The computer players think faster: they remember positions they have already read and stop weighing a move the moment it is refuted, so in the same time they see further ahead — about five times faster at the top grade's full depth, choosing the same moves.

## 0.210.0 — 2026-09-17 01:28 UTC
- In a live game against a computer player, it now thinks on your own device for a couple of seconds rather than a quarter of a second on the server — a much stronger opponent, and the board stays put while it answers.
- If you close the tab while the computer is thinking, its move is made for it the next time you look at your games.

## 0.209.0 — 2026-09-17 01:12 UTC
- Computer opponents search about four times further in the same time: they read each line of the board from a table built once, and pick the moves worth trying without listing the rest.
- The grades that promise never to blunder now play tic-tac-toe, Wild tic-tac-toe and Notakto perfectly.
- Six computer players with their own names, faces, home towns and styles — attackers, defenders, and one whose mood changes mid-game.
- The practice board's computer opponent thinks in your own browser, so it can take its time over a move.
- The set-up screen shows the board you are about to play on.
- The site can send email, and the About page says how to bring your record over from another site.

## 0.208.0 — 2026-09-15 16:53 UTC
- The tickets page loads only the tickets it shows.

## 0.207.0 — 2026-09-15 16:00 UTC
- An open game page asks the server far less often, stops asking when nobody is looking, and says so with a Check now button.

## 0.206.2 — 2026-09-15 15:46 UTC
- A player row's ⋯ menu no longer closes the moment it opens when pressing it scrolled the page.

## 0.206.1 — 2026-09-15 15:34 UTC
- Each release's deploy now finishes cleanly, instead of reporting a failure after the site was already live.

## 0.206.0 — 2026-09-15 15:20 UTC
- The operator can attach a game record kept under a name nobody had an account for to the member it belongs to.

## 0.205.0 — 2026-09-15 15:08 UTC
- The Admin page keeps a log of what the operator did to an account: shutting it, opening it again, taking a name off or setting one, and setting somebody's words.

## 0.204.1 — 2026-09-15 14:57 UTC
- A stalled Chinese Checkers game is now a draw by the no-progress rule, in the same words as Halma.
- Old copies of the site are no longer kept after each release, so hosting stays inside its free allowance.

## 0.204.0 — 2026-09-15 14:09 UTC
- A stalled game now says which rule drew it, the way chess names the fifty-move rule: draughts its move count, Halma its no-progress rule, Square Four its sliding rule; and Chinese Checkers allows twice as long without progress before calling a stall.

## 0.203.2 — 2026-09-15 13:53 UTC
- Code tidying: the three longest page files are split into smaller ones; nothing a player sees changes.

## 0.203.1 — 2026-09-15 12:58 UTC
- Code tidying: five of the longest source files are split into smaller ones, with nothing changed that a player would see.

## 0.203.0 — 2026-09-15 12:50 UTC
- A player who joins with an invite code now gets a full member account: buddies, ignores, applause, saved settings and everything else a Google member can do, with a welcome that says how to keep it.

## 0.202.0 — 2026-09-15 12:05 UTC
- A weaker player can be given a head start: free turns at the start of any game, or the traditional handicap in Go, Othello and draughts; a head-start game does not count toward ratings.

## 0.201.1 — 2026-09-15 11:01 UTC
- A saved preference no longer overwrites another saved at the same moment, and the browser suite can reach the tickets board and site settings.

## 0.201.0 — 2026-09-15 10:58 UTC
- Mini Reversi and Twist Four also appear under Small boards, and every game keeps one home family.
- Tables and lists show small game pictures, half the regular size, so rows stay compact.

## 0.200.0 — 2026-09-15 09:11 UTC
- Every game, family, board and opening picture now comes in just two sizes, regular and large, with its name on one line.

## 0.199.0 — 2026-09-15 08:53 UTC
- Keep a full board of twenty games moving and earn Full House, Clean Sweep and day combos.

## 0.198.1 — 2026-09-15 08:44 UTC
- Five long code files are split by what they do; nothing changes for players.
- A report-only runner measures how long Chinese Checkers games go without progress.

## 0.198.0 — 2026-09-15 08:35 UTC
- Players who joined with an invite code are signed in everywhere: they can post a seat for anyone and see who they can play.
- A practice game you win is saved even if you close the tab right away.
- A board theme you pick is kept even if you reload or leave straight away.
- The twenty-games-at-once limit is now covered by a browser test, and test servers no longer lift it for everyone.

## 0.197.0 — 2026-09-15 08:31 UTC
- Every player's page has an XP tab showing how their XP was earned, day by day, with each day's total and the running total.
- The XP board shows how much each player gained today and over the last 7 days, and how far behind the next player they are.
- Recent promotions can be counted Everywhere or Itsutsu only, and XP credited from other sites is marked as imported rather than shown as earned today.
- Twelve XP levels have new names: ColecoVision, TurboGrafx-16, Intellivision, Uno, Solitaire, You Sunk My Battleship, Triple Word Score, Shoot the Moon, Doubling Cube, T-Spin, Mahjong and Royal Flush.
- The imported-XP payer allows enough time to pay a long record in one go.

## 0.196.2 — 2026-09-15 08:14 UTC
- The site's settings, who may sign up and the join notice, now live on Sumilabu too; if they cannot be read, signing up stays invite-only

## 0.196.1 — 2026-09-15 08:05 UTC
- The tickets board now lives on Sumilabu, the board every site shares: the board page and the ticket tools read and write it there

## 0.196.0 — 2026-09-14 17:08 UTC
- Players imported from other sites now earn XP for the record they built there, and the XP board and every badge can count Everywhere or Itsutsu only.

## 0.195.1 — 2026-09-14 16:20 UTC
- On the players list and standings, each row keeps Challenge or Play in view and puts Buddy and Ignore behind a ⋯ menu, so nothing is cut off.

## 0.195.0 — 2026-09-14 16:10 UTC
- The games page has a waiting room: one table of everyone waiting for a game, with rating, time limit and country, and Sit down shows you the game before you join.
- Players who joined with an invite code can press Begin again.

## 0.194.4 — 2026-09-14 15:49 UTC
- Open seats on the games page show each player's rating and XP level, so you can pick an even match.

## 0.194.3 — 2026-09-14 15:46 UTC
- Opening the result card no longer jumps the page, and XP pop-ups no longer block the links behind them.

## 0.194.2 — 2026-09-14 15:28 UTC
- A game played with a handicap no longer changes anyone's rating, and the set-up page says so before you start.

## 0.194.1 — 2026-09-14 15:21 UTC
- A player who runs out of time mid-move (choosing a colour, turning a quarter, or partway through a capture chain) loses that turn cleanly instead of stalling the game.

## 0.194.0 — 2026-09-14 14:59 UTC
- A new Recent promotions page under XP shows who went up a level lately, newest first.
- On a rematch, the set-up heading changes as soon as you pick someone else.

## 0.193.2 — 2026-09-14 14:56 UTC
- swap2 and other opening choices work again: a pending choice is never passed.

## 0.193.1 — 2026-09-14 14:44 UTC
- The result card shows the whole XP a game earned, with any level-up, and the XP pop-ups no longer cover it.

## 0.193.0 — 2026-09-14 14:29 UTC
- When a game ends, a card over the board says who won and why, with your XP and a Rematch button; close it to see the final board.

## 0.192.1 — 2026-09-14 14:25 UTC
- Choosing someone else on a rematch now starts a new game against them, and the pages say it isn't a rematch.

## 0.192.0 — 2026-09-14 14:06 UTC
- When you have no legal move, the site passes your turn for you and both boards say so; a game where neither side can move ends in a draw.

## 0.191.1 — 2026-09-14 14:06 UTC
- liveGame split into three files by responsibility, nothing a player sees changes.

## 0.191.0 — 2026-09-14 13:54 UTC
- The set-up page shows who you play and every rule at once, adds a random computer player, and its button says Continue.

## 0.190.1 — 2026-09-14 13:54 UTC
- The set-up page keeps what you chose through a refresh, Back, and a shared link.

## 0.190.0 — 2026-09-14 13:41 UTC
- When a capture is forced, or you have only one or two moves, the board marks them and dims the rest, and says why.

## 0.189.0 — 2026-09-14 13:22 UTC
- Russian draughts and Pool checkers join the draughts family, completing the five new checkers games.

## 0.188.0 — 2026-09-14 13:03 UTC
- Three new draughts games join Checkers: International (10×10), Brazilian (8×8) and Canadian (12×12), each on its own federation's rules.

## 0.187.4 — 2026-09-14 12:39 UTC
- The players list no longer opens empty because of a filter pressed on an earlier visit, and says plainly what it's narrowed to.

## 0.187.3 — 2026-09-14 10:45 UTC
- A test now guards that sitting down, answering an offer and claiming on time never reload the board.

## 0.187.2 — 2026-09-14 10:45 UTC
- Every release, patches included, now has its own dated line on the releases page.

## 0.187.1 — 2026-09-14 10:28 UTC
- The games page only suggests sitting at a posted game whose rules match what you'd set up.

## 0.187.0 — 2026-09-14 10:28 UTC
- Every list, card and table that names a game now shows its board picture, and family icons are one larger size everywhere.

## 0.186.4 — 2026-09-14 10:23 UTC
- Records from ItsYourTurn now link Checkers and Halma 10x10 to the games here.

## 0.186.3 — 2026-09-14 10:15 UTC
- Choosing an opening, a clock or friendly play no longer seats you at somebody's posted game played under different rules.

## 0.186.2 — 2026-09-14 10:11 UTC
- When a game ends while you watch, your board turns into the finished record in place, without reloading or getting stuck.

## 0.186.1 — 2026-09-14 10:11 UTC
- The Go pass test reads each result before the board hands itself back.

## 0.186.0 — 2026-09-14 09:56 UTC
- The last page before a game now shows a larger picture of the board you chose, with its big number.

## 0.185.0 — 2026-09-14 09:30 UTC
- Every board on the set-up screen is now a big number with its name, the same whether a game has one board or several.

## 0.184.4 — 2026-09-14 09:17 UTC
- A set-up choice with only one option, like Checkers' one board, now shows as chosen.

## 0.184.3 — 2026-09-14 09:04 UTC
- Games between computer players no longer ask to send anyone an email.

## 0.184.2 — 2026-09-14 08:55 UTC
- A turn lost to the clock now replays correctly, so a game that had a timeout can carry on.

## 0.184.1 — 2026-09-14 08:51 UTC
- Go is back in the computer players' mixed batch, with the biggest board kept to the quicker players.

## 0.184.0 — 2026-09-14 08:45 UTC
- Every game on the games page shows how much it has been played and who leads it, with a way to the standings and an invitation where nobody has played yet

## 0.183.0 — 2026-09-14 08:00 UTC
- A head-to-head scoreboard shows how two players stand against each other above their games, before a game starts and after it ends

## 0.182.1 — 2026-09-14 07:40 UTC
- A live game of Go can be passed, and two passes in a row end it by count.

## 0.182.0 — 2026-09-14 07:29 UTC
- The computer players earn XP from their games and show their level like everyone, and the XP board can show people, computers or everyone

## 0.181.0 — 2026-09-14 07:18 UTC
- The computer players can play a mixed batch of every game nobody has played yet, and Tamenoki no longer freezes at the start of Classic Reversi

## 0.180.0 — 2026-09-14 07:11 UTC
- Every board size on the set-up screen carries its number in the middle of the board picture, so the icon alone says how big it is

## 0.179.0 — 2026-09-14 06:51 UTC
- The rest of the rules on the set-up screen are pictures too: the opening, whether it counts, and who you play

## 0.178.0 — 2026-09-14 06:05 UTC
- A finished game of Go, Othello, five in a row or Hex can be downloaded as an SGF file from its replay

## 0.177.1 — 2026-09-14 06:00 UTC
- A computer player's tier and rating now agree on every page: both come from the same games

## 0.177.0 — 2026-09-14 05:51 UTC
- Every table of players now shows XP right after the rating, and a player's page opens with their level and XP beside their record

## 0.176.3 — 2026-09-14 04:22 UTC
- A done row closed before the release tool existed can now be stamped with the release that carried it, through the board's own door

## 0.176.2 — 2026-09-14 04:17 UTC
- Every release now gets its own test run on GitHub, instead of most being silently replaced before they started

## 0.176.1 — 2026-09-14 04:05 UTC
- The two gentlest computer players race home in Halma and Chinese Checkers instead of wandering, so their games end in hundreds of moves rather than a thousand

## 0.176.0 — 2026-09-14 03:58 UTC
- The points notice now speaks Japanese to a reader who chose it: the unit, the level lines, the button and its name for a screen reader

## 0.175.0 — 2026-09-14 03:36 UTC
- Hex is drawn as a triangular lattice with the stones on the crossings, the way a wooden board is ruled
- The star in Chinese Checkers stands on the same lattice, so its rows now sit evenly spaced

## 0.174.8 — 2026-09-14 03:21 UTC
- A note in the bot runner stops saying Reversi's ladder runs backwards, which stopped being true at 0.149.0

## 0.174.7 — 2026-09-14 03:15 UTC
- Three browser tests that were red on every fresh database now bring their own games and click the way a person does

## 0.174.6 — 2026-09-14 02:46 UTC
- The test for somebody's whole record now brings its own games, instead of reading the account of whoever owns the machine

## 0.174.5 — 2026-09-14 02:40 UTC
- A time zone you chose yourself is now remembered as your choice, so nothing quietly replaces it with a guess from your country

## 0.174.4 — 2026-09-14 02:34 UTC
- The browser tests now sign in as a test account of their own, instead of borrowing whoever owns the machine

## 0.174.3 — 2026-09-14 02:28 UTC
- Three admin boxes now say what they are for, instead of borrowing the words of the example inside them

## 0.174.2 — 2026-09-14 02:21 UTC
- The test that watches a game end now reads the result the live board announces, instead of racing the page that replaces it

## 0.174.1 — 2026-09-14 02:11 UTC
- release:take can retry closing a board row on its own, and a changelog line now starts with a capital

## 0.174.0 — 2026-09-14 02:00 UTC
- The experience ladder now runs to 999,999 points at Level 100, and gets harder after Level 10 and again after Level 20
- Everyone's level drops with this change: past experience keeps what it paid, and the new rungs are steeper
- Winning every game in a family now pays, and beating somebody rated above you pays more

## 0.173.8 — 2026-09-14 01:52 UTC
- a note beside a control is now its description rather than part of its name, so a screen reader says "Invite code" and then the note

## 0.173.7 — 2026-09-14 01:45 UTC
- the reactions test stays on the board it is talking about, so a green run means the bubble really arrived

## 0.173.6 — 2026-09-14 01:38 UTC
- The tool that takes a version now commits it, so work can no longer land with nothing naming it.

## 0.173.5 — 2026-09-14 01:25 UTC
- A record narrowed to somebody who does not exist is refused rather than answered with everybody's games, and two more dates read the same way on the server and in the browser.

## 0.173.4 — 2026-09-14 01:15 UTC
- The browser suite takes away the names it plays under, so a run leaves no rating rows behind.

## 0.173.3 — 2026-09-14 00:55 UTC
- Every number that counts games now leads to exactly those games: the games-at-once count opens the games it counted, a game named in a list is a link to that game, and a record narrowed to somebody says so when the link names nobody

## 0.173.2 — 2026-09-14 00:50 UTC
- Dates and clocks on the game pages no longer disagree between what the server drew and what your browser draws: the page arrives reading UTC and switches to your own zone once the browser takes over

## 0.173.1 — 2026-09-14 00:37 UTC
- Play apart uses the same rules panel as every other way into a game, so the clock, the ratings choice and the resigning rule are worded and behave identically wherever you start from

## 0.173.0 — 2026-09-14 00:23 UTC
- A board with only one size now draws its number inside the board picture itself, large and centred, instead of printing the size twice underneath

## 0.172.0 — 2026-09-14 00:16 UTC
- The members list shows everyone's experience points beside their record, sortable, with their level beside their name — and a member who has earned nothing is Level 1 rather than blank

## 0.171.0 — 2026-09-14 00:13 UTC
- Your day now ends where you live rather than at five in the afternoon: a member's time zone is their own choice, then their device, then a good guess from their country — and the profile and XP tabs say which it is
- Signing in no longer spends the day it grants: the daily visit is paid from the day as it stood before the sign-in, so a member who signs in each day can actually earn it

## 0.170.8 — 2026-09-14 00:02 UTC
- A control's hint is no longer read out as part of its name by a screen reader, and every tab of your own page is now checked for the kind of mismatch that made the profile form disagree with itself

## 0.170.7 — 2026-09-12 22:15 UTC
- A new game's address names the game it actually is, and three labels that were typed out twice are now said once

## 0.170.6 — 2026-09-12 22:06 UTC
- A posted seat's game cannot be changed underneath the link that points at it: the board, clock and rules may still be settled before the first stone, but the game itself is decided when the seat is posted

## 0.170.5 — 2026-09-12 21:42 UTC
- Two more browser tests bring their own world instead of playing as the site's owner and being carried off to whatever game was waiting for him

## 0.170.4 — 2026-09-12 21:21 UTC
- The builders' note on the test sweep now gives both counts with the rule behind each

## 0.170.3 — 2026-09-12 21:19 UTC
- A number in the builders' notes corrected to the one actually counted, with how it was counted

## 0.170.2 — 2026-09-12 21:16 UTC
- The browser tests now wait for the page to be ready before pressing things, across the suite rather than in two files — a false pass and a race were found on the way

## 0.170.1 — 2026-09-12 20:13 UTC
- A fork of a game against a computer player is a real game against that computer player again — rated in the computer pool, the program answering when the position says so — and a rematch against a program now opens with the program's move instead of waiting for yours

## 0.170.0 — 2026-09-12 19:42 UTC
- Your finished games page instead of piling up: the first twenty newest, then Older finished games, with the true count — and the page that lists them reads a fraction of what it did for anyone who keeps games for ever

## 0.169.4 — 2026-09-12 19:25 UTC
- Three small things: the ticket board refuses a change it cannot apply instead of saying OK; a fork with nobody to challenge no longer offers a rating it will not honour; and a leaderboard test that assumed its rows were on page one reads the order it actually sees

## 0.169.3 — 2026-09-12 18:47 UTC
- Your games page reads only the finished games inside the window you keep, instead of every game you ever played and trimming afterwards — the same list, a fraction of the work for anyone who has played a lot

## 0.169.2 — 2026-09-12 18:39 UTC
- Two more notes for the people who build this site: check whose server is on your port before trusting a test against it, and what a stale database client looks like after a rebase

## 0.169.1 — 2026-09-12 18:36 UTC
- A game played at one screen can no longer be stored as rated, whoever asks — a fork with nobody to challenge was the last way in — and the rules panel of such a game says it will not count instead of Rated

## 0.169.0 — 2026-09-12 18:33 UTC
- Every heading on the players page sorts — by name, games played, won, lost, drawn, when they joined — and the list pages instead of stopping at the two hundred most recently seen

## 0.168.1 — 2026-09-12 18:24 UTC
- A game's result is now written to the ladder and the per-game standing in one transaction, so the two can no longer drift apart by one game for ever — and a tool that names any pair already apart

## 0.168.0 — 2026-09-12 18:18 UTC
- Choose your language once: a signed-in member's choice is kept on their account and follows them to every device, with no extra cost per page

## 0.167.1 — 2026-09-12 18:15 UTC
- The mapping from every closed ticket to the release that shipped it, derived from the changelog and git with its evidence, ready to be stamped once the board has a door for it

## 0.167.0 — 2026-09-12 16:34 UTC
- A game you propose to a person — a challenge, a rematch or a fork — is an offer until they accept it: it waits in their list with Accept and Decline, declining costs them nothing, you can withdraw it, and nothing is bound to them until they say yes

## 0.166.0 — 2026-09-12 16:07 UTC
- Your level has its name everywhere now: in the toast when you reach one, on your own page with the rung ahead a click away, beside every name on the players page and the Computers and Bots tabs, and on a player's page with their total — and each name leads to its rung on the ladder

## 0.165.0 — 2026-09-12 15:25 UTC
- The operator has a Site tab: registration can be invite-only as today, open to anyone with a Google account, or an approval queue; a notice can be shown on the join page; and maintenance mode is documented there — everyone but the operator sees a page saying so while it is on

## 0.164.4 — 2026-09-12 15:10 UTC
- A Resign or Cancel question you have opened stays put: the board no longer moves on to your next game underneath it until you have answered or dismissed it

## 0.164.3 — 2026-09-12 15:07 UTC
- Notes for the people who build this site: three ways a fresh working copy goes wrong before any code runs, each learned the hard way today

## 0.164.2 — 2026-09-12 15:04 UTC
- The Play count in the masthead no longer shifts every page down as it arrives, and it no longer asks the server every half minute — it refreshes when you come back to the tab
- Every row on the players page is the same height, the list fits the page at desktop widths, and the Computers tab shows the streak it knows

## 0.164.1 — 2026-09-12 15:01 UTC
- The tool that can replay everyone's history through the XP rules, in order, so games played before XP existed can earn what they would have — built and rehearsed; it runs only when asked twice, and on production only on the owner's word

## 0.164.0 — 2026-09-12 14:58 UTC
- The XP ladder: all hundred levels with their names, what each costs to reach, and who is standing on each rung — with your own rung marked
- The XP leaderboard: every member ranked by experience with their level name, sortable by points, level, last earned or name, and linked to the person

## 0.163.0 — 2026-09-12 13:06 UTC
- Start the game leads to a doorstep, not a board: a page that states exactly what is about to happen — the game, the board, the rules, the clock, whether it counts, who you are playing and which colour you hold — with one button, Begin, and one way back that keeps every choice. Nothing is created until Begin
- The board means playing: the settings form beside a shared game is gone, and the rules are shown as a statement
- A link that names a board is honoured on the setup page: a single seat already waiting at that game no longer moves the board to its own size over the one the address said

## 0.162.1 — 2026-09-12 13:03 UTC
- A test that had been red on every fresh database since the setup-first work turned out to be the test, not the site: resigning from the board has always ended the game

## 0.162.0 — 2026-09-12 12:53 UTC
- Every finished game now pays experience points — for playing, for a first game of each kind and each family, for touring all of them, for winning over a person, over a buddy, after losing to them, for a streak, for beating each computer grade — and for showing up: a daily return, a run of days, a weekend game, coming back after time away
- Points show as a toast sliding from the top the moment they land, with a level-up marked when one is reached — no polling, no timers beyond the toast's own dismissal
- Points for belonging too: a first buddy, a challenge sent and answered, a rematch or a fork played, applause given, your name, country, bio and four words set, a seat claimed on somebody else's device

## 0.161.0 — 2026-09-12 12:50 UTC
- Your own page has an XP tab: your points, your level and the distance to the next, then every award you have earned, newest first, each saying what it was for and linking to the game or the person behind it

## 0.160.0 — 2026-09-12 12:39 UTC
- The record of games and the ladder can be sorted by their column headings, and the record loads the next page as you reach the end of it — no reload, no waiting
- Every list on the site now pages and sorts the same way, by one convention: sort=<column>, an opaque cursor, and a page that stays put while new games arrive above it
- Your games page opens a capped group in place — showing 5 of 14 becomes all 14 with one press

## 0.159.0 — 2026-09-12 12:18 UTC
- The operator can set a member's four words from the Members list — the same picker the member would use, words shown once at save, and an existing phrase is never replaced without being asked first
- Admin splits the computer players into their own Bots tab, with each program's grade, games, rating and last game, and the Members list counts people only

## 0.158.9 — 2026-09-12 12:14 UTC
- The hundred XP level names are written, from cool to coolest ever, ready to appear beside a level the moment levels are shown

## 0.158.8 — 2026-09-12 12:08 UTC
- The fork button no longer sits on the last move of a finished game offering to replay the end of a loss: it appears only when you have stepped back to an earlier position, and only if you were one of the players — a watcher is never offered a fork

## 0.158.7 — 2026-09-12 11:50 UTC
- Choosing a family on the setup page now moves the boards with it — click Drops and you see Drop Four's boards, not the last game's — and a game with only one board shows that board instead of nothing
- Each family on the setup page carries its one-line description, and the family row sits apart from the games under it

## 0.158.6 — 2026-09-12 11:45 UTC
- A note for the people who build this site: a control character in source code is written as its escape, never as the raw byte, or the file goes dark to every tool that reads it

## 0.158.5 — 2026-09-12 11:41 UTC
- Every member now earns experience points — for joining, for each day they visit, for every game finished and every game won — kept in a ledger nothing can double-count; nothing shows it yet, and the level names, the toast and the leaderboard follow

## 0.158.4 — 2026-09-12 11:29 UTC
- The toast that will announce XP points, built and tested but not yet shown anywhere — the ledger that feeds it comes next

## 0.158.3 — 2026-09-12 11:22 UTC
- The last of the count and filter faults: a game's own history page names its filter in the address instead of hiding it, an outcome chip never claims to filter what it did not, a kept player's page tells the truth about games it can see, the /me per-game table says its scope, and the replay scrubber's move number stays right for twist games and swap openings

## 0.158.2 — 2026-09-12 10:16 UTC
- A group header on your games page counts the whole bucket, not just the few it is showing — 14, showing 5 — and the played counts everywhere stop including abandoned games and start linking to the games behind them
- The ladder's Played column says in a word that it counts rated games against people, so it no longer silently disagrees with the members list's every-game count under the same heading

## 0.158.1 — 2026-09-12 09:40 UTC
- Your own record no longer says No games yet when you have played only friendly games: the line is shown when you have played anything, not only when you hold a rating

## 0.158.0 — 2026-09-12 08:34 UTC
- A streak now counts every game you have played, not only your rated ones, so the members list and your own record show a run where they showed a dash — the count and the streak beside it finally mean the same set of games

## 0.157.0 — 2026-09-12 08:29 UTC
- Signed out, the games page shows how many games each family has really had here, not zero on every one
- The Computers tab counts every game a computer player has played, matching the members list, instead of only its rated ones
- A computer player's own page shows the rating it earned rather than a default 1600 nobody set
- The front page counts the games from the catalogue itself, so it and the games list always agree on how many there are
- The embedded record counts a game against yourself once, matching every other page

## 0.156.1 — 2026-09-12 08:27 UTC
- A branch that changes many routes gets its full browser run on a pull request against a fresh database, so a real regression can be told from the noise before it reaches main

## 0.156.0 — 2026-09-12 06:28 UTC
- Every way into a game goes through the setup page first: Play on a player's page, Challenge anywhere, Rematch, Fork, the Computers tab, the one-line sentence, New game in the navigation — all fourteen land on the setup screen with whatever is already decided filled in, and nothing is written until you press Start
- A handicap can be set when you set up a game, and a challenge's rules are settled the moment it is sent — the other side can no longer change the board or the clock after handing it over

## 0.155.2 — 2026-09-12 06:24 UTC
- The release history counts 167 releases, which is how many there have been: one version had two headings, and now has one

## 0.155.1 — 2026-09-12 06:20 UTC
- Two working rules written where the next session reads them: Intl belongs in a handler and never in render, and how to run one browser spec without sweeping the shared database

## 0.155.0 — 2026-09-12 06:16 UTC
- The profile page is a form that was looked at: a field is as wide as what goes in it — the two away dates on one row, city beside country, the time zone sized to a time zone — and the whole thing reads as three short groups rather than eleven full-width rows

## 0.154.0 — 2026-09-12 06:09 UTC
- Your four words have a tab of their own on your page — Words 合言葉 — built like a screen showing you a code: four big boxes as the centrepiece, four large word tiles to pick from, a refresh icon for four others, and you can drag a word into any of the four spots, by touch or by keyboard. The order is yours to arrange and never changes the words themselves

## 0.153.0 — 2026-09-12 06:06 UTC
- Choosing a game to set up is two rows of pictures rather than a dropdown of thirty-nine names: every family with its mark, then that family's games with their boards — and the board size is a row of blocks drawn at their real density
- The five settings you rarely change sit behind one line that reads their current values — Free opening, No clock, Rated, Post for anyone — closed by default so the Start button is above the fold on an iPad, and one tap to open

## 0.152.0 — 2026-09-12 06:02 UTC
- The board's release history says which day each version shipped, and a row a release closes says shipped in rather than marked done in
- Closing a row is part of taking a release number now, not a step somebody remembers afterwards — the fifteen that shipped and stayed open cannot happen again

## 0.151.0
- A Checkers board reads as a checkerboard on every theme: the squares in play are shaded so the pattern is unmistakable at a glance and at thumbnail size, where before it was faint enough to miss which squares the game is played on

## 0.150.0
- Every table of records on the site is the same table — the members list, the ladders, the Computers tab (which had no headings at all), your own record, a player's by-game breakdown — with the same columns in the same order: what happened first, and the site's conclusion, the rating, last. A STREAK column says how many in a row, and its hover says exactly which games it counted

## 0.149.0
- The computer opponents are in the order the site presents them in: the grades now look ahead in the flipping games, the races, Go and Checkers, where before only the line games had a search — so Meijin beats Dan and Dan beats Kyu at every game, not only at five-in-a-row

## 0.148.0
- Sitting in at somebody else's device is taps all the way through: pick your name from the list, tap your four words, play. There is nothing to type, every button is big enough for a child's finger on an iPad, and a name that could never work is never offered

## 0.147.0
- A game names you as you are now: change your display name and every game you ever played shows the new one, on the board and in every list, while your rating stays earned under the name it was earned under
- A count of your games opens exactly those games: the record and the history now agree about who you are, so a link from "5 games" no longer lands on an empty page

## 0.146.0
- Four words can be chosen right at the seat: sit down at somebody else's device, give your name, pick four words, and if your account has none yet they become yours — nobody signs in, nobody signs out, and you have a way back in from any device

## 0.145.0
- The tables of players scroll themselves on a phone rather than dragging the whole page sideways: the members list, the ladders, the records and the kept results from elsewhere all stay inside their own width, so the navigation and the footer stop sliding with them

## 0.144.0
- The boards played in the squares — tic-tac-toe, Othello, Checkers, Connect Four — are framed by their own wood the way a Go board is, instead of running flush to the edge and reading as a crop of a board rather than a board

## 0.143.0
- The one-line way to start a game is back on the games page, beside the setup screen rather than instead of it: say it in a sentence when you know what you want, or settle everything properly when you do not

## 0.142.0
- Work on the board is claimed rather than assigned, with a six-hour lease: a row says who has it and since when, and goes stale on its own rather than sitting on somebody's name for ever
- The people building this site can finally write to the board through its own door, so a request you make is a row you can see, rather than something written past every check the board has

## 0.141.0
- What you choose on the site is kept on your account rather than in this browser, so it follows you between devices. The first of them is the narrowing on the players page, which now remembers what you actually chose rather than whichever link the browser happened to look at

## 0.140.0
- Four words you pick are your own key on somebody else's device: tap four words from the list the site offers, and you can claim your own seat on a shared tablet without anybody signing out. Order does not matter, and there is no box to type them into

## 0.139.0
- Your games list draws quickly however much has been played on the site: a game now remembers whose turn it is rather than having every move replayed to work it out

## 0.138.0
- Each game is drawn the way that game is actually drawn: tic-tac-toe, Othello and checkers in the squares, gomoku and Go on the crossings, rather than every game sharing one board

## 0.137.0
- Every list that names a game shows its board, so you can tell Reversi from Go at a glance rather than by reading
- A game's card is the thing you click, all of it, and every row that opens something says so with an arrow
- Your games live at /play, which is the word the navigation bar has always used. A bookmark to /my-games no longer works

## 0.136.0
- After your move, the next game waiting on you opens by itself, oldest first — no going back to a list and no hunting for whose turn it is. When that was the last one, it says so rather than leaving you on a blank page

## 0.135.0
- Play leads to settling a game rather than to a board: the game, the board, the pace and who you are playing are all agreed before a stone can be put down, and there is a setup screen for when you have not picked a game yet
- The board you can just start playing on is still there, under an honest name — it is how you meet a game nobody has played, and how two people at one screen play

## 0.134.0
- The computer players can play Chinese Checkers: every grade now races for the far camp and wins one, where before every game against one wandered and was called off unfinished

## 0.133.0
- A link to a person carries their id, not their name, so a member's surname is no longer in the markup of every page that names them

## 0.132.0
- Changing your display name no longer erases your record: your games, your rating and your standings follow you, and every ladder shows the name you chose

## 0.131.0
- A seat link you cannot take says so on the game's own page, with the site around it, and tells you how many games you are holding

## 0.130.0
- Twenty games at once is the limit however you come by the twenty-first: answering a posted seat and following a seat link are counted too, and say how many you are holding

## 0.129.0
- Changing the language back works: choosing English after Japanese now takes effect on the click, rather than needing the site's data cleared
- The people who played a game are offered a game on that game's own page

## 0.128.0
- The ladder is beside a game rather than below it: the top 25 in the side column, with the whole table one click away
- A game nobody has played shows its table anyway, says so, and offers to let you be the first

## 0.127.0
- A game is one address with everything about it underneath: its rules live at the game rather than in a namespace of their own, and the games root is where you meet them

## 0.126.0
- The site speaks Japanese as well as English: ask for it once and it is remembered, and the address goes back to being just the address

## 0.125.0
- A game's own page is where the whole errand is done: its rules, who is best at it, the standings, your own record, the games already played, a game offered to anyone on the ladder, and the other games in its family

## 0.124.0
- The front page offers the games catalogue beside Play, Play goes to your own games rather than the catalogue, and the navigation reads in one language
- A long request on the board shows its opening and offers the rest, rather than printing every paragraph of it

## 0.123.0
- Play is the games you have going, oldest waiting at the top, and Games is the catalogue — two pages where one did both and grew a section every time you played

## 0.122.0
- A game's rules page shows the games people have actually played of it, with the count leading to all of them and each game to its own replay

## 0.121.0
- A member is shown by their first name and an initial — Sakura S. — on every board, list, ladder and picker. The link still leads to them, the computer players keep their whole names, and the operator's own list still shows who is who

## 0.120.0
- A game you are playing, and a game already filed, both show the moves that got them there — click one on a filed game to jump straight to that position

## 0.119.0
- A game whose win condition its own board could never reach is refused when it is created, not left to sit unwinnable

## 0.118.0
- A game with no stones played on it is called off, not resigned — no score moves, no farewell said

## 0.117.0
- An opponent shown in your record now offers what you would do about them: challenge, buddy, or ignore

## 0.116.0
- The members list can be asked how much of each record — against people, against programs, or both — it is counting

## 0.115.0
- A ladder for games against the computer players, standing apart from the ladder of people

## 0.114.0
- Every game's name, and every count of games shown anywhere on the site, now leads to exactly what it is counting

## 0.113.0
- A limit on how many games one member can have running at once, and the waiting room can be filtered down to the seat you are looking for

## 0.112.0
- A record from elsewhere is a source, not a kind of person

## 0.111.0
- Two players who know one game each: Tamenoki at Reversi, Meritalu at five in a row

## 0.110.0
- A life of playing before the games played here, and the narrowing you asked for last time

## 0.109.0
- One way to show a record, on every page that shows one

## 0.108.0
- A game nobody is getting anywhere in ends, and says which

## 0.107.0
- The board says what is worth doing and what is easy, and the set-up gets out of the way

## 0.106.0
- The board says what is open and what somebody is on

## 0.105.0
- A board is drawn from your own side of it, whichever seat you are in

## 0.104.0
- A choice made before the page is listening is no longer dropped, and a seat list is narrowed before it is cut

## 0.103.0
- A game keeps the length it was created to be won at, every game name leads to its game, and a busy game stops hiding the rest

## 0.102.0
- Four lists about players, one at a time, each asking only for what it needs

## 0.101.0
- Three questions to ask of a list of players: who, how settled, and seen lately

## 0.100.0
- Everything somebody has played, added across every site, and honest about being a snapshot

## 0.99.0
- Five computer players, not three: разряд from Russia and 国手 from China join Kyu, Dan and Meijin

## 0.98.0
- What you can do about somebody, on the page about them

## 0.97.0
- A seat posted for anyone says it is waiting, instead of announcing a move against nobody

## 0.96.0
- A record starts at the start, the computer players survive every list, and the ignore list keeps a seat off your board

## 0.95.0
- Every release on a page of its own, open to everybody, and a rules page that shows its game

## 0.94.0
- A flag beside every player's name, the three computer players included

## 0.93.0
- The computer players say hello before the first stone and thank you for the game

## 0.92.0
- A finished game offers a rematch with the colours swapped, and the computer players stay on the players page

## 0.91.0
- A game is settled on its own setup screen before it exists, ignoring somebody now holds for a watcher too, and a board you chose is yours on every page

## 0.90.0
- Go 囲碁, the board turned round to face you, and a reading that says who is ahead in terms each game can actually be put in

## 0.89.0
- Quick phrases over a slow game, the board a game is actually played on, and a game that says up front when it will not count

## 0.88.0
- Draughts, and Chinese Checkers on the six-pointed star

## 0.87.0
- A finished game keeps its conversation, and a seat link stops the moment play begins

## 0.86.0
- The computer players are listed, badged and findable, and a profile shows both rating pools

## 0.85.0
- Three computer players — Kyu, Dan and Meijin — who hold seats, play any game here, and carry ratings of their own

## 0.84.0
- Every person's name on the site leads to that person

## 0.83.0
- Starting a game comes before the games you already have, and the page can be stripped back to the board

## 0.82.0
- A seat's link is only shown while that seat is still waiting for somebody

## 0.81.0
- A member's row says what kind of member they are, and shutting an operator's account finally means something

## 0.80.0
- The features board is the operator's: out of the site's navigation, and shut to everybody else

## 0.79.1
- Every player page keeps a tab for this site, whether or not there is anything in it

## 0.79.0
- The About page says what Go is, how a move is written down, and what this site's ratings actually do

## 0.78.0
- The operator's page is three tabs, and a clock starts when the second player sits down

## 0.77.0
- A player's page is tabs, one per site they played on, and a kept record says what its figures mean

## 0.76.0
- A seat nobody is sitting in runs no clock and cannot be timed out

## 0.75.0
- A member is keyed by their opaque id, not their address, and a kept record needs no address at all

## 0.74.0
- A game's seats hold the member's opaque id rather than their address

## 0.73.0
- Ratings hang off a member's opaque id, and the kept records are members like anybody else, with ids built from the words the owner chose

## 0.72.0
- One person is one kept record: Chibi's two site records and the owner's two become one page each, with a section per site

## 0.71.0
- Nothing destructive happens on one click: resigning, claiming a missed turn, shutting an account, taking a name off and revoking an invite all ask first, in the site's own words

## 0.70.0
- Every member has an opaque id of their own, given once and never derived from a name or an address, with one validator shared by generated and curated ids

## 0.69.0
- Standing game options kept against the account: board, clocks, length, rated and the advanced switches, set once and used to start every new game

## 0.68.0
- The board a member likes — the wood, the stones, the grid — is kept on their account, so a phone and a laptop set out the same one

## 0.67.0
- A member can name the days of the week they do not play, and deadlines in games that honour vacation step over them every week without spending an away day

## 0.66.0
- A member can say how long a finished game stays in their own list: a week, a fortnight, a month, three months, or for ever. The record keeps every game whatever it says

## 0.65.0
- A game can be given a length: on a board of 9x9 or larger, half or three quarters of the board's points played with nobody winning is a draw

## 0.64.0
- The whole record can be copied out as plain text: every game these filters select, in aligned columns, from the foot of the record page

## 0.63.0
- Rules pages carry the flag of the country a game came from and a link to its Wikipedia article, so the page can be checked against something outside the site

## 0.62.0
- Rules pages say what else a game is called: the names it is published under, and the names the play-by-mail sites gave it, in one line under the title

## 0.61.0
- Hex ヘックス: a rhombus of hexagons, six neighbours to a cell, and the game is won by joining your own two sides. A draw is impossible, which is a fact about the board rather than a rule.

## 0.60.1
- The Admin page is in three parts — the door, the members, the work — and a player's page is a page again, with the kept records that made up two thirds of it in a component of their own

## 0.60.0
- The operator can shut an account: it stops on the member's next request, the invite it came in by is revoked with it, the record and the rating stay as they are, and it can be opened again. With a list of the members, and a way to take an abusive name off one without touching the account.

## 0.59.0
- Applause 拍手 on a finished game: anybody who has seen it may leave one kind mark, and there is no way to boo

## 0.58.0
- A game's address is short enough to read out: /games/notakto/k3m9-p2qx/4, in place of a generated database id

## 0.57.0
- The backlog says who has each item, groups itself under headings by status, and is on the Admin page rather than a card pointing at it
- The games below the lobby are for looking around: there is one way to start a game on the page now, and it always asks first
- The record has left the header; it is reached from a game, a player or the foot of the page, where it belongs
- Best move no longer charges a hint on the ten games that read no lines, and no longer shows one from a position two moves ago

## 0.56.0
- A player's page is at /players/john-morris now, in kebab like every other address here, instead of a percent-encoded name
- A game cannot be played or filed under a remembered player's name either, which was the other way into it

## 0.55.1
- The last move of a finished game says when it ended, not when it was made

## 0.55.0
- A rename can no longer reach a remembered player's name, or a name with a record behind it: a rating belongs to whoever earned it
- New game asks first when a board is under way, instead of throwing it away on a stray click
- A hint you are already looking at is free to look at again; only a new answer costs a use
- An invite code can be made good for one person only, which the store always understood and the form never offered

## 0.54.0
- Starting a game is one sentence now — play this game, at this pace, with anyone, a member, or someone at this screen — over one board of open seats and whoever is here. Auto-match and posting a seat were the same wish said twice: asking for a game sits you down at a matching seat if there is one and posts yours if there is not.

## 0.53.0
- A backlog 積み残し: every feature asked for and every fault reported on one page, with what has become of each. Anyone who is in can add to it, and move an item from proposed to planned, building, done or dropped. Beneath it, every release so far, read from the changelog itself; the operator reaches both from the Admin page.

## 0.52.0
- Every member has a page from the day they join, so every name the site prints leads to the person; a test now walks the lists and fails if any name is printed without a link
- On a replay the move list hangs from the bottom of the column, level with the board

## 0.51.0
- The plain game is called Gomoku 五目並べ now, not Freestyle, and the exact-five tournament form is Tournament Gomoku 競技五目: the plain name on the plain game, a qualifier on the tightened one, as GoldToken names them
- Every game on one plain page at /games/all, family by family, with the names the other sites gave each one

## 0.50.4
- Stale test assumptions fixed after the Gomoku rename

## 0.50.3
- A name in the record leads to that player's page; the replay says when the game started at move 0, so nothing jumps; a match shows when it began and, once over, when it ended, and the board learns of a resignation or a strict timeout without a reload; the arrow keys walk the record on a replay and on the board; the move list folds away; the record lists finished games only

## 0.50.2
- A name in the here-now list links to its page, as the directory already did

## 0.50.1
- Six more Four In a Row aliases, matched against GoldToken's own family

## 0.50.0
- Halma ハルマ: the race game, on 16×16, 10×10 or 8×8, with jump chains and shaded camps; the first game here that is not about lines

## 0.49.2
- The door's orphaned Enter button is fixed, and days off are recorded

## 0.49.1
- "Post a seat" now lands on the sharing panel with the other seat already open, instead of a bare board

## 0.49.0
- A record between two kept players — his against his father, 0 wins, 5 draws, 9 losses

## 0.48.0
- Grand Reversi 大リバーシ: the flipping game on a 10×10 board, as ItsYourTurn had it

## 0.47.0
- Champions 名人: the best-rated player at every game on one page, and each game's own ladder beneath it

## 0.46.0
- The invite code stays out of the way until you say you need one

## 0.45.0
- Away days: mark a range on your profile, three days a year, and deadlines in your games wait for it. A game can be set up to ignore vacation days.

## 0.44.0
- Two clocks: time per move, or one budget each for the whole game. Give the other side more time, kept on the record and read on the players' pages. A game can be set to not affect ratings.

## 0.43.0
- After a game, say privately how you think you played: thumbs up or down, and a tally of your own reads on your profile.
- The owner's GoldToken record too, and a member can now carry more than one kept record

## 0.42.0
- Auto-match: name a game and a pace and be paired with the next member who wants the same. The Play page lays out the four ways to start a game.

## 0.41.0
- The replay shows the whole game as a move list, each move a link to its position, with a copy button.

## 0.40.0
- Ignore a member: they cannot challenge you and their messages are hidden from you; undo it from your profile. In any shared game, mute just that opponent's messages with one switch.

## 0.39.0
- The replay says when each move was made. A finished game can be hidden from your own public list; it still counts.

## 0.38.1
- A filed game says when it started and when it finished.

## 0.38.0
- Kyokosan's record, and the first kept game — a board you can step through, verified legal move by move

## 0.37.0
- A live member's record from before Itsutsu, kept alongside what they've earned here

## 0.36.1
- The lobby and players pages read the database at request time only.

## 0.36.0
- A remembered record: a player who never played here, kept from ItsYourTurn

## 0.35.0
- Who is here on the players page, with the five, fifteen and thirty minute marks; a fuller profile — city, country, time zone, a line about you, and whether you are listed or mailed; a buddy list, starred from the players page.

## 0.34.0
- A profile page: choose the name other players see, on first sign-in and any time after; your record by game and your invite link. New members are marked on the players page. The record list sits on the standard column.

## 0.33.5
- The door names the sign-in error it was given; the operator's door is reached by address only.

## 0.33.4
- The door: no operator link, a plain message when Google sign-in did not complete, and the edition stamp at the foot.

## 0.33.3
- Continue with Google actually continues: the button starts NextAuth's sign-in properly instead of linking to it.

## 0.33.2
- Reversi and Mini Reversi have their pictures; the About page says the Pente tournament rule is the Pro opening here.

## 0.33.1
- Sign-in works from www.itsutsu.com: every www. visit is sent to itsutsu.com first.

## 0.33.0
- A colophon on every page: the stage, and the edition in three numeral systems.

## 0.32.0
- The About page tells the numbers: Elo with its formula and curve, the twenty-six renju openings, Connect Four solved, and the elder sites compared.

## 0.31.0
- A rating per game, alongside the ladder overall.

## 0.30.1
- Every game must be finished, not merely playable: a gate checks copy, rules, screenshot and family for each.

## 0.30.0
- Fork a game from any position: a second game starting exactly there, against the same opponent.

## 0.29.0
- The Play page shows each family with a mark, how many games have been played, and the latest game.

## 0.28.0
- Invite a friend with a one-use link and QR code.

## 0.27.0
- A members directory with won-lost-drawn, a Challenge button, and Rematch on filed games.

## 0.26.0
- A game at one screen is a match from its first stone, with its own address; undo and the record follow.

## 0.25.0
- Othello and the drop games are drawn in the squares; the centre discs are a setting; rules lock once a game begins.

## 0.24.0
- Reversi and three of its forms; every address in kebab case; a second filter on the rules page.

## 0.23.0
- Google sign-in is the front door, and a member's games follow the account.

## 0.22.0
- Post a seat for anyone to take; choose whether resigning is allowed; the set-up folds away once play starts.

## 0.21.0
- Your games, as a queue: waiting on you, waiting on them, unstarted, finished. Resign.

## 0.20.0
- A front page, and the story of the site on an About page.

## 0.19.0
- Filed games have their own pages, down to the move.

## 0.18.0
- A social card, icons and a web manifest.

## 0.17.0
- Every game has its own address.

## 0.16.0
- Toroidal Five and Obstacle Five.

## 0.15.0
- The Itsutsu brand, applied.

## 0.14.0
- Sakata and Tarannikov openings, inspired-by credits, and a second wave of games.

## 0.13.0
- Google sign-in; the rules and learning shelf open to everyone.

## 0.12.0
- The drop family, Domino Five and Block Five, ratings, and the learning shelf.

## 0.11.0
- The board can change size mid-game.

## 0.10.0
- A live embedded board.

## 0.9.0
- Drop Four, Twist Five, Twist Four, Trap Three, Square Four and tic-tac-toe.

## 0.8.0
- A growable board.

## 0.7.0
- An embeddable board.

## 0.6.0
- Emoji in a game.

## 0.5.0
- Invite-gated access and rate limiting.

## 0.4.0
- Rule variants, openings, handicaps; the first deploy.

## 0.3.0
- Clocks, statistics and a win estimate.

## 0.2.0
- Game options, position analysis and shared games.

## 0.1.0
- The engine, the board and the game panel.

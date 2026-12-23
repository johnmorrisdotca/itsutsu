// Relative, not `@/`: the browser specs import this file (through `families.ts`), and Playwright resolves no alias in what it imports.
import type { GameFamily } from "./families.types";

/*
 * THE FAMILIES THEMSELVES, AS DATA: each row's identity, its words, the
 * reasons written beside it, and the games whose home it is. Its own module
 * since 2026-09-29, when Cards, Mahjong and Dominoes joined and `families.ts` held
 * both this table and everything that reads it: the table grows a row with
 * every new kind of game, and the reading of it (`families.ts`: which
 * families keep records, where a family's page is, what a shelf shows) does
 * not. Add a family here; ask about one there.
 */

/**
 * The games grouped the way a newcomer should meet them: one first, then
 * families.
 *
 * **`key` IS AN IDENTITY AND `title` IS DISPLAY**, and the two are kept apart
 * because something now stores one of them. The XP ledger pays `firstOfFamily`
 * once per family and remembers which by writing the family down — so if that
 * were the title, renaming "Small boards" to "Quick games" would make every
 * member's first game of the renamed family a family they had never met, and
 * pay 50 XP again to everybody. Nothing would report it: a re-award is a
 * perfectly ordinary row.
 *
 * So a key is chosen once and never changed, and the title is free to be
 * reworded. `XP_DESIGN.md` flagged this as the honest trade of using a display
 * string as an identity and left the decision to whoever wired the tour; this
 * is that decision, taken the other way. Kebab-case, matching the addresses
 * this site builds elsewhere.
 *
 * **`games` IS A GAME'S HOME**, exactly one family each. A game may also be
 * shown on another family's shelf — see `ALSO_LISTED_IN` — but it lives here.
 */
export const GAME_FAMILIES: GameFamily[] = [
  {
    key: "five-in-a-row",
    title: "Five in a row",
    kanji: "五目",
    blurb: "The classic and its tournament forms. Start with Gomoku; the rest tighten the rules.",
    games: ["freestyle", "standard", "renju", "omok", "caro", "connect6", "misereFive", "hexFive"],
  },
  {
    key: "drops",
    title: "Drops",
    kanji: "落とし",
    blurb: "Stones fall to the bottom of their column. Quick, and good on a phone.",
    games: ["dropFour", "ringDrop", "holeDrop", "hotDrop", "clearDrop", "giveawayDrop", "edgeDrop", "wormDrop"],
  },
  {
    key: "flips",
    /*
     * FLIPS AND CAPTURES, WHICH WERE TWO SHELVES. The owner, 2026-09-22: "Flips and
     * Captures are kind of the same concept - so same family might be best."
     * They are: in both, a stone you have already played stops being yours
     * because of what the other side does next — bracketed and turned in
     * Reversi, bracketed and lifted in Ninuki. A reader who liked one wants
     * the other, and two shelves of two and six was the catalogue filing
     * rather than helping.
     *
     * THE KEY STAYS `flips`, and that is the whole of the care this merge
     * needed. The key is what the XP ledger writes for `firstOfFamily`, so a
     * merge under a NEW key would pay everybody again for a family they had
     * already met. `flips` is kept because it is the busier of the two on the
     * live ledger — seven members against three — and every one of those three
     * already holds `flips` as well, so this re-pays nobody at all. See
     * `FAMILY_ABSORBED` below for what happens to the rows under the old key.
     */
    title: "Turn and take",
    kanji: "反転と取り",
    blurb: "Nothing is yours until the end. Bracket a run of the other colour and it turns, or take a pair off the board.",
    games: [
      "reversi",
      "classicReversi",
      "antiReversi",
      "miniReversi",
      "grandReversi",
      "honeycomb",
      "ninuki",
      "sannuki",
    ],
  },
  {
    key: "strange-boards",
    title: "Strange boards",
    kanji: "変盤",
    /*
     * The blurb says "a board that does not behave" rather than "five in a
     * row on a board that does not behave", because the shelf stopped being
     * about five in a row. The owner, 2026-09-22: "shouldn't Strange boards also
     * include all Hex boards, Rhombus? even possibly chinese checkers." A
     * reader opening this shelf wants the boards that do not look like a
     * board, and the three on the hexagon lattice are the strangest here —
     * they were reachable only through the family each one is scored by,
     * which is not how anybody looks for them.
     *
     * AND THE QUEUE AND TWIST GAMES CAME HERE TOO. The owner, 2026-09-22: "We can
     * probably merge Pieces/Twists with Strange Boards as one family." They
     * belong: a board you may only fill two squares of at a time, and a board
     * that rotates a quarter of itself after every stone, are boards that do
     * not behave in exactly the sense this shelf means. `strange-boards` keeps
     * the key — `pieces-and-twists` has no rows at all on the live XP ledger,
     * so nothing is paid twice either way and the busier key is the safer one.
     *
     * AND THE ROCK GAMES, 2026-09-26: Scattered Rocks and Rockfall, the two
     * the obstacle playtest named, sit beside Obstacle Five. The shelf was
     * full, so the two hexagon boards stopped being listed here as guests —
     * see `ALSO_LISTED_IN` for why and how to put them back — and the blurb
     * says rocks where it used to say hexagons.
     */
    blurb: "Boards that do not behave: edges that join, rocks in the way from the start or falling part way through, pieces laid from a queue, and quarters that turn.",
    games: ["toroidalFive", "obstacleFive", "scatteredRocks", "rockfall", "dominoFive", "blockFive", "twistFive", "twistFour"],
  },
  {
    key: "checkers",
    title: "Checkers",
    kanji: "チェッカー",
    blurb: "No lines, no queue, no board full of stones. Jump the other side's pieces off, or be left with no move at all.",
    games: ["checkers", "internationalDraughts", "brazilianDraughts", "canadianCheckers", "russianDraughts", "poolCheckers"],
  },
  {
    key: "territory",
    /*
     * GO AND HEX, WHICH WERE A SHELF EACH HOLDING ONE GAME. The owner, 2026-09-22:
     * "Territory/Connections (for Go and Hex) could be same family as well."
     * Both ask the same question and neither asks for a line: put stones down
     * and never move them, and win by what you have CLAIMED when nobody can
     * usefully add another — more of the board in Go, a path across it in Hex.
     * A family of one game is also a shelf nobody browses, and two of them
     * sitting next to each other was the clearest case on the page.
     *
     * `territory` keeps the key. Neither old key has a single row on the live
     * ledger, so this one was free either way.
     *
     * AND THE RACES CAME HERE TOO. The owner, 2026-09-24, making room for an eighth
     * family of number puzzles under the cap of eight: "merge Races +
     * Territory to mix Go, Halma, etc.. find a good merged name, if possible.
     * Could still be territory or Races & territory, you can decide." What
     * the four share is that none of them is about making a line or taking a
     * piece: each is won by WHERE YOU STAND ON THE BOARD at the end — the
     * ground you have surrounded, the two edges you have joined, the far camp
     * you have filled. "Territory and races" says both halves plainly, in
     * the shape "Turn and take" already has; a cleverer single word would
     * have to be explained on every shelf that shows it.
     *
     * `territory` keeps the key again, and `races` goes into
     * `FAMILY_ABSORBED`. Races is the busier of the two on the live ledger —
     * it was one of the eight keys the member counted in
     * `familiesMerged.test.ts` held — and a member holding `races` today
     * simply holds `territory` under the fold, paid once either way.
     */
    title: "Territory and races",
    kanji: "陣地と競走",
    blurb: "No lines to make. Win by where you stand when it ends: surround more of the board than the other side, join your own men or your two edges, reach the far side first, or leave the other side nowhere to go.",
    /* Breakthrough, Lines of Action and Amazons (2026-10-30): a race to the far row, a group to join and a room to fence off. None of them is a line. */
    games: ["go", "hex", "halma", "chineseCheckers", "breakthrough", "linesOfAction", "amazons"],
  },
  {
    key: "small-boards",
    title: "Small boards",
    kanji: "小盤",
    blurb: "Games you can read to the end, games where the trick is what you must not do, and Nine Men's Morris, where men are laid, moved and taken.",
    /* Dots and Boxes (2026-10-01): a party game for two to six that is a small board at heart, from Party games. */
    games: ["tictactoe", "wildTicTacToe", "notakto", "trapThree", "squareFour", "makerBreaker", "dotsAndBoxes", "nineMensMorris"],
  },
  {
    key: "numbers",
    /*
     * THE PUZZLES. The owner, 2026-09-24: "adding a new category to the site.
     * Numbers... for introducing Sudoku." One person, one grid, one answer:
     * nothing here is a game between two colours, and the engine plays
     * none of it. Each is a `PuzzleKind` (`src/lib/puzzles/`), catalogued
     * beside the games through `GameKey`, and the family is the eighth
     * shelf — the room the races made by joining Territory the same day.
     * See docs/plans/numbers/README.md for why a puzzle is its own kind.
     */
    /*
     * MEIKYUU 迷宮 (2026-10-02) is the seventh: a maze, one line from the start to the goal, and exactly one way
     * through. It is a reasoning puzzle for one with a single answer, which is what this shelf's blurb promises,
     * and it is a path rather than a number: it sits here because Logic puzzles is full at eight and this shelf
     * has room. If the shelves are regrouped it belongs with Tsunagi, whose lines it draws.
     */
    title: "Numbers",
    kanji: "数",
    blurb: "Puzzles for one: a grid or a board, a few givens, and an answer to work out. Solve it on your own, against the clock.",
    /*
     * TOBIISHI 飛び石 (2026-10-05) is the eighth, and the shelf is full. Peg solitaire is a puzzle for one with a
     * board you take pegs from, which is what the owner asked for on Small boards (shown there as a guest,
     * `ALSO_LISTED_IN`): a puzzle's home must be a family of puzzles (`puzzles.coverage.test.ts`: a puzzle's
     * ladder and record would show a blank on a board game's shelf), and this one and Logic puzzles are the two
     * with room or near it. Logic puzzles is full at eight, so it is here, and the next puzzle needs a shelf.
     */
    games: ["numberPlace", "jigsaw", "diagonal", "sumCages", "moreOrLess", "towers", "meikyuu", "tobiishi"],
  },
  {
    key: "logic",
    /*
     * LOGIC PUZZLES. The owner, 2026-09-28: "I think more games is nice." Numbers
     * held its eight, the most a shelf shows, so the grid puzzles that are not
     * a Number Place — islands and bridges first, then a picture to uncover
     * from its row and column counts, walls of sea around numbered islands,
     * one loop round numbered squares — have a shelf of their own. What they
     * share is the pencil puzzle's promise: a grid, a handful of clues, one
     * answer, and nothing to do but reason it out.
     *
     * 理詰め (rizume): working a thing out by reason, one step forced by the
     * last. Chosen over 論理 (ronri, "logic"), which is the word on a
     * university course; 理詰め is the word for how a person actually solves
     * one of these, and it sits beside 落とし and 変盤 as an everyday word.
     *
     * NOTHING MOVED IN, until the owner moved one. Hidden Stones and Black and
     * White would sit here as well as they sit in Numbers — neither has a
     * digit in it — and Tsunagi, our Numberlink, is a logic puzzle living in
     * Other. Each stayed where it was: a first solve of each had already paid
     * `firstOfFamily` under its family's key, and moving one makes that
     * family's award a thing a newcomer earns from a different set of games
     * than everybody before. That was said, and left to the owner.
     *
     * Both moved here on 2026-10-01. The owner: "Hidden Stones isn't really a
     * numbers game. doesn't make sense there", then "black and white is a
     * logic puzzle i guess". One is a stone in every row, column and region,
     * the other half of each colour in every line; neither has a number in
     * it. The `firstOfFamily` rows already paid under Numbers stay paid;
     * nothing is clawed back.
     *
     * Picture logic 絵解き (2026-09-29) is the second: the picture to uncover
     * from its row and column counts the first note promised.
     *
     * Suido 水道 (2026-10-01) is the third: pipes that can only be turned, one
     * answer, and the water drawn flowing as they join. It is a logic puzzle of
     * the same promise, and a grid of pieces rather than of numbers, so it is
     * here and not in Numbers (which was full at eight). Its 3,328 fixed
     * levels (2026-10-01) are numbered boards the same for everybody, as
     * Tsunagi's are, beside the boards it makes.
     *
     * Tsunagi, Mahjong Solitaire and the cube joined it on 2026-10-01 (the owner,
     * the regroup that dissolved Tiles and Other): Tsunagi, our Numberlink,
     * is the logic puzzle that lived in Other, as the note above said it was;
     * Mahjong Solitaire is a reasoning game of free pairs and the cube a
     * puzzle of turns worked out a stage at a time. A `firstOfFamily` paid
     * under `mahjong`, `cubes` or `tiles` counts as this family met
     * (`FAMILY_ABSORBED`). Eight, the most a shelf shows.
     */
    title: "Logic puzzles",
    kanji: "理詰め",
    blurb: "Puzzles for one to reason out: bridges, pipes, pictures, stones, marbles, mahjong tiles and a cube to turn.",
    games: ["bridges", "pictureLogic", "suido", "hiddenStones", "blackAndWhite", "tsunagi", "mahjong", "cube"],
  },
  {
    key: "pencil",
    /*
     * PENCIL PUZZLES 鉛筆. The owner, 2026-10-05: "Pencil puzzles", the name of a new
     * shelf for the grid puzzles of Kazu (`@johnmorrisdotca/kazu`): draw the
     * rectangles, place the bulbs, draw one loop, shade the repeats, add up the runs,
     * number the regions, and clear the mines of Jirai (`@johnmorrisdotca/jirai`).
     * Four shipped first ("ship four now"); Akari, Loop and Hitori followed once Kazu
     * 1.3.0 made them as hard as a pencil puzzle should be, which makes seven games and
     * no guests, on a shelf that shows at most eight. Hitofude (2026-10-30) fills it: a grid
     * worked out and drawn on, with one answer, and Logic puzzles beside it was already full.
     * Nothing here is a game between two colours, and each
     * is a `PuzzleKind` (`src/lib/puzzles/pencil/`), with one answer a pencil finds.
     *
     * 鉛筆 (enpitsu) is the plain word for a pencil, which is the word the whole
     * pastime goes by in English and the thing these are all solved with. Chosen
     * over 筆算 (hissan, working a sum out on paper) for being the everyday word.
     *
     * Numbers and Logic puzzles were full or nearly (Logic puzzles is at eight, the
     * most a shelf shows), and a puzzle for the pencil is neither a number to place
     * nor a path to follow, so it has a shelf of its own. A family's first solve pays
     * `firstOfFamily` under this key, new to everybody; no earlier row can name it.
     */
    title: "Pencil puzzles",
    kanji: "鉛筆",
    blurb: "Puzzles for one to work out with a pencil: cut a grid into rectangles, light every square, draw one loop, shade the repeats, add up the runs, number the regions, clear the mines and draw one line through every square.",
    games: ["shikaku", "akari", "loop", "hitori", "crossSums", "regions", "jirai", "hitofude"],
  },
  {
    key: "cards",
    /*
     * CARDS. The owner, 2026-09-29: "Let's create 3 new types of game (card,
     * mahjong, dominos)", and first of the cards "Solitair classic game". The
     * shelf for games played with the one deck the site draws
     * (`src/lib/cards/`, `src/components/cards/`): Solitaire first, a patience
     * for one kept and timed as a puzzle is, and the family games for a table
     * of several to follow — Hearts, Big Two, President, Go Fish, Crazy Eights.
     *
     * 札 (fuda): a card — the word in karuta and hanafuda, Japan's own card
     * games. Chosen over トランプ, the everyday word for a Western deck, which
     * is a loanword with nothing of the table in it; 札 is a card of any kind,
     * as this shelf will be.
     */
    title: "Cards",
    kanji: "札",
    blurb: "Games with a deck of cards, drawn by us: Solitaire, FreeCell and Spider for one, and the family card games round one device, with a computer in any empty seat.",
    /*
     * And the family card games (2026-09-29), party games at home here rather
     * than on Party games: a card game is the kind of game it is, and who is
     * round the table is how it is played. Nothing of them is recorded, so
     * this family's first and its award are still the patience games' alone.
     * FreeCell and Spider (2026-09-30) sit beside Solitaire, the three
     * patience games first, kept and timed as it is.
     *
     * Hearts moved to Table cards (below, Tricks until 2026-10-01) with Spades on 2026-09-30, so this shelf
     * keeps room for Gin Rummy under the eight a shelf holds.
     */
    games: ["solitaire", "freecell", "spider", "crazyEights", "goFish", "bigTwo", "president", "ginRummy"],
  },
  {
    key: "table-cards",
    /*
     * TABLE CARDS 場札. The owner, 2026-10-01, of two shelves on /games, Tricks and
     * Colour cards: "Uno type and Tricks games should be combined. I don't
     * like the Colour Cards category." One shelf for the card games a table
     * plays a card at a time, round one device with a computer in any empty
     * seat, that Cards (full at eight) does not hold: the trick-taking games,
     * Hearts, Spades, Euchre and Oh Hell, Cribbage, War, and Hitotsu, the
     * match-the-colour game with a deck of its own.
     *
     * It replaces Tricks (split off Cards on 2026-09-30, when Spades arrived
     * and Cards was full) and Colour cards (2026-09-30, Hitotsu's own shelf).
     * Both are `FAMILY_ABSORBED` into it. Neither held a recorded game, so no
     * ledger row can name either key.
     *
     * THE NAME is not "Tricks" because Hitotsu, Cribbage and War take no tricks
     * and a shelf named for one way of playing would be wrong about a third of
     * itself. "Table cards" says what they share, cards played round a table,
     * and sits beside Cards without borrowing its name. 場札 (bafuda) is the
     * cards laid out on the table in karuta and hanafuda, 札 being Cards' own
     * word. It is not the whole difference from Cards: Cards is the patience
     * games for one and the family games that fit its eight, and this shelf is
     * where the rest of the table's card games go.
     *
     * Crazy Eights, the game Hitotsu grew out of, stays at home in Cards and is
     * no longer listed here (`ALSO_LISTED_IN`): a guest on this shelf would
     * leave it no room for its next game, and Hitotsu's own page tells the
     * lineage.
     *
     * Its games are party games, never recorded, so, like Party games, it counts
     * towards no award, has a page of its own at /games/table-cards, and stays
     * off the set-up screen.
     */
    title: "Table cards",
    kanji: "場札",
    blurb: "Card games for a table, played a card at a time with a computer in any empty seat: take none of the hearts, bid the tricks you will take, peg your way to 121 at cribbage, turn your cards over at War, or match the colour or the number to be first out of cards at Hitotsu.",
    games: ["hearts", "spades", "euchre", "ohHell", "cribbage", "war", "stackUp", "hitotsu"],
    notOnSetUp:
      "A table card game is played by a table of people and computers on one device, or on several for Hitotsu, set up from the game's own page; the set-up screen makes a game between two seats.",
  },
  {
    key: "tables",
    /*
     * TABLES 双六. Backgammon and its relatives (2026-10-01). The owner's late father
     * played thousands of games of them on two play-by-mail sites, and his kept
     * record on the Honors roll named every one of them as a game not played
     * here. They are played by Sugoroku (`@johnmorrisdotca/sugoroku`), the open-source
     * package made for them, and each is a game of its own, as Renju is Gomoku's
     * and Oware is Mancala's: they differ in where the checkers start, how many
     * there are, what wins, and how many dice are thrown. A match length, the
     * cube and the Crawford rule are not another game but the way one is played,
     * chosen at its set-up.
     *
     * "Tables" is the old name of the whole family of games played on this board —
     * the Romans' tabula gave it — and 双六 (sugoroku) is the Japanese word for
     * backgammon and for the cousin that reached Japan by the seventh century.
     * Its key is `tables`, not `backgammon`, so that /games/tables is the
     * family's page and /games/backgammon is the game's own.
     *
     * Its games are party games, kept in the browser or on two devices and
     * never recorded, so, like Dice, it counts towards no award
     * (`RECORDED_FAMILIES`), has a page of its own at /games/tables, and stays
     * off the set-up screen, which makes games between two seats. They are
     * played for two, with the computer at four strengths in the second seat:
     * rating them is a decision of its own, in docs/plans/sugoroku/README.md.
     */
    title: "Tables",
    kanji: "双六",
    blurb: "Backgammon and the games played on its board: race fifteen checkers home and hit the other side's blots, with the doubling cube for a match. Four checkers back, all on one point, three each, off the bar, played to lose, or the Roman game with three dice.",
    games: ["backgammon", "nackgammon", "longGammon", "hypergammon", "backgammonRace", "antiBackgammon", "tabula"],
    notOnSetUp:
      "A tables game is played by two, round one device, on two devices or against the computer, set up from the game's own page; the set-up screen makes a game between two seats.",
  },
  {
    key: "dice",
    /*
     * DICE 賽子. The owner, 2026-09-30: "Did we create a dice rolling game [where]
     * you just roll a dice and have fun that way?", and 2026-09-29: "several
     * misc. dice rolling games". A family for the games played with dice alone.
     *
     * It was a shelf of its own until 2026-10-01, when the owner folded its three
     * games into Party games. It came back on 2026-10-31 with Pig, Ten Thousand, Liar's
     * Dice and Sayu, because the board row asks for a Dice family and seven dice
     * games cannot sit on a shelf of eight beside Party games' own four: the
     * fold was three games with nowhere better to be, and now there is a shelf.
     * `dice` no longer leads to `party` in `FAMILY_ABSORBED`.
     *
     * Its games are party games, played round one device and never
     * recorded, so it counts towards no award (`RECORDED_FAMILIES`), has a page of
     * its own at /games/dice, and stays off the set-up screen, which makes games
     * between two. 賽子 (saikoro) is the everyday word for a die.
     */
    title: "Dice",
    kanji: "賽子",
    blurb: "Games the dice decide: roll, hold the ones you want and score what they make, press your luck, bid on what is under everybody's cup, pass counters round the table, or race your pawns home by what they show.",
    games: ["yacht", "pig", "tenThousand", "liarsDice", "sayu", "diceWar", "pachisi"],
    notOnSetUp:
      "A dice game is played alone or by a table of people round one device, set up from the game's own page; the set-up screen makes a game between two seats.",
  },
  {
    key: "party",
    /*
     * PARTY GAMES. The owner, 2026-09-28, of Kumimoji's pass and play for up to
     * eight: "That's probably a new category, party games, and then the
     * Chinese checkers is a game for six people I believe and we should also
     * allow people to play that in a pass and play sort of way."
     *
     * A SHELF WITH NO GAME AT HOME IN IT, and the first. Every game here
     * already has a family that says what KIND of game it is, and a party is
     * not a kind of game: it is who is sitting round the table. So each game is
     * shown here from its own home, through `ALSO_LISTED_IN`, with the reason
     * it belongs — the same game, never a copy — and this family counts,
     * plays and pays nothing of its own: no crowns, no ladder, no XP for a
     * first game of it (see `HOME_FAMILIES`). Its page is its own address,
     * `/games/party`, since a family page is otherwise found under a game
     * that lives in it (`familyPagePath`).
     *
     * 団欒 (danran): a group gathered in a circle for company, the word for a
     * family round its table of an evening — which is exactly a phone passed
     * round, and says nothing of the drink that 宴 (a banquet) would.
     */
    /*
     * AND THE GAMES THAT ARE NOTHING BUT A PARTY GAME, 2026-09-28: Dots and
     * Boxes for two to six, the first `PartyKind` (`lib/party/`). It is not a
     * game between two colours with a table mode, as Chinese Checkers is — the
     * table IS the game — so it lives here, at home, and the guests are shown
     * after it. Nothing of it is ever recorded, so this family still counts
     * towards no award (`RECORDED_FAMILIES`) and keeps its own page.
     *
     * Mancala joined it the same day: Kalah or Oware for two, passed across
     * one device, a party game rather than a rule variant because a sowing is
     * nothing the engine's stones-on-points can play.
     *
     * And Tenka 天下, world conquest for two to six, the same day.
     *
     * THE DICE GAMES JOINED IT, 2026-10-01. Dice (賽子, 2026-09-30) had been a
     * shelf of its own for Yacht, Pachisi and Dice War, all party games played
     * round one device and never recorded. The owner: fold Dice into Party games.
     * They were at home here until 2026-10-31, when four more dice games gave
     * them a shelf of their own again (see `dice` above).
     *
     * GUNJIN 軍人 (2026-10-05): a hidden-rank game for two, passed round one device with the phone covered
     * between turns, so it is a party game and not a rule variant.
     */
    title: "Party games",
    kanji: "団欒",
    blurb: "Games for a group round one phone or tablet. Take your turn, then pass it on: sow seeds, conquer the world, lay dominoes, or hide your army from the player beside you.",
    /*
     * And Superghost (2026-09-28), the word game for two to eight, in English
     * or Japanese: the second at home here. And Mancala the same day, Kalah or
     * Oware for two; and Tenka, world conquest for two to six.
     */
    /*
     * 2026-10-01 (the owner): Dots and Boxes went to Small boards, Superghost to
     * Word games, and Mexican Train came in from the dissolved Tiles family.
     */
    games: ["mancala", "tenka", "mexicanTrain", "gunjin"],
    notOnSetUp:
      "A party game is played by a table of people on one device, set up from the game's own page; the set-up screen makes a game between two seats.",
  },
  {
    key: "word-games",
    /*
     * WORD GAMES 言葉遊び. Other (2026-09-25, the owner: "a special OTHER category"
     * for a word puzzle of our own) became Solo games the same day as Dice
     * joined Party games, and on 2026-10-01 Word games, when the owner regrouped:
     * Tsunagi went to Logic puzzles, and what is left is the games made of
     * letters. Gomoji, Kumimoji (a crossword of your own tiles, alone or up
     * to eight round one device), Koushi (words swapped into a lattice) and
     * Superghost, the word game for two to eight from Party games.
     *
     * The key was `other`; it is `word-games` now, and `other` is
     * `FAMILY_ABSORBED` into it, so a `firstOfFamily` row paid under it
     * counts as this family met.
     *
     * 言葉遊び (kotoba asobi): word play, the everyday word for games made of
     * words, from riddles to shiritori.
     */
    title: "Word games",
    kanji: "言葉遊び",
    blurb: "Games made of letters: a hidden word to find in six guesses, in English, French, German or kana, a crossword to build from your own tiles, six words to swap into a lattice, a word to add letters to without finishing it, a country to name from its shape, flag or capital, and seven letters in a hive to make words from.",
    /* One Gomoji: its languages and word lists are settings of it, chosen on its set-up (`gameSettings.ts`, the owner, 2026-09-28). */
    /* On the set-up screen since 2026-09-30: its puzzles each draw their own preview there (`PuzzleBoardPreview`). */
    /* Kuniate (2026-10-30): one card, with its outline, flag and capital chosen on its set-up. Letters are how it is answered: a name typed, in six guesses, as a Gomoji's word is. */
    games: ["gomoji", "kumimoji", "koushi", "superghost", "kuniate", "hachinosu"],
  },
  {
    key: "karakuri",
    /*
     * KARAKURI からくり (2026-10-05). Eight small games for a finger, from the
     * open-source package `@johnmorrisdotca/karakuri`: a block to slide out, a
     * tube to pour, a plate to unscrew, a pin to pull, a rope to cut, a line to
     * draw, an arm to stretch and a story to choose a tool for. Each has five
     * levels (Choice Story four stories) that step up, and is played alone, in a
     * minute or two a level.
     *
     * CASUAL, A KIND OF ITS OWN (`lib/casual/`, docs/plans/casual-games/README.md):
     * not a rule variant (no two colours, no engine, no ladder), not a puzzle
     * (a puzzle here is checked on the server and earns points) and not a party
     * game (a party is who sits round the table). Nothing of a casual game ever
     * reaches the server: the levels won are kept in the browser, shown in My
     * games, and worth no points and no XP. So, like Party games, this family is
     * all at home and none recorded: it counts towards no award
     * (`RECORDED_FAMILIES`), keeps no ladder, and has a page of its own at
     * `/games/karakuri` (`familyPagePath`).
     *
     * からくり: a clockwork contrivance, the word for a mechanism, a trick
     * with moving parts, and for a toy that works by one; every game here is a
     * small mechanism to set going.
     */
    title: "Karakuri",
    kanji: "からくり",
    blurb: "Small games for a finger, a minute or two a level. Slide a block out, pour the colours apart, unscrew the plates, pull the pins in the right order, cut the right rope, draw a shelter, stretch an arm round the pegs, or choose the right tool for the job. Played alone, never rated, nothing to sign up for.",
    games: ["gridEscape", "tubeSort", "nutsAndBolts", "pinRescue", "ropeCut", "saveTheCharacter", "stretchGrabber", "choiceStory"],
    notOnSetUp: "A casual game has one choice, its level, made on the game's own set-up page; the set-up screen makes a game between two seats.",
  },
  {
    key: "houseki",
    /*
     * HOUSEKI 宝石 (2026-10-06). Five gem and stone puzzles from the open-source
     * package `@johnmorrisdotca/houseki`: a column of three to cycle and drop, a
     * pair to turn into chains (with magnetic stones and weather in two more
     * campaigns), a group of stones to take, a neighbour to swap, and a block of
     * four to set down on a floor that turns magnetic. Each has fifty to a
     * hundred graded levels, lessons, and (but for Magnetic Blocks) a Daily.
     *
     * A HOUSEKI GAME IS A KIND OF ITS OWN (`lib/houseki/`, docs/plans/houseki/README.md):
     * played by the package in the browser and kept there until it is finished,
     * like a casual game, but a won level is also written to the server, which
     * plays the game again from its start before it counts, and it is worth points
     * on the ladder (`lib/points/housekiLadder.ts`). It earns no rating and no XP,
     * and its games are not among the ones an award is counted over
     * (`RECORDED_GAME_KEYS`), so the family counts towards no award
     * (`RECORDED_FAMILIES`) and has a page of its own at `/games/houseki`.
     *
     * 宝石: a gem or precious stone, which is what every piece of these games is.
     */
    title: "Houseki",
    kanji: "宝石",
    blurb: "Gem and stone puzzles for one, a level at a time. Cycle a falling column of three, turn a pair into chains, take groups of stones, swap neighbours, set a magnetic block down on a floor that pulls, or lay three shapes on a board and clear full lines. Fifty or more graded levels in each, with lessons and a Daily, played alone. A level won earns points.",
    games: ["fallingTriplets", "colourChains", "stoneCollapse", "gemSwap", "magneticBlocks", "tsumiki"],
    notOnSetUp: "A Houseki game is set up on its own page, where a level, a lesson, the Daily or a free game is chosen; the set-up screen makes a game between two seats.",
  },
];

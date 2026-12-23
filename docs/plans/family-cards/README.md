# The family card games: Hearts, Big Two, President, Go Fish, Crazy Eights

The owner, 2026-09-29, HIGH: "top 5 family card games, like Hearts, Big 2,
President/AKA A-hole, Go Fish? You can suggest the most popular other games
that I'm missing." The deck they are played with, and Solitaire beside them in
the Cards family, are `docs/plans/cards/README.md`.

Board row: `family-card-games-hearts-big-2-president-go-fish-and-crazy-eights`.

## Each is a party game

A family card game is a table of three to eight round one device, played
through, never rated, and kept in the browser it is played in. That is what a
`PartyKind` already is (`docs/plans/party-games/README.md`).

What a card game adds to a party game:

- **A computer in any seat.** `PartyRules.start` takes the seats a computer plays (`computers`, one a seat) after the seed. Every table needs at least one person.
- **Hands nobody else may see.** This is the table's job, not the rules'. With two or more people, the table covers every hand between turns and asks for the device by name, as Tenka and Mexican Train do. A table of one person and computers never asks.

The rules are Toranpu's (the open-source card package, github.com/johnmorrisdotca/toranpu, `src/games/` there, one folder a game, installed from npm at an exact version); `src/lib/cardGames/` forwards to them, so every import of the old paths still works, and keeps the site's copy (`cardGames.copy.ts`), shelf order and party typing. They are pure: every move returns a new game. Each game is kept as its table, its seed and its moves (`cardGameCodec.ts`), and a game read back is replayed from them. So a reload re-deals exactly, and can never re-deal.

`CardGameRules<S, M>` is `PartyRules` plus three things:

- `toPlay`, since Hearts passes seat by seat and Go Fish asks again after a catch;
- `computer`, which reads a view of only its own seat's hand and the public table (`<game>View`); tests hold that it cannot see other hands;
- `seats`.

### Where they live, and the gate's one line

The five are at home in **Cards** 札, beside Solitaire, and not on Party games.
A card game is the kind of game it is; who is round the table is how it is played.

Cards is a family a recorded game (Solitaire) calls home. The party gate used to ask that a party game's family keep no records. It now asks the question that line protected, of the game itself: a party game is never in `RECORDED_GAME_KEYS`, so nothing unrecorded counts towards an award. A family that keeps no records still has its own page at `/games/<key>`. The family's first, and its award, are Solitaire's alone.

### Kept out of the server

The table, its Play button and its My games card are all loaded in the browser only (`cardTableClient.tsx`, `next/dynamic` with `ssr: false`), as Mexican Train's are. The server's functions never carry the five games' rules, their computers or the deck's drawing.

`PARTY_RULES` names the card rules, and only the gate imports it.

Rules code a browser spec may import (`src/lib/cardGames/`, `src/lib/cards/`) uses relative imports or the Toranpu package name (`@johnmorrisdotca/toranpu`, from `node_modules`), never `@/`. A rule change is made in the Toranpu repository with its test there and a CHANGELOG line, released as a new version (a tag runs its Release workflow, which publishes it to npm), and the site takes it with `pnpm add @johnmorrisdotca/toranpu@<version> --save-exact`.

The cards make a sound when the table asks, through Toranpu's `card-sounds` (Kenney's Casino Audio, CC0): `useCardSounds` in `src/components/cards/` plays a shuffle and a deal when a hand is dealt, one card when one is drawn and a card played when one leaves a hand, read from how many cards the hands hold, so every table sounds alike whatever its moves are called. It is off until the table's "Card sound" button turns it on, remembered in the browser, and nothing is fetched until then.

Beside it, the table's felt is chosen on the square patches every board offers (`FeltPatches`, saved to the account as Kumimoji's is), and the cards' back on a row of small cards (`CardBackPicker`): the Itsutsu back by default, or Toranpu's classic red, classic blue or ink dots (`@johnmorrisdotca/toranpu/card-backs`). The back is kept in the browser and read by every face-down card the site draws (`ChosenCardBack`), Solitaire's stock included; the server and the pictures always draw the Itsutsu back.

## Which tables draw cards, and with what (audit 2026-10-02)

| Table | Draws its cards with | Toranpu's art? |
|---|---|---|
| Hearts, Spades, Euchre, Oh Hell, Cribbage, Gin Rummy, Big Two, President, Go Fish, Crazy Eights, War | the site's own deck: `PlayingCard`, through `CardHand`, `CardPile` and `LaidCard` | the rules are Toranpu's; the faces are ours; the back is ours unless the reader chose one of Toranpu's (`ChosenCardBack`) |
| Solitaire, FreeCell, Spider | the same `PlayingCard` | the same |
| Hitotsu | `HitotsuCardDrawing`, from its own package | the package's own deck |
| Tenka | Toranpu's back and the Tenka package's territory card, through `TenkaDressed.tsx` (0.499.0) | yes |

The faces were left alone on purpose. One component draws every card on the
site (`PlayingCard`), its faces are the Itsutsu deck the owner chose (kanji courts,
the brand's five stones on the ace of spades, "drawn by us"), and the back
already offers Toranpu's three. Swapping the faces to Toranpu's English or
plain design would change fourteen tables and the pictures taken of them in one
move, which is a decision about the brand's deck and not a refactor. If the owner
wants Toranpu's faces they belong beside the back choice, as a deck choice
(`CardBackPicker`'s row), loaded in the browser only like the rest.

## The table

One table plays all five (`src/components/party/cards/`). What each game plays is its adapter (`cardAdapters.ts`: `heartsAdapter`, `climbAdapters` for Big Two and President, `goFishAdapter`, `crazyEightsAdapter`). An adapter turns a person's choice into a move; the rules decide it.

- **The set-up:**
  - how many players and how long;
  - a person or a computer in each seat, with names if you like. The first seat is whoever holds the device, and the rest open as computers;
  - the live table dealt for that many beside it;
  - every seat's row always laid out, so nothing changes height.
- **The play screen:**
  - everybody else in a row along the top, each with a card back, a count, their standing and whether a computer plays them;
  - the table in the middle, a `BoardFrame` in the reader's wood, twice as wide as tall;
  - the hand of whoever holds the device along the foot (`CardHand`);
  - the presses under the hand, and the scores.
- **Moving a card:**
  - tap cards to choose them (they rise), then press Play, Pass, Give, Ask, Draw or Call a suit;
  - or drag a card onto the table, or onto a player in Go Fish;
  - or tap a chosen card again to play it at once, where it has one obvious move.
- **Computers:** a computer plays its own seat 650 ms after its turn comes (`useCardComputer`), in the browser, waiting while the tab is hidden.
- **Kept and waiting:** the game is kept in `localStorage` after every move (`cardTableStores.ts`, on `keptInBrowser`). It waits in My games under Pass and play, and the Play button reads Continue while it lasts.
- **How long a game lasts, in each game's terms (its "size"):**
  - Hearts: to 50 or 100 points;
  - Big Two: 1, 3 or 5 deals;
  - President: 3, 5 or 7 rounds;
  - Go Fish: one deal;
  - Crazy Eights: to 50, 100 or 200 points.

## The computers, measured

Two hundred games at each game's default table: one computer against random players, with the other seats random.

| Game | The computer won | By chance alone |
|---|---|---|
| Hearts | 194 | 50 |
| Big Two | 190 | 50 |
| President | 197 | 50 |
| Go Fish | 163 | 67 |
| Crazy Eights | 128 | 67 |

How each plays:

- **Hearts** passes the queen and the high spades above her and voids short suits. It ducks under tricks and dumps the queen on a winning king or ace.
- **Big Two and President** shed their low plays, keep pairs together and save aces and twos.
- **Go Fish** remembers every ask, including who lacks a rank until they next draw unseen.
- **Crazy Eights** keeps its eights and calls its longest suit.

## The gate

- `party.coverage.test.ts` plays every table each game offers sixty times with random players. Every game ends, and every seat wins at least once.
- It also checks that each game is kept and read back exactly, and asks every other question of the New Game Gate.
- `cardGames.party.test.ts` names each game beside the party rules.
- `cardGames.simulation.test.ts` and the tests beside each game hold the rules and the computers.
- `e2e/card-games.spec.ts` plays each game at the table: tap, drag, double tap, the ask, the hidden hand passed on by name, and the game waiting in My games.

## Decisions to review

1. Each game is a `PartyKind`, at home in Cards rather than on Party games, and the party gate's family line was loosened as above.
2. "Size" is the game's length in its own terms: Hearts 50 or 100 points (default 100); Big Two 1, 3 or 5 deals (3); President 3, 5 or 7 rounds (3); Go Fish one deal; Crazy Eights 50, 100 or 200 points (100).
3. Seats: Hearts 3–4, Big Two 2–4, President 3–8, Go Fish 2–6, Crazy Eights 2–7, with at least one person at every table.
4. In Big Two and President, a pass holds until the trick clears. In Big Two the lowest card dealt leads every deal, not the winner of the last.
5. President's titles are President, Vice-President, Citizen, Vice-Beggar and Beggar. The ruder name is never used. The kanji is 大富豪.
6. In Crazy Eights you draw only when you cannot play, one card, and may play it if it matches. An eight turned up to start goes under the stock. The first player moves round each hand.
7. In Hearts the queen of spades does not break hearts. Shooting the moon is scored, but the computer never tries it.
8. Kanji: ハーツ, 大老二, 大富豪, 魚釣り, クレイジーエイト.
9. With two or more people, even the first turn is covered until its player says they have the device.
10. The table is 8 across by 4 down, and on a desk it keeps to a hand's width (`max-w-2xl`).
11. A double tap plays the card only where it has one obvious move. An eight waits for its suit to be called, and a Go Fish card waits for a player unless only one can be asked.

## For the owner: the next most popular family card games

- **Spades**: Hearts' partnership cousin, four players in two teams bidding tricks. The most-played card game online in North America after Solitaire and Hearts.
- **Gin Rummy**: the classic two-player game of sets and runs.
- **Euchre**: a fast four-player partnership trick game with a 24-card deck, huge in Ontario and the Midwest.
- **Cribbage**: counting fifteens and runs for two, on a peg board we would draw.
- **Oh Hell**: a trick game for 3 to 7, bidding the exact number of tricks as hands grow and shrink.
- **Old Maid** and **War**: children's games with almost no decisions, so a poor fit here.

**Recommended next: Spades.** It reuses almost all of Hearts: the trick engine, following suit, the seat order and the computer's trick-taking sense. It adds bidding and teams, and it is the most played of the list. After it, Gin Rummy, the best two-player game still missing.

## Spades (2026-09-30), and the Tricks family

Spades is the first of the next five, built as the plan above recommended: Hearts' trick engine with bidding and partnerships (`src/lib/cardGames/spades/`, `spadesAdapter.tsx`).

- **Always four**, partners across the table: seats 0 and 2 against 1 and 3, any of them a computer.
- **Bids** are nil or one to thirteen, pressed under the hand. No blind nil, and no ten-for-two-hundred bonus bid.
- **Scoring**: ten a trick bid and one a bag when the contract is made, minus ten a trick bid when it is not; every ten bags cost a hundred. Nil is a hundred either way, its bidder's tricks count for nothing towards the contract and are bags.
- **Length**: to 200, 300 or 500 points (500 the usual game). A partnership that sinks to minus the total loses, which also means a game of random bids always ends. Level at the end, another deal.
- **The computer** bids what its hand is worth (aces, guarded kings, long spades, voids beside three or four spades), nil only on a hand of nothing and never beside a partner's nil. Measured over 300 deals of four computers: the table bids 11.6 tricks on average and makes its contract 92% of the time.

**The Tricks family** トリック (renamed **Table cards** 場札, `/games/table-cards`, on 2026-10-01, when Hitotsu joined it and Colour cards went; `tricks` is `FAMILY_ABSORBED` into `table-cards`). A shelf holds eight games (`FAMILY_MOST_GAMES`). Cards had six; FreeCell and Spider, and Gin Rummy, Euchre, Cribbage and Oh Hell after Spades, would have made thirteen. Hearts and Spades moved to a new family, Tricks, at `/games/tricks`, off the set-up screen as Dominoes is. Cards keeps Solitaire (its award untouched) and the shedding games. Euchre, Oh Hell and Cribbage are to join Tricks; Gin Rummy joins Cards. The owner was asked on the thread; this is the recommended option, taken while the answer is awaited.

## Gin Rummy (2026-09-30)

The classic game for two (`src/lib/cardGames/ginRummy/`, `ginRummyAdapter.tsx`), at home in Cards.

- **A turn** is two moves: draw (the stock, or take the discard), then throw a card or knock with it. The card just taken may not be thrown straight back.
- **Melds** are found for the player: `bestLayout` searches every set and run over the hand as a bitmask for the least deadwood, and the table shows "Your deadwood" as it stands.
- **Knocking** with ten or less; the defender's own melds are laid first, then whatever fits the knocker's melds is laid off, a run grown a card at a time. Gin is 25 plus their deadwood with nothing laid off; an undercut is the difference and 25 to the defender. Two cards left in the stock with nobody out is a drawn hand.
- **Left out**, as house rules on the rules page: the offer of the first upcard (the first player simply draws), and the box, line and game bonuses. Length is 50, 100 (the usual) or 150 points.
- **After a hand**, the table lays both hands down, melds first, with who scored, until both players have thrown once in the next.
- **The computer** takes the discard only when it goes straight into a meld, throws the card leaving least deadwood (not one near a card the other player picked up, when another costs the same) and knocks as soon as it can.
- **The party gate** plays it with `sensible`: random draws and throws, but a knock whenever one is offered, since a uniformly random player almost never knocks and every hand would be drawn.

## Euchre (2026-09-30)

Four players in two partnerships with the twenty-four cards from nine to ace (`src/lib/cardGames/euchre/`, `euchreAdapter.tsx`), at home in Tricks.

- **Making trumps**: five each and one card turned up. From the dealer's left, each orders it up or passes; ordered, the dealer picks it up and throws one card away. If all four pass it is turned down, and each may name another suit or pass. **Stick the dealer**: the dealer, last in that round, must name one, so no hand is thrown in.
- **The bowers**: in trumps the jack is highest, then the jack of the same colour, which is a trump and no longer of its own suit for following. The hand is sorted that way once trumps are made.
- **Scoring**: the makers score one for three or four tricks and two for all five; held to two or fewer they are euchred and the other side scores two. To 5 or 10 points (10 the usual).
- **Left out**, said on the rules page: going alone.
- **The computer** weighs each suit as trumps (bowers, trump ace and king, side aces, a void it can trump into) and makes trumps with a hand worth about two tricks with its partner's help, counting the turned card for or against it by who deals. Measured over 2,000 hands of four computers: the makers win 81% of them, and take all five in 17%.

## Cribbage (2026-09-30)

The two-player game (`src/lib/cardGames/cribbage/`, `cribbageAdapter.tsx`), shelved in Tricks: it is not a trick-taking game, but it is played a card at a time round the table, and Cards was full at eight. Worth the owner's look when he reviews the shelves.

- **A hand**: six each, two laid to the dealer's crib (the other player first), the starter cut (a jack is two to the dealer), then the pegging and the show. Seat one deals the first hand, and the deal alternates.
- **The pegging** scores fifteen, thirty-one, pairs (2, 6, 12) and runs in any order. A go is not a press: when neither player can lay a card, whoever played last scores one and the count starts again, and the last card of all scores one. The table writes the count and what the last card scored.
- **The show** is counted for both players: fifteens, pairs, runs (each way a run can be made), four for a flush in the hand or five with the starter (the crib only with five), and nobs. The other player first, then the dealer, then the crib, and the game ends the moment someone reaches the total, even partway through. The next hand opens with the last show laid out on the table until the crib is laid.
- **Length**: 121 (the usual) or 61. The score is numbers beside each name, no pegboard. No muggins, since nothing is claimed by hand.
- **The computer** keeps the four cards whose show averages most over every starter it could be cut, counting the two thrown for its own crib or against the other's; pegging, it takes the most points now, keeps the count off five and twenty-one, and leads low. Measured over 200 games against random play it wins 99.5%, its hands averaging 8.1 points; a game runs about nine hands.

## Oh Hell (2026-09-30)

The last of the five (`src/lib/cardGames/ohHell/`, `ohHellAdapter.tsx`), at home in Tricks: three or four players each for themselves, since the table lays a trick out for three or four.

- **Deals** climb from one card each to seven; the long game (13 deals, the default) comes back down to one, the short one (7) stops at the top. Seven is the most at three players as at four. After each deal the next card is turned up for trumps, and stays in the table's corner.
- **Bids** are exact, nought up to the cards in hand, from the dealer's left. The dealer bids last and is not offered the number that would make the bids add up to the tricks there are.
- **Scoring**: ten and the bid for exactly the bid, nothing otherwise, nothing taken away. The highest score after the last deal wins, and a tie at the top is shared.
- **The computer** bids the nearest allowed number to what its hand is worth (high and long trumps, side aces, and kings in a short hand), takes tricks as cheaply as it can while it needs them, and ducks with its highest losing card once its bid is made. Measured over 100 games of four computers, a bid is made 56% of the time; over 100 games against three random players it has the top score 88% of the time.

## War (2026-10-01)

The eleventh (`src/components/party/cards/warAdapter.tsx`, `src/lib/cardGames/war/warWords.ts`, rules and computer Toranpu's since 2.14.0), at home in Tricks like Cribbage, since Cards is full: two players, and **nobody ever chooses a card**.

- **Rules** (Toranpu's): the pack dealt out face down, 26 each; each turn both top cards are turned over and the higher (ace high) takes both under its pile; a tie is war, three cards face down and one up, again and again; a player who cannot lay a war's four cards loses it; won cards go back shuffled from the seed, so a game cannot circle for ever and a kept game replays exactly. The turn limit is the "size": the player holding more cards wins when it runs out, level piles share it.
- **Lengths offered**: 50, 100 (the default), 200 and 1000 turns. Toranpu's table lists a fifth, 25, which the site leaves out because a set-up offers at most four boards; 25 turns would end nearly every game on a count of cards anyway (`CARD_GAME_SPECS` in `cardGames.constants.ts`).
- **The table** is an `open` adapter (`cardTable.types.ts`): nothing is hidden, so `CardPlay` draws no hand, no seats row and no pass-the-device cover, however many people sit at it, and one press, "Turn the cards over", plays the only move there is. Each pile lies face down at its end with its count; the last turn lies between them, and in a war the card that tied, one stack of face-down cards and the deciding card, the deciding one nearest the middle. A line under the table says what each player turned over and who took the cards.
- **Keep turning** is a quiet toggle beside the press (`useKeepTurning`): a turn every 0.45 s until the game ends or it is switched off, a browser timer that waits while the tab is hidden, since a game of 100 turns would otherwise be 100 presses. A table of two computers plays itself, as every card table's computers do.
- **Ending**: `adapter.ending` words how it ended (a pile that holds every card, a war that could not be finished, a draw, the turns running out) and says when it was a draw, so level piles show as a draw and never as a double win.
- **Not rated, no ladder**: like every card game here it is a party game, kept in the browser and filed in its player's history, and a game of pure chance gives a ladder nothing to measure.

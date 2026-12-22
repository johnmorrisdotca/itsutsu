import type { PartyKind } from "./party.types";
import { SUGOROKU_TABLE_WORDS } from "./sugoroku/sugorokuRulesPage";

/**
 * What each table says of itself on its rules page: how a turn is made on
 * it, and its house rules — the ways this site's table keeps the game, and
 * (`more`) any rule of the game's own the table has had to settle.
 */
export const PARTY_TABLE_WORDS: Record<PartyKind, { turn: string; house: string; more?: readonly string[] }> = {
  dotsAndBoxes: {
    turn: "The line at the top says whose turn it is, by name, colour and letter. Tap between two dots to draw; when you close a box it says so, and it is still your turn.",
    house: "Every claimed box carries its owner's letter as well as their colour, so nobody has to tell two colours apart to count.",
  },
  superghost: {
    turn: "The line at the top says whose turn it is, by name, colour and letter. Tap a letter on the keyboard, then Add before or Add after; or press Challenge. When challenged, type the word you had in mind and press Enter: the game checks it against its word list.",
    house:
      "The site checks every word against its own list: SCOWL's English words, and the readings of JMdict for Japanese. A word named that is not in the list is handed back to try again, rather than losing the round to a typo; say you cannot name one to give the round up. Each player's letters are written out beside their name, and a player who is out is struck through as well as greyed.",
  },
  mancala: {
    turn: "The line at the top names whose turn it is and which rules are being played. Tap one of your own pits, ringed in your colour, to sow it: the seeds fall one at a time, and the line beneath says what the last one did, another turn or how many were captured.",
    house: "Every pit and store shows how many seeds it holds as a number beside the seeds themselves, so nobody has to count them.",
  },
  tenka: {
    turn: "The bar under the map says whose turn it is and what comes next: Place, Attack, Fortify, End turn. Tap a territory to choose it — the ones it can reach light up — then tap where to go. On a phone the map comes close when you choose where to attack or move from; tap a continent's name under the map to look at it, pinch or scroll to zoom, drag to look round, and World to see it all again. A tap on the sea takes the nearest territory within a fingertip.",
    house: "Every territory shows its owner's letter as well as their colour, so nobody has to tell two colours apart to count. The neutral army is grey, with N.",
    more: [
      "Starting armies: forty each for two players (and forty for the neutral army), thirty-five each for three, thirty for four, twenty-five for five, twenty for six. They are placed at random to start quickly, or by hand, one at a time round the table, if you choose.",
      "The defender always throws as many dice as allowed — two with two armies or more, one with one — since more never hurts a defence. Dice are thrown by the game, not by a person, and a reloaded page throws nothing again: every die is kept with the game.",
      "A card shows a territory and one of three kinds: land, sea or air. A set that includes a territory you hold puts two more armies straight onto it. Cards traded in go back under the deck once it runs out.",
      "Choose Several devices at the set-up and each player plays on their own phone or computer: a buddy, anyone with the link, in any seat. Each sees their own cards face up and how many everybody else holds; the table waits on My games between turns.",
    ],
  },
  mexicanTrain: {
    turn: "Hands are secret: between two people's turns the table covers the hand and names who to pass the device to, and it shows only once that player says it is them. Drag a tile onto the end of a train, or tap the tile and then the train; tap a tile twice to lay it on the only train it fits, when there is just one. The trains it may go on are lit. With nothing to lay, press Draw, then lay the tile drawn or press Pass.",
    house:
      "Each train shows its last few tiles and how many are laid on it before them, so the table fits a phone and every open end is where it always is; a marker out is drawn at the train's start. Pips are drawn in a colour of their own for each number, as most double-twelve sets are, so a nine and a twelve are told apart at a glance. The set-up offers the common house rules: a short game of half the rounds, chained doubles, and a Mexican Train that only opens once your own train has started. Computer players can take any seat, and play in the browser. Choose Several devices at the set-up and each player plays on their own phone or computer, a buddy, anyone with the link or a computer in any seat, and sees only their own tiles; the table waits on My games between turns.",
  },
  diceWar: {
    turn: "The line at the top says which round it is and what the last throw did. Press Roll the dice: every person at the table throws at once, the computers' dice come with theirs, and each player's dice and their total are written in their row. The highest total scores; players tied for it are ringed and marked War, and only they roll again.",
    house:
      "The dice are thrown by Korokoro, the open-source dice package behind the Dice tab, from your device's own cryptographic generator, and every throw is kept with the game, so a reloaded page throws nothing again. A computer's dice come from the game's seed. Nothing is hidden, so there is no device to pass: anybody at the table presses Roll. The sound of the dice is off until you turn it on.",
    more: [
      "A war left to computers alone is thrown for them, a moment after the last throw.",
      "A round that ties again and again goes on; after a hundred wars it is called off and nobody scores, which with two or more sides to a die never happens in practice.",
    ],
  },
  pig: {
    turn: "The line at the top says whose turn it is and what the turn has made so far. Press Roll, or tap the tray, to throw the die; press Bank to keep the turn's points. The table lists everybody's score, and what the player to move has at risk.",
    house: "The die is thrown by the game from a fresh random seed, and every throw is kept with the game, so a reloaded page throws nothing new. A computer can take any seat and plays in the browser, a moment at a time so the table can watch. The sound of the dice stays off until you turn it on.",
  },
  tenThousand: {
    turn: "The line at the top says whose turn it is and what the turn has made so far. Press Roll, or tap the tray, to throw. Tap the dice you want to set aside, and the press under the tray says what they score; press Set aside, then Roll to throw what is left or Bank to keep the turn. Dice that score nothing cannot be chosen together with ones that do.",
    house: "The dice are thrown by the game from a fresh random seed, and every throw is kept with the game, so a reloaded page throws nothing new. A computer can take any seat and plays in the browser, a moment at a time so the table can watch. The sound of the dice stays off until you turn it on.",
    more: ["There is no least score to get on the board, and nothing extra for a second set of three thrown later in the turn: only dice from the same throw score together."],
  },
  liarsDice: {
    turn: "Your dice are shown under the table's bid, and nobody else's. Choose how many and which number and press Bid, or press Liar! to call the last bid. Between two people at one device the table covers the dice and names who to pass it to, and shows them only once that player says it is them. After a call everybody's dice are shown until the next one.",
    house: "Every throw is drawn by the game from a fresh random seed and kept with it, so a reloaded page throws nothing new, and asks who is holding the device before it shows any dice. A computer can take any seat, and plays in the browser from its own dice and how many are on the table.",
    more: ["Ones are wild and cannot be bid on. A bid may be as many dice as are left on the table and no more, and the loser of a call opens the next round, or the next player round if that was their last die."],
  },
  sayu: {
    turn: "The line at the top says whose turn it is. Press Roll, or tap the tray, to throw a die for each of your counters, three at most. Under each die it says where its counter went, and the table lists everybody's counters and the pot. A player with no counters is passed over until somebody hands them one.",
    house: "The dice are thrown by the game from a fresh random seed, and every throw is kept with the game, so a reloaded page throws nothing new. Counters exist inside this one game: everybody starts level, and nothing is bought, carried over or swapped for XP, IP or stars.",
  },
  yacht: {
    turn: "The line at the top says whose turn it is and which roll this is. Press Roll, or tap the dice tray, to throw; tap a die to hold it (it is ringed and marked HELD) and tap again to let it go. Every box you could write the dice into shows what it would score; tap one to write it down, and the dice pass on.",
    house:
      "Dice are thrown by the game from a fresh random seed, and every roll is kept with the game, so a reloaded page throws nothing again. A computer can take any seat and plays in the browser, a moment at a time so the table can watch. The sound of the dice is off until you turn it on.",
    more: ["A second Yacht scores nothing more: once the Yacht box is filled, five of a kind is written into another box like any other throw."],
  },
  pachisi: {
    turn: "The line at the top says whose turn it is. Press Roll the dice to throw. The values you may use appear under the dice: choose one (the first that can move is chosen for you), then tap a ringed pawn to move it that far. A 20 or a 10 you earn joins them. When both dice add up to five, a button enters a pawn with the two together.",
    house:
      "Dice are thrown by the game from a fresh random seed, and every throw is kept with the game, so a reloaded page throws nothing again. A computer can take any seat and plays in the browser, a moment at a time so the table can watch. The sound of the dice is off until you turn it on.",
    more: ["A pawn entering onto its own entry square takes a lone opponent standing there, though the entry square is otherwise safe.", "Two players sit on opposite arms of the cross."],
  },
  hitotsu: {
    turn: "The line over the table says whose turn it is, which colour to follow, and which way play is going round. Your hand is along the foot of the table: tap a card to choose it (it rises) and press Play, or tap a card twice to play it at once. A wild asks which colour to call, and a seven, with sevens and zeros on, which player to swap hands with. With two cards left, press Hitotsu! before you play. Facing a draw, press Take it — or stack, or Challenge a Wild Draw Four. A computer plays its own seat by itself, a moment after its turn comes.",
    house:
      "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every card carries its colour's element in its corners — 火 red, 土 yellow, 木 green, 水 blue — so colour is never the only sign of it. Choose Several devices at the set-up and each player plays on their own phone or computer: a buddy, anyone with the link or a computer in any seat, each seeing only their own hand.",
    more: [
      "The house rules, each a choice at the set-up, the published rule first:",
      "Stacking: off (the published rule); the same card, a Draw Two on a Draw Two and a Wild Draw Four on a Wild Draw Four; or any draw card (progressive draw), a Wild Draw Four on a Draw Two too, and a Draw Two of the colour called on a Wild Draw Four. The next player who cannot stack takes the whole total.",
      "Jump-in: a card identical to the one on top, the same colour and the same number or symbol, may be played out of turn by anybody holding one, and play goes on from them. Played at a table of one person with computers, where the other hands are the computers'.",
      "Sevens and zeros: a seven swaps your hand with a player of your choice, and a zero passes every hand on, in the direction of play.",
      "Draw until you can play: draw until a card goes, rather than one.",
      "No bluffing: a Wild Draw Four may go down only when you hold nothing of the colour on top, and it cannot be challenged.",
      "Party mode: five cards each, one hand, and stacking, jumping in and sevens and zeros on.",
      "The first card turned up is always a number; an action card or a wild turned up goes back under the stock. A draw card played as your last card is still taken by the next player, and counts against them.",
    ],
  },
  gunjin: {
    turn: "The line at the top says whose turn it is. Before a game the screen names who to pass the phone to and shows nothing until they press that it is them. To arrange your pieces, press Shuffle for a layout, tap one of your pieces and then another piece or an empty square on your side to swap or move it, and press Finish setup. To move, tap one of your pieces and then a lit square; moving onto an enemy piece fights it.",
    house:
      "Your ranks are on the screen only on your own turn, and the other side's never: after a move the phone is covered again and names who to pass it to. A fight tells both players only what was taken (on Capture Flag, both ranks, as its rules say), and at the end of a game every piece is shown. Every piece carries its rank in letters as well as its colour. The game is kept in this browser as the two arrangements and the moves, so closing the tab does not lose it, and the board is covered again whenever the page is opened. Choose Several devices at the set-up and each player plays on their own phone or computer: the server keeps both arrangements and sends each player only their own ranks, never the other side's.",
    more: [
      "Gunjin Shogi and Luzhanqi Mini mark their headquarters and camps on the board, and Capture Flag shades its lakes. A game ends by a flag, by a side with no move, by resigning, or by a draw that both sides agree to.",
      "There is no computer player: the package has none, so both seats are people. Hidden Hasami, the package's fifth game, is not offered here.",
    ],
  },
  ...SUGOROKU_TABLE_WORDS,
  hearts: {
    turn: "The line over the table says whose turn it is, by name. Your hand is along the foot of the table: tap a card to choose it (it rises), then press the button for the play; or drag it onto the table; or tap a card twice to play it at once, where that is the only thing it can do. A computer plays its own seat by itself, a moment after its turn comes. Passing, choose three cards and press Pass.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: ["The computer never tries to shoot the moon, though it will be charged the twenty-six if you do."],
  },
  bigTwo: {
    turn: "The line over the table says whose turn it is, by name. Your hand is along the foot of the table: tap a card to choose it (it rises), then press the button for the play; or drag it onto the table; or tap a card twice to play it at once, where that is the only thing it can do. A computer plays its own seat by itself, a moment after its turn comes. Choose every card of a pair or a five-card hand before pressing Play; Pass gives up the trick.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: ["The lowest card dealt leads every deal, not the winner of the deal before."],
  },
  president: {
    turn: "The line over the table says whose turn it is, by name. Your hand is along the foot of the table: tap a card to choose it (it rises), then press the button for the play; or drag it onto the table; or tap a card twice to play it at once, where that is the only thing it can do. A computer plays its own seat by itself, a moment after its turn comes. Choose every card of a pair or a set before pressing Play; Pass gives up the trick. Handing cards over, choose them and press Give.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
  },
  goFish: {
    turn: "The line over the table says whose turn it is, by name. Tap a card in your hand to choose its rank, then tap the player to ask, or choose them and press Ask. Everything asked and answered is written under the table, as it would be said aloud.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
  },
  crazyEights: {
    turn: "The line over the table says whose turn it is, by name. Your hand is along the foot of the table: tap a card to choose it (it rises), then press the button for the play; or drag it onto the table; or tap a card twice to play it at once, where that is the only thing it can do. A computer plays its own seat by itself, a moment after its turn comes. An eight asks which suit to call. Press Draw when you cannot play, and Pass when the card you drew cannot be played either.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: ["You may draw only when you cannot play, one card at a time, and may play the card you drew if it matches.", "The first player moves one seat round the table each hand."],
  },
  spades: {
    turn: "The line over the table says whose turn it is, by name, and who their partner is. To bid, press Nil or a number of tricks under your hand. Then your hand is along the foot of the table: tap a card to choose it (it rises), then press Play; or drag it onto the table; or tap a card twice to play it at once. A computer plays its own seat by itself, a moment after its turn comes. Beside each name is what they bid and how many tricks they have taken.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "Partners are the first and third seats against the second and fourth, and any of them may be a computer.",
      "There is no blind nil, and no bid of ten tricks for a bonus: a bid is nil or one to thirteen, scored as above.",
    ],
  },
  ginRummy: {
    turn: "The line over the table says whose turn it is, by name. Press Draw from the stock, or Take to pick up the card on the discard pile. Then tap a card in your hand to choose it (it rises) and press Throw, or tap it twice to throw it at once; with ten or less of deadwood, press Knock instead (it reads Gin! with none). Your deadwood at its best is written on the table. A computer plays its own seat by itself, a moment after its turn comes.",
    house: "When two people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; one person against the computer never asks. The other hand is drawn face down, and the table works out every hand's melds for you, laying down the best. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "The first player of each hand simply draws, from the stock or the upcard: there is no offering of the first upcard. The first player alternates hand by hand.",
      "When a knock is laid down, the other player's melds are laid first and then whatever fits the knocker's melds is laid off onto them. There are no box, line or game bonuses: the score is the hands' points, and the first to the total wins.",
    ],
  },
  euchre: {
    turn: "The line over the table says whose turn it is, by name, and who their partner is. While trumps are made, press Order up (Pick up, for the dealer) or Pass, and in the second round a Call button for a suit, or Pass. A dealer who picked the card up chooses one card and presses Throw away. Then tap a card to choose it (it rises) and press Play, drag it onto the table, or tap it twice to play it at once. Trumps, and who made them, are written on the table. A computer plays its own seat by itself, a moment after its turn comes.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down, and your hand is sorted with trumps last, the left bower among them. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "The dealer must name trumps if everybody passes in the second round (stick the dealer), so every hand is played.",
      "There is no going alone: every hand is played by all four, and taking all five tricks scores two.",
    ],
  },
  cribbage: {
    turn: "The line over the table says whose turn it is, by name. First choose two cards (they rise) and press Lay to the crib. Then, in the pegging, tap a card and press Play, drag it onto the table, or tap it twice to play it at once; the count and what each card scored are written on the table, and a go is called for you when you cannot play. After the pegging, both hands and the crib are shown and counted on the table. A computer plays its own seat by itself, a moment after its turn comes.",
    house: "When two people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; one person against the computer never asks. The other hand is drawn face down, and the table counts every show for you. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "Seat one deals first, and the deal passes each hand. The score is kept as numbers beside each name rather than pegs on a board.",
      "Nothing is claimed by hand: every fifteen, pair, run, go and show is counted for you, so there is no muggins, taking points a player missed.",
    ],
  },
  ohHell: {
    turn: "The line over the table says whose turn it is, by name. To bid, press a number of tricks under your hand; the one the dealer may not bid is not offered. Then tap a card to choose it (it rises) and press Play, drag it onto the table, or tap it twice to play it at once. The turned card, and so trumps, sit on the table, and beside each name is what they bid and how many they have taken. A computer plays its own seat by itself, a moment after its turn comes.",
    house: "When two or more people share the device, the table asks for it to be passed on by name between turns, and shows nobody's cards until that player says they have it; a table of one person and computers never asks. Every other hand is drawn face down, and your hand is sorted with trumps last. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "Seat one deals first, and the deal passes to the left each time. Hands go no higher than seven cards, at three players as at four.",
      "A made bid scores ten and the bid, and a missed one nothing: no points are taken away for missing, and there is no bonus for a bid of none beyond its ten.",
    ],
  },
  war: {
    turn: "The line over the table says which turn it is and how many the game may last. Press Turn the cards over: both top cards are turned up at once, and a line under the table says what each was and who took them. Press Keep turning to let the turns come by themselves, one after another, until the game ends or you press Stop turning. A computer turns its own cards, so a table of two computers plays itself.",
    house: "Nobody holds a hand and nothing is hidden, so the device is never passed between turns: the two piles lie face down at each end of the table with their counts, and each turn's cards lie between them. A red card carries a fine red line inside its edge, so colour is never the only sign of it. Nothing is rated or kept anywhere but this browser.",
    more: [
      "A war lays three cards face down. Some tables lay one; three is how children play it in many places.",
      "The cards a player wins go back under their pile in a shuffled order, drawn from the game's seed, so a game cannot go round in a circle for ever, and a game read back from this browser plays out exactly as it did.",
      "The turn limit is the table's own, so that a game always ends: when it runs out, the player with more cards wins.",
    ],
  },
  stackUp: {
    turn: "The line over the table says whose turn it is. Tap a card in your hand to choose it, then press the pile to build on, or the discard pile to end your turn on. Your stock card and the top of each of your discard piles are pressed from their own buttons: each says the card, where it comes from and the pile it goes on.",
    house: "Your hand is hidden between turns and the device is handed over, as at every card table here. Everybody's stock pile shows its top card and its count, the four building piles show the card on top and how many are in them, and your own four discard piles show their top cards.",
    more: [
      "The deck is the table's own: twelve of each number from 1 to 12 and eighteen wilds, with no suits.",
      "A game that nobody can move on, with nothing left to draw and a whole round with nothing played, is ended by the table: the player with the fewest stock cards left wins. The game's own rules have no such ending.",
    ],
  },
};

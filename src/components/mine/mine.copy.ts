import type { Say } from "@/lib/i18n/messages.types";
import { countValues } from "@/lib/i18n/formats";
import type { MyGameGroup } from "@/lib/history/myGames";
import { RATING_SPLIT } from "@/lib/history/openSeatsFilter";
import type { Locale } from "@/lib/i18n/i18n.types";
import { PHRASE_LENGTH } from "@/lib/phrase/phrase";

/**
 * THE WORDS OF MY GAMES AND MY ACCOUNT, in the reader's language, laid out as the objects the components were written
 * against (`MY_GAMES_COPY.groups.yourMove.hint`, `WORDS_COPY.save`): each is a function of a `Speaker` returning that same
 * shape, and every sentence in it is a phrase (`mine.*`, `src/lib/i18n/phrases.mine.constants.ts`). A line with a name or
 * a count in it is a function, as before. The kanji beside a heading is the site's own and is not translated.
 *
 * Built once for each language and kept: a Speaker is made again for every request, and the words do not change.
 */
function once<T>(build: (say: Say) => T): (say: Say) => T {
  const kept = new Map<Locale, T>();
  return (say) => {
    const known = kept.get(say.locale);
    if (known !== undefined) return known;
    const made = build(say);
    kept.set(say.locale, made);
    return made;
  };
}

/** A count that waits on the reader, in the plural the language uses: "1 game waiting on you". */
const waiting = (say: Say, count: number): string => say("mine.yourTurn", { ...countValues(say.locale, count) });

export const myGamesCopy = once((say: Say) => ({
  title: { label: say("mine.myTitle"), kanji: "対局中" },
  /** The tabs of /play (`myGamesViews.ts`). */
  views: {
    going: { label: say("mine.viewGoing"), kanji: "対局中" },
    completed: { label: say("mine.viewCompleted"), kanji: "終局" },
    "pass-and-play": { label: say("mine.viewPass"), kanji: "対面" },
    history: { label: say("mine.viewHistory"), kanji: "履歴" },
  },
  empty: {
    yourMove: say("mine.emptyYourMove"),
    theirMove: say("mine.emptyTheirMove"),
    completed: say("mine.emptyCompleted"),
    passAndPlay: say("mine.emptyPass"),
    puzzles: say("mine.emptyPuzzles"),
  },
  groups: {
    offered: { label: say("mine.groupOffered"), kanji: "申込", hint: say("mine.groupOfferedHint") },
    yourMove: { label: say("mine.groupYourMove"), kanji: "手番", hint: say("mine.groupYourMoveHint") },
    theirMove: { label: say("mine.groupTheirMove"), kanji: "相手番", hint: say("mine.groupTheirMoveHint") },
    offerSent: { label: say("mine.groupOfferSent"), kanji: "申込済", hint: say("mine.groupOfferSentHint") },
    unstarted: { label: say("mine.groupUnstarted"), kanji: "未着手", hint: say("mine.groupUnstartedHint") },
    hotSeat: { label: say("mine.groupHotSeat"), kanji: "対面", hint: say("mine.groupHotSeatHint") },
    finished: { label: say("mine.groupFinished"), kanji: "終局", hint: say("mine.groupFinishedHint") },
  } satisfies Record<MyGameGroup, { label: string; kanji: string; hint: string }>,
  favourites: { label: say("mine.favLabel"), kanji: "お気に入り", hint: say("mine.favHint"), empty: say("mine.favEmpty") },
  offer: {
    offered: say("mine.offerWaiting"),
    offerSent: (who: string) => say("mine.offerSent", { who }),
    declined: (who: string) => say("mine.offerDeclined", { who }),
    withdrawn: say("mine.offerWithdrawn"),
    accept: { label: say("mine.accept"), kanji: "承諾" },
    decline: { label: say("mine.decline"), kanji: "辞退" },
    withdraw: { label: say("mine.withdraw"), kanji: "取消" },
    declineFailed: say("mine.declineFailed"),
    acceptFailed: say("mine.acceptFailed"),
    withdrawFailed: say("mine.withdrawFailed"),
  },
  stale: say("mine.stale"),
  staleHint: (days: number) => say("mine.staleHint", { days: say.number(days) }),
  rowOpen: { yourMove: say("mine.rowYourMove"), open: say("mine.rowOpen") },
  rowMore: { title: say("mine.rowMoreTitle"), label: (players: string) => say("mine.rowMore", { players }) },
  resign: { label: say("mine.resign"), kanji: "投了" },
  cancel: { label: say("mine.cancel"), kanji: "取消" },
  localGame: { label: say("mine.localGame"), kanji: "続き" },
  localParty: { label: say("mine.localParty"), kanji: "回し" },
  history: {
    label: say("mine.historyLabel"),
    kanji: "履歴",
    hint: say("mine.historyHint"),
    empty: say("mine.historyEmpty"),
    firstGame: say("mine.historyFirst"),
    state: {
      yourMove: say("mine.stateYourMove"),
      theirMove: say("mine.stateTheirMove"),
      going: say("mine.stateGoing"),
      won: say("mine.stateWon"),
      lost: say("mine.stateLost"),
      drawn: say("mine.stateDrawn"),
      shared: say("mine.stateShared"),
      ended: say("mine.stateEnded"),
      left: say("mine.stateLeft"),
      solved: say("mine.stateSolved"),
      unsolved: say("mine.stateUnsolved"),
    },
    open: { going: say("mine.openGoing"), over: say("mine.openOver") },
    alone: say("mine.alone"),
    computer: say("mine.computer"),
    guest: (seat: number) => say("mine.guest", { seat: say.number(seat + 1) }),
    older: say("mine.older"),
    newest: say("mine.newest"),
    /** Somebody else's history, on their page: the same list, from the side of the reader who is looking at it. */
    theirs: {
      hint: say("mine.theirsHint"),
      state: { yourMove: say("mine.stateTheirMove"), theirMove: say("mine.theirsWaiting") },
      open: { going: say("mine.theirsWatch"), over: say("mine.openOver") },
    },
  },
  puzzlesGoing: { label: say("mine.puzzlesGoing"), kanji: "解きかけ", hint: say("mine.puzzlesGoingHint") },
  raceOpen: say("mine.raceOpen"),
  completedFilters: {
    family: say("mine.filterFamily"),
    game: say("mine.filterGame"),
    every: say("mine.filterEvery"),
    showing: say("mine.filterShowing"),
    everything: say("mine.filterEverything"),
    takeOff: (what: string) => say("mine.filterTakeOff", { what }),
  },
  openBoard: {
    label: say("mine.openLabel"),
    kanji: "対局募集",
    hint: say("mine.openHint"),
    computerPool: say("players.botsPool"),
    rules: say("mine.openRules"),
    sitDown: say("mine.openSit"),
    youPlay: (colour: string) => say("mine.openYouPlay", { colour }),
    nobodyWaiting: say("mine.openNobody"),
    postFirst: say("mine.openPostLink"),
    /** The empty room's invitation as one sentence, with `{link}` where "Post the first seat" stands. */
  },
  sit: { label: say("mine.sitWhite"), kanji: "着席" },
  sitTaken: say("mine.sitTaken"),
  continueGame: say("mine.continue"),
  yourTurn: (count: number) => waiting(say, count),
  /**
   * WHAT THE BADGE BESIDE "PLAY" MEANS, once an offer can be waiting too: games and offers are counted in words that keep them
   * apart, because a game wants a move and an offer wants an answer. Offers FROM the reader are never counted.
   */
  waitingOn: (moves: number, offers: number) => {
    const games = waiting(say, moves);
    const asks = say("mine.waitingOffers", { ...countValues(say.locale, offers) });
    if (offers === 0) return games;
    if (moves === 0) return asks;
    return say.joined([games, asks]);
  },
  /** After a group's count, when the panel shows fewer rows than it counts: "48 · showing 5". */
  showing: (shown: number) => say("mine.showing", { shown: say.number(shown) }),
  /** What opens the rest of a capped group, in place: it names the total the heading just claimed. */
  showAll: (total: number) => say("mine.showAll", { total: say.number(total) }),
  showOlder: say("mine.showOlder"),
  older: say("mine.older"),
  newest: say("mine.newest"),
  showFewer: say("mine.showFewer"),
  /** `/play?all=seated`: the games the games-at-once limit counts, and nothing else. */
  seated: { label: say("mine.seatedLabel"), hint: say("mine.seatedHint"), back: say("mine.historyLabel") },
  seeRecord: say("mine.seeRecord"),
}));

export const openSeatsFilterCopy = once((say: Say) => ({
  paceLabel: say("mine.paceLabel"),
  ratingLabel: say("mine.ratingLabel"),
  penaltyLabel: say("mine.penaltyLabel"),
  anyPace: say("mine.anyPace"),
  anyRating: say("mine.anyRating"),
  anyPenalty: say("mine.anyPenalty"),
  under: say("mine.ratingUnder", { split: say.number(RATING_SPLIT) }),
  over: say("mine.ratingOver", { split: say.number(RATING_SPLIT) }),
  unrated: say("mine.unrated"),
  unratedHint: say("mine.unratedHint"),
  clear: say("mine.clearSeats"),
  empty: say("mine.emptySeats"),
}));

/** Who is here, on My games (`HereNowPanel`), and the line a waiting match leaves on the set-up screen (`BeginBar`). */
export const startCopy = once((say: Say) => ({
  hereNow: {
    label: say("mine.hereLabel"),
    kanji: "在室",
    more: (count: number) => say("mine.hereMore", { count: say.number(count) }),
    fewer: say("mine.hereFewer"),
  },
  nobodyHere: say("mine.hereNobody"),
  matchHint: (who: string) => say("mine.matchHint", { who }),
}));

const NUMBER_WORDS = ["mine.wToGoNone", "mine.wToGoOne", "mine.wToGoTwo", "mine.wToGoThree", "mine.wToGoFour"] as const;

/** The four words (合言葉) a member sets to play as themselves on another device. */
export const wordsCopy = once((say: Say) => ({
  lead: say("mine.wLead"),
  unsetStatus: say("mine.wUnset"),
  setStatus: say("mine.wSet"),
  since: (date: string) => say("mine.wSince", { date }),
  kept: say("mine.wKept"),
  choose: say("mine.wChoose"),
  chooseAgain: say("mine.wChooseAgain"),
  remove: say("mine.wRemove"),
  removeQuestion: say("mine.wRemoveQuestion"),
  removeYes: say("mine.wRemoveYes"),
  removeNo: say("mine.wRemoveNo"),
  cannotRemove: say("mine.wCannotRemove"),
  saved: say("mine.wSaved"),
  slotsLabel: say("mine.wSlots"),
  emptyBox: (box: number) => say("mine.wEmptyBox", { box: say.number(box), total: say.number(PHRASE_LENGTH) }),
  nextBox: (box: number) => say("mine.wNextBox", { box: say.number(box), total: say.number(PHRASE_LENGTH) }),
  hiddenWord: say("mine.wHidden"),
  tileTitle: say("mine.wTileTitle"),
  tileHint: say("mine.wTileHint"),
  moved: (word: string, box: number) => say("mine.wMoved", { word, box: say.number(box), total: say.number(PHRASE_LENGTH) }),
  arrange: say("mine.wArrange"),
  keepOne: say("mine.wKeepOne"),
  toGo: (left: number) => say(NUMBER_WORDS[Math.max(0, Math.min(left, NUMBER_WORDS.length - 1))] ?? "mine.wToGoNone"),
  finding: say("mine.wFinding"),
  refresh: say("mine.wRefresh"),
  writeDown: say("mine.wWriteDown"),
  writeDownWhy: say("mine.wWriteDownWhy"),
  acknowledge: say("mine.wAcknowledge"),
  save: say("mine.wSave"),
  startOver: say("mine.wStartOver"),
  cancel: say("mine.cancel"),
  drawFailed: say("mine.wDrawFailed"),
  saveFailed: say("mine.wSaveFailed"),
  removeFailed: say("mine.wRemoveFailed"),
}));

export const keepAccountCopy = once((say: Say) => ({
  lives: (days: number) => say("mine.keepLives", { days: say.number(days) }),
  unlessGoogle: say("mine.keepUnlessGoogle"),
  noGoogle: say("mine.keepNoGoogle"),
  linkGoogle: say("mine.keepLinkGoogle"),
  linkGoogleNote: say("mine.keepLinkGoogleNote"),
  addWords: say("mine.keepAddWords"),
  addWordsNote: (days: number) => say("mine.keepAddWordsNote", { days: say.number(days) }),
}));

export const ageCopy = once((say: Say) => ({
  welcomeLead: say("mine.ageWelcome"),
  question: say("mine.ageQuestion"),
  questionKanji: "年齢",
  consentLead: say("mine.ageConsentLead"),
  consentName: say("mine.ageConsentName"),
  consentRelationship: say("mine.ageConsentRelationship"),
  agree: say("mine.ageAgree"),
  save: say("mine.ageSave"),
  saved: say("mine.saved"),
  shown: say("mine.ageShown"),
  consented: say("mine.ageConsented"),
  change: say("mine.ageChange"),
  unsaid: say("mine.ageUnsaid"),
  why: say("mine.ageWhy"),
}));

export const removeCopy = once((say: Say) => ({
  heading: say("mine.removeHeading"),
  kanji: "退会",
  lead: say("mine.removeLead"),
  open: say("mine.removeOpen"),
  keepName: say("mine.removeKeepName"),
  blankName: say("mine.removeBlankName"),
  blankNote: say("mine.removeBlankNote"),
  type: (phrase: string) => say("mine.removeType", { phrase }),
  signInAgain: say("mine.removeSignIn"),
  signInNote: say("mine.removeSignInNote"),
  press: say("mine.removePress"),
  cancel: say("mine.removeKeep"),
}));

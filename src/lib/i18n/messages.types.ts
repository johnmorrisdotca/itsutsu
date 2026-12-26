import type { MessageKeys, NestedKeyOf, RichTranslationValues, TranslationValues } from "next-intl";
import type { ReactNode } from "react";
import type { formatsFor } from "./formats";
import type area_about from "../../../messages/en/about.json";
import type area_advantage from "../../../messages/en/advantage.json";
import type area_auth from "../../../messages/en/auth.json";
import type area_boardlook from "../../../messages/en/boardlook.json";
import type area_casual from "../../../messages/en/casual.json";
import type area_catalogue from "../../../messages/en/catalogue.json";
import type area_chk from "../../../messages/en/chk.json";
import type area_chrome from "../../../messages/en/chrome.json";
import type area_clock from "../../../messages/en/clock.json";
import type area_count from "../../../messages/en/count.json";
import type area_countries from "../../../messages/en/countries.json";
import type area_ctable from "../../../messages/en/ctable.json";
import type area_cubemethod from "../../../messages/en/cubemethod.json";
import type area_ending from "../../../messages/en/ending.json";
import type area_err from "../../../messages/en/err.json";
import type area_feed from "../../../messages/en/feed.json";
import type area_filter from "../../../messages/en/filter.json";
import type area_game from "../../../messages/en/game.json";
import type area_gamepages from "../../../messages/en/gamepages.json";
import type area_gamescreen from "../../../messages/en/gamescreen.json";
import type area_gomoku from "../../../messages/en/gomoku.json";
import type area_handicapoffer from "../../../messages/en/handicapoffer.json";
import type area_headstart from "../../../messages/en/headstart.json";
import type area_home from "../../../messages/en/home.json";
import type area_houseki from "../../../messages/en/houseki.json";
import type area_inbox from "../../../messages/en/inbox.json";
import type area_install from "../../../messages/en/install.json";
import type area_learn from "../../../messages/en/learn.json";
import type area_live from "../../../messages/en/live.json";
import type area_mail from "../../../messages/en/mail.json";
import type area_messages from "../../../messages/en/messages.json";
import type area_mine from "../../../messages/en/mine.json";
import type area_mosaic from "../../../messages/en/mosaic.json";
import type area_pages from "../../../messages/en/pages.json";
import type area_party from "../../../messages/en/party.json";
import type area_pcard from "../../../messages/en/pcard.json";
import type area_pgrid from "../../../messages/en/pgrid.json";
import type area_pieces from "../../../messages/en/pieces.json";
import type area_pkumi from "../../../messages/en/pkumi.json";
import type area_played from "../../../messages/en/played.json";
import type area_players from "../../../messages/en/players.json";
import type area_pmaze from "../../../messages/en/pmaze.json";
import type area_points from "../../../messages/en/points.json";
import type area_privacy from "../../../messages/en/privacy.json";
import type area_pset from "../../../messages/en/pset.json";
import type area_puzzle from "../../../messages/en/puzzle.json";
import type area_pword from "../../../messages/en/pword.json";
import type area_rating from "../../../messages/en/rating.json";
import type area_readmoves from "../../../messages/en/readmoves.json";
import type area_record from "../../../messages/en/record.json";
import type area_replay from "../../../messages/en/replay.json";
import type area_reports from "../../../messages/en/reports.json";
import type area_result from "../../../messages/en/result.json";
import type area_rivalry from "../../../messages/en/rivalry.json";
import type area_rules from "../../../messages/en/rules.json";
import type area_rulespage from "../../../messages/en/rulespage.json";
import type area_setup from "../../../messages/en/setup.json";
import type area_site from "../../../messages/en/site.json";
import type area_summary from "../../../messages/en/summary.json";
import type area_terms from "../../../messages/en/terms.json";
import type area_wincover from "../../../messages/en/wincover.json";
import type area_xp from "../../../messages/en/xp.json";

/* The English messages, which every key is checked against: a new area's file is added here. */
export type Messages = typeof area_about &
  typeof area_advantage &
  typeof area_auth &
  typeof area_boardlook &
  typeof area_casual &
  typeof area_catalogue &
  typeof area_chk &
  typeof area_chrome &
  typeof area_clock &
  typeof area_count &
  typeof area_countries &
  typeof area_ctable &
  typeof area_cubemethod &
  typeof area_ending &
  typeof area_err &
  typeof area_feed &
  typeof area_filter &
  typeof area_game &
  typeof area_gamepages &
  typeof area_gamescreen &
  typeof area_gomoku &
  typeof area_handicapoffer &
  typeof area_headstart &
  typeof area_home &
  typeof area_houseki &
  typeof area_inbox &
  typeof area_install &
  typeof area_learn &
  typeof area_live &
  typeof area_mail &
  typeof area_messages &
  typeof area_mine &
  typeof area_mosaic &
  typeof area_pages &
  typeof area_party &
  typeof area_pcard &
  typeof area_pgrid &
  typeof area_pieces &
  typeof area_pkumi &
  typeof area_played &
  typeof area_players &
  typeof area_pmaze &
  typeof area_points &
  typeof area_privacy &
  typeof area_pset &
  typeof area_puzzle &
  typeof area_pword &
  typeof area_rating &
  typeof area_readmoves &
  typeof area_record &
  typeof area_replay &
  typeof area_reports &
  typeof area_result &
  typeof area_rivalry &
  typeof area_rules &
  typeof area_rulespage &
  typeof area_setup &
  typeof area_site &
  typeof area_summary &
  typeof area_terms &
  typeof area_wincover &
  typeof area_xp;

export type PhraseKey = MessageKeys<Messages, NestedKeyOf<Messages>>;

/** The next-intl methods shared helpers use, with keys checked against English. */
export type Translator = {
  (key: PhraseKey, values?: TranslationValues): string;
  rich(key: PhraseKey, values: RichTranslationValues): ReactNode;
  has(key: PhraseKey): boolean;
  markup(key: PhraseKey, values: import("next-intl").MarkupTranslationValues): string;
};
export type Say = Translator & ReturnType<typeof formatsFor>;
export type MessageTree = { [segment: string]: string | MessageTree };

/** The keys with a quantity plural in the English messages. */
export type CountKey =
  | "about.catalogue.d"
  | "boardlook.guideOnly"
  | "boardlook.guidePieces"
  | "casual.levels"
  | "casual.stories"
  | "catalogue.familyPlayed"
  | "catalogue.played"
  | "chrome.embed.played"
  | "count.gameKind"
  | "count.gamePlayed"
  | "count.level"
  | "count.move"
  | "count.offer"
  | "count.pair"
  | "count.player"
  | "count.puzzle"
  | "count.step"
  | "ctable.climb.giveStatus"
  | "ctable.climb.giveWhy"
  | "ctable.length.deals"
  | "ctable.ohhell.bidTitle"
  | "ctable.ohhell.bidsLine"
  | "ctable.spades.bags"
  | "ctable.stackUp.cards"
  | "ctable.war.cards"
  | "ending.othersGoing"
  | "game.pasteRead"
  | "game.reviewRecovered"
  | "game.singlesLeft"
  | "gamepages.heldLink"
  | "gamescreen.branchDiscards"
  | "headstart.corners"
  | "headstart.freeTurn"
  | "headstart.men"
  | "headstart.stones"
  | "home.beta.some"
  | "home.learn"
  | "houseki.card.more"
  | "live.kept"
  | "live.stones"
  | "mail.day"
  | "mail.hour"
  | "mail.minute"
  | "mine.waitingOffers"
  | "mine.yourTurn"
  | "pages.releases"
  | "party.blocks.cardLaid"
  | "party.blocks.laid"
  | "party.dice.liars.dice"
  | "party.dice.sayu.count"
  | "party.diceWar.points"
  | "party.hitotsu.drew"
  | "party.hitotsu.points"
  | "party.sugoroku.points"
  | "party.train.tileGoes"
  | "pcard.mj.layoutAria"
  | "pcard.mj.party"
  | "pcard.mj.status"
  | "pcard.pile.stockCount"
  | "pcard.pile.stockDeals"
  | "pgrid.bridges.has"
  | "pgrid.check.leftRows"
  | "pgrid.check.leftUncover"
  | "pgrid.check.wrongBridge"
  | "pgrid.check.wrongBulb"
  | "pgrid.check.wrongCell"
  | "pgrid.check.wrongFlag"
  | "pgrid.check.wrongLine"
  | "pgrid.check.wrongRectangle"
  | "pgrid.check.wrongSquare"
  | "pgrid.check.wrongStone"
  | "pgrid.hitofude.left"
  | "pkumi.count.player"
  | "pkumi.opts.tooSmall"
  | "pkumi.say.notWords"
  | "pkumi.say.toLay"
  | "pkumi.seats.bag"
  | "pkumi.seats.leaveAsk"
  | "pkumi.solve.scoreLess"
  | "pkumi.tiles.summary"
  | "played.days"
  | "played.endingsOtherSizes"
  | "played.hours"
  | "played.minutes"
  | "players.buddyCount"
  | "players.giftsGave"
  | "pmaze.count.cell"
  | "pmaze.count.peg"
  | "pmaze.pick.attempts"
  | "pmaze.tsunagi.allJoined"
  | "pmaze.tsunagi.attempt"
  | "pmaze.tsunagi.boomIn"
  | "pmaze.tsunagi.joinedEmpty"
  | "pmaze.tsunagi.notJoined"
  | "pmaze.tsunagi.strokesLeft"
  | "pset.mine.checks"
  | "pset.race.checksEach"
  | "puzzle.clock.minutesLeft"
  | "puzzle.count.check"
  | "puzzle.count.hint"
  | "puzzle.count.jump"
  | "puzzle.count.kana"
  | "puzzle.count.letter"
  | "puzzle.count.point"
  | "puzzle.count.puzzle"
  | "puzzle.count.tile"
  | "puzzle.count.word"
  | "puzzle.done.inMoves"
  | "pword.koushi.left"
  | "pword.koushi.summary"
  | "pword.kuniate.left"
  | "pword.solve.guessesLeft"
  | "pword.solve.hideAmong"
  | "pword.solve.typeA"
  | "pword.solve.typeBackwards"
  | "pword.solve.typeBackwardsKana"
  | "result.waiting"
  | "rulespage.count.enemyStone"
  | "rulespage.count.hotspot"
  | "rulespage.count.piece"
  | "rulespage.count.point"
  | "rulespage.count.rock"
  | "rulespage.count.stone"
  | "xp.history.skipped";

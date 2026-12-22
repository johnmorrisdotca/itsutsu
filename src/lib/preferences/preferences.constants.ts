import { ZONE_SOURCE, ZONE_SOURCES } from "@/lib/auth/zoneSource.constants";
import { OFFERED_LOCALES } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE } from "@/lib/i18n/i18n.constants";
import { DIRECTORY_WHO, DIRECTORY_WHO_LIST, NO_FILTER } from "@/lib/rating/directoryFilter";
import { RECORD_SCOPES, RECORD_SCOPE_LIST } from "@/lib/rating/recordScope";
import { BOARD_SCALE_SPECS } from "./boardScale";
import { PIECE_COLOUR_PREFERENCES } from "@/lib/pieces/pieceColours";
import { AFTER_MOVE, AFTER_MOVE_LIST, MOVE_CONFIRM, MOVE_CONFIRM_LIST } from "./turnFlow";
import { MOVE_FORMAT_CHOICES } from "@/lib/record/moveFormats";
import { WORD_STYLES, WORD_STYLE_LIST } from "@/lib/puzzles/gomoji/wordStyles";
import { DEFAULT_LOOK, FRAME_LIST, INK_LIST, PAPER_LIST } from "@/lib/puzzles/meikyuu/look.constants";
import { FAMILY_FOLD_SPECS } from "@/lib/catalogue/familyFolds";

import type { PreferenceName, PreferenceSpec, Preferences } from "./preferences.types";

/**
 * The registry: every preference this site keeps on an account, with its
 * name, everything it may be, and what it is until somebody says otherwise.
 *
 * A registry rather than a bag, and the difference is the whole design. A
 * store that accepted any key and handed back whatever it found would be
 * worse than the two narrow columns it sits beside: `cleanAppearance` is why
 * a theme that has since been removed never breaks a board, and this keeps
 * that property for everything that comes after it. Reading gives the
 * fallback wherever nothing valid is stored; writing refuses what is not
 * declared here. The column underneath is an implementation detail.
 *
 * A preference is added by adding a row. Nothing else has to change for it to
 * be read, written through /api/me, and cleaned on the way back.
 *
 * On the account rather than in the browser, and that is decided: the board's
 * appearance is kept there so that somebody who changed the wood on their
 * phone finds that wood on their laptop. A preference that only exists in one
 * browser is a different feature wearing the same name.
 */

export const PREFERENCE_SPECS = {
  /*
   * Which kind of player the players page lists: People, Computers or
   * Everyone. The first thing kept here, and the reason the store exists — it
   * shipped on a cookie because there was nowhere honest for it to go.
   *
   * ITS TWO SWITCHES WERE KEPT BESIDE IT, as `playersSettled` and
   * `playersActive`, until the owner's list opened empty at 0.187.3 — "no player
   * standings" — on switches pressed some earlier visit. They are questions
   * asked on the day and are carried by the address alone now; see
   * `rememberedFilter.ts`. Removed from the registry rather than left declared
   * and unread: a preference `/api/me` would accept and nothing would honour
   * is a promise with nothing behind it. A value an account still holds under
   * either name is a key the registry does not know, which it ignores.
   */
  playersWho: { options: DIRECTORY_WHO_LIST, fallback: NO_FILTER.who },

  /*
   * Who the XP board and the level pages are about — the same three choices
   * as `playersWho`, on a key of their own. One board, one memory: choosing
   * Computers on /xp never changes what /players opens with, or the other way
   * round. See `src/lib/xp/xpWho.ts`.
   */
  xpWho: { options: DIRECTORY_WHO_LIST, fallback: DIRECTORY_WHO.everyone },

  /*
   * How much the XP board and the level pages count: Everywhere, with credit
   * for another site's kept record, or Itsutsu only. The players page's two
   * answers on a key of the board's own, so choosing one here never changes what
   * /players counts. See `src/lib/xp/xpScope.ts`.
   */
  xpScope: { options: RECORD_SCOPE_LIST, fallback: RECORD_SCOPES.everywhere },

  /*
   * The language the site speaks to this member, wherever they sign in.
   * The owner: "I think language is another cross device thing."
   *
   * THE OPTIONS ARE THE LANGUAGES THE SITE CAN SPEAK, not the ones it knows
   * the name of. `OFFERED_LOCALES` is the list with a dictionary behind it,
   * and `i18n.types.ts` already gives the reason in as many words: offering
   * one the site cannot say anything in would be "a value in range that means
   * 'nothing'". So `{ language: "zh" }` is refused by name at `/api/me` today
   * and accepted the day somebody writes that dictionary, with nothing here
   * to remember to change.
   *
   * THE FALLBACK IS NOT AN ANSWER ABOUT THE MEMBER, and this is the one row
   * of the registry where that distinction bites. `DEFAULT_LOCALE` is what a
   * page is rendered in when nothing anywhere has said otherwise — its own
   * comment insists it "is not a preference and never stands in for one" —
   * so reading this through `preferencesFrom` or `preferencesFor` would turn
   * "has never chosen" into "chose English", and a Japanese browser belonging
   * to a member who never touched the picker would be answered in English.
   * That is the whole `Accept-Language` path lost to a default.
   *
   * So nothing reads the language through the filled-in view. `languageFrom`
   * in `lib/i18n/languagePreference.ts` reads it through `cleanPreferences`
   * and answers null for "never said", which is the only honest answer, and
   * `languagePreference.test.ts` holds the two apart on purpose.
   */
  language: { options: OFFERED_LOCALES, fallback: DEFAULT_LOCALE },

  /*
   * Where the member's time zone came from: chosen on their profile, reported
   * by their browser, or guessed from their country at sign-in. Kept here
   * because the zone alone could not say — see `zoneSource.constants.ts`.
   *
   * NOT A CHOICE ANYBODY MAKES DIRECTLY, and `/api/me` refuses it by name when
   * it is asked for on its own: it is written only beside a zone, by the code
   * that writes the zone, so the record cannot be told something the zone
   * never did.
   *
   * THE FALLBACK IS NOT AN ANSWER, as with `language` above. A row with no
   * source was written before sources existed, and "not known" is the only
   * honest reading of it — so nothing reads this through `preferencesFrom`;
   * `zoneSourceFrom` in `zoneGuess.ts` reads it through `cleanPreferences` and
   * answers null. The fallback is `chosen` only because the registry needs one
   * and, if anything ever did misread it, the harm of `chosen` is silence —
   * nothing automatic would write — where `country` would let a browser
   * overwrite a member's choice, which is the bug this row exists to close.
   */
  timeZoneFrom: { options: ZONE_SOURCES, fallback: ZONE_SOURCE.chosen },

  /*
   * Whether a board click sends the move or places it and asks.
   *
   * PREVIEW IS THE DEFAULT, and that is a decision about the medium rather
   * than a matter of taste. A live game's record is final — take-back only
   * works in a hot-seat game — so before this a misclick on a phone was a
   * permanent move in a rated game that might be days old. These games are
   * played on trains and sofas, days apart, and every elder correspondence
   * site shows the stone and asks. A confident player turns it off; nobody
   * has to lose a game to a fat thumb first.
   *
   * It costs no extra request either way: the preview is local, and Submit is
   * the one call that was always made.
   */
  moveConfirm: { options: MOVE_CONFIRM_LIST, fallback: MOVE_CONFIRM.preview },

  /*
   * Where a move that ended your turn leaves you.
   *
   * THE SEAM `advancesAfterMove` WAS WRITTEN FOR. It answered true for
   * everybody and said so: "the opt-out belongs on the account's own
   * preferences, which are being built separately, so the choice has nowhere
   * to be stored yet". Here is the somewhere, and the row widens the question
   * from whether to move on into where to — which is what the owner was pointing
   * at with GoldToken's two extra destinations beside Save.
   *
   * Carrying on to the next waiting game stays the default, because it is the
   * behaviour that has shipped and the one that makes a dozen games playable
   * in one sitting.
   */
  afterMove: { options: AFTER_MOVE_LIST, fallback: AFTER_MOVE.nextWaiting },

  /*
   * The same question as `moveConfirm`, asked only of games against a program.
   *
   * The owner, 2026-09-22, playing the computer: "some users might want a real time
   * experience." Preview earns its place against a person — a game played over
   * days, where a misclick is final and the person opposite waits a day for the
   * next chance. Against the computer the answer comes back in a second and a
   * whole game is an evening; a confident player wants the stone to go down on
   * the touch. So it is its own setting, switched from the board itself in
   * those games, and a game against a person keeps whatever `moveConfirm` says.
   *
   * PREVIEW STAYS THE DEFAULT, so nobody's play changes without their asking;
   * the switch is one press away on every board where it applies.
   */
  moveConfirmComputer: { options: MOVE_CONFIRM_LIST, fallback: MOVE_CONFIRM.preview },

  /*
   * How big a board is drawn on a wide screen — Regular, Large or Full — one
   * row a kind of screen (`boardScale.laptop`, `.desk`, `.wide`), so a laptop
   * and a big monitor each keep their own and every screen of one kind on the
   * account shares it. See `boardScale.ts`. A phone, which never applies it,
   * is left alone. It replaced `boardSize` (Fit, S, M, L on the live board
   * alone); a row still holding that key is a key the registry ignores.
   */
  ...BOARD_SCALE_SPECS,

  /*
   * The colour this member likes their own pieces in, from the palette
   * (`pieceColours.ts`), or `none` for the game's own look. It fills in the
   * set-up screen's choice and a first move's, and changes whenever one of
   * them is chosen, so the colour picked last time is offered first next
   * time. Never forced on anybody: each game's seat keeps the colour chosen
   * for it, and `none` until a member says otherwise.
   */
  pieceColour: { options: PIECE_COLOUR_PREFERENCES, fallback: "none" },

  /*
   * How a game's record writes its moves: ours, one a line, or two a line as
   * ItsYourTurn and GoldToken print them. See `moveFormats.ts`. The owner,
   * 2026-09-25: "a tertiary button that offers to display in all the known
   * formats we support. and save to memory."
   */
  moveFormat: { options: MOVE_FORMAT_CHOICES, fallback: "itsutsu" },

  /*
   * How a Gomoji grid is drawn: Reversi discs, Gomoku stones or letter
   * tiles. See `wordStyles.ts`. Reversi until chosen otherwise, the look the owner
   * settled on before asking for the choice.
   */
  wordStyle: { options: WORD_STYLE_LIST, fallback: WORD_STYLES.reversi },

  /*
   * The colours a Meikyuu board wears: the wood round it, the paper under the
   * maze, and the maze's own ink. The owner, 2026-10-02: "allow the user to change
   * the colour for the border… the background colour and even the colour of the
   * maze… smart with colours that work together." Three rows, so a ready-made
   * set is three choices and a player's own mix is the same three. Every
   * combination is drawn readable (`meikyuu/look.ts`); the board of paper and
   * ink it has always had until chosen otherwise. Kept on this device too
   * (`meikyuuLookStore.ts`), for a reader with no account.
   */
  meikyuuFrame: { options: FRAME_LIST, fallback: DEFAULT_LOOK.frame },
  meikyuuPaper: { options: PAPER_LIST, fallback: DEFAULT_LOOK.paper },
  meikyuuInk: { options: INK_LIST, fallback: DEFAULT_LOOK.ink },

  /*
   * How Tsunagi's marbles tell their pairs apart: by colour, or by a number on
   * a plain stone. The owner, 2026-09-26: "allowing the user to play by connecting
   * numbers or by connecting colors. All depends on what they prefer." The
   * level is the same either way. Colours until chosen otherwise.
   */
  tsunagiMarks: { options: ["colours", "numbers"] as const, fallback: "colours" },

  /*
   * Whether every cell a Tsunagi line runs through holds a marble of its
   * colour, or the line alone. The owner, 2026-09-26: "Tsunagi still looks like the
   * other games" — so a finished board is a full board of marbles joined by
   * their lines. Marbles until turned off; the level is the same either way.
   */
  tsunagiFill: { options: ["marbles", "lines"] as const, fallback: "marbles" },

  /*
   * How a Tsunagi level with explosions is played: as made, softened (a boom
   * in place of a blast, and half as often), or with none. The owner's row, filed
   * from the explosions work: "a set-up option to soften or switch them off".
   * A solve eased either way is kept as helped (`solveHelp.ts`): solved, no
   * points, off the fastest tables — and with them off, it opens no block.
   */
  tsunagiExplosions: { options: ["on", "soft", "off"] as const, fallback: "on" },

  /*
   * Whether a Tsunagi level offers Cheat, which draws one unfinished line.
   * The owner, 2026-09-26: offered only when "Allow cheating" was chosen before the
   * game started; "Then maybe that is OK". A solve that used it is kept as
   * helped (`solveHelp.ts`). Off until chosen.
   */
  tsunagiCheats: { options: ["off", "allowed"] as const, fallback: "off" },

  /*
   * Whether a finished game's list of moves is open or folded. The owner,
   * 2026-09-25: "Moves might be collapsed or hidden naturally as some people
   * might not want it." Open until somebody folds it; folded once, it stays
   * folded on the next finished game, which is what "people might not want
   * it" asks of it.
   */
  movesShown: { options: ["open", "folded"], fallback: "open" },

  /*
   * Whether the OPERATOR sees the site's 1000 simulated test members in every
   * list, board and count that reads `Member` rows. The owner, 2026-09-25: "In
   * test mode, all the Test Users are available in all my scoreboards, etc.
   * And this can also be seen in production... if I have my internal Test
   * Mode turned on." Off for everybody until an admin turns it on, and even
   * then it only ever changes what THAT admin sees — see
   * `src/lib/testMode/testMode.ts`, the one function every surface reads it
   * through, and `docs/plans/test-mode/README.md` for the whole design. Kept
   * in this registry rather than a store of its own for the same reason every
   * other per-account switch is: it has to follow the admin from device to
   * device, and a JSON column already does that for nothing.
   */
  testMode: { options: [true, false] as const, fallback: false },

  /*
   * Which families this member keeps open on the Families tab of /games, one
   * row a family. The owner, 2026-09-26: "Allow toggled families to have Memory and
   * preserve on reload." See `familyFolds.ts` for why a key a family rather
   * than one list.
   */
  ...FAMILY_FOLD_SPECS,

  /*
   * Each kind of email a member can be sent (`MAIL_KINDS` in `mailStop.ts`),
   * chosen in Settings and in the welcome, and stopped from the link every one
   * of them carries, which needs no sign-in. One kind a row, so stopping one
   * leaves the others alone; stopping all of them is `emailNotify`, the switch
   * above these. The defaults are the row's, stated deliberately: a finished
   * game is rare and on; a your-turn email comes with every move and is off
   * until somebody asks for it.
   */
  "mail.yourTurn": { options: ["on", "off"] as const, fallback: "off" },
  "mail.gameOver": { options: ["on", "off"] as const, fallback: "on" },
} as const satisfies Record<string, PreferenceSpec>;

/** Every declared name, in registry order. */
export const PREFERENCE_NAMES = Object.keys(PREFERENCE_SPECS) as readonly PreferenceName[];

/** What everybody has until they choose: each preference at its fallback. */
export const DEFAULT_PREFERENCES = Object.fromEntries(
  PREFERENCE_NAMES.map((name) => [name, PREFERENCE_SPECS[name].fallback]),
) as Preferences;

import type { Say } from "@/lib/i18n/messages.types";
import { countValues } from "@/lib/i18n/formats";
import { PlayerName } from "@/components/players/PlayerName";
import Link from "@/components/ui/Link";

import { RowMenu } from "@/components/ui/RowMenu";
import { BUTTON_BASE, BUTTON_QUIET, BUTTON_STRONG, RAISED_LINK, STRETCHED_HOST } from "@/components/ui/ui.constants";
import { STONES, STONE_DISPLAY } from "@/lib/gomoku/gomoku.constants";
import { seatName, stoneName } from "@/lib/gomoku/seatWords";
import { currentTranslations } from "@/lib/i18n/currentLocale";

import { matchPath } from "@/lib/gomoku/slugs";
import { STALE_AFTER_DAYS, type MyGame } from "@/lib/history/myGames";
import { myGamesCopy } from "./mine.copy";
import { FavouriteStar } from "./FavouriteStar";
import { OfferButtons } from "./OfferButtons";
import { ResignButton } from "./ResignButton";
import { GameName } from "@/components/games/GameName";
import { GameThumb } from "@/components/games/GameThumb";
import { boardWords } from "@/lib/gomoku/boardWords";
import type { NameTag } from "@/lib/xp/nameTagsOf";
import { ResultMark } from "@/components/game/ResultMark";
import { seatResult } from "@/components/game/resultMarks";
import { GAME_RESULT_DISPLAY } from "@/lib/history/gameHistory.constants";

/**
 * ONE GAME IN THE QUEUE, AS A ROW.
 *
 * Split out of `MyGamesList.tsx` when the finished group learned to page: that
 * file is the QUEUE — which groups there are, how many of each are shown, and
 * which page of the one that pages — and this is one line of one of them. Two
 * jobs that were in one file, and the size gate said so.
 *
 * The two halves talk through `MyGame` and nothing else, so there is no prop
 * here that knows about cursors or caps.
 */

/** A rating change as a figure with its sign and its word, green for up and red for down. */
function RatingChange({ change, say }: { change: number; say: Say }) {
  return (
    <span className="text-right leading-tight" data-testid="game-rating-change" data-change={change}>
      <span className={`block font-mono text-base font-semibold tabular-nums ${change > 0 ? "text-moss" : change < 0 ? "text-shu" : ""}`}>
        {change > 0 ? `+${change}` : change < 0 ? `−${-change}` : "±0"}
      </span>
      <span className="block text-[0.6rem] tracking-wide text-muted uppercase">{say("players.colRating")}</span>
    </span>
  );
}

/** The tag read for a seat's member, where the seat has one. */
function tagOf(tags: ReadonlyMap<string, NameTag>, memberId: string | null): NameTag | undefined {
  return memberId === null ? undefined : tags.get(memberId);
}

/** "3 days ago", the way a list of games reads it, and a list of puzzles solved. */
/** A colour as the reader's language says it, with the kanji beside it for a reader of English: "Black 黒", "黒". */
function colourWords(seat: "black" | "white", say: Say): string {
  const shown = say.pairName(stoneName(say, seat), STONE_DISPLAY[seat].kanji);
  return shown.kanji === null ? shown.text : `${shown.text} ${shown.kanji}`;
}

export function ago(iso: string, now: Date, say: Say): string {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return say("mine.agoNow");
  if (minutes < 60) return say("mine.agoMinutes", { count: say.number(minutes) });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return say("mine.agoHours", { count: say.number(hours) });
  const days = Math.round(hours / 24);
  return days === 1 ? say("mine.agoYesterday") : say("mine.agoDays", { count: say.number(days) });
}

export async function Row({
  item,
  now,
  tags,
  earned,
  starred = null,
}: {
  item: MyGame;
  now: Date;
  tags: ReadonlyMap<string, NameTag>;
  earned?: number;
  /** Whether the reader has starred this finished game (`favourites.ts`); null where no star is offered. */
  starred?: boolean | null;
}) {
  const say = await currentTranslations();
  const MY_GAMES_COPY = myGamesCopy(say);
  const { game, seat, group, offer, offerSide } = item;
  const black = game.blackName.trim() || seatName(say, "one");
  const white = game.whiteName.trim() || seatName(say, "two");
  /*
   * The other person's name, for the sentences an offer's row says. Read off
   * the seat this reader is NOT in, which on an offer is the other person
   * whichever colour they hold — a rematch swaps them, so "white" would be
   * wrong about half of them.
   */
  const them = (seat === STONES.black ? white : black).trim() || seatName(say, "two");
  /*
   * One address either way. A match kept its identity when it finished and the
   * link to it did not: a finished game went to /history/<slug>/<id> and a
   * live one to /games/<slug>/<id>, so the same match had two hrefs depending
   * on when you looked.
   */
  const href = matchPath(game.variant, game.id);
  // A hot-seat game's names are two people at one keyboard and belong to nobody.
  const named = group !== "hotSeat";
  /*
   * AN OFFER IS NOT A GAME TO GIVE UP. Resign and Cancel are for a board two
   * people are playing; an offer is answered with Accept, Decline or Withdraw
   * and nothing else. Offering "Resign" on an offer would be a control that
   * ends a game one of the two has never agreed to play — and the routes refuse
   * it, so it would also be a button that does nothing.
   */
  const running = group !== "finished" && offer === null;
  const finished = group === "finished" ? seatResult(game.result, named ? seat : null, say.pairName(GAME_RESULT_DISPLAY[game.result].label, GAME_RESULT_DISPLAY[game.result].kanji).text, say) : null;
  return (
    <li
      /*
        STRETCHED_HOST rather than STRETCHED_ROW: a "your move" row is green
        because it is waiting on you, and a hover shade would paint over the
        one thing the row is saying. The arrow filling is the hover here.
      */
      /*
         An offer TO you is shaded like your move, because it is the same
         thing: something waiting on you. An offer you SENT is not, and a
         declined one is not — a green row over "Sakuchan declined" would read
         as good news.
      */
      className={`${STRETCHED_HOST} flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm ${
        group === "yourMove" || group === "offered"
          ? "border-moss/50 bg-moss-soft"
          : offer === "declined"
            ? "border-ochre/50 bg-ochre-soft"
            : "border-rule"
      }`}
      data-testid="my-game"
      data-id={game.id}
      data-stale={item.stale}
    >
      {/*
        The row leads to the game and the names lead to the people, so the
        row's link is stretched under the card and the names sit above it —
        the same construction the record table uses, because a link inside a
        link is not a thing a browser will render. The button at the far end
        says so in words — Your move, or Open: the owner's "you play your move, then
        the next game opens up" starts with seeing which rows are doors.
      */}
      <Link href={href} data-card-link="" className="absolute inset-0 rounded-lg" aria-label={say("mine.rowAria", { black, white })} />
      {/*
        The board, so the queue can be scanned rather than read. The owner: "it's
        all just text. very ugly and hard to scan." A Reversi board and a
        Gomoku board are different at a glance and the words were not. Under
        the row's link, in flow, so it is part of the target and not a stop.
      */}
      <GameThumb variant={game.variant} size="small" />
      {/*
        `basis-56`: on a phone the words keep fourteen rems and the controls
        wrap under them, rather than the words wrapping four deep beside a
        Resign button. At a desk the row is one line either way.
      */}
      <span className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
        {/*
          A PASS-AND-PLAY GAME LEADS WITH THE GAME, not "Player 1 vs Player 2":
          both seats are whoever is at this screen (the owner, 2026-09-25: "It's
          also weird saying Player 1 vs Player 2… then why is it even there").
        */}
        {named ? (
          <span className="truncate font-medium">
            <PlayerName name={game.blackName} memberId={game.blackMemberId} fallback={seatName(say, "one")} linkable={named} className={RAISED_LINK} tag={tagOf(tags, game.blackMemberId)} />
            <span className="px-1 text-muted">{say("players.versus")}</span>
            <PlayerName name={game.whiteName} memberId={game.whiteMemberId} fallback={seatName(say, "two")} linkable={named} className={RAISED_LINK} tag={tagOf(tags, game.whiteMemberId)} />
          </span>
        ) : (
          <span className="truncate font-medium">
            <GameName variant={game.variant} raised />
          </span>
        )}
        <span className="text-xs text-muted">
          {/*
            HOW IT ENDED, first on a finished row: a tick, a cross or a bar
            and the words, "You won" where the reader sat, the colour that won
            at a shared screen. The Completed tab listed games with no result
            on them at all.
          */}
          {finished === null ? null : (
            <>
              <span className="inline-flex items-center gap-1 font-medium text-ink-soft" data-testid="my-game-result">
                <ResultMark kind={finished.mark} />
                {finished.words}
              </span>{" "}
              ·{" "}
            </>
          )}
          {named ? (
            <>
              <GameName variant={game.variant} raised /> ·{" "}
            </>
          ) : null}
          {boardWords(game.variant, game.size, say)} · {say("count.move", { ...countValues(say.locale, game.moveCount) })} ·{" "}
          {/*
            "you WOULD be white" on an offer, because you are not in it yet.
            The colour is the fact a reader most wants before answering — a
            rematch swaps them — and stating it as though the seat were
            already theirs would be the one thing an offer must not say.
          */}
          {named ? (
            <>
              {say(offer === "offered" && offerSide === "to-me" ? "mine.rowWould" : group === "finished" ? "mine.rowWere" : "mine.rowAre", { colour: colourWords(seat, say) })} ·{" "}
            </>
          ) : null}
          {ago(item.since, now, say)}
        </span>
        {/*
          WHAT AN OFFER IS DOING, in a sentence, on the row. A declined offer is
          the one thing on this page somebody has to be TOLD rather than shown,
          and it says plainly that nothing was played and nothing was rated —
          so a refusal cannot read as a loss.
        */}
        {offer === null ? null : (
          <span className="text-xs font-medium text-ink-soft" data-testid="offer-state">
            {offer === "declined"
              ? MY_GAMES_COPY.offer.declined(them)
              : offer === "withdrawn"
                ? MY_GAMES_COPY.offer.withdrawn
                : offerSide === "to-me"
                  ? MY_GAMES_COPY.offer.offered
                  : MY_GAMES_COPY.offer.offerSent(them)}
          </span>
        )}
      </span>
      {/*
        THE CONTROLS KEEP TOGETHER, at the row's far end: on a phone they drop
        under the words as one line rather than squeezing the words (the owner,
        2026-09-25: "you didn't think of MOBILE!!!"). Never wider than the card.
      */}
      <span className="ml-auto flex max-w-full min-w-0 shrink-0 items-center gap-2" data-width-reason="the row's own controls, at the end of the line; max-w-full only keeps a question opened here (Resign) inside the card on a phone">
        {/*
          WHAT THE GAME EARNED, on a finished game's row: the owner, 2026-09-25, "For
          all completed games… show the XP Earned… these tables will be much more
          interesting." Large enough to read at a glance, like a score.
        */}
        {/*
          AND WHAT IT DID TO THE READER'S RATING AT THIS GAME, "+12" or "−8",
          where the game moved one (the owner, 2026-09-25: "the Scoring System earned,
          that 1600 thingy like +10, -10"). Nothing where it moved none.
        */}
        {group === "finished" && (seat === STONES.black ? game.blackRatingChange : game.whiteRatingChange) !== null ? (
          <RatingChange say={say} change={(seat === STONES.black ? game.blackRatingChange : game.whiteRatingChange) as number} />
        ) : null}
        {/*
          AND THE IP IT WON: Itsutsu Points, results only (`gamePoints`), beside
          the XP it earned for taking part. Nothing where the game won none or is
          not priced yet: a loss is XP's, not IP's.
        */}
        {group === "finished" && ((seat === STONES.black ? game.blackPoints : game.whitePoints) ?? 0) > 0 ? (
          <span className="text-right leading-tight" data-testid="game-ip-won" data-ip={seat === STONES.black ? game.blackPoints : game.whitePoints}>
            <span className="block font-mono text-base font-semibold tabular-nums">
              +{say.number((seat === STONES.black ? game.blackPoints : game.whitePoints) as number)}
            </span>
            <span className="block text-[0.6rem] tracking-wide text-muted uppercase">IP</span>
          </span>
        ) : null}
        {earned !== undefined ? (
          <span className="text-right leading-tight" data-testid="game-xp-earned" data-xp={earned}>
            <span className="block font-mono text-base font-semibold tabular-nums">+{say.number(earned)}</span>
            <span className="block text-[0.6rem] tracking-wide text-muted uppercase">{say("players.colXp")}</span>
          </span>
        ) : null}
        {item.stale ? (
          <span className="relative z-10 rounded-full border border-ochre/60 bg-ochre-soft px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide uppercase" title={MY_GAMES_COPY.staleHint(STALE_AFTER_DAYS)}>
            {MY_GAMES_COPY.stale}
          </span>
        ) : null}

        {/*
          Accept and Decline where the offer is, so answering does not need the
          board first. Above the stretched row link — see the note on the resign
          button — or the link swallows the press. Only while the offer stands: a
          declined one is a row saying what happened, with nothing left to do.
        */}
        {offer === "offered" && offerSide !== null ? (
          <span className={RAISED_LINK}>
            <OfferButtons id={game.id} side={offerSide} />
          </span>
        ) : null}
        {/* The star, on a finished game a member played: pressed, it moves to the top of the Completed tab. */}
        {starred === null ? null : <FavouriteStar gameId={game.id} starred={starred} regroup />}
        {/*
          THE WAY INTO THE GAME, the row's one prominent button: "Your move" on
          a game waiting on you, "Open" on any other. The same address as the
          row's own link, drawn as a button so the row says what pressing it does.
          Everything here sits above the stretched row link, or the link would
          swallow the press — the cost of the row being a link at all.
        */}
        <Link
          href={href}
          className={`${RAISED_LINK} ${BUTTON_BASE} ${group === "yourMove" ? BUTTON_STRONG : BUTTON_QUIET} px-3 py-1 text-sm whitespace-nowrap`}
          data-testid="my-game-open"
        >
          {group === "yourMove" ? MY_GAMES_COPY.rowOpen.yourMove : MY_GAMES_COPY.rowOpen.open}
        </Link>
        {/*
          RESIGN IS NEVER ONE PRESS FROM THE LIST: it is in the row's "⋯", and
          still asks (`ConfirmButton`, whose question wraps inside the menu). The owner,
          2026-09-26: "That is a bad experience… Resignation and any other button
          should be in a Settings menu." Calling off an empty board is offered even
          where resigning is not: a host who says nobody may walk away means a
          game in progress, and there is nothing to walk away from before the
          first stone. A row with nothing to offer has no "⋯" at all.
        */}
        {running && (game.allowResign || game.moveCount === 0) ? (
          <span className={RAISED_LINK}>
            <RowMenu label={MY_GAMES_COPY.rowMore.label(`${black} vs ${white}`)} title={MY_GAMES_COPY.rowMore.title} testId="my-game-more">
              <ResignButton id={game.id} moves={game.moveCount} />
            </RowMenu>
          </span>
        ) : null}
      </span>
    </li>
  );
}

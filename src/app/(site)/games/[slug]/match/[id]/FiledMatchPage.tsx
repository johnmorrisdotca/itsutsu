import type { Say } from "@/lib/i18n/messages.types";
import { Paired } from "@/components/i18n/Paired";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";

import { Applause } from "@/components/history/Applause";
import { FavouriteStar } from "@/components/mine/FavouriteStar";
import { sgfSettings } from "@/lib/record/sgf";
import { GameReplay } from "@/components/history/GameReplay";
import { playedHereStory } from "@/components/board/boardStory";
import { BoardMasthead } from "@/components/board/BoardMasthead";
import type { MovesShown } from "@/components/history/MovesFold";
import { MoveFormatProvider } from "@/components/game/MoveFormatContext";
import { preferencesFor } from "@/lib/preferences/memberPreferences";
import type { MoveFormatChoice } from "@/lib/record/moveFormats";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { LocalTime } from "@/components/ui/LocalTime";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PlayerName } from "@/components/players/PlayerName";
import { STONE_DISPLAY } from "@/lib/gomoku/gomoku.constants";
import { pairedText, seatName, stoneName } from "@/lib/gomoku/seatWords";
import { variantName } from "@/lib/gomoku/variantCopy";
import { currentTranslations } from "@/lib/i18n/currentLocale";

import { gamePath, historyPath, matchPath } from "@/lib/gomoku/slugs";
import { fetchGameDetail } from "@/lib/history/gameHistory";
import { GAME_RESULT_DISPLAY } from "@/lib/history/gameHistory.constants";
import type { GameDetail } from "@/lib/history/gameHistory.types";
import { ChallengeButton } from "@/components/mine/ChallengeButton";
import { HideGameButton } from "@/components/history/HideGameButton";
import { SelfVerdict, type Verdict } from "@/components/history/SelfVerdict";
import { seatClaims, seatCookieName } from "@/lib/history/seatCookie";
import { resultCardFor } from "@/lib/history/resultCardRead";
import type { ResultCardData } from "@/lib/history/gameResult.types";
import type { RuleVariant, Stone } from "@/lib/gomoku/gomoku.types";
import { ResultCard } from "@/components/history/ResultCard";
import { ResultMark } from "@/components/game/ResultMark";
import { seatResult } from "@/components/game/resultMarks";
import { resolveSeat } from "@/lib/history/seats";
import { cookies } from "next/headers";
import { currentReader } from "@/lib/auth/currentReader";
import { Conversation } from "@/components/history/Conversation";
import { fetchApplause, type ApplauseTally } from "@/lib/history/applause";
import { favouritesAmong } from "@/lib/history/favourites";
import { ignoredMemberIds } from "@/lib/social/ignores";
import { appearanceFor, keepFinishedDaysFor } from "@/lib/auth/members";
import { appearanceFrom } from "@/components/board/appearance";
import type { Appearance } from "@/components/board/board.types";
import { gameRatingRefusal } from "@/lib/rating/rateable";
import { RATING_REFUSAL_DISPLAY, type RatingRefusal } from "@/lib/rating/rateable.constants";
import { isHotSeat } from "@/lib/history/liveGame";
import { prisma } from "@/lib/prisma";
import { MatchPanel } from "@/components/live/MatchPanel";
import { GameName } from "@/components/games/GameName";
import { RivalryPanel } from "@/components/history/RivalryPanel";
import { RIVALRY_MOMENTS } from "@/lib/record/rivalry.constants";
import { boardWords } from "@/lib/gomoku/boardWords";
import { GameTrail } from "@/components/games/GameTrail";

/**
 * A match that has been filed: the replay, at the address the match has always
 * had — /games/<slug>/match/<id>, and with a move number on the end,
 * /games/<slug>/match/<id>/12, the position after the twelfth stone. The
 * scrubber keeps the address on the position it shows, so the bar can be
 * copied to send someone exactly this moment of the game.
 *
 * Rendered by `MatchPage` rather than routed to. It used to be a second
 * address under /history that the live board redirected to the moment a game
 * ended — so it checked the slug and the status for itself and sent a reader
 * back if either was wrong. Both are now settled by the caller before this is
 * reached, and the status check in particular MUST NOT come back: redirecting
 * to the match's address from inside the match's address is a loop.
 */
export async function FiledMatchPage({ id, move }: { id: string; move?: number }) {
  // The whole conversation, not the last thirty of it. This is the page it is
  // kept on, and a record that quietly begins in the middle is not a record.
  const say = await currentTranslations();
  const game = await fetchGameDetail(id, { whole: true });
  if (game === null) notFound();
  if (move !== undefined && (!Number.isInteger(move) || move < 0 || move > game.moveCount)) {
    notFound();
  }

  /*
   * A rematch is the same game again — same board, same rules, same clock,
   * same opponent — asked for by naming the game rather than by addressing
   * its other player. That is the whole difference: an address is what a
   * computer player does not have, and a game against one is where wanting
   * another immediately is the ordinary case rather than the rare one.
   */
  const [reader, members] = await Promise.all([
    currentReader(),
    prisma.game.findUnique({
      where: { id },
      select: {
        blackMemberId: true,
        whiteMemberId: true,
        hiddenByBlack: true,
        hiddenByWhite: true,
        blackVerdict: true,
        whiteVerdict: true,
        // For `refusal` below: hot seat is a fact about the tokens, not the
        // names, and this row is the only place either page reads them.
        blackToken: true,
        whiteToken: true,
        matchId: true,
      },
    }),
  ]);
  /*
   * BY MEMBER ID, EVERY READ ABOUT THIS READER: which mark is theirs, whom they
   * have ignored, their board, how long they keep a finished game. Some of those
   * were by address, which a member who came in with an invite code does not have.
   */
  const myId = reader.memberId;
  const applause = await fetchApplause(id, myId);
  /*
   * By the member's id, not by their address.
   *
   * A seat has carried the opaque id since seats stopped being held by an
   * address, and this page went on comparing it against the signed-in email.
   * Both are strings so it compiled, and it can never be true: nobody was
   * recognised as having played their own game. No rematch was offered, the
   * hidden flag read as false whatever the player had set, and the seat
   * resolver was handed an address where it wanted an id.
   */
  const myColour =
    myId === null || members === null
      ? null
      : members.blackMemberId === myId
        ? "black"
        : members.whiteMemberId === myId
          ? "white"
          : null;
  const hidden = myColour === "black" ? members?.hiddenByBlack ?? false : myColour === "white" ? members?.hiddenByWhite ?? false : false;
  const otherId =
    myColour === null || members === null
      ? null
      : myColour === "black"
        ? members.whiteMemberId
        : members.blackMemberId;

  /*
   * Which colour this reader would play next time, or null if there is no
   * next time to offer — they did not play, or nobody was sitting opposite.
   * Named on the button, because the colour changes.
   */
  const againIn = otherId === null ? null : myColour === "black" ? "white" : myColour === "white" ? "black" : null;

  /*
   * Ignoring somebody stopped at the final stone: their messages were hidden
   * in the game and printed in the record. A colour whose player this reader
   * has ignored is left out of the conversation below.
   */
  const ignored = myId === null ? new Set<string>() : await ignoredMemberIds(myId);
  const silenced = new Set<string>();
  for (const [stone, memberId] of [
    ["black", members?.blackMemberId],
    ["white", members?.whiteMemberId],
  ] as const) {
    // By id: the seat holds one and the ignore list is kept by it, so no address is looked up.
    if (memberId !== null && memberId !== undefined && ignored.has(memberId)) silenced.add(stone);
  }

  /*
   * Why this game moved no rating, when it moved none.
   *
   * Only for a game that was played to a result: an abandoned one was never
   * going to count, and saying so on every unfinished board would be noise
   * over the top of an answer nobody was waiting for. A game somebody played
   * out to the end and then could not find in their figures is the silence
   * this fills.
   *
   * `gameRatingRefusal` is the same question the write side asks before ever
   * calling `recordResult` — hot seat and the name-fold rule both, not either
   * alone. Checking `game.rated` here would show a hot-seat or self-played
   * row as an ordinary counted result, which is exactly the bug twelve
   * production rows were found displaying.
   *
   * THE NAMES AS PLAYED, not the names to show, for the same reason
   * `recordResult` itself does: the ladder is keyed by the name a game was
   * played under, not by however it renders today. `game.blackName` follows
   * a rename; `game.playedAs.black` does not — reading the resolved name here
   * would let this page explain a refusal the database never made.
   */
  const refusal =
    game.result === "abandoned"
      ? null
      : gameRatingRefusal({
          rated: game.rated,
          hotSeat: members !== null && isHotSeat(members),
          handicap: game.handicap,
          headStart: game.headStart,
          blackName: game.playedAs.black,
          whiteName: game.playedAs.white,
        });

  /*
   * The reader's own board, on the page they will spend the longest looking
   * at one. The record drew the default and nothing else, so somebody who had
   * chosen a board played on it and then went back through the game on a
   * board they had never asked for.
   */
  const appearance = appearanceFrom(await appearanceFor(myId));
  // How the record writes its moves, and whether its moves open folded, as this reader left them.
  const { moveFormat, movesShown } = await preferencesFor();

  // A seat held by cookie counts too: a game played from a scanned link, or at one screen.
  const claim = await resolveSeat(id, (await cookies()).get(seatCookieName(id))?.value, myId);
  const seatColour = myColour ?? claim?.seat ?? null;
  const verdict = (seatColour === "black" ? members?.blackVerdict : seatColour === "white" ? members?.whiteVerdict : null) as Verdict;

  /*
   * THE RESULT CARD, for a player opening a game that has just finished — in front
   * of them, which hands the page back to this render, or while they were away.
   * Null for a watcher and for a game past being news; see `resultCardFor`.
   */
  const card = await resultCardFor({
    game,
    seat: seatColour as Stone | null,
    hotSeat: members !== null && isHotSeat(members),
    viewerId: myId,
    rematchable: againIn !== null,
    claims: seatClaims((await cookies()).getAll()),
    keepFinishedDays: await keepFinishedDaysFor(myId),
  });

  return (
    <FiledMatch
      say={say}
      game={game}
      move={move ?? game.moveCount}
      againIn={againIn}
      seated={myColour !== null}
      hidden={hidden}
      verdict={seatColour === null ? undefined : verdict}
      applause={applause}
      signedIn={reader.signedIn}
      hasAccount={reader.hasAccount}
      silenced={silenced}
      refusal={refusal}
      appearance={appearance}
      moveFormat={moveFormat}
      movesShown={movesShown}
      card={card}
      match={{ id: members?.matchId ?? null, memberId: myId }}
      starred={myColour === null ? null : (await favouritesAmong(myId, [id])).has(id)}
    />
  );
}

function FiledMatch({
  say,
  game,
  move,
  againIn,
  seated,
  hidden,
  verdict,
  applause,
  signedIn,
  hasAccount,
  silenced,
  refusal,
  appearance,
  moveFormat,
  movesShown,
  card,
  match,
  starred,
}: {
  say: Say;
  /** Whether this reader starred the game, for one who played it; null for anybody else. */
  starred: boolean | null;
  game: GameDetail;
  move: number;
  /** The colour this reader takes in a rematch, or null when there is none to offer. */
  againIn: "black" | "white" | null;
  seated: boolean;
  hidden: boolean;
  /** Colours whose player this reader has ignored. */
  silenced: ReadonlySet<string>;
  /** Why the ladder did not move for this game, when it did not. */
  refusal: RatingRefusal | null;
  /** How this reader likes a board dressed. */
  appearance: Appearance;
  /** How this reader has the record write its moves (`moveFormat`). */
  moveFormat: MoveFormatChoice;
  /** Whether this reader keeps a finished game's moves open or folded (`movesShown`). */
  movesShown: MovesShown;
  /** The result card over the board, when this reader played a game that has just finished. */
  card: ResultCardData | null;
  /** The viewer's own read on their play, when they held a seat; undefined for a reader. */
  verdict?: Verdict;
  applause: ApplauseTally;
  /** Holding a session — `Reader.signedIn`. */
  signedIn: boolean;
  /** An account — `Reader.hasAccount` — which leaving a mark needs. */
  hasAccount: boolean;
  /** The match this game is one of, if any, and who is reading — see `MatchPanel`. */
  match: { id: string | null; memberId: string | null };
}) {
  const result = GAME_RESULT_DISPLAY[game.result];
  /*
   * A name here is the way to the person. An abandoned game has no result to
   * anybody's credit and its names may be nobody's, so those stay plain — the
   * same line the record table draws.
   */
  const named = game.result !== "abandoned";

  return (
    <Page board>
      {/* The game-end toasts are said by the result card, where it opens — see `XpToasts`. */}
      <SiteHeader
        xpHeldBy={card?.xp?.heldFlashAt ? { gameId: card.gameId, at: card.xp.heldFlashAt } : undefined}
      />

      {/*
        JUST THE BOARD leaves the board and its scrubber and nothing else: the
        title, the match, the head to head, the verdicts, the applause and the
        conversation are all furniture around it (globals.css). The owner: "We don't
        need the header and applause and chat probably."
      */}
      {/* Just the board's header: what this is and where it was played (`BoardMasthead`), drawn only in that mode. */}
      <div data-bare-only>
        <BoardMasthead story={playedHereStory(game, { label: say("gamepages.gameReview"), kanji: say.pairsWithKanji ? "棋譜" : "" }, say)} />
      </div>
      <div data-chrome className="contents">
      <PageTitle
        crumb={
          <GameTrail
            game={{ label: variantName(game.variant, say), href: gamePath(game.variant as RuleVariant) }}
            steps={[{ label: say("gamepages.gameHistory"), href: historyPath(game.variant) }, { label: say("gamepages.game") }]}
          />
        }
        title={
          <>
            <PlayerName name={game.blackName} memberId={game.blackMemberId} fallback={seatName(say, "one")} linkable={named} />
            <span className="px-1 text-muted">{say("replay.vs")}</span>
            <PlayerName name={game.whiteName} memberId={game.whiteMemberId} fallback={seatName(say, "two")} linkable={named} />
          </>
        }
        lead={
          <>
            {/*
              In the reader's own zone, which the server cannot know — see
              LocalTime. This page is a server component, so it never
              mismatched; it printed the server's zone as though it were the
              reader's, which in production is UTC for everybody.
            */}
            {say.rich("gamepages.started", { when: () => <LocalTime at={game.playedAt} /> })}
            {game.lastMoveAt !== null ? (
              <>
                {" "}· {say.rich("gamepages.finishedAt", { when: () => <LocalTime at={game.lastMoveAt!} /> })}
              </>
            ) : null}{" "}
            ·{" "}
            {boardWords(game.variant, game.size, say)} ·{" "}
            <GameName variant={game.variant} />{" "}
            · <ResultMark kind={seatResult(game.result, null, result.label, say).mark} className="mr-1" />
            <Paired en={result.label} kanji={result.kanji} kanjiClassName="" />
            {!game.rated ? <span className="ml-2 rounded-full border border-rule px-2 py-0.5 text-xs">{say("gamepages.friendlyUnrated")}</span> : null}
          </>
        }
        aside={
          <span className="flex items-center gap-3">
            {/*
              Offered by the game rather than by an address, which is what makes
              it work against a computer player — those have no address, and a
              game against one is the case where wanting another straight away is
              the normal thing rather than the rare one.

              The colour is on the button because it changes. Black moves first
              and that is worth something, so a rematch swaps; a swap nobody
              mentions is the kind of thing somebody notices three moves in.

              IT NOW LEADS TO THE SETUP SCREEN, filled in with this game's board,
              clock and rules and reading as a confirmation — one press accepts
              it. The colour on the label is still the colour it will be, said
              here and said again there. The reason for the extra screen is
              the owner's, and it is the whole point of it: "Perhaps you want to switch
              over to a variant — you need this page so that you can say, I want
              to definitely play Bob at Reversi, but I want to try that variant,
              and change some rules." A rematch that could only be accepted
              whole was the one place on this site where a person had a decision
              to make and nowhere to make it.
            */}
            {againIn !== null ? (
              <ChallengeButton
                rematch={game.id}
                label={say("gamepages.playAgainAs", { colour: pairedText(say, stoneName(say, againIn), STONE_DISPLAY[againIn].kanji) })}
                strong
              />
            ) : null}
            {seated ? <HideGameButton id={game.id} hidden={hidden} /> : null}
            <Link href={historyPath(game.variant)} className="text-sm underline underline-offset-4">
              {say("gamepages.backToHistory")}
            </Link>
          </span>
        }
      />
      {/* The rest of the match, where this game is one of several; see `MatchPanel`. */}
      <MatchPanel id={game.id} matchId={match.id} memberId={match.memberId} />

      {/*
        Where these two stand now, THIS GAME INCLUDED — "Dan leads 3–2", "your
        first win against Dan". Read when this page renders. Not for an
        abandoned game, which is not a result and changed nothing between them.
      */}
      {named ? (
        <RivalryPanel
          of={{ seats: { black: game.blackMemberId, white: game.whiteMemberId } }}
          variant={game.variant}
          moment={RIVALRY_MOMENTS.after}
          thisGameId={game.id}
        />
      ) : null}

      {/*
        Above everything the game itself offers, because it answers a question
        the page otherwise leaves a player to answer alone: they played this
        out, and it is not in their figures.
      */}
      {refusal !== null ? (
        <p
          className="rounded-lg border border-ochre/60 bg-ochre-soft px-3 py-2 text-sm text-ink"
          data-testid="record-unrated"
        >
          <span className="font-semibold">
            {say.sentence(say.pairsWithKanji ? `${say(RATING_REFUSAL_DISPLAY[refusal].filed)} ${RATING_REFUSAL_DISPLAY[refusal].kanji}` : say(RATING_REFUSAL_DISPLAY[refusal].filed))}
          </span>{" "}
          {say(RATING_REFUSAL_DISPLAY[refusal].sentence)}
        </p>
      ) : null}

      {verdict !== undefined ? <SelfVerdict id={game.id} initial={verdict} /> : null}

      {/* The star, for the two who played it: starred, the game is listed first in their finished games. */}
      {starred === null ? null : <FavouriteStar gameId={game.id} starred={starred} labelled />}

      {/* Anybody may say the game was worth playing, not only the two who played it. */}
      <Applause gameId={game.id} initial={applause} signedIn={signedIn} hasAccount={hasAccount} />
      </div>

      <MoveFormatProvider initial={moveFormat} saves={hasAccount}>
      <GameReplay
        game={game}
        initialIndex={move}
        basePath={matchPath(game.variant, game.id)}
        appearance={appearance}
        seated={seated}
        // A game played here, so it may be taken away as a file — see `SgfDownload`.
        offerSgf
        sgfSettings={sgfSettings(game)}
        // And as one picture of every position, drawn in the browser — see `GameMosaic`.
        offerMosaic
        overlay={card === null ? null : <ResultCard {...card} />}
        savesToAccount={hasAccount}
        movesShown={movesShown}
        story={playedHereStory(game, { label: say("gamepages.gameReview"), kanji: say.pairsWithKanji ? "棋譜" : "" }, say)}
      />
      </MoveFormatProvider>

      {/*
        Under the board rather than beside it, and after the replay, because
        it is read against the moves: each remark links to the position it was
        made at, and the replay above is what it moves.
      */}
      <div data-chrome className="contents">
      <Conversation
        game={game}
        basePath={matchPath(game.variant, game.id)}
        hidden={silenced}
      />
      </div>
  </Page>
  );
}

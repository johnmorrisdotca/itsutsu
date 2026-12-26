"use client";

import { useEffect, useState } from "react";
import type { Appearance } from "@/components/board/board.types";
import { useSavedAppearance } from "./useSavedAppearance";
import { boardSettingsFrom, type GameDefaults } from "./gameDefaults";

import { Board } from "@/components/board/Board";
import { FeltUnderBoard } from "@/components/board/FeltPatches";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";
import { GAME_STATUS, SEATS, STONE_DISPLAY } from "@/lib/gomoku/gomoku.constants";
import { seatName, stoneName } from "@/lib/gomoku/seatWords";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import type { RuleVariant, Seat } from "@/lib/gomoku/gomoku.types";
import { markResultSeen } from "@/components/history/useResultCard";
import { WinCoverOver, useWinMoment } from "./WinCover";
import { gameCopy } from "./game.constants";
import { winCoverCopy } from "./winCover.constants";
import { tableNews } from "./winNews";
import type { GameDetail } from "@/lib/history/gameHistory.types";
import { matchPath, playPath } from "@/lib/gomoku/slugs";
import { snapshotFromMatch } from "./matchSnapshot";
import { useLocalSeatColours } from "./useLocalSeatColours";
import { StoneColoursProvider } from "@/components/board/seatColourContext";
import { useMatchMirror } from "./useMatchMirror";
import { GameOptions, GameSidebar } from "./GamePanel";
import { IdleModal } from "./IdleModal";
import { useIdleWatch } from "./useIdleWatch";
import { BranchPrompt, ReviewBanner } from "./ReviewControls";
import { useGameRecording } from "./useGameRecording";
import { useGameSession } from "./useGameSession";
import { BoardFocus } from "@/components/board/BoardFocus";
import { boardWords } from "@/lib/gomoku/boardWords";
import { variantName } from "@/lib/gomoku/variantCopy";
import { PlayingNow } from "@/components/layout/PlayingNow";

export function GameView({
  variant,
  trackPath = false,
  match = null,
  appearance = null,
  savesToAccount = false,
  defaults,
}: {
  variant?: RuleVariant;
  trackPath?: boolean;
  /** A match opened at its own address, as the server holds it. */
  match?: { game: GameDetail; at?: number } | null;
  /** The member's own board, from their account; null when they have never chosen one. */
  appearance?: Appearance | null;
  /**
   * Whether there is an account to save a board to at all — `Reader.hasAccount`.
   * An invite holder is signed in and has none, so their choice stays in this
   * browser rather than being sent to a route that answers 401.
   */
  savesToAccount?: boolean;
  /** Where a new game starts for this member. */
  defaults: GameDefaults;
}) {
  const say = usePageTranslations();
  const GAME_COPY = gameCopy(say);
  // Nothing moving for a couple of minutes pauses the clock behind a modal.
  const { idle, confirm } = useIdleWatch();
  // /games/<slug>/play#post-seat: an address that lands on the sharing panel, already open.
  const [postSeat] = useState(() => typeof window !== "undefined" && window.location.hash === "#post-seat");
  // A game asked for by name resumes if it is the stored one, else starts fresh.
  /*
   * A new board starts where the member said it should. `variant` last,
   * because the address names the game and nothing standing may override
   * that; and a game already stored is restored over the top of all of it,
   * because the settings on a board in progress are what the players agreed.
   */
  const { session, actions } = useGameSession(
    { ...boardSettingsFrom(defaults), ...(variant === undefined ? {} : { variant }) },
    {
      persist: true,
      paused: idle,
      fresh: variant !== undefined,
      accountAppearance: appearance,
      match:
        match === null
          ? null
          : { id: match.game.id, snapshot: snapshotFromMatch(match.game), at: match.at },
    },
  );

  /*
   * With an account, the board chosen here follows them to their other devices.
   * "Has an account" rather than "has a board": somebody who has never chosen
   * one is exactly who should have their first choice saved. And an account
   * rather than a session: an invite holder has no account to save it to.
   */
  useSavedAppearance(session.appearance, savesToAccount);

  // From the first stone the game is a match on the server, and has an address.
  /*
   * AND NEVER A PASTED GAME. `session.pasted` is what tells a game somebody
   * played from one they pasted in from another site; the second must not be
   * filed here under their name. See `playMoves`.
   */
  const kept = useMatchMirror(session, trackPath && !session.pasted, match?.game.id ?? null);
  // Each seat's piece colour, both chosen at this one screen and kept in this browser under the match it is (`useLocalSeatColours`).
  const colourKey = kept.matchId ?? match?.game.id ?? null;
  const seatColours = useLocalSeatColours(colourKey === null ? "practice" : `match:${colourKey}`, "practice");
  const streaks = useGameRecording(session, { active: kept.matchId !== null, synced: kept.synced });

  /*
   * The address follows the game. Choosing another game from the browser or
   * the settings is the same act as arriving at its page, so the bar shows
   * /games/<slug> either way; once a stone is down the match has an id and
   * the bar names the position, /games/<slug>/<id>/<move>, kept current as
   * the record is stepped through.
   *
   * It waits for the record to be stored before naming a move, which is the
   * whole of a bug a player could meet: the moves are posted one at a time
   * behind the board, and this used to name the local move number the instant
   * the match had an id. MatchPage refuses a move number the game does not
   * hold yet — rightly — so the bar spent that window naming a position the
   * server had never heard of, and anybody who refreshed inside it was told
   * their game did not exist. They had just played two stones.
   *
   * Holding the previous address is the honest half of the fix. The other
   * possibility was to let MatchPage clamp a move number that is too high,
   * and that is worse: it turns a wrong address into a silently wrong
   * position, where an honest 404 at least says something is out of step.
   */
  const playing = session.state.settings.variant;
  const { moveIndex } = session;
  useEffect(() => {
    if (!trackPath) return;
    if (kept.matchId === null) {
      /*
       * The BOARD's address, not the game's. /games/<slug> is the game's front
       * door and has no board on it, so naming it here would replace the
       * address of the page the player is looking at with one that cannot
       * show them what they are doing — and a refresh would land them on it.
       */
      if (window.location.pathname !== playPath(playing)) {
        window.history.replaceState(null, "", playPath(playing));
      }
      return;
    }
    // Not yet stored: name the game rather than a position in it. Holding a
    // stale move number instead would show a refreshing player fewer stones
    // than they had just played, which is worse than not naming the position.
    const path = kept.synced
      ? matchPath(playing, kept.matchId, moveIndex)
      : playPath(playing);
    if (window.location.pathname !== path) window.history.replaceState(null, "", path);
  }, [kept.matchId, kept.synced, moveIndex, playing, trackPath]);
  const showIdle = idle && session.state.status === GAME_STATUS.playing;

  /*
   * THE WIN COVER over the board (`WinCover`), when the game ends here: read
   * from the last position of the line, not the one being looked at, so
   * stepping back through a finished game and forward again does not say it
   * twice. A computer at the board makes the person "you"; two people at it
   * are each named, as the result card names a colour at one screen. The game
   * is filed as a match from its first stone, so its result card is marked as
   * said here, and a reload of the finished game's page does not say it again.
   */
  const [computerSeat, setComputerSeat] = useState<Seat | null>(null);
  const latest = session.timeline.at(-1) ?? session.state;
  const moment = useWinMoment(latest.status === GAME_STATUS.playing ? "playing" : "ended");
  useEffect(() => {
    if (moment.open && kept.matchId !== null) markResultSeen(kept.matchId);
  }, [moment.open, kept.matchId]);
  const nameOf = (seat: Seat) =>
    session.names[seat].trim() || (seat === computerSeat ? winCoverCopy(say).computer : seatName(say, seat));
  const winnerSeat = latest.status === GAME_STATUS.won && latest.winner !== null ? latest.seats[latest.winner] : null;
  const news = moment.open
    ? tableNews({
        names: [nameOf(SEATS.one), nameOf(SEATS.two)],
        winners: winnerSeat === null ? [] : [winnerSeat === SEATS.one ? 0 : 1],
        you: computerSeat === null ? null : computerSeat === SEATS.one ? 1 : 0,
        draw: latest.status === GAME_STATUS.draw,
        detail: latest.winner === null ? null : say.pairsWithKanji ? `${stoneName(say, latest.winner)} ${STONE_DISPLAY[latest.winner].kanji}` : stoneName(say, latest.winner),
        next: { label: GAME_COPY.newGame.label, onPress: () => actions.reset() },
      }, say)
    : null;

  /*
   * The piece games from the keyboard: R turns the piece, F flips it, S lays
   * a single stone instead, as the on-screen buttons do. Typing in a field is
   * left alone.
   */
  const holdingPiece = session.hand.piece !== null;
  const { rotatePiece, flipPiece, toggleSingle, jumpTo } = actions;
  const { moveTotal } = session;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target !== null && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (holdingPiece) {
        if (key === "r" || key === "arrowright") rotatePiece();
        else if (key === "f" || key === "arrowup") flipPiece();
        else if (key === "s") toggleSingle();
        else return;
      } else {
        // With nothing in hand the arrows walk the record, as they do on a replay.
        if (key === "arrowleft") jumpTo(Math.max(0, moveIndex - 1));
        else if (key === "arrowright") jumpTo(Math.min(moveTotal, moveIndex + 1));
        else if (key === "home") jumpTo(0);
        else if (key === "end") jumpTo(moveTotal);
        else return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [holdingPiece, rotatePiece, flipPiece, toggleSingle, jumpTo, moveIndex, moveTotal]);

  return (
    /*
     * Marked because the idle watch is a timer this component starts once the
     * browser takes over, and a test that drives the clock has to wait for
     * that. The board is server-rendered, so its intersections are on the page
     * before React attaches — waiting for a stone to appear proves the HTML
     * arrived, not that anything is listening yet.
     */
    <div className="flex w-full flex-col gap-8" data-testid="game-view" {...readyMark(useHydrated())}>
      {/* The board and everything that plays it, openable on their own (`BoardFocus`). */}
      <StoneColoursProvider colours={seatColours.colours}>
      <BoardFocus
        story={{
          kind: say(match === null ? "gamescreen.practiceBoard" : "gamescreen.passAndPlay"),
          kanji: say.pairsWithKanji ? (match === null ? "試し打ち" : "対面") : "",
          title: say.joined([variantName(session.state.settings.variant, say), boardWords(session.state.settings.variant, session.state.settings.size, say)]),
          source: say(match === null ? "gamescreen.sourcePractice" : "gamescreen.sourcePass", { site: SITE_NAME }),
        }}
      >
      <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
        <div className="w-full min-w-0 flex-1">
          {/* The board's column for the size chooser (`BoardScale`): Large and Full take its cap off, the sidebar beside it keeps its width. */}
          <div className="mx-auto flex w-full max-w-[min(100%,46rem)] flex-col gap-3" data-focus-board data-scale-board data-bare-board>
            <ReviewBanner session={session} actions={actions} />
            <BranchPrompt session={session} actions={actions} />
            {/* Quiet around the game while it is played (`PlayingNow`). */}
            <PlayingNow on={moment.playing} />
            <WinCoverOver news={news} onClose={moment.close}>
              <Board
                state={session.state}
                appearance={session.appearance}
                marks={session.marks}
                readOnly={session.boardReadOnly}
                onPlay={actions.play}
                onTwist={actions.twist}
                selected={session.selected}
                footprintFor={session.hand.piece !== null ? session.hand.footprintFor : undefined}
                placing={session.placing}
                /*
                 * NOBODY SITS AT A PRACTICE BOARD, so it is drawn the standard
                 * way — A1 at the bottom left, as a chess or go diagram is —
                 * rather than turned for the opener. It used to be turned, from
                 * the owner's Halma complaint that his camp was the far corner; then,
                 * with three boards side by side, he found A1 top-right on one and
                 * bottom-left on the next and asked for one standard. A LIVE game
                 * still faces its player (`SharedGame`), which is the chess
                 * situation: Black sees a1 top-right because the board is turned,
                 * and the coordinates are the board's, not the viewer's. Here you
                 * play both sides, and "Turn the board round" is one press away.
                 */
                viewer={null}
                colours={seatColours.colours}
              />
            </WinCoverOver>
            <FeltUnderBoard appearance={session.appearance} variant={session.state.settings.variant} onChoose={(felt) => actions.setAppearance({ felt })} />
          </div>
        </div>
        <GameSidebar
          session={session}
          actions={actions}
          postSeat={postSeat}
          practice={match === null}
          defaults={defaults}
          seatColours={seatColours}
          computer={{ seat: computerSeat, choose: setComputerSeat }}
        />
      </div>
      </BoardFocus>
      </StoneColoursProvider>
      <GameOptions session={session} actions={actions} streaks={streaks} />
      <IdleModal open={showIdle} onConfirm={confirm} />
    </div>
  );
}

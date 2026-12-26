"use client";

import { StartSharedGame } from "@/components/live/StartSharedGame";
import { SeatColoursPanel } from "./SeatColoursPanel";
import type { SeatColours } from "@/lib/pieces/seatColours";
import type { PieceColour } from "@/lib/pieces/pieceColours";
import type { Seat, Stone } from "@/lib/gomoku/gomoku.types";
import type { GameDefaults } from "./gameDefaults";
import { PANEL_CLASS, SECTION_TITLE } from "@/components/ui/ui.constants";
import { describeRules } from "@/components/live/rulesSummary";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { AppearancePanel } from "./AppearancePanel";
import { GameClock } from "./GameClock";
import { GameControls } from "./GameControls";
import { GameReviewPanel, type WinStreaks } from "./GameReviewPanel";
import { GameStatsPanel } from "./GameStatsPanel";
import { AdvantagePanel } from "./AdvantagePanel";
import { GameSettingsPanel } from "./GameSettingsPanel";
import { GameStatus } from "./GameStatus";
import { MoveHistory } from "./MoveHistory";
import { PasteMoves } from "./PasteMoves";
import { PracticeMark } from "./PracticeMark";
import { NotesPanel } from "./NotesPanel";
import { PieceTray } from "./PieceTray";
import { PlayerNames } from "./PlayerNames";
import type { GamePanelProps } from "./game.types";
import { ComputerOpponentPanel } from "./ComputerOpponentPanel";

/**
 * What you need while a stone is in your hand: how the game stands, the
 * controls, and the record. It sits beside the board and sticks to the top, so
 * none of it scrolls away mid-game.
 */
export function GameSidebar({
  postSeat = false,
  practice = false,
  defaults,
  seatColours,
  computer,
  ...props
}: GamePanelProps & {
  /** The seat a computer holds at this board, kept by the board so its win cover knows who "you" are. */
  computer?: { seat: Seat | null; choose: (seat: Seat | null) => void };
  postSeat?: boolean;
  practice?: boolean;
  defaults: GameDefaults;
  /** Both seats' piece colours at this one screen, and how to change one (`useLocalSeatColours`). */
  seatColours?: { colours: SeatColours; choose: (side: Stone, colour: PieceColour | null) => void };
}) {
  return (
    /*
      IN JUST THE BOARD, WHAT PLAYS THE BOARD STAYS (`data-bare-keep`), under
      it: whose turn it is, the clock, the piece tray and the controls. The
      rest — what this board is, the record, pasting, the computer, the
      advantage, starting a real game, notes — is furniture (`data-chrome`).
    */
    <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-6 lg:w-80" data-bare-keep>
      {/*
        WHAT THIS BOARD IS, before anything about what to do on it. A practice
        board is the same board a match is played on — that is the point, and
        the danger. See `PracticeMark`.
      */}
      {practice ? (
        <div data-chrome>
          <PracticeMark variant={props.session.state.settings.variant} />
        </div>
      ) : null}
      <div className={PANEL_CLASS}>
        <GameStatus session={props.session} />
      </div>
      {/* Each seat's piece colour, any time; furniture in just the board. */}
      {seatColours !== undefined ? (
        <div data-chrome>
          <SeatColoursPanel colours={seatColours.colours} appearance={props.session.appearance} onChoose={seatColours.choose} />
        </div>
      ) : null}
      {/*
        THE MOVES, THIRD, AND NOT LAST.
        The owner asked for a practice board where "you get to click around on any
        board and you get the moves list". The list already existed — and sat
        at the bottom of a sidebar under the opponent, the controls, the
        shared-game panel and the settings, about 1,200 pixels down a desk
        screen and several screens down a phone. A record nobody can find is
        the same as no record, which is what the ticket was really about.

        Above the opponent because it is about the game in front of you, and
        the opponent is about the next one.
      */}
      <div className={PANEL_CLASS} data-chrome>
        <MoveHistory {...props} />
      </div>
      {practice ? (
        <div className={PANEL_CLASS} data-chrome>
          <PasteMoves {...props} />
        </div>
      ) : null}
      <div className={PANEL_CLASS} data-chrome>
        <ComputerOpponentPanel session={props.session} actions={props.actions} computer={computer} />
      </div>
      {props.session.settings.timeControl !== "none" ? (
        <div className={PANEL_CLASS}>
          <GameClock session={props.session} />
        </div>
      ) : null}
      {props.session.settings.showAdvantage ? (
        <div className={PANEL_CLASS} data-chrome>
          <AdvantagePanel session={props.session} />
        </div>
      ) : null}
      {props.session.hand.piece !== null ? (
        <div className={PANEL_CLASS}>
          <PieceTray
            hand={props.session.hand}
            disabled={props.session.reviewing || props.session.state.status !== "playing"}
            onRotate={props.actions.rotatePiece}
            onFlip={props.actions.flipPiece}
            onToggleSingle={props.actions.toggleSingle}
            onPass={props.actions.pass}
          />
        </div>
      ) : null}
      <div className={PANEL_CLASS}>
        <GameControls {...props} computerSeat={computer?.seat ?? null} />
      </div>
      <div className={PANEL_CLASS} data-chrome>
        <StartSharedGame settings={props.session.state.settings} postSeat={postSeat} defaults={defaults} />
      </div>
      <div className={PANEL_CLASS} data-chrome>
        <NotesPanel gameKey={`local:${props.session.state.settings.seed}`} />
      </div>
    </aside>
  );
}

/**
 * Everything you set once and then leave alone. It lives below the board
 * rather than beside it, which keeps the board as large as the screen allows.
 *
 * The set-up — rules and appearance — is open while the board is empty and
 * folds away once a stone is down, so a game in progress shows the players,
 * the numbers and the review, and the settings are a click away rather than
 * a screen away. The operator's own panels are on /admin, not here.
 */
export function GameOptions({
  streaks,
  ...props
}: GamePanelProps & { streaks: WinStreaks }) {
  /*
   * The rules in one line, so folding the set-up away does not fold away what
   * game this is. The same sentence a shared game states beside its board.
   */
  const say = usePageTranslations();
  const rules = describeRules(props.session.state.settings, say);
  return (
    // Furniture, for the reader who has asked for the board alone: these sit
    // under the board rather than beside it, so `aside` does not catch them.
    <section data-chrome className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className={PANEL_CLASS}>
          <PlayerNames {...props} />
        </div>
        <div className={PANEL_CLASS}>
          <GameStatsPanel session={props.session} />
        </div>
        <div className={PANEL_CLASS}>
          <GameReviewPanel session={props.session} streaks={streaks} />
        </div>
      </div>
      {/*
        Folded, and folded even before the first stone.

        It used to stand open until somebody moved, which is exactly when the
        page is longest and the board smallest: a screenful of settings under
        a board nobody has played on yet. Most of it is not even a control —
        on a game whose rules fix its board, its line and its opening, those
        rows are read-only text wearing the clothes of a control.

        So the summary says what the rules ARE, and opening it is for changing
        them. It is a `details` rather than a modal or a drawer on purpose:
        the settings here change the board you are looking at — the board SIZE
        is one of them — and a panel that covers the board to change the board
        is a panel arguing with itself.
      */}
      <details className={`${PANEL_CLASS} group`} data-testid="game-setup">
        <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className={SECTION_TITLE}>
            {say("gamescreen.setUpTitle")}
            {say.pairsWithKanji ? <span className="font-mincho text-[0.8rem] font-normal tracking-normal"> 設定</span> : null}
          </span>
          <span className="order-last w-full text-xs text-muted sm:order-none sm:w-auto sm:flex-1" data-testid="setup-rules">
            {rules}
          </span>
          <span className="text-xs text-muted group-open:hidden">{say("replay.show")}</span>
          <span className="hidden text-xs text-muted group-open:inline">{say("replay.hide")}</span>
        </summary>
        {/*
         * grid-cols-1 is not decoration. sm:grid-cols-2 is repeat(2,
         * minmax(0, 1fr)) — two columns that are allowed to shrink. With no
         * grid-cols-* under it, the one column a phone falls back to was an
         * implicit auto track, which sizes to its content and never shrinks:
         * the panel settled at 338px and stayed there, so the page was 371px
         * wide at every width and scrolled sideways on anything narrower.
         */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <GameSettingsPanel {...props} />
          <AppearancePanel {...props} />
        </div>
      </details>
    </section>
  );
}

"use client";

import { useState, type ReactNode } from "react";

import type { Appearance } from "@/components/board/board.types";
import { BUTTON_BASE, BUTTON_QUIET, BUTTON_STRONG, ROOM_FOR_TWO_LINES } from "@/components/ui/ui.constants";
import { SUGOROKU_SEATS } from "@/lib/party/sugoroku/sugoroku.constants";
import type { SugorokuMove, SugorokuTable } from "@/lib/party/sugoroku/sugoroku.types";
import { sugorokuToPlay, viewOf } from "@/lib/party/sugoroku/sugorokuTable";
import { sugorokuCubeWords, sugorokuEnding, sugorokuNames, sugorokuNews, sugorokuScoreWords, sugorokuStatus } from "@/lib/party/sugoroku/sugorokuWords";

import { SugorokuBoard } from "./SugorokuBoard";
import { useSugorokuTurn } from "./useSugorokuTurn";
import { gameEndingCopy } from "@/components/play/gameEnding.constants";
import { sugorokuScreenWords } from "@/components/party/partyWords";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";

/**
 * A MATCH OF ONE OF THE SEVEN IN PLAY: what the table waits on and what last
 * happened, the score and the cube, the board, and three presses in the same
 * three places whatever they say (Roll, Double and Give up; Done, Undo and Give
 * up; Take, Drop and Give up), so the page never shifts as the game goes on.
 * The table on one device and the table on two both draw this, so they cannot
 * disagree about a turn: `canAct` says whether this page moves for the seat to
 * play, `send` is how a move is made, and `wrap` lets the page lay its win
 * cover over the board alone.
 */
export function SugorokuStage({
  table,
  appearance,
  canAct,
  send,
  seat,
  thinking = null,
  wrap = (board) => board,
}: {
  table: SugorokuTable;
  appearance: Appearance;
  /** Whether this page moves for the seat to play: a person's seat, no move on its way. */
  canAct: boolean;
  send: (move: SugorokuMove) => void;
  /** The seat the reader sits in, whose home board is at the bottom; null for a table of people round one device, where white is. */
  seat: number | null;
  /** Who a computer is working out a move for, said in the status line. */
  thinking?: string | null;
  wrap?: (board: ReactNode) => ReactNode;
}) {
  const say = usePageTranslations();
  const SUGOROKU_COPY = sugorokuScreenWords(say.locale);
  // Resigning, in the one set of words every game uses (`gameEndingCopy`); asked in place in the stage's fixed row of three presses, which cannot grow a question beside it.
  const ENDING = gameEndingCopy(say);
  const [confirming, setConfirming] = useState(false);
  const turn = useSugorokuTurn(table, canAct, (move) => {
    setConfirming(false);
    send(move);
  });
  const { game, settings, match } = viewOf(table);
  const names = sugorokuNames(table, say);
  const to = sugorokuToPlay(table);
  const over = match.over;
  const phase = turn.phase;
  const view: "black" | "white" = seat === 0 ? "white" : "black";
  const position = turn.game?.position ?? game?.position ?? viewOf(table).last?.position;
  const status = over ? sugorokuEnding(table, say) : thinking !== null ? SUGOROKU_COPY.thinking(thinking) : phase === "move" && to !== null ? say("party.sugoroku.toPlay", { name: names[to] }) : sugorokuStatus(table, say);
  const hint = confirming
    ? ENDING.resignAsk
    : phase === "move"
      ? turn.blocked
        ? SUGOROKU_COPY.noMove
        : turn.canDone
          ? ""
          : `${SUGOROKU_COPY.moreToPlay(turn.left)} ${SUGOROKU_COPY.chooseChecker}`
      : "";
  const primary =
    phase === "roll"
      ? { label: SUGOROKU_COPY.roll, test: "sugoroku-roll", on: turn.canRoll, press: turn.roll }
      : phase === "move"
        ? { label: SUGOROKU_COPY.done, test: "sugoroku-done", on: turn.canDone, press: turn.done }
        : phase === "answer"
          ? { label: SUGOROKU_COPY.take, test: "sugoroku-take", on: turn.canAnswer, press: turn.take }
          : { label: over ? SUGOROKU_COPY.over : SUGOROKU_COPY.rolling, test: "sugoroku-wait", on: false, press: () => undefined };
  const second =
    phase === "roll"
      ? { label: SUGOROKU_COPY.double, test: "sugoroku-double", on: turn.canDouble, press: turn.double }
      : phase === "move"
        ? { label: SUGOROKU_COPY.undo, test: "sugoroku-undo", on: turn.canUndo, press: turn.undo }
        : phase === "answer"
          ? { label: SUGOROKU_COPY.drop, test: "sugoroku-drop", on: turn.canAnswer, press: turn.drop }
          : { label: "", test: "sugoroku-spare", on: false, press: () => undefined };
  const mover = turn.highlight === null ? null : turn.highlight.side;

  return (
    <div
      className="flex min-w-0 flex-col gap-3"
      data-testid="sugoroku-stage"
      data-state={over ? "finished" : "playing"}
      data-phase={phase}
      data-to-play={to ?? undefined}
      data-seat={seat ?? undefined}
      data-turn-side={to === null ? undefined : SUGOROKU_SEATS[to]}
      data-score={`${match.score[0]}-${match.score[1]}`}
      data-cube={game?.cube.value ?? undefined}
      data-cube-owner={game?.cube.owner ?? "none"}
      data-games={match.results.length}
      data-dice={turn.dice?.values.join("") ?? undefined}
      data-left={phase === "move" ? turn.left : undefined}
    >
      <div className="flex min-h-[5.75rem] flex-col gap-0.5" aria-live="polite">
        <p className="text-base font-semibold" data-testid="sugoroku-status">
          {status}
        </p>
        <p className="min-h-[2lh] text-sm text-muted sm:min-h-0" data-testid="sugoroku-news">
          {sugorokuNews(table, say)}
        </p>
        <p className={`text-sm ${ROOM_FOR_TWO_LINES} sm:min-h-0`} data-testid="sugoroku-score">
          {sugorokuScoreWords(table, say)}
          {settings.rules.cube ? ` · ${sugorokuCubeWords(table, say)}` : ""}
        </p>
      </div>
      {wrap(
        position === undefined ? null : (
          <SugorokuBoard
            position={position}
            variant={settings.variant}
            view={view}
            mover={canAct ? mover : null}
            cube={settings.rules.cube ? { value: game?.cube.value ?? 1, owner: game?.cube.owner ?? null } : null}
            dice={turn.dice}
            highlight={canAct ? turn.highlight : null}
            appearance={appearance}
            label={say("party.sugoroku.boardLabel", { a: names[0], b: names[1] })}
            onPress={turn.press}
          />
        ),
      )}
      <div className="grid auto-rows-[minmax(3.5rem,auto)] grid-cols-3 gap-2 sm:auto-rows-auto" data-testid="sugoroku-presses">
        <button type="button" onClick={primary.press} disabled={!primary.on} className={`${BUTTON_BASE} min-h-11 ${primary.on ? BUTTON_STRONG : BUTTON_QUIET}`} data-testid={primary.test}>
          {primary.label}
        </button>
        <button type="button" onClick={second.press} disabled={!second.on} className={`${BUTTON_BASE} ${BUTTON_QUIET}`} data-testid={second.test} aria-hidden={second.label === "" ? "true" : undefined}>
          {second.label === "" ? " " : second.label}
        </button>
        {confirming ? (
          <button type="button" onClick={turn.giveUp} className={`${BUTTON_BASE} ${BUTTON_STRONG}`} data-testid="sugoroku-give-up-yes">
            {ENDING.resign}
          </button>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} disabled={!canAct || over || phase === "answer"} className={`${BUTTON_BASE} ${BUTTON_QUIET}`} data-testid="sugoroku-give-up">
            {ENDING.resign}
          </button>
        )}
      </div>
      <p className="min-h-[3lh] text-sm text-muted lg:min-h-8" data-testid="sugoroku-hint">
        {hint}
        {confirming ? (
          <button type="button" onClick={() => setConfirming(false)} className="ml-2 underline underline-offset-4" data-testid="sugoroku-give-up-no">
            {ENDING.keepPlaying}
          </button>
        ) : null}
      </p>
    </div>
  );
}

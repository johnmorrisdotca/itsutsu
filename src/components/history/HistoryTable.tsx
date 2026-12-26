"use client";
import { countValues } from "@/lib/i18n/formats";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { Paired } from "@/components/i18n/Paired";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";

import { GameName } from "@/components/games/GameName";
import { GameThumb } from "@/components/games/GameThumb";
import { PlayerName } from "@/components/players/PlayerName";
import { CardArrow } from "@/components/ui/CardArrow";
import { LocalTime } from "@/components/ui/LocalTime";
import { RAISED_LINK, STRETCHED_ROW } from "@/components/ui/ui.constants";
import { matchPath } from "@/lib/gomoku/slugs";
import { HEAD_START_DISPLAY } from "@/lib/gomoku/headStartWords";
import { hasHeadStart } from "@/lib/gomoku/rules/headStart";

import { GAME_RESULT_DISPLAY } from "@/lib/history/gameHistory.constants";
import { ResultMark } from "@/components/game/ResultMark";
import { seatResult } from "@/components/game/resultMarks";
import type { GameSummary } from "@/lib/history/gameHistory.types";
import { seatName } from "@/lib/gomoku/seatWords";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { boardWords } from "@/lib/gomoku/boardWords";
/** One row per game. The whole row is the link into the replay. */
export function HistoryTable({ items, emptyNote }: { items: GameSummary[]; emptyNote?: ReactNode }) {
  const say = usePageTranslations();
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-rule px-4 py-10 text-center text-sm text-muted">
        {say("replay.empty")}
        {emptyNote}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2" data-testid="history-list">
      {items.map((game) => {
        const result = GAME_RESULT_DISPLAY[game.result];
        // An abandoned game earns nobody a record, so its names lead nowhere.
        const linkable = game.result !== "abandoned";
        return (
          // The row is the link into the replay, stretched over the card; a name inside it is its own link, above it.
          <li key={game.id} className="relative" data-testid="history-row">
            {/*
              The row has always been the link; the arrow is what says so, and
              it is the same sign every card on the site that opens now wears.
              Absolutely placed because the grid has no column to spare for it
              on a phone, with the row padded so the result never sits under it.
              The shade under the pointer follows the ROW'S link only — see
              `card-hover` in globals.css — so hovering a name no longer lights
              a row it would not open.
            */}
            <div className={`${STRETCHED_ROW} grid grid-cols-2 items-center gap-3 rounded-xl border border-rule px-4 py-3 pr-12 sm:grid-cols-[1fr_auto_auto_auto]`}>
              <Link
                href={matchPath(game.variant, game.id)}
                data-card-link=""
                className="absolute inset-0 rounded-xl"
                aria-label={say("replay.rowAria", { black: game.blackName.trim() || seatName(say, "one"), white: game.whiteName.trim() || seatName(say, "two") })}
                /*
                  When it was played is the row's own date, pointed at rather
                  than copied into the name: an attribute cannot wait for the
                  browser the way LocalTime does, so a date spelled into it
                  was drawn in the server's zone and hydrated in the reader's.
                */
                aria-describedby={`played-${game.id}`}
              />
              <span className="flex items-center gap-3">
                {/* The board, in the cell the names share, so the grid keeps its four columns. */}
                <GameThumb variant={game.variant} size="small" />
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">
                    <PlayerName name={game.blackName} memberId={game.blackMemberId} fallback={seatName(say, "one")} linkable={linkable} className={RAISED_LINK} testId="history-player" tag={game.blackTag} />
                    <span className="px-2 text-muted">{say("replay.vs")}</span>
                    <PlayerName name={game.whiteName} memberId={game.whiteMemberId} fallback={seatName(say, "two")} linkable={linkable} className={RAISED_LINK} testId="history-player" tag={game.whiteTag} />
                  </span>
                  <span className="text-xs text-muted" id={`played-${game.id}`}>
                    <LocalTime at={game.playedAt} />
                  </span>
                </span>
              </span>

              <span className="text-sm text-muted">
                {boardWords(game.variant as RuleVariant, game.size, say)}
                <span className="px-2">·</span>
                <GameName variant={game.variant as RuleVariant} raised />
                {hasHeadStart(game) ? (
                  <>
                    <span className="px-2">·</span>
                    <span data-testid="history-head-start">{say.pairName(HEAD_START_DISPLAY.label, HEAD_START_DISPLAY.kanji).text}</span>
                  </>
                ) : null}
              </span>

              <span className="text-sm text-muted tabular-nums">
                {say("count.move", { ...countValues(say.locale, game.moveCount) })}
              </span>

              {/* The archive is nobody's side of a game, so a win is a tick and the colour is named. */}
              <span className="inline-flex items-center gap-1 justify-self-end rounded-full border border-rule px-2.5 py-0.5 text-xs font-medium" data-testid="history-row-result">
                <ResultMark kind={seatResult(game.result, null, result.label, say).mark} />
                <Paired en={result.label} kanji={result.kanji} kanjiClassName="ml-1.5 text-muted" />
              </span>
              <CardArrow className="absolute top-1/2 right-3 -translate-y-1/2" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

"use client";
import { countValues } from "@/lib/i18n/formats";
import Link from "@/components/ui/Link";
import { useId, useRef } from "react";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { Paired } from "@/components/i18n/Paired";
import { BUTTON_BASE, BUTTON_QUIET, BUTTON_STRONG } from "@/components/ui/ui.constants";
import type { ResultCardData } from "@/lib/history/gameResult.types";

import { RESULT_CARD_COPY, RESULT_CARD_TONE } from "./resultCard.constants";
import { ResultMark } from "@/components/game/ResultMark";
import { markOfOutcome } from "@/components/game/resultMarks";

import { headlineOf, reasonOf, scoreWords } from "./resultWords";
import { lineWords } from "./rivalryWords";
import { useCardCatchesUp, useResultCard } from "./useResultCard";

/**
 * THE RESULT, OVER THE BOARD IT WAS PLAYED ON.
 *
 * The owner, with a finished Mini Reversi board in front of him and nothing on it
 * saying who had won: "the board sometimes it's not that obvious... like if there
 * were no more moves and you won... actually an overlay or banner or modal over
 * the game might be nice... where they just click OK or some game play options
 * like rematch right there... rather than having to hunt for it in the page. …
 * and they can just close it to enjoy the win screen to screenshot it without the
 * indicator."
 *
 * So: a card anchored over the lower part of the board, on a light wash that
 * leaves the final position readable behind it. It says who won and why, the
 * score where the game keeps one, the XP it paid and where the two players now
 * stand; and it offers what to do next — play again, a new game, the next game
 * waiting on you, the moves — or Close, which leaves the clean board. Once closed
 * it does not come back for that game (`useResultCard`).
 *
 * A dialog that does not trap: the page behind it stays usable, so it is labelled
 * and takes focus rather than claiming `aria-modal`. Escape closes it.
 */
export function ResultCard({ gameId, facts, names, headStart, xp, settling, rating, rivalry, rematch, newGame, waiting }: ResultCardData) {
  const dialog = useRef<HTMLDivElement | null>(null);
  const { open, close, seen } = useResultCard(gameId, dialog);
  useCardCatchesUp(settling, open);
  const say = usePageTranslations();
  const heading = useId();
  const described = useId();
  if (!open) return null;

  const headline = headlineOf(facts, say);
  const score = scoreWords(facts.score, say);
  const button = (key: keyof typeof RESULT_CARD_COPY) => {
    const { text, kanji } = say.pair(say(RESULT_CARD_COPY[key].phrase), RESULT_CARD_COPY[key].kanji);
    return kanji === null ? text : `${text} ${kanji}`;
  };
  const tone = RESULT_CARD_TONE[facts.outcome];
  const quiet = `${BUTTON_BASE} ${BUTTON_QUIET}`;

  return (
    <div
      className="absolute inset-0 z-10 flex items-end justify-center rounded-lg bg-paper/40 p-2 sm:p-4"
      data-testid="result-card-layer"
    >
      <div
        ref={dialog}
        role="dialog"
        aria-labelledby={heading}
        aria-describedby={described}
        tabIndex={-1}
        className={`flex max-h-full w-full max-w-sm flex-col gap-2 overflow-y-auto rounded-2xl border-2 bg-ivory p-4 text-ink shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-moss ${tone.border}`}
        data-testid="result-card"
        data-outcome={facts.outcome}
        data-reason={facts.reason}
      >
        <h2 id={heading} className={`text-xl font-semibold ${tone.text}`} data-testid="result-card-headline">
          <span className="inline-flex items-center gap-2">
            <ResultMark kind={markOfOutcome(facts.outcome)} />
            <Paired en={headline.label} kanji={headline.kanji} kanjiClassName="font-mincho text-base font-normal opacity-80" />
          </span>
        </h2>
        <div id={described} className="flex flex-col gap-1 text-sm">
          <p data-testid="result-card-reason">{reasonOf(facts, names, say)}</p>
          {/* Said with the result, because a win with a head start is a different win: and it did not count. */}
          {headStart !== null ? (
            <p className="text-xs text-ink-soft" data-testid="result-card-head-start">
              {headStart}.
            </p>
          ) : null}
          {score !== null ? (
            <p className="font-mono text-xs tabular-nums text-ink-soft" data-testid="result-card-score">
              {score}
            </p>
          ) : null}
          {xp !== null ? (
            <p
              className="text-xs font-semibold text-moss"
              data-testid="result-card-xp"
              data-level={xp.level === null ? undefined : xp.level.reached ? "reached" : "next"}
            >
              {say("result.xp", { points: String(xp.points) })}
              {xp.level === null
                ? null
                : ` · ${say(xp.level.reached ? "result.levelUp" : "result.nextLevel", { name: xp.level.name })}`}
            </p>
          ) : null}
          {/* What the game did to both ratings at this game, +7 / −7 (the owner, 2026-09-25: "that 1600 thingy like +10, -10"). */}
          {rating !== null ? (
            <p className="font-mono text-xs font-semibold tabular-nums" data-testid="result-card-rating" data-mine={rating.mine}>
              {say("result.rating", { mine: signed(rating.mine), theirs: signed(rating.theirs) })}
            </p>
          ) : null}
          {rivalry !== null ? (
            <p className="text-xs text-ink-soft" data-testid="result-card-rivalry">
              {lineWords(say, rivalry, rivalry.line)}
            </p>
          ) : null}
        </div>

        <div className="mt-1 flex flex-wrap gap-2">
          {rematch !== null ? (
            <Link
              href={rematch.href}
              onClick={seen}
              className={`${BUTTON_BASE} ${BUTTON_STRONG}`}
              data-testid="result-card-rematch"
            >
              {button(rematch.again ? "again" : "rematch")}
            </Link>
          ) : null}
          <Link href={newGame} onClick={seen} className={quiet} data-testid="result-card-new">
            {button("newGame")}
          </Link>
          {waiting !== null ? (
            <Link href={waiting.href} onClick={seen} className={quiet} data-testid="result-card-waiting">
              {say("result.waiting", { ...countValues(say.locale, waiting.count) })}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => close(document.querySelector<HTMLElement>('[data-testid="replay-scrubber"]'))}
            className={quiet}
            data-testid="result-card-review"
          >
            {button("review")}
          </button>
          <button type="button" onClick={() => close()} className={quiet} data-testid="result-card-close">
            {button("close")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A rating change with its sign: "+7", "−7", "±0". */
function signed(change: number): string {
  return change > 0 ? `+${change}` : change < 0 ? `−${-change}` : "±0";
}

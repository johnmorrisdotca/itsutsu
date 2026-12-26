"use client";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { BUTTON_BASE, BUTTON_QUIET, ROOM_FOR_A_WORD } from "@/components/ui/ui.constants";

import type { Hinting } from "./useHints";

/**
 * The Hint press, at the other end of the row from Check and Show (the owner:
 * "LHS Check, Show, RHS Hint"). A hint puts one right cell in (`cellHint`).
 * Always drawn; when hints were not chosen it is disabled and says where they
 * are chosen. When they were, it says how many are used from the start, as
 * Check says how many are left, so the first press does not widen it.
 */
export function SolveHint({ hinting, onHint, disabled, racing, without }: { hinting: Hinting; onHint: () => void; disabled: boolean; racing: boolean; without?: string }) {
  // `without` is a puzzle with no hints to choose at all, saying why in its own words (a Suido level: `suido.constants.ts`).
  const say: Translator = useTranslations();
  const why = without ?? (racing ? say("puzzle.solve.hintNoRace") : !hinting.allowed ? say("puzzle.solve.hintChosenAtSetUp") : undefined);
  return (
    <button
      type="button"
      className={`${BUTTON_BASE} ${BUTTON_QUIET} ${ROOM_FOR_A_WORD} ml-auto`}
      onClick={onHint}
      disabled={disabled || !hinting.allowed}
      title={why}
      aria-description={why}
      data-testid="puzzle-hint"
      data-allowed={hinting.allowed ? "true" : "false"}
    >
      {hinting.allowed ? say("puzzle.solve.hintUsed", { count: String(hinting.used) }) : say("puzzle.solve.hint")}
    </button>
  );
}

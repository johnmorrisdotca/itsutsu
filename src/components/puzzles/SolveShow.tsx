"use client";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { BUTTON_BASE, BUTTON_QUIET, ROOM_FOR_A_WORD } from "@/components/ui/ui.constants";

import type { Checking } from "./solveShared";

/**
 * SHOW, beside Check: the cells that are wrong, marked on the grid until each
 * is changed. The owner, 2026-09-25: "Keeping simple, should be CHECK and SHOW… so
 * LHS Check, Show, RHS Hint." It answers Check's question more fully, so it is
 * paid for from the same allowance: with three checks, three presses of either.
 */
export function SolveShow({ checking, onShow, disabled }: { checking: Checking; onShow: () => void; disabled: boolean }) {
  const say: Translator = useTranslations();
  const spent = checking.left === 0;
  return (
    <button
      type="button"
      className={`${BUTTON_BASE} ${BUTTON_QUIET} ${ROOM_FOR_A_WORD}`}
      onClick={onShow}
      disabled={disabled || spent}
      title={say(spent ? "puzzle.solve.showSpent" : "puzzle.solve.showWords")}
      data-testid="puzzle-show"
    >
      {say("puzzle.solve.show")}
    </button>
  );
}

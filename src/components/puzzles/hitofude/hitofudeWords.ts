import type { Say } from "@/lib/i18n/messages.types";
import { checkSentence } from "@/lib/puzzles/checkWords";

/** What Check says of the line: how many squares of it are off the answer, and how many are still to fill. */
export function hitofudeChecked(checked: { wrong: number; missing: number }, say: Say): string {
  const left = checked.missing > 0 ? say("pgrid.check.leftFill", { count: String(checked.missing) }) : null;
  return checkSentence(say, "pgrid.check.okPlace", checked.wrong, "pgrid.check.wrongSquare", left);
}

/** What a step of the line wrote on a square, for the list of steps: reached, or cleared. */
export function hitofudeStepWord(value: number | string, say: Say): string {
  return value === "." ? say("pgrid.step.cleared") : say("pgrid.hitofude.step");
}

import type { Say } from "@/lib/i18n/messages.types";
import type { ReactNode } from "react";

/** "<strong>12</strong> points", or "<strong>12</strong>点": a score drawn bold, with its noun in the reader's language. */
export function pointsWith(say: Say, total: number): ReactNode {
  return say.rich("puzzle.count.point", { quantity: total, count: () => <strong className="tabular-nums">{total}</strong> });
}

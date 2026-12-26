"use client";

import Link from "@/components/ui/Link";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { STAT_CHIP, STAT_LINK, STAT_STRIP } from "@/components/games/games.constants";
import { setUpPath } from "@/lib/gomoku/slugs";
import type { PuzzleKind } from "@/lib/puzzles/puzzles.types";

/**
 * The line under a puzzle where a game shows its played-figures.
 *
 * A puzzle has no games played, no last match and no top player: nothing is
 * kept of a solve (until docs/plans/numbers/NUM-05 keeps them), so a strip
 * saying "nobody has played this yet" would be a count nobody made. This
 * says what the puzzle is instead, and offers the way in — a member to the
 * set-up, a stranger to the door, the same two ways the figures strip offers.
 * `raised` above the card's stretched face, like every other link on a card.
 */
export function PuzzleLine({ kind, signedIn }: { kind: PuzzleKind; signedIn: boolean }) {
  const say: Translator = useTranslations();
  return (
    <div className={STAT_STRIP} data-testid="puzzle-line" data-variant={kind}>
      <span className={`${STAT_CHIP} text-muted`}>{say("gamepages.puzzleLine.chip")}</span>
      {signedIn ? (
        <Link href={setUpPath(kind)} className={STAT_LINK} data-testid="puzzle-line-solve">
          {say("gamepages.playOne")}
        </Link>
      ) : (
        <Link href="/join" className={STAT_LINK} data-testid="puzzle-line-join">
          {say("gamepages.puzzleLine.join")}
        </Link>
      )}
    </div>
  );
}

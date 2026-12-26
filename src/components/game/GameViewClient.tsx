"use client";

import { MoveFormatProvider } from "./MoveFormatContext";
import type { MoveFormatChoice } from "@/lib/record/moveFormats";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";

import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import type { GameDetail } from "@/lib/history/gameHistory.types";
import type { Appearance } from "@/components/board/board.types";
import type { GameDefaults } from "./gameDefaults";

/**
 * The board, loaded on the client only.
 *
 * A game in progress is restored from local storage while state is first set
 * up, which the server cannot know about. Skipping the server render is what
 * lets the restore happen in one pass instead of rendering an empty board and
 * then correcting it.
 */
/** What the board's own place says while the board loads. */
function SettingOut() {
  const say: Translator = useTranslations();
  return (
    <div className="flex min-h-[24rem] w-full items-center justify-center text-sm text-muted">
      {say("gamescreen.settingUp")}
    </div>
  );
}

const GameView = dynamic(
  () => import("./GameView").then((module) => module.GameView),
  {
    ssr: false,
    loading: () => <SettingOut />,
  },
);

export function GameViewClient({
  variant,
  trackPath = false,
  match = null,
  appearance = null,
  savesToAccount = false,
  defaults,
  moveFormat = "itsutsu",
}: {
  variant?: RuleVariant;
  /** Keep the address at /games/<slug> as the game in play changes. */
  trackPath?: boolean;
  /** A match opened at its own address. */
  match?: { game: GameDetail; at?: number } | null;
  /**
   * How this member likes a board dressed, read from their account on the
   * server. Null for a visitor with no account, who keeps their choice in
   * this browser as they always have.
   */
  appearance?: Appearance | null;
  /** Whether there is an account to save a board to at all — `Reader.hasAccount`. */
  savesToAccount?: boolean;
  /** Where a new game starts for this member. */
  defaults: GameDefaults;
  /** How this member likes a record's moves written, from their account (`moveFormats.ts`). */
  moveFormat?: MoveFormatChoice;
}) {
  return (
    <MoveFormatProvider initial={moveFormat} saves={savesToAccount}>
      <GameView
        variant={variant}
        trackPath={trackPath}
        match={match}
        appearance={appearance}
        savesToAccount={savesToAccount}
        defaults={defaults}
      />
    </MoveFormatProvider>
  );
}

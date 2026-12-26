"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { SectionTitle } from "@/components/ui/Controls";
import { replayGame } from "@/lib/gomoku/replay";
import type { GameDetail } from "@/lib/history/gameHistory.types";

import { PlayedMoves } from "@/components/history/PlayedMoves";

/**
 * What has been played, in a game that is still being played.
 *
 * No scrubber here — this board is live and shows the position as it stands —
 * so the list is a record rather than a way to move about. It was missing
 * entirely: a match showed a board and a move count, and the owner asked twice
 * where the moves had gone. Lifted out of `SharedGame.tsx` at the file-size
 * gate.
 */
export function LiveMoves({ detail }: { detail: GameDetail }) {
  const say: Translator = useTranslations();
  // The record replayed in the browser, for a draughts capture's colon (`capturePaths`); again only when the record changes.
  const played = useMemo(() => {
    try {
      return replayGame(detail).moves;
    } catch {
      return undefined;
    }
  }, [detail]);
  return (
    <div className="flex flex-col gap-2">
      <SectionTitle kanji="棋譜">{say("live.moves")}</SectionTitle>
      <PlayedMoves size={detail.size} moves={detail.moves} emptyNote={say("live.nothingPlayed")} testId="live-moves" played={played} />
    </div>
  );
}

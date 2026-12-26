"use client";
import { Paired } from "@/components/i18n/Paired";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BUTTON_BASE, BUTTON_QUIET } from "@/components/ui/ui.constants";
import type { Asking } from "@/components/ui/ui.types";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { myGamesCopy } from "./mine.copy";
import { refusalText } from "@/lib/api/refusalText";

/**
 * Gives a game up — or calls it off, when there is nothing to give up.
 *
 * The owner found the wrong word: a game with no moves in it offered "Resign" as
 * its only action, and resigning means giving up something under way. Before
 * the first stone nothing is. So the same button says Cancel instead, and it
 * is a different door on the server rather than a flag on the same one:
 * calling off costs nobody anything, and the thing that costs nothing must
 * not be reachable by accident from the thing that does.
 *
 * The seat is proved by the cookie the request carries, so nothing is passed
 * but the id; the server checks the claim, and checks the emptiness for
 * itself against the record rather than trusting this count.
 */
export function ResignButton({
  id,
  token,
  moves = 1,
  onDone,
  refreshAfter = true,
  onAsking,
  className = `${BUTTON_BASE} ${BUTTON_QUIET} px-2 py-1 text-xs`,
}: {
  id: string;
  /**
   * The seat's own token, where the page has one.
   *
   * Sent rather than relied upon: the server can prove the seat from the
   * account too. Both, because this button appeared to do nothing for a member
   * who had no seat cookie, and a button that fails silently is worse than one
   * that is not there.
   */
  token?: string | null;
  /**
   * How many moves have been played. Defaults to "some", so a caller that has
   * not thought about it gets the careful word rather than the cheap one.
   */
  moves?: number;
  onDone?: () => void;
  /**
   * Whether to ask the server for this page again once it is done. A list of
   * games wants that. A live board does not: it hands itself back the moment
   * it reads the game as over (`useMatchAddress`), and a second refresh from
   * here went to an address the router no longer agreed with, and reloaded the
   * page. Defaults to asking, so a caller that has not thought about it keeps
   * the behaviour every caller had.
   */
  refreshAfter?: boolean;
  /**
   * Passed on to the confirm, for a caller that must hold still while the
   * question is up. The board is one: see `useAdvanceToNextGame`, which was
   * carrying players off this very question.
   */
  onAsking?: (asking: Asking) => void;
  /** The trigger's look: small in a list of games, the ordinary quiet button in the row under a board (`GameEnding`). */
  className?: string;
}) {
  const say = usePageTranslations();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const nothingPlayed = moves === 0;
  const copy = nothingPlayed ? myGamesCopy(say).cancel : myGamesCopy(say).resign;
  async function resign() {
    setBusy(true);
    try {
      const response = await fetch(
        `/api/games/${id}/${nothingPlayed ? "cancel" : "resign"}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(token ? { token } : {}),
        },
      );
      if (response.ok) {
        setRefused(null);
        onDone?.();
        if (refreshAfter) router.refresh();
        return;
      }
      /*
       * Say so. This used to ignore a refusal entirely, so the one case where
       * it mattered — a member whose seat the server would not recognise —
       * looked exactly like a button that did nothing at all.
       */
      const said = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setRefused(refusalText(said, say, "ending.couldNotDo"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <span className="flex flex-col items-end gap-1">
      {refused === null ? null : (
        <span
          className="text-xs text-ochre"
          role="status"
          data-testid="resign-refused"
        >
          {refused}
        </span>
      )}
      <ConfirmButton
        label={
          <>
            <Paired en={copy.label} kanji={copy.kanji} kanjiClassName="opacity-70" />
          </>
        }
        question={
          nothingPlayed
            ? say("ending.cancelAsk")
            : say("ending.resignFiled")
        }
        confirm={say(nothingPlayed ? "ending.cancel" : "ending.resign")}
        onConfirm={() => void resign()}
        onAsking={onAsking}
        disabled={busy}
        className={className}
        testId={nothingPlayed ? "cancel" : "resign"}
      />
    </span>
  );
}

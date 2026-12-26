"use client";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BUTTON_BASE, BUTTON_QUIET } from "@/components/ui/ui.constants";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";

/**
 * Adds or removes one member from the viewer's buddy list, in place.
 *
 * By member id. It was by address, which wrote the address into the markup of
 * every row this sits on, and could not name a member who came in with an
 * invite code at all.
 */
export function BuddyButton({ memberId, isBuddy }: { memberId: string; isBuddy: boolean }) {
  const router = useRouter();
  const say: Translator = useTranslations();
  const [buddy, setBuddy] = useState(isBuddy);
  const [busy, setBusy] = useState(false);
  const hydrated = useHydrated();

  async function toggle() {
    setBusy(true);
    let response: Response;
    try {
      response = await fetch("/api/buddies", {
        method: buddy ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId }),
      });
    } finally {
      // A request that never arrives must give the star back, or it stays disabled for good.
      setBusy(false);
    }
    if (response.ok) {
      setBuddy(!buddy);
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`${BUTTON_BASE} ${BUTTON_QUIET} px-2 py-1 text-xs`}
      title={say(buddy ? "mine.buddyOff" : "mine.buddyOn")}
      data-testid="buddy-toggle"
      {...readyMark(hydrated)}
    >
      {say(buddy ? "mine.buddyIs" : "mine.buddyNot")}
    </button>
  );
}

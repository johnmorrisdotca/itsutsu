"use client";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BUTTON_BASE, BUTTON_QUIET } from "@/components/ui/ui.constants";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";

/**
 * Ignores a member, or stops. They cannot challenge you, and their messages in a
 * game are hidden from you. By member id — see `BuddyButton`.
 */
export function IgnoreButton({ memberId, ignoring }: { memberId: string; ignoring: boolean }) {
  const router = useRouter();
  const say: Translator = useTranslations();
  const [state, setState] = useState(ignoring);
  const [busy, setBusy] = useState(false);
  const hydrated = useHydrated();

  async function toggle() {
    setBusy(true);
    const response = await fetch("/api/ignores", {
      method: state ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId }),
    });
    setBusy(false);
    if (response.ok) {
      setState(!state);
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`${BUTTON_BASE} ${BUTTON_QUIET} px-2 py-1 text-xs ${state ? "text-shu" : "text-muted"}`}
      title={say(state ? "mine.ignoreOff" : "mine.ignoreOn")}
      data-testid="ignore-toggle"
      aria-pressed={state}
      {...readyMark(hydrated)}
    >
      {say(state ? "mine.ignored" : "mine.ignore")}
    </button>
  );
}

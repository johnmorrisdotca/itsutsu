"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { BUTTON_BASE, BUTTON_QUIET } from "@/components/ui/ui.constants";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";
import { refusalText } from "@/lib/api/refusalText";

/**
 * The other way to fill a race's empty seat: offer it to a buddy by name, who
 * is told in their inbox and finds it on My games (`offerRace`). Beside the
 * seat link, never instead of it — a person who is not a buddy is still sent
 * the link. With no buddies it says where they come from.
 */
export function RaceOffer({ id, buddies, offeredTo }: { id: string; buddies: readonly { id: string; name: string }[]; offeredTo: string | null }) {
  const say = usePageTranslations();
  const router = useRouter();
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState(offeredTo ?? buddies[0]?.id ?? "");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (buddies.length === 0) {
    return (
      <p className="text-xs text-muted" data-testid="race-offer-none">
        {say("pset.race.offerNone")}
      </p>
    );
  }

  const offer = async () => {
    setSending(true);
    setProblem(null);
    try {
      const answered = await fetch(`/api/puzzles/races/${id}/offer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: chosen }),
      });
      if (!answered.ok) {
        const body = (await answered.json().catch(() => null)) as { error?: string } | null;
        setProblem(refusalText(body, say, "pset.race.noOffer"));
      } else {
        router.refresh();
      }
    } catch {
      setProblem(say("pset.race.noReach"));
    }
    setSending(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="race-offer" {...readyMark(hydrated)}>
      <label className="flex items-center gap-2">
        <span className="text-muted">{say("pset.race.offerLabel")}</span>
        <select value={chosen} onChange={(event) => setChosen(event.target.value)} className="rounded-md border border-rule bg-paper px-2 py-1" data-testid="race-offer-choose">
          {buddies.map((buddy) => (
            <option key={buddy.id} value={buddy.id}>
              {buddy.name}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className={`${BUTTON_BASE} ${BUTTON_QUIET}`} onClick={offer} disabled={sending || chosen === ""} data-testid="race-offer-send">
        {say(sending ? "pset.race.offering" : offeredTo === null ? "pset.race.offerSeat" : "pset.race.offerInstead")}
      </button>
      {problem !== null ? <span className="text-shu">{problem}</span> : null}
    </div>
  );
}

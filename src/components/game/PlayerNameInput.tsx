"use client";
import { countValues } from "@/lib/i18n/formats";
import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import type { PlayerSuggestion } from "@/lib/history/gameHistory.types";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";

/** Long enough that typing does not fire a request per keystroke. */
const DEBOUNCE_MS = 180;

/**
 * A name box that completes against the names games have been recorded under.
 *
 * It uses a native `datalist`, so the suggestion popup is the browser's own —
 * keyboard behaviour, screen-reader support and mobile rendering come for free
 * rather than being rebuilt.
 */
export function PlayerNameInput({
  id,
  describedBy,
  value,
  placeholder,
  className,
  onChange,
}: {
  /** For a `<label htmlFor>` that names the box without wrapping it. */
  id?: string;
  /** The id of whatever describes the box, read after its name. */
  describedBy?: string;
  value: string;
  placeholder: string;
  className: string;
  onChange: (name: string) => void;
}) {
  const say = usePageTranslations();
  const listId = useId();
  const query = value.trim();
  const [settled, setSettled] = useState("");
  const [lastAnswer, setLastAnswer] = useState<PlayerSuggestion[]>([]);

  useEffect(() => {
    if (query.length === 0) return;
    const timer = setTimeout(() => setSettled(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const { data } = useQuery({
    queryKey: ["/api/players", query],
    enabled: query.length > 0 && query === settled,
    queryFn: async ({ signal }): Promise<PlayerSuggestion[]> => {
      const response = await fetch(`/api/players?q=${encodeURIComponent(query)}`, { signal });
      if (!response.ok) throw new Error(`lookup failed: ${response.status}`);
      const body = (await response.json()) as { items: PlayerSuggestion[] };
      return body.items;
    },
    retry: false,
    refetchOnReconnect: false,
  });
  // Keep the last suggestions while typing or after a failed lookup.
  if (data !== undefined && data !== lastAnswer) setLastAnswer(data);
  const visible = query.length === 0 ? [] : data ?? lastAnswer;

  return (
    <>
      <input
        id={id}
        aria-describedby={describedBy}
        type="text"
        value={value}
        placeholder={placeholder}
        className={className}
        list={listId}
        autoComplete="off"
        maxLength={64}
        onChange={(event) => onChange(event.target.value)}
      />
      <datalist id={listId}>
        {visible.map((suggestion) => (
          <option key={suggestion.name} value={suggestion.name}>
            {say("count.gamePlayed", { ...countValues(say.locale, suggestion.games) })}
          </option>
        ))}
      </datalist>
    </>
  );
}

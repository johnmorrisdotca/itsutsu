"use client";
import { countValues } from "@/lib/i18n/formats";
import { useQuery } from "@tanstack/react-query";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import type { Locale } from "@/lib/i18n/i18n.types";
import type { PhraseKey } from "@/lib/i18n/i18n.constants";
import { readerDay } from "@/lib/ui/when";

import type { EmbedSummary } from "@/lib/embed/embedSummary";
import { RecordFigure } from "@/components/players/PlayerRecord";

/**
 * Live data from the server, beside an embedded board.
 *
 * The board itself stays local — a game played in an iframe is played in the
 * browser and never leaves it. This is the other half of what a host usually
 * wants: the board is the thing to play with, and this is the thing that makes
 * it feel connected to somewhere.
 *
 * It fails quiet. A host page should not sprout an error box because a
 * summary endpoint was slow, so when there is nothing to show, nothing shows.
 */
const fetcher = async (url: string, signal: AbortSignal): Promise<EmbedSummary> => {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<EmbedSummary>;
};

const RESULT_PHRASE: Record<string, PhraseKey> = {
  black: "chrome.embed.black",
  white: "chrome.embed.white",
  draw: "chrome.embed.draw",
};

/** The day a game was played, in the reader's zone and language: "6 Oct", "10月6日". */
function playedOn(iso: string, locale: Locale): string {
  return readerDay(locale, iso, "shortNoYear") ?? "";
}

function nameOr(name: string, fallback: string): string {
  return name.trim() === "" ? fallback : name;
}

export function EmbedStats({
  token,
  player,
}: {
  token: string;
  player: string | null;
}) {
  const say = usePageTranslations();
  const locale = say.locale;
  const query = new URLSearchParams({ token });
  if (player !== null) query.set("player", player);

  /*
   * LOADED ONCE, NOT POLLED. This asked every minute for as long as somebody
   * else's page stayed open in front of a reader — sixty function calls an hour
   * per open embed, each a count over every finished game — to refresh a total
   * nobody watches tick. The query asks again when the host's tab is shown,
   * which is when a newer number can be read.
   */
  const url = `/api/embed/summary?${query.toString()}`;
  const { data } = useQuery({
    queryKey: [url],
    queryFn: ({ signal }) => fetcher(url, signal),
    staleTime: 2_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: () => document.visibilityState !== "hidden",
    retry: false,
  });

  if (data === undefined) return null;

  return (
    <aside
      className="flex flex-col gap-2 border-t border-rule pt-3 text-xs"
      data-testid="embed-stats"
    >
      <p className="flex items-baseline justify-between gap-2">
        <span className="font-mincho text-sm">棋譜</span>
        <span className="text-muted">
          {say("chrome.embed.played", { ...countValues(say.locale, data.totalGames) })}
        </span>
      </p>

      {data.player !== null ? (
        <p className="text-muted" data-testid="embed-player-record">
          <span className="font-medium text-foreground">{data.player.name}</span>{" "}
          {/*
            The shared shape, even out here. This was the fourth spelling of a
            record and escaped the guard on them by naming alone — `.won` where
            the guard looked for `.wins`. Nothing links: an embed sits on
            somebody else's page, and a number that navigates away from it is
            not what the person who embedded it agreed to.
          */}
          — <RecordFigure say={say} record={{ wins: data.player.won, losses: data.player.lost, draws: data.player.drawn }} of={{ here: false }} />{" "}
          {say("chrome.embed.over", { count: say.number(data.player.played) })}
        </p>
      ) : null}

      {data.recent.length > 0 ? (
        <ul className="flex flex-col gap-0.5">
          {data.recent.slice(0, 4).map((game, index) => (
            <li
              key={`${game.playedAt}-${index}`}
              className="flex items-baseline justify-between gap-2 text-muted"
            >
              <span className="truncate">
                {nameOr(game.black, say("chrome.embed.black"))} {say("chrome.embed.versus")} {nameOr(game.white, say("chrome.embed.white"))}
              </span>
              <span className="shrink-0 tabular-nums">
                {RESULT_PHRASE[game.result] !== undefined ? say(RESULT_PHRASE[game.result]) : game.result === "abandoned" ? "—" : game.result} · {game.moveCount} ·{" "}
                {playedOn(game.playedAt, locale)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}

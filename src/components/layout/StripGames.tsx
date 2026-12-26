"use client";
import { countValues } from "@/lib/i18n/formats";
import Link from "@/components/ui/Link";

import { GameCount } from "@/components/games/GameCount";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { useHeaderCounts } from "./useHeaderCounts";

const ITEM = "whitespace-nowrap underline-offset-4 hover:text-ink hover:underline";

/**
 * The line's half that changes with play: what is waiting on the reader, and
 * their rated record.
 *
 * The SAME request as the badge beside Play, by the same key, so the cache answers
 * both from one fetch: the line costs no request of its own. Each number goes
 * where it points — the waiting games to /play, and each of won, lost and
 * drawn to exactly those rated games, by id, through `GameCount`.
 */
export function StripGames({ memberId }: { memberId: string }) {
  const hydrated = useHydrated();
  const say = usePageTranslations();
  // Seeded by the page's own render (`HeaderCountsSeed`), so nothing is asked as the page arrives; a tab coming back into focus asks.
  const data = useHeaderCounts();
  const moves = data?.yourMove ?? 0;
  const offers = data?.offered ?? 0;
  const going = data?.going ?? 0;
  const record = data?.record ?? null;
  return (
    // Below `sm` this half has a line of its own, kept from the first paint: the counts arrive a moment after the page, and would push it down a line.
    <span className="flex min-h-[1lh] basis-full flex-wrap items-baseline justify-end gap-x-4 gap-y-1 sm:basis-auto" data-testid="strip-games" {...readyMark(hydrated)}>
      {/*
        TWO FACTS, EACH TRUE OF ONE THING: what is waiting on this reader, and
        how much they have going. It used to say only the first, so ten games on
        the other side read "Nothing waiting" — true, and read as "no games".
        The owner: "seems like that would be 10 games waiting or in the queue".
      */}
      {data === undefined ? null : going + moves + offers === 0 ? (
        <Link href="/play" className={ITEM} data-testid="strip-waiting">
          {say("chrome.strip.noGames")}
        </Link>
      ) : (
        <>
          {moves > 0 ? (
            <Link href="/play" className={`${ITEM} text-ink`} data-testid="strip-your-move">
              {say("chrome.strip.yourMove", { count: say.number(moves) })}
            </Link>
          ) : null}
          {offers > 0 ? (
            <Link href="/play" className={`${ITEM} text-ink`} data-testid="strip-offers">
              {say("count.offer", { ...countValues(say.locale, offers) })}
            </Link>
          ) : null}
          {going > 0 ? (
            <Link href="/play" className={ITEM} data-testid="strip-going" data-going={going}>
              {say("chrome.strip.going", { count: say.number(going) })}
            </Link>
          ) : null}
        </>
      )}
      {record === null ? null : (
        <span className="whitespace-nowrap" data-testid="strip-record" title={say("chrome.strip.recordTitle")}>
          <GameCount count={record.won} memberId={memberId} rated="yes" outcome="won" className={ITEM} testId="strip-won" />{say("chrome.strip.won")}{" · "}
          <GameCount count={record.lost} memberId={memberId} rated="yes" outcome="lost" className={ITEM} testId="strip-lost" />{say("chrome.strip.lost")}{" · "}
          <GameCount count={record.drawn} memberId={memberId} rated="yes" outcome="drawn" className={ITEM} testId="strip-drawn" />{say("chrome.strip.drawn")}
        </span>
      )}
    </span>
  );
}

/**
 * THE READER'S IP, BESIDE THEIR XP. The owner, 2026-09-26: "We are showing XP in
 * the header, but not showing IP." XP is taking part and IP is winning, so the
 * strip shows both, the same size, and IP leads to the board that ranks it.
 *
 * The same answer as the counts beside it (`MINE_KEY`), which the page's own
 * render handed over (`headerCounts`, one indexed sum over the reader's rows):
 * no request of its own. Nothing is drawn until it has arrived, and nothing
 * for a browser with no member behind it.
 */
export function StripIp() {
  const say = usePageTranslations();
  const data = useHeaderCounts();
  const ip = data?.ip;
  if (ip === undefined || ip === null) return null;
  return (
    <Link href="/points" className={ITEM} data-testid="strip-ip" data-ip={ip}>
      {say.number(ip)} IP
    </Link>
  );
}

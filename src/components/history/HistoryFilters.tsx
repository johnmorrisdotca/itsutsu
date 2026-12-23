"use client";

import Link from "@/components/ui/Link";
import { useSpeaker } from "@/components/i18n/LocaleProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";

import {
  GAME_OUTCOME_DISPLAY,
  GAME_OUTCOME_FILTERS,
  GAME_RESULT_DISPLAY,
  GAME_RESULT_FILTERS,
  GAME_SIZE_FILTERS,
  GAME_VARIANT_FILTERS,
} from "@/lib/history/gameHistory.constants";
import { GAME_SORT_COLUMNS } from "@/lib/history/gameHistory.sort";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { historyPath } from "@/lib/gomoku/slugs";
import { type AppliedPlayer, appliedNarrowings } from "@/lib/history/narrowings";
import { variantName } from "@/lib/gomoku/variantCopy";
import type { PhraseKey } from "@/lib/i18n/i18n.constants";
import { Field, Select } from "@/components/ui/Controls";
import { INPUT_CLASS } from "@/components/ui/ui.constants";
import { useSitePathname } from "@/lib/stranger/useSitePathname";

/**
 * Which option is selected, from either spelling of the address.
 *
 * A reader arriving on an old link carries `sort=played&order=asc`, and the
 * select's options are `played:asc`. Reading only the new form would show this
 * control set to the record's default while the list below it was sorted the
 * other way — a control that disagrees with the page it is on, which is worse
 * than one that does nothing.
 */
/** What each sort the record offers is called, by the word the address uses for it. */
const SORT_WORDS: Record<string, PhraseKey> = {
  played: "played.sortPlayed",
  moves: "played.sortLength",
  size: "played.sortBoard",
  duration: "played.sortTime",
};

function sortValue(sort: string, order: string): string {
  const [word, attached] = sort.split(":", 2);
  const column = word === "" ? GAME_SORT_COLUMNS[0].param : word;
  const direction = attached ?? (order === "" ? "desc" : order);
  return `${column}:${direction}`;
}

/**
 * The filter bar writes to the URL rather than to local state, so a filtered
 * view can be linked, bookmarked and reloaded — and so the server component
 * beside it stays the only thing that reads the query.
 */
export function HistoryFilters({
  variant,
  appliedPlayer,
}: {
  variant: RuleVariant | null;
  /**
   * The player filter the record actually applied — never read off the URL
   * here, because the URL does not always say. /games/<slug>/me applies one
   * for the query alone and never puts it in an address; `/history?outcome=
   * won` with no player has one in the URL that the query drops entirely.
   * Both are the server's call, made once in `RecordPage`, and handed down
   * rather than re-guessed from `useSearchParams()` — see `narrowings.ts`.
   */
  appliedPlayer: AppliedPlayer | null;
}) {
  const router = useRouter();
  const pathname = useSitePathname();
  const params = useSearchParams();
  const say = useSpeaker();
  const player = appliedPlayer?.name ?? null;

  /*
   * The game is not a filter but a collection: /games/<slug>/history is one
   * game's record, a facet of that game with its own address, so choosing a
   * game goes there, and the other filters come along in the query.
   */
  const chooseGame = useCallback(
    (next: string) => {
      const query = new URLSearchParams(params.toString());
      query.delete("page");
      const base = next === "all" ? "/history" : historyPath(next);
      const search = query.toString();
      router.replace(search === "" ? base : `${base}?${search}`);
    },
    [params, router],
  );

  const update = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value === "" || value === "all") next.delete(key);
      else next.set(key, value);
      // Any change to the filters invalidates which page you were on.
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router],
  );

  /*
   * A chip's "×", which may take more than one parameter with it: the player
   * of a pair's record takes the pair too. See `Narrowing.alsoClears`.
   */
  const remove = useCallback(
    (keys: readonly string[]) => {
      const next = new URLSearchParams(params.toString());
      for (const key of keys) next.delete(key);
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router],
  );

  const value = (key: string, fallback = "") => params.get(key) ?? fallback;

  /*
   * What a link narrowed this record to, said out loud.
   *
   * Every count on this site now leads here carrying a filter — whose games,
   * how they went, which ladder was counting. A page that applied those
   * silently would be showing a reader eleven games and calling it the record,
   * with nothing on screen to say why it was not the record. So each one
   * arrives as a chip that names itself and can be taken off, which also
   * makes the link's promise checkable: the chips are exactly what was asked.
   */
  const narrowings = appliedNarrowings({
    player: appliedPlayer,
    outcome: value("outcome"),
    pool: value("pool"),
    rated: value("rated"),
    verdict: value("verdict"),
    ip: value("ip"),
    month: value("month"),
    week: value("week"),
    locale: say.locale,
  });

  return (
    <div className="flex flex-col gap-3" data-testid="history-filters" {...readyMark(useHydrated())}>
      {narrowings.length > 0 ? (
        <div
          className="flex flex-wrap items-center gap-2 text-xs"
          data-testid="history-narrowed"
        >
          <span className="text-muted">{say.say("filter.narrowedTo")}</span>
          {narrowings.map((chip) => ({
            ...chip,
            label: chip.phrase !== undefined ? say.say(chip.phrase.key, chip.phrase.vars) : (chip.said ?? chip.label),
          })).map((one) =>
            one.href !== undefined ? (
              // The address itself is applying this one (/games/<slug>/me),
              // so there is nothing for a "×" to take off — it leads to the
              // player's own page instead, by id rather than by name.
              <Link
                key={one.key}
                href={one.href}
                className="flex items-center gap-1.5 rounded-full border border-rule px-2.5 py-1 hover:border-ink-soft"
                data-testid="history-narrowing"
                data-narrowing={one.key}
              >
                {one.label}
              </Link>
            ) : (
              <button
                key={one.key}
                type="button"
                // The parameter actually in the address, which for a player
                // who arrived by a count's link is `member`, not `player`.
                onClick={() => remove([one.clears ?? one.key, ...(one.alsoClears ?? [])])}
                className="flex items-center gap-1.5 rounded-full border border-rule px-2.5 py-1 hover:border-ink-soft"
                title={say.say("replay.stopNarrowing", { label: one.label })}
                data-testid="history-narrowing"
                data-narrowing={one.key}
              >
                {one.label}
                <span aria-hidden className="text-muted">
                  ×
                </span>
                <span className="sr-only">{say.say("replay.remove")}</span>
              </button>
            ),
          )}
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/*
          THE SAME SHAPE AS THE FILTERS BESIDE IT: its name to the left of the
          box, through `Field`. It had its name above the box, so on a wide
          screen the box sat a line lower than every select beside it. The owner,
          2026-09-25: "Player Search Names input is 2nd row... should all be ONE
          row."
        */}
        <div className="sm:col-span-2 lg:col-span-1">
          <Field label={say.say("filter.player")}>
            <input
              type="search"
              className={`${INPUT_CLASS} min-w-0 flex-1`}
              placeholder={say.say("filter.searchNames")}
              defaultValue={value("search")}
              onChange={(event) => update("search", event.target.value)}
              data-testid="history-search"
            />
          </Field>
        </div>

        {/*
        Two questions, and only one of them can be asked at a time. Without a
        name, the record knows which COLOUR won and nothing more. With one, the
        reader almost always means "how did it go for them", and offering both
        selects at once would be offering a choice between a question and its
        own rephrasing.
      */}
        {player === null ? (
          <Field label={say.say("filter.result")}>
            <Select
              value={value("result", "all")}
              onChange={(event) => update("result", event.target.value)}
              data-testid="history-result"
            >
              {GAME_RESULT_FILTERS.map((option) => (
                <option key={option} value={option}>
                  {option === "all" ? say.say("filter.any") : say.pairName(GAME_RESULT_DISPLAY[option].label, GAME_RESULT_DISPLAY[option].kanji).text}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <Field label={say.say("replay.howItWent", { name: player })}>
            <Select
              value={value("outcome", "all")}
              onChange={(event) => update("outcome", event.target.value)}
              data-testid="history-outcome"
            >
              {GAME_OUTCOME_FILTERS.map((option) => (
                <option key={option} value={option}>
                  {option === "all"
                    ? say.say("filter.any")
                    : say.pairName(GAME_OUTCOME_DISPLAY[option].label, GAME_OUTCOME_DISPLAY[option].kanji).text}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <Field label={say.say("filter.board")}>
          <Select
            value={value("size", "all")}
            onChange={(event) => update("size", event.target.value)}
          >
            {GAME_SIZE_FILTERS.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? say.say("filter.any") : `${option}×${option}`}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={say.say("filter.rules")}>
          <Select
            value={variant ?? "all"}
            onChange={(event) => chooseGame(event.target.value)}
            data-testid="history-game"
          >
            {GAME_VARIANT_FILTERS.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? say.say("filter.any") : variantName(option, say)}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={say.say("filter.sort")}>
          {/*
            ONE PARAMETER RATHER THAN TWO. This select has always shown its
            options as `<word>:<direction>` and then split them back apart into
            `sort=` and `order=` on the way into the address. `sort=played:desc`
            is the same statement with nothing to split, and it is the form the
            convention in `lib/api/paging.ts` calls canonical — so a sorted
            heading elsewhere on the site and this select write the same address.

            `order=` is still READ, because it is in links and bookmarks people
            already hold; nothing new writes it. See the head of `paging.ts`.
          */}
          <Select
            value={sortValue(value("sort", ""), value("order", ""))}
            onChange={(event) => {
              const next = new URLSearchParams(params.toString());
              next.set("sort", event.target.value);
              next.delete("order");
              // The page and the cursor are both positions in the OLD order.
              next.delete("page");
              next.delete("cursor");
              router.replace(`${pathname}?${next.toString()}`);
            }}
            data-testid="history-sort"
          >
            {GAME_SORT_COLUMNS.flatMap((column) =>
              (["desc", "asc"] as const).map((dir) => (
                <option key={`${column.param}:${dir}`} value={`${column.param}:${dir}`}>
                  {say.say(SORT_WORDS[column.param] ?? "played.sortPlayed")} {dir === "desc" ? "↓" : "↑"}
                </option>
              )),
            )}
          </Select>
        </Field>
      </div>
    </div>
  );
}

import { closest, fold } from "@johnmorrisdotca/ludishtein";

import { prisma } from "@/lib/prisma";
import { HIDES_TEST_MEMBERS, hiddenMemberIds } from "@/lib/testMode/testMode";

/** How long one instance keeps the list of names before it reads it again. */
const HOLD_MS = 60 * 60_000;

let held: { at: number; find: Promise<(search: string) => string | null> } | null = null;

/**
 * The name, or the run of words of a name, nearest to what was typed. `names` go best known first: of two equally near, the earlier wins.
 * Null when nothing is near enough, when the text is short or holds a digit, and when a name already holds it (the search was empty for
 * another reason).
 */
export function suggester(names: readonly string[]): (search: string) => string | null {
  const all = new Set<string>();
  for (const name of names) {
    all.add(name);
    const parts = name.split(/\s+/).filter(Boolean);
    for (let from = 0; from < parts.length; from++)
      for (let to = from + 1; to <= parts.length; to++) {
        const run = parts.slice(from, to).join(" ");
        if (run.length >= 4) all.add(run);
      }
  }
  const words = [...all];
  const keys = words.map(fold);
  return (search) => {
    const typed = search.trim().toLowerCase();
    const key = fold(typed);
    if (key.length < 4 || /\d/.test(key) || words.some((word) => word.toLowerCase().includes(typed))) return null;
    const found = closest(key, keys, key.length < 8 ? 1 : 2, { swaps: true });
    return found ? words[found.index] : null;
  };
}

/** Every name a finished game is filed under, the busiest first, test members left out. */
async function readNames(): Promise<string[]> {
  const hidden = await hiddenMemberIds(HIDES_TEST_MEMBERS);
  const rows = await prisma.$queryRaw<{ name: string }[]>`
    SELECT name
    FROM (
      SELECT "blackName" AS name, "blackMemberId" AS member FROM "Game" WHERE status = 'finished' AND "blackName" <> ''
      UNION ALL
      SELECT "whiteName" AS name, "whiteMemberId" AS member FROM "Game" WHERE status = 'finished' AND "whiteName" <> ''
    ) AS seats
    WHERE member IS NULL OR member <> ALL(${[...hidden]}::text[])
    GROUP BY name
    ORDER BY COUNT(*) DESC, name ASC
  `;
  return rows.map((row) => row.name);
}

/** For a search of the record that found no game: the recorded name that may have been meant. The names are kept in memory. */
export async function suggestName(search: string): Promise<string | null> {
  if (held === null || Date.now() - held.at > HOLD_MS) {
    const find = readNames().then(suggester);
    held = { at: Date.now(), find };
    find.catch(() => (held = null));
  }
  return held.find.then((find) => find(search)).catch(() => null);
}

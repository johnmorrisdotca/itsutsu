import { ChallengeButton } from "@/components/mine/ChallengeButton";
import { RowActions } from "@/components/ui/Controls";
import type { Reader } from "@/lib/auth/reader.types";
import { shownName } from "@/lib/rating/shownName";
import { listable } from "@/lib/social/listable";
import { recencyOf } from "@/lib/social/presence";
import type { DirectoryEntry } from "@/lib/rating/directoryRows";

import { RowMore } from "./RowMore";

/**
 * What the reader may do about each member of the directory, and how recently
 * each was seen.
 *
 * Gathered once and handed to every row rather than looked up per row: it reads
 * the signed-in reader's buddies and ignores, which is two queries for the
 * whole list however long the list is.
 *
 * Beside `Directory.tsx` rather than in it because that file reached the size
 * gate when the directory learned to sort and page, and this was the seam: it
 * is the one part of a row that is about the READER rather than about the
 * member, and it is the only part with no opinion about the columns.
 *
 * THE OFFER OF A GAME IN PLAIN SIGHT, BUDDY AND IGNORE BEHIND "⋯". All three at
 * the end of every row ran "Challenge" 81 pixels past the table's edge at 1280 —
 * see `RowMore`, which says what it measured and why this is the shape.
 */
export function directoryActions(
  reader: Pick<Reader, "hasAccount" | "memberId">,
  /** The reader's buddies and ignores BY MEMBER ID — see `buddyMemberIds`. */
  buddies: Set<string>,
  ignored: Set<string>,
  now: Date,
  /** Members under 13 who have not made the reader a buddy: no game is offered on their row (`closedToReader`). */
  closed: Set<string> = new Set(),
) {
  return {
    // Shown only where the member lets it be, and never for a member under 13 (`presence`).
    recency: (entry: DirectoryEntry) => (entry.presence ? recencyOf(new Date(entry.lastSeenAt), now) : null),
    forEntry: (entry: DirectoryEntry) => {
      /*
       * AN ACCOUNT TO ASK WITH, and not the reader's own row, decided by id.
       * Whether the row is a PERSON (`listable`) decides what is offered below;
       * that test was "has an address", which turned away every member who came
       * in with an invite code.
       */
      if (!reader.hasAccount || entry.id === reader.memberId) return null;
      const name = shownName(entry.name);
      /*
       * A program is offered a game and the star, a kept record the star alone:
       * every member can be kept as a buddy (the owner, 2026-10-01: "ALL members
       * should be addable"), and only a person can be ignored.
       */
      if (!listable({ botTier: entry.botTier ?? null, unclaimableBecause: entry.unclaimableBecause })) {
        return (
          <RowActions>
            {entry.botTier ? <ChallengeButton memberId={entry.id} /> : null}
            <RowMore
              memberId={entry.id}
              name={name}
              isBuddy={buddies.has(entry.id)}
              ignoring={false}
              ignorable={false}
            />
          </RowActions>
        );
      }
      return (
        <RowActions>
          {/*
            By id, and to the setup screen rather than into a game. A directory
            row is the most likely place for an accidental press on this whole
            site — the button sits at the end of every line of a long list — and
            it used to create a game of Gomoku on the spot.
          */}
          {closed.has(entry.id) ? null : <ChallengeButton memberId={entry.id} />}
          <RowMore
            memberId={entry.id}
            name={name}
            isBuddy={buddies.has(entry.id)}
            ignoring={ignored.has(entry.id)}
          />
        </RowActions>
      );
    },
  };
}

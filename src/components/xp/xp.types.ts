import type { Say } from "@/lib/i18n/messages.types";

import type { ImportedFacts } from "@/lib/xp/importedNote";
import type { XpAbout } from "@/lib/xp/xpHistory.types";

/**
 * The XP a player just earned, as a toast shows it.
 *
 * This is the whole contract between the delivery mechanism — `src/lib/xp/`,
 * which decides what earns points and how a page learns of it — and the
 * pixels, which are this directory and draw only. A page with awards in hand
 * mounts `XpToastHost` and passes them; nothing here fetches, polls or
 * listens for anything.
 */
export type XpToastItem = {
  /** Unique per award, for keys and dismissal. */
  id: string;
  /** e.g. 25 */
  points: number;
  /** e.g. "First win at Reversi" */
  label: string;
  /** e.g. "初勝利" — may be empty */
  kanji: string;
  /** One line saying why: "You beat Kyu at Reversi for the first time." */
  sentence: string;
  /**
   * Present when this award crossed a level. `reached: true` means the level
   * was just reached, and the toast makes an occasion of it. `reached: false`
   * is read here as the level this award moved the player towards, and is
   * said quietly under the sentence.
   */
  level?: { name: string; reached: boolean };
};

export type XpToastHostProps = {
  /**
   * The awards to show, in the order they were earned; the first is the top
   * of the stack. Every id is shown once however many times it is handed
   * over, so the list may accumulate or be replaced, whichever the caller
   * finds easier. An award's time on screen belongs to the host from the
   * moment it is admitted: taking it out of this list does not take it off
   * the screen.
   */
  items: readonly XpToastItem[];
  /** Told when a toast has gone — by tap, key or time — so the caller can let it go too. */
  onDismiss?: (id: string) => void;
};

/** Where in its life a shown toast is. */
export type XpToastPhase = "shown" | "leaving";

/**
 * A LEVEL BESIDE A NAME, WHICH IS WHERE THE LADDER IS ACTUALLY READ.
 *
 * `/xp/levels` is the whole ladder and almost nobody will visit it. What every
 * member sees instead is this: the rung they are on, wherever their name is
 * printed. So the badge is the feature and the ladder page is its reference,
 * which is why the badge carries the link rather than the other way round.
 *
 * It is in this file and not a `LevelName.types.ts` of its own because
 * AGENTS.md asks for one types module per component group, and this directory is
 * one group — the toasts and the badge are both "what XP looks like".
 */
export type LevelNameProps = {
  /** The level, as `xpLevelFor(member.xp)` answered it. */
  level: number;
  /**
   * Whether the badge leads to the level's own page.
   *
   * On by default, because a level with nothing behind it is the dead end this
   * site has a gate about. Off only where the badge sits INSIDE another link —
   * a stretched card, a row that is itself an anchor — since an anchor within an
   * anchor is invalid HTML and the browser silently drops one of them, so the
   * reader's click lands somewhere neither of us chose.
   */
  linkable?: boolean;
  /**
   * Draw the number alone, with the name on hover.
   *
   * For a narrow cell in a table that already has a name in it. The name is
   * still in the `title` and in the accessible label, so nothing is lost to a
   * reader who cannot hover — it is only the pixels that are short.
   */
  compact?: boolean;
  /**
   * How big the badge is drawn. `xs` for a cell beside a name, which is where
   * it usually sits; `lg` for the standing block on a person's page, where the
   * level is the headline. A prop rather than a `text-*` in `className`,
   * because two font-size utilities on one element are settled by the
   * stylesheet's order and not by the caller — the block asked for `text-lg`
   * and got the badge's own `text-xs`.
   */
  size?: "xs" | "lg";
  className?: string;
  testId?: string;
};

/**
 * Somebody's standing on a page ABOUT them: the level and the total.
 *
 * `xp` is optional because the absence and a nought are different facts —
 * `MemberLevel`'s own comment sets out all three answers and why one of them
 * draws nothing. A lookup that did not select the column hands `undefined`, and
 * that must not become a `0` on the way here: since the owner settled that nought is
 * level 1, a defaulted `0` would print a real standing for somebody nobody
 * asked about.
 */
/**
 * Whose ledger an award is drawn on: the reader's own (`/me`), or a player's
 * page, where "your rival" would be about the wrong person.
 */
export type AwardWhose = "yours" | "theirs";

/** What one XP award was about, and whose ledger it sits on. */
export type AwardAboutProps = {
  about: XpAbout;
  whose: AwardWhose;
  /** The reader's language. English where a page that draws the ledger has not been given one yet. */
  say?: Say;
};

/** A player's XP history, on the XP tab of their page. */
export type PlayerXpHistoryProps = {
  /** The member whose ledger this is — a person or a program alike. */
  memberId: string;
  /** Whether the reader is that member, which changes the wording and nothing else. */
  isYou: boolean;
  /** The page's own search parameters: the history's cursor, the tab and the record scope. */
  asked: Record<string, string | string[] | undefined>;
  /** The player page's address, with no query on it. */
  at: string;
};

export type MemberLevelProps = {
  xp?: number;
  /**
   * The credit for another site's record inside `xp`, for the justification line
   * under the total. Null or absent draws no line — a total with nothing
   * imported in it has nothing to justify.
   */
  imported?: ImportedFacts | null;
  testId?: string;
};

import type { Say } from "@/lib/i18n/messages.types";
import type { ReactNode } from "react";

import type { Promotion } from "@/lib/xp/promotions.types";
import type { NameTag } from "@/lib/xp/nameTagsOf";

/** The recent promotions table, drawn by `PromotionsTable`. */
export type PromotionsTableProps = {
  /** The page of promotions, newest first, already narrowed. */
  items: readonly Promotion[];
  /**
   * Where each imported line's credit came from, as a sentence names the sites —
   * "ItsYourTurn and GoldToken" — keyed by the line's `promotionsCursor`. A line
   * with no entry says "other sites": its record no longer answers to the name.
   */
  creditFrom: ReadonlyMap<string, string>;
  /** The reader's own member id, so their lines are marked. Null for a reader with no member row. */
  viewerId: string | null;
  /** The reader's zone, so a day reads in their own terms. Empty is UTC. */
  viewerZone: string;
  /** What the empty table says and offers, worded by the page for whoever is reading. */
  empty: ReactNode;
  /** The flag and badge beside each name, read once for the page (`nameTagsOf`). */
  tags: ReadonlyMap<string, NameTag>;
  /** The reader's language: the headings and the lines under a date are said in it. */
  say: Say;
};

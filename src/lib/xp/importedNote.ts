import type { Say } from "@/lib/i18n/messages.types";
import type { Locale } from "@/lib/i18n/i18n.types";
import { countText } from "@/lib/rating/figures";

/**
 * THE JUSTIFICATION BESIDE A TOTAL THAT INCLUDES ANOTHER SITE'S CREDIT.
 *
 * The owner: "we will show filters, that show worldwide XP with a justification that
 * they have put in their time or mileage on other sites". So wherever a total
 * counts imported experience, a line under it says how much, for how many games,
 * and where — "Includes 1,008,863 XP for 14,606 games played on ItsYourTurn and
 * GoldToken."
 *
 * The text only, in the reader's language, with `{games}` left standing: the
 * count is drawn by `ImportedXpNote` as a figure counted on another site —
 * `here: false`, AGENTS.md's exception — because there are no games here to open.
 * Pure and importing no data, so a client component can say it too.
 */

/** What a note is about: the credit, and the play behind it where the records name it. */
export type ImportedFacts = {
  xp: number;
  /** Games played on the sites below; null where no kept record under this name says. */
  games: number | null;
  sites: readonly string[];
};

/** `locale` is the reader's, which the count of games is drawn in. */
export type ImportedNote = { text: string; games: number | null; locale: Locale };

/**
 * "ItsYourTurn", "ItsYourTurn and GoldToken", in the reader's language — in a
 * note under a total, and on a promotion that credit paid.
 */
export function importedSitesSaid(say: Say, sites: readonly string[]): string {
  return say.list(sites);
}

export function importedNoteText(say: Say, facts: ImportedFacts): ImportedNote {
  /* A credit whose record no longer answers to the member's name — renamed since
     it was paid — still says it is a credit, without inventing where it came
     from. */
  if (facts.games === null || facts.sites.length === 0) {
    return { text: say("xp.imported.includesElsewhere", { xp: countText(facts.xp, say.locale) }), games: null, locale: say.locale };
  }
  return {
    text: say("xp.imported.includes", { xp: countText(facts.xp, say.locale), games: "{games}", sites: importedSitesSaid(say, facts.sites) }),
    games: facts.games,
    locale: say.locale,
  };
}

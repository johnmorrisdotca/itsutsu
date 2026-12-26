import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withWords } from "@/components/i18n/PageWords";
import { PuzzleSolvePage } from "@/components/puzzles/PuzzleSolvePage";
import { puzzleFor } from "@/lib/gomoku/slugs";
import { puzzleForAddress } from "@/lib/catalogue/settingAddress";
import { gameCopyOf } from "@/lib/catalogue/gameKeys";
import { currentTranslations } from "@/lib/i18n/currentLocale";

// Who is reading, and whether they may see this solve, is read on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/games/[slug]/history/[id]">): Promise<Metadata> {
  const puzzle = puzzleFor((await params).slug);
  const say = await currentTranslations();
  return { title: puzzle === null ? say("gamepages.titleSolve") : say("gamepages.titleSolveOf", { game: gameCopyOf(puzzle, say.locale)?.label ?? "" }), robots: { index: false, follow: false } };
}

/**
 * One finished puzzle, anybody's, at /games/<slug>/history/<id>: the row of
 * the puzzle's record that a time on any board of solves opens. A game's one
 * match lives at /games/<slug>/match/<id>, so for a game this address is
 * nothing.
 */
async function SolveOfRecordPage({ params, searchParams }: PageProps<"/games/[slug]/history/[id]">) {
  const { slug, id } = await params;
  const puzzle = puzzleForAddress(slug, await searchParams);
  if (puzzle === null) notFound();
  return <PuzzleSolvePage kind={puzzle} solveId={id} whose="anyone" />;
}

export default withWords("games/[slug]/history/[id]", SolveOfRecordPage);

import GamesPage from "../page";
import { withWords } from "@/components/i18n/PageWords";
import { withTabFromPath } from "@/lib/ui/tabs";

/*
 * The games laid out as list, a tab of /games as a path (`tabs.ts`). A folder of
 * its own rather than `[view]`, because /games/[slug] holds that level: this
 * name wins over a game's slug, and no game is called "list".
 */
export { generateMetadata } from "../page";
export const dynamic = "force-dynamic";

async function GamesTab({ searchParams }: PageProps<"/games/list">) {
  return GamesPage({ params: Promise.resolve({}), searchParams: withTabFromPath("list", searchParams) } as PageProps<"/games">);
}

export default withWords("games/list", GamesTab);

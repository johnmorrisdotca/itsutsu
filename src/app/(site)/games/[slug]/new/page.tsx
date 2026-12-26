import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withWords } from "@/components/i18n/PageWords";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SetUpGame } from "@/components/live/SetUpGame";
import { SetUpHeading } from "@/components/live/SetUpHeading";
import { setUpFrom } from "@/components/live/setUpFrom";
import { currentReader } from "@/lib/auth/currentReader";
import { gameDefaultsFor } from "@/lib/auth/members";
import { appearanceFor } from "@/lib/auth/memberAccount";
import { PuzzleSetUpPage } from "@/components/puzzles/PuzzleSetUpPage";
import { CasualSetUpPage } from "@/components/casual/CasualSetUpPage";
import { HousekiSetUpPage } from "@/components/houseki/HousekiSetUpPage";
import { gameCopyOf } from "@/lib/catalogue/gameKeys";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { casualKindFor, housekiKindFor, puzzleFor, variantFor } from "@/lib/gomoku/slugs";
import { puzzleForAddress } from "@/lib/catalogue/settingAddress";
import { seatsToSitAt } from "@/lib/history/seatsToSitAt";
import { fetchOpponents } from "@/lib/social/opponents";
import { preferencesFor } from "@/lib/preferences/memberPreferences";
import { preferredColour } from "@/lib/pieces/pieceColours";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/games/[slug]/new">): Promise<Metadata> {
  const { slug } = await params;
  const say = await currentTranslations();
  const copy = gameCopyOf(variantFor(slug) ?? puzzleFor(slug) ?? casualKindFor(slug) ?? housekiKindFor(slug) ?? "", say.locale);
  return { title: copy === null ? say("gamepages.newGame") : say("gamepages.newGameOf", { game: copy.label }) };
}

/**
 * Setting a game up, at /games/<slug>/new — before the game exists.
 *
 * The address names the game the way every other address here does, and the
 * screen is the whole of the decision: the rules, the clock, and who it is
 * against. Nothing is written until the button is pressed, so there is no
 * half-made game to land on, no board that is not really a board, and no
 * settings that can move under an address already pointing at them.
 *
 * IT IS ALSO WHERE A FORK AND THE LOBBY SENTENCE LAND, and for the opposite
 * reason to a rematch, which goes to /games/new. Both of those have settled the
 * game already: a fork carries a POSITION, and a position belongs to the game it
 * was played in — offering to make a Reversi position a Halma one would not be
 * a preference. The sentence has just been used to pick a game, so the address
 * says which. Both keep the game in the path, which is where this site puts
 * identity, and everything else they already know arrives in the query.
 */
async function SetUpPage({ params, searchParams }: PageProps<"/games/[slug]/new">) {
  const [{ slug }, asked] = await Promise.all([params, searchParams]);
  // A casual game has one choice, its level, kept in the browser: nothing to read on the server.
  const casual = casualKindFor(slug);
  if (casual !== null) return <CasualSetUpPage kind={casual} />;
  // A Houseki game: a level, a lesson, the Daily or a free game, chosen in the browser from what it keeps.
  const houseki = housekiKindFor(slug);
  if (houseki !== null) return <HousekiSetUpPage kind={houseki} />;
  const reader = await currentReader();
  // A puzzle is set up with a size and a level, and nothing a game asks: see `PuzzleSetUp`.
  // A Gomoji's language and word list are in the query (`gameSettings.ts`).
  const puzzle = puzzleForAddress(slug, asked);
  if (puzzle !== null) return <PuzzleSetUpPage kind={puzzle} hasAccount={reader.hasAccount} memberId={reader.memberId} query={asked} />;
  const variant = variantFor(slug);
  if (variant === null) notFound();

  const [defaults, opponents, seats, appearance, preferences] = await Promise.all([
    // Kept on the account, by member id; a session with no member opens at the site's own.
    gameDefaultsFor(reader.memberId),
    fetchOpponents(reader),
    seatsToSitAt(),
    // The reader's board, so the preview is dressed as the game will be.
    appearanceFor(reader.memberId),
    // How they last drew a Gomoji grid, for a puzzle chosen here.
    preferencesFor(),
  ]);
  /*
   * Reads a row only where the address asked for one — a position to carry, a
   * player to name. An ordinary visit to a game's setup screen costs nothing
   * extra, which is the same promise the page made before it could be
   * pre-filled at all.
   */
  const from = await setUpFrom({ variant, asked, defaults, say: await currentTranslations() });

  return (
    <Page>
      <SiteHeader />
      <SetUpHeading from={from} variant={variant} />
      <SetUpGame
        defaults={{ size: defaults.size, moveTimeMs: defaults.moveTimeMs }}
        game={variant}
        opponents={opponents}
        seats={seats}
        // A session to continue, an account to name who — see /games/new.
        signedIn={reader.signedIn}
        appearance={appearance ?? undefined}
        wordStyle={preferences.wordStyle ?? null}
        // The colour this member last gave their own pieces, offered first.
        pieceColour={preferredColour(preferences.pieceColour)}
        canAsk={reader.hasAccount}
        opponent={from.opponent}
        again={from.again}
        fork={from.fork}
        carry={from.carry}
        asPlayed={from.asPlayed}
        problem={from.problem}
      />
    </Page>
  );
}

export default withWords("games/[slug]/new", SetUpPage);

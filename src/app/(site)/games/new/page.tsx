import type { Metadata } from "next";
import { withWords } from "@/components/i18n/PageWords";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SetUpGame } from "@/components/live/SetUpGame";
import { SetUpHeading } from "@/components/live/SetUpHeading";
import { setUpFrom } from "@/components/live/setUpFrom";
import { currentReader } from "@/lib/auth/currentReader";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { gameDefaultsFor } from "@/lib/auth/members";
import { appearanceFor } from "@/lib/auth/memberAccount";
import { seatsToSitAt } from "@/lib/history/seatsToSitAt";
import { fetchOpponents } from "@/lib/social/opponents";
import { preferencesFor } from "@/lib/preferences/memberPreferences";
import { preferredColour } from "@/lib/pieces/pieceColours";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await currentTranslations())("gamepages.newGame") };
}

/**
 * Setting a game up when no game has been chosen yet, at /games/new.
 *
 * The game itself is the first thing on the screen, which is the piece that
 * was missing. Everything else was already here: /games/<game>/new settles a
 * game somebody has already picked, and settles it properly. But there was no
 * way to say "I want a game" without first saying which — so the way in from
 * the lobby stayed a sentence with a dropdown in it, and the owner's word for that
 * was very bad design.
 *
 * The two screens are one screen. This is it with the game still to choose;
 * the other is it with the game named by the address, where offering to change
 * it would make the address a lie.
 *
 * Nothing is written until the button at the bottom, which is the whole point
 * of the ticket this answers: there is no half-made game to land on, no board
 * that is not really a board, and no settings that can move under an address
 * already pointing at them.
 *
 * AND IT IS WHERE A REMATCH LANDS, which is why the game being a choice here
 * matters beyond the lobby. A rematch knows the game, the board, the clock and
 * the opponent — but the game is a DEFAULT rather than an identity, because the
 * thing the owner asked for by name was "I want to definitely play Bob at Reversi,
 * but I want to try that variant". Sending a rematch to the address that names
 * a game would have settled the one field he wanted open.
 */
async function SetUpAnyGamePage({ searchParams }: PageProps<"/games/new">) {
  const [asked, reader] = await Promise.all([searchParams, currentReader()]);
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
   * Reads a row only where the address asked for one — a game to repeat, a
   * position to carry, a player to name. An ordinary visit costs nothing extra.
   */
  const from = await setUpFrom({ variant: null, asked, defaults, say: await currentTranslations() });

  return (
    <Page>
      <SiteHeader />
      <SetUpHeading from={from} variant={null} />
      <SetUpGame
        defaults={{ size: defaults.size, moveTimeMs: defaults.moveTimeMs }}
        opponents={opponents}
        seats={seats}
        /*
          A SESSION lets somebody continue; an ACCOUNT lets them name who. An
          invite holder can post a seat for anyone and was shown every tile inert
          and Continue disabled, because this asked for an address.
        */
        signedIn={reader.signedIn}
        appearance={appearance ?? undefined}
        wordStyle={preferences.wordStyle ?? null}
        // The colour this member last gave their own pieces, offered first.
        pieceColour={preferredColour(preferences.pieceColour)}
        canAsk={reader.hasAccount}
        chooseGame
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

export default withWords("games/new", SetUpAnyGamePage);

import type { Metadata } from "next";
import { withWords } from "@/components/i18n/PageWords";
import { gameNameFor } from "@/lib/catalogue/gameKeys";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";

import { GameName } from "@/components/games/GameName";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Doorstep, type BeginAction } from "@/components/live/Doorstep";
import { doorstepCopy } from "@/components/live/live.constants";
import { ANYONE, RANDOM_COMPUTER } from "@/components/live/opponentOptions";
import { botsFor } from "@/lib/bots/bots.constants";
import { describeGameProse, describeLineage, describeSeating, playerWord } from "@/components/live/doorstepSays";
import { beginLink, changeLink, type SetUpKnown } from "@/components/live/setUpAddress";
import { readSetUpAsked } from "@/components/live/setUpAsked";
import { setUpFrom } from "@/components/live/setUpFrom";
import { creationFor, openerIn, seatsFor } from "@/components/live/setUpStart";
import { sittingAt } from "@/components/live/sittingAt";
import { currentReader } from "@/lib/auth/currentReader";
import { gameDefaultsFor } from "@/lib/auth/members";
import { gamePath, rulesPath, variantFor } from "@/lib/gomoku/slugs";
import { fixedOpener } from "@/lib/gomoku/rules/creation";
import { draftRatingRefusal } from "@/lib/rating/handicapRefusal";
import { variantCopy, variantName } from "@/lib/gomoku/variantCopy";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { GameTrail } from "@/components/games/GameTrail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/games/[slug]/begin">): Promise<Metadata> {
  const { slug } = await params;
  const variant = variantFor(slug);
  const say = await currentTranslations();
  return {
    /*
     * The heading the page itself draws, rather than the same words typed again:
     * this file already imports `DOORSTEP_COPY` for the refusals below, and the
     * tab and the heading naming one page are the case where a second copy shows
     * up as the site disagreeing with itself in a browser's own tab strip.
     */
    title: variant === null ? doorstepCopy(say).title : say("gamepages.startGame", { game: variantName(variant, say) }),
  };
}

/**
 * THE DOORSTEP, at /games/<game>/begin — what is about to be played, before
 * anything is written.
 *
 * The owner, after asking several times: "we go straight to the game rather than the
 * Doorstep screen which confirms settings… show the settings before the board,
 * as the board means we're playing!!!!"
 *
 * IT RENDERS ENTIRELY FROM ITS OWN ADDRESS. Every rule the game will be played
 * under is in the query — see `SET_UP_PARAMS` and `draftParams` — so this page
 * is a pure reading of a link. That is what makes the three promises true at
 * once: reaching it writes nothing, reloading it writes nothing, and pointing
 * the same query back at /games/new is a way out with every choice still made.
 * A draft held in a cookie or a store could do none of the three.
 *
 * WHAT IT READS, AND WHAT IT DOES NOT. Nothing extra for an ordinary game. For a
 * rematch, a fork or a named opponent it makes exactly the reads the setup screen
 * before it made, through the same `setUpFrom` — so the pair of pages costs what
 * the one page cost. The one addition is a posted seat being taken, which has a
 * row of its own and has to: the draft matches such a seat on the game, the board
 * and the pace, so describing that game from the draft would be right about the
 * headline and silent about the rest.
 *
 * The game is in the PATH because by this point it is settled, and this site puts
 * identity in the path. That is not in tension with /games/new offering the game
 * as a choice: there it is a question, and here it is the subject.
 */
async function DoorstepPage({ params, searchParams }: PageProps<"/games/[slug]/begin">) {
  const [{ slug }, asked] = await Promise.all([params, searchParams]);
  const variant = variantFor(slug);
  if (variant === null) notFound();
  const say = await currentTranslations();
  const DOORSTEP_COPY = doorstepCopy(say);

  // Where a new game starts for this member, by id: an invite-code member keeps defaults too.
  const defaults = await gameDefaultsFor((await currentReader()).memberId);
  const want = readSetUpAsked(asked);
  const from = await setUpFrom({ variant, asked, defaults, say });

  /*
   * A seat somebody has already posted, where the address names one. Read here
   * rather than trusted, so that the page states the game that actually exists —
   * and says plainly when it has gone, which is a race two people asking for the
   * same game will lose sometimes.
   */
  const noticeboard = want.sit === null ? null : await sittingAt(want.sit, variant, from.initial, say);
  const seat = noticeboard?.seat ?? null;
  const gone = noticeboard?.gone ?? null;

  /*
   * The programs a computer player drawn at random comes from: every one that
   * plays this game. Named on this page, and drawn from on Begin (`drawnCreation`).
   */
  const pool = from.drawComputer ? botsFor(variant).map(({ id, name }) => ({ id, name })) : [];

  const known: SetUpKnown = {
    /*
     * Still "random" on the way back: nobody has been drawn, so there is nobody to
     * name. And on a rematch, a seat for anyone is said out loud — silence there is
     * the player from last time, so leaving it unsaid would hand "Change something"
     * the rematch this stopped being.
     */
    against: from.drawComputer
      ? RANDOM_COMPUTER
      : from.opponent !== null
        ? from.opponent.id
        : from.again !== null
          ? ANYONE
          : null,
    rematch: from.again === null ? null : from.again.id,
    from: from.fork === null ? null : { id: from.fork.id, move: from.fork.move },
    /* A seat that has gone is not carried back: there is nothing there to sit at. */
    sit: seat?.id ?? null,
  };

  /*
   * The rules being stated. A posted seat's own rules where one is being taken,
   * because those are the rules somebody would be agreeing to; otherwise the
   * draft the address carries, which is what Begin will send.
   */
  const rules = seat?.rules ?? from.initial;

  /*
   * WHAT BEGIN WILL DO — decided on the server, and the only thing on this page
   * that writes. `creationFor` is the same function the Start button used to send
   * its body through, unchanged: the request is identical, it has simply moved one
   * screen along so that nothing is written before somebody has read what it says.
   *
   * Decided BEFORE the seating is described, because the seating follows it. A
   * rematch swaps the colours only while it is still one; a rematch somebody
   * changed — another rule, or another player — is asked for as a new game, where
   * whoever asks takes black. This page used to describe the swap either way, and
   * the game Begin made against somebody else was not the one it described.
   */
  const creation = creationFor({
    rules: from.initial,
    source: from.asPlayed,
    opponent: from.opponent,
    again: from.again,
    fork: from.fork,
    carry: from.carry,
  });
  const { mine, screen } = seatsFor({ again: creation.repeat ? from.again : null, fork: from.fork });
  const seating = describeSeating(rules, {
    opponent:
      seat !== null
        ? seat.who
        : from.drawComputer
          ? DOORSTEP_COPY.drawnFrom(pool.map((program) => program.name))
          : (from.opponent?.name ?? null),
    computer: seat === null && (from.drawComputer || (from.opponent?.computer ?? false)),
    mine: seat?.mine ?? mine,
    // A game whose rules fix who opens is stated that way, whatever a carried game says.
    opener:
      seat?.opener ??
      fixedOpener(rules.variant, rules.opening, { headStart: rules.headStart, size: rules.size }) ??
      openerIn(from.carry),
    screen,
  }, say);
  /*
   * And whether this is playing that game again at all, where it came from a
   * rematch: still one, changed by its rules, or a new game against somebody else.
   */
  const lineage = describeLineage(from.again, {
    repeat: creation.repeat,
    sameOpponent: from.again !== null && from.opponent?.id === from.again.opponent.id,
  }, say);

  /*
   * WHY THIS GAME COULD NEVER COUNT, WHERE THAT IS ALREADY SETTLED.
   *
   * A board at one screen moves no rating whatever the draft says: the write
   * path reads the seats before it asks the names and never reaches
   * `recordResult`. The one press that gets there from here is a fork with
   * nobody to hand the second seat to, which `seatsFor` has just answered for
   * the seating sentence — so both halves of this page read the same fact, and
   * neither can print "Rated" two lines under "Both seats are yours".
   *
   * AND A HANDICAP ON EITHER COLOUR, which moves nobody's rating either — asked
   * through `draftRatingRefusal`, the function the set-up screen asks, so the
   * notice there and the statement here say the same thing about one press.
   *
   * Null otherwise, and that is not a guess: every other press makes a game
   * between two people, where the rating is a choice and the draft holds it.
   */
  const refused = draftRatingRefusal({ screen, handicap: rules.handicap, headStart: rules.headStart });

  const begin: BeginAction =
    seat !== null
      ? { kind: "sit", id: seat.id, who: playerWord(seat.who, false, say), instead: creation.body }
      : from.drawComputer && pool.length > 0
        ? { kind: "draw", body: creation.body, pool }
        : { kind: "create", body: creation.body };

  const copy = variantCopy(variant, say.locale);
  /*
   * Why the address could not be honoured in full. `setUpFrom`'s own problem
   * first — a rematch of a swept game, a fork past the end of one — then a posted
   * seat that has gone, which is this page's own.
   */
  const problem = from.problem ?? (gone === null ? null : DOORSTEP_COPY.gone[gone]);

  return (
    <Page>
      <SiteHeader />
      {/*
        The game's name, leading to the game — the site's standing rule, and
        worth keeping here of all places: somebody about to begin a game they
        have not played before is the reader most likely to want its front door,
        and this is the last moment before reading turns into a move. And what
        the game IS, in its own words, above what this one will be.
      */}
      <PageTitle
        testId="doorstep-title"
        crumb={<GameTrail game={{ label: gameNameFor(variant, say), href: gamePath(variant) }} steps={[{ label: say("gamepages.begin") }]} />}
        title={<GameName variant={variant} kanji className="no-underline hover:underline" />}
        lead={
          <>
            {copy.tagline}
            {say.sentences(["", ""])}
            <Link href={rulesPath(variant)} className="underline underline-offset-4">
              {say("gamepages.howToPlay")}
            </Link>
            {say.sentence("")}
          </>
        }
      />
      <Doorstep
        variant={rules.variant}
        address={beginLink(from.initial, known)}
        rules={rules}
        refused={refused}
        prose={describeGameProse(rules, refused, say)}
        seating={seating}
        change={changeLink(from.initial, known)}
        begin={begin}
        /*
          A SESSION, NOT AN ADDRESS, is what lets somebody press Begin — the same
          question /games asks of its lobby. A reader who joined by invite code
          holds a session and no address, and is exactly who the waiting room's
          Sit down brings here: asked by address, Begin was disabled for everybody
          the owner invites. The routes behind it still decide who may do what.
        */
        signedIn={(await currentReader()).signedIn}
        problem={problem}
        lineage={lineage}
      />
    </Page>
  );
}

export default withWords("games/[slug]/begin", DoorstepPage);

import Link from "@/components/ui/Link";

import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { SITE_SCOPE, type IpStanding, ipStandingOf } from "@/lib/points/ipBoards";
import { startOfMonth, startOfWeek } from "@/lib/puzzles/server/puzzleBoards";
import { currentTestModeReader } from "@/lib/testMode/testMode";

import { IpFigure } from "./IpFigure";

/**
 * A PLAYER'S IP ON THEIR PAGE, beside their level and XP: the total they have
 * won, and where it puts them on the site's board, all time and this month,
 * each place a link to that board. The owner, 2026-09-25: "XP is site wide
 * experience… IP aka Points is only about games. Pure ability" — so the page
 * that says how long somebody has been here also says how well they play.
 *
 * Two queries for the one page, over the same totals `/points` lists
 * (`ipStandingOf`), so the place here is the place there.
 */
export async function PlayerIp({ memberId }: { memberId: string }) {
  const reader = await currentTestModeReader();
  const say = await currentSpeaker();
  const [all, month, week] = await Promise.all([
    ipStandingOf(memberId, SITE_SCOPE, null, reader),
    ipStandingOf(memberId, SITE_SCOPE, startOfMonth(), reader),
    ipStandingOf(memberId, SITE_SCOPE, startOfWeek(), reader),
  ]);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm" data-testid="player-ip" data-ip={all?.ip ?? 0}>
      <IpFigure scope={SITE_SCOPE} memberId={memberId} ip={all?.ip ?? 0} suffix=" IP" className="font-mono font-semibold tabular-nums" testId="player-ip-figure" />
      {all === null ? (
        <Link href="/points" className="text-xs text-muted underline underline-offset-4" data-testid="player-ip-none">
          {say.say("points.player.none")}
        </Link>
      ) : (
        <>
          <Place standing={all} when={say.say("points.player.allTime")} testId="player-ip-all" />
          <Place standing={month} when={say.say("points.player.thisMonth")} testId="player-ip-month" />
          <Place standing={week} when={say.say("points.player.thisWeek")} testId="player-ip-week" />
        </>
      )}
    </p>
  );
}

function Place({ standing, when, testId }: { standing: IpStanding; when: string; testId: string }) {
  if (standing === null) return null;
  return (
    <Link href="/points" className="text-xs text-muted underline underline-offset-4" data-testid={testId} data-place={standing.place}>
      #{standing.place} {when}
    </Link>
  );
}

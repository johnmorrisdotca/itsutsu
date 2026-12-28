import { DiceRollerClient } from "@/components/dice/diceClient";
import { OpenSourceCredit } from "@/components/games/OpenSourceCredit";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Tabs } from "@/components/ui/Tabs";
import { GAMES_TABS } from "@/lib/catalogue/gamesTabs";
import { currentTranslations } from "@/lib/i18n/currentLocale";

export async function generateMetadata() {
  const say = await currentTranslations();
  return { title: say("pages.diceTitle"), description: say("pages.diceDescription") };
}

/**
 * THE DICE ROLLER, a tab of Games like Learning and Famous.
 *
 * The roller is Korokoro, its own package (`@johnmorrisdotca/korokoro` on npm),
 * and this page only frames it.
 *
 * Open to strangers (`OPEN_PATHS` in proxy.ts): it names nobody and keeps
 * nothing on the server, and a table reaching for dice should not need an
 * invite first.
 */
export default async function DicePage() {
  const say = await currentTranslations();
  return (
    <Page>
      <SiteHeader />
      <PageTitle title={say("nav.games")} kanji="種目" />
      <Tabs tabs={GAMES_TABS} active="dice" base="/games" label={say("gamepages.catalogueTabs")} />
      <p className="text-sm text-muted">{say.rich("pages.diceIntro", { kanji: () => <span className="font-mincho">コロコロ</span> })}</p>
      <DiceRollerClient locale={say.formatTag} />
      <p className="text-xs text-muted" data-testid="dice-about">
        {say.rich("pages.diceAbout", {
          github: () => (
            <a href="https://github.com/johnmorrisdotca/korokoro" className="underline underline-offset-2 hover:text-ink">
              GitHub
            </a>
          ),
          package: () => <code>@johnmorrisdotca/korokoro</code>
        })}
      </p>
      <OpenSourceCredit pkg="korokoro" />
    </Page>
  );
}

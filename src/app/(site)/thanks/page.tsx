import { titleWithKanji } from "@/components/games/pageTitles";
import { BetaAsk } from "@/components/home/BetaAsk";
import { PageTitle, SectionHeading } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PlayerName } from "@/components/players/PlayerName";
import { PANEL_CLASS } from "@/components/ui/ui.constants";
import { findMembersByNames } from "@/lib/auth/members";
import { currentReader } from "@/lib/auth/currentReader";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { weave } from "@/lib/i18n/weave";
import { CONTACT_ADDRESS } from "@/lib/mail/mail.constants";
import { playerKey } from "@/lib/rating/playerKey";
import { BETA_TESTERS, communitiesSaid } from "@/lib/thanks/testers";
import { nameTagsOf } from "@/lib/xp/nameTagsOf";

export async function generateMetadata() {
  return { title: titleWithKanji(await currentSpeaker(), "auth.thanks.title", "感謝") };
}

/**
 * THANK YOU, TO THE PEOPLE TESTING THE SITE.
 *
 * The owner, 2026-09-24: testers give their time to a site that charges nothing,
 * and they should find a place that credits them, written so they feel it was
 * worth it. By the name they play under, and only because they asked to be
 * named: see `BETA_TESTERS`.
 *
 * OPEN TO EVERYBODY. The owner, 2026-09-24: "Yes, all Thanks pages should be
 * public." A thank-you only members can read thanks nobody in public, and
 * every name here was put here by its owner asking, so this is the one open
 * page that names members. It is still careful about how: the player pages
 * are behind the invite, so a stranger reads each handle as plain text and
 * only a member gets it as a link.
 *
 * FOR A MEMBER, EACH NAME LEADS TO ITS PAGE BY THE MEMBER'S ID, found in one
 * query for the whole list, so the address never carries somebody's whole
 * name.
 *
 * AND IT RECRUITS. The Beta badge on every page leads here, so it carries the
 * front page's way in as well — how to help, and how to ask for an invite —
 * through the same `BetaAsk`.
 *
 * AN EMPTY LIST IS SHOWN, NOT HIDDEN. Before the first name it says where the
 * names will go and how to be among them, which is the page's second job.
 */
export default async function ThanksPage() {
  const say = await currentSpeaker();
  const reader = await currentReader();
  const members = reader.signedIn ? await findMembersByNames(BETA_TESTERS.map((tester) => tester.name)) : null;
  // The flag, badge and level beside each name, as on every list.
  const tags = await nameTagsOf(members === null ? [] : [...members.values()].map((member) => member.id));
  return (
    <Page>
      <SiteHeader />
      <PageTitle title={say.say("auth.thanks.title")} kanji="感謝" lead={say.say("auth.thanks.lead", { site: SITE_NAME })} />

      <section className={`${PANEL_CLASS} flex flex-col gap-3`} data-testid="thanks-testers">
        <SectionHeading title={say.say("auth.thanks.testers")} kanji="試験協力者" />
        {BETA_TESTERS.length === 0 ? (
          <p className="text-sm text-muted" data-testid="thanks-empty">
            {say.say("auth.thanks.empty")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-rule">
            {BETA_TESTERS.map((tester) => (
              <li key={tester.name} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0" data-testid="thanks-tester">
                <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">
                  {members ? (
                    <PlayerName
                      name={tester.name}
                      memberId={members.get(playerKey(tester.name))?.id ?? null}
                      fallback={tester.name}
                      tag={tags.get(members.get(playerKey(tester.name))?.id ?? "")}
                    />
                  ) : (
                    <span data-testid="thanks-tester-name">{tester.name}</span>
                  )}
                  {tester.from ? <span className="text-xs font-normal text-muted">{say.say("auth.thanks.from", { place: tester.from })}</span> : null}
                  <span className="text-xs font-normal text-muted">{say.say("auth.thanks.since", { when: tester.since })}</span>
                </span>
                <span className="text-sm text-muted">{tester.helped}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/*
        The page's second job, said as fully as the front page says it: the Beta
        badge on every page leads here, so this is where a curious visitor lands.
        The owner, 2026-09-24: "so the page isn't just about thanks but about getting
        more beta testers."
      */}
      <section className={`${PANEL_CLASS} flex flex-col gap-3`} data-testid="thanks-join" id="join">
        <SectionHeading title={say.say("auth.thanks.join")} kanji="協力募集" />
        <BetaAsk signedIn={reader.signedIn} testId="thanks-join" />
      </section>

      <section className={`${PANEL_CLASS} flex flex-col gap-3`} data-testid="thanks-communities">
        <SectionHeading title={say.say("auth.thanks.older")} kanji="先達" />
        <p className="text-sm leading-relaxed text-ink-soft">{say.say("auth.thanks.olderBody", { sites: communitiesSaid(say) })}</p>
      </section>

      <section className={`${PANEL_CLASS} flex flex-col gap-3`} data-testid="thanks-how">
        <SectionHeading title={say.say("auth.thanks.how")} kanji="掲載" />
        <p className="text-sm leading-relaxed text-ink-soft">
          {weave(say.say("auth.thanks.howBody"), {
            mail: (
              <a href={`mailto:${CONTACT_ADDRESS}`} className="underline underline-offset-4" data-testid="thanks-mail">
                {CONTACT_ADDRESS}
              </a>
            ),
          })}
        </p>
      </section>
    </Page>
  );
}

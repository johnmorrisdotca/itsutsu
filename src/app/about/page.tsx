import { notFound } from "next/navigation";
import { Fragment } from "react";

import { BrandStones } from "@/components/layout/BrandMarks";
import { PageTitle, SectionHeading } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Tabs } from "@/components/ui/Tabs";
import { openTabOf } from "@/lib/ui/tabs";
import { ABOUT_TABS } from "./about.chapters";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { aboutSections } from "./about.constants";

export async function generateMetadata() {
  const say = await currentSpeaker();
  return { title: say.say("about.page.title"), description: say.say("about.page.description", { site: SITE_NAME }) };
}

/**
 * The story of the site, a chapter at a time. Open to anyone, like the rules.
 *
 * IT USED TO BE ONE PAGE OF ELEVEN SECTIONS, 28,589 pixels tall on a phone —
 * thirty-four screens — so the computer players and the elder sites were
 * written for readers who would never scroll that far. The owner's standing rule is
 * tabs rather than a long page, and this was the page that most needed it.
 *
 * The open chapter is in the address (a path: /about/<chapter>, `tabs.ts`), so it can be linked to and
 * survives a reload, and the first chapter is the bare /about — an ordinary
 * link to the page is still an ordinary link to its opening.
 */
export default async function AboutPage({ searchParams }: PageProps<"/about">) {
  const asked = await searchParams;
  const say = await currentSpeaker();
  const open = openTabOf(ABOUT_TABS, asked);
  if (open === null) notFound();
  const shown = aboutSections(say).filter((section) => section.chapter === open);
  return (
    <Page>
      <SiteHeader />

      <PageTitle title={say.say("about.page.title")} kanji="五つについて" lead={say.say("about.page.lead")} />

      <Tabs tabs={ABOUT_TABS} active={open} base="/about" label={say.say("about.page.tabs")} />

      {shown.map((section, index) => (
        <section key={section.id} className="flex flex-col gap-4" data-testid="about-section">
          {index > 0 ? <BrandStones className="mb-2 opacity-70" /> : null}
          <SectionHeading title={section.title} kanji={section.kanji} />
          {section.paragraphs.map((paragraph, i) => (
            <Fragment key={i}>
              <p className="text-[0.95rem] leading-relaxed text-ink-soft">{paragraph}</p>
              {section.figures?.[i] ? <div className="py-2">{section.figures[i]}</div> : null}
            </Fragment>
          ))}
        </section>
      ))}
    </Page>
  );
}

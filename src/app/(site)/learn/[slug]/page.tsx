import Link from "@/components/ui/Link";

import { rulesPath } from "@/lib/gomoku/slugs";
import { notFound } from "next/navigation";

import { GameThumb } from "@/components/games/GameThumb";
import { PageTitle, SectionHeading } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PANEL_CLASS } from "@/components/ui/ui.constants";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { GUIDES, guideBySlug, guideWords } from "@/lib/learn/strategy";

export async function generateMetadata() {
  return { title: (await currentTranslations())("learn.pageTitle") };
}

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

/** One strategy guide, as an article. */
export default async function GuidePage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (guide === null) notFound();
  const say = await currentTranslations();
  const words = guideWords(guide, say);

  return (
    <Page>
      <SiteHeader />
      <PageTitle
        title={words.title}
        kanji={guide.kanji}
        lead={words.summary}
        crumb={
          <>
            <Link href="/learn" className="underline-offset-2 hover:underline">
              {say("learn.crumb")}
            </Link>{" "}
            / {words.title}
          </>
        }
      >
          <p className="flex flex-wrap gap-2 pt-1 text-xs">
            {/*
              Each game the guide is about, with its board at the small size
              every row naming games draws it at, beside its name in a tag.
            */}
            {guide.variants.map((variant) => (
              <Link
                key={variant}
                href={rulesPath(variant)}
                className="inline-flex items-center gap-2 rounded-lg border border-rule p-1 pr-3 underline-offset-2 hover:underline"
              >
                <GameThumb variant={variant} size="small" />
                {say.pairName(RULE_VARIANT_DISPLAY[variant].label, RULE_VARIANT_DISPLAY[variant].kanji).text}
              </Link>
            ))}
          </p>
      </PageTitle>
      <article className={`${PANEL_CLASS} flex flex-col gap-6`} data-testid="guide-page">
        {words.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-2">
            <SectionHeading title={section.heading} />
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-relaxed">
                {paragraph}
              </p>
            ))}
            {section.points ? (
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>
  </Page>
  );
}

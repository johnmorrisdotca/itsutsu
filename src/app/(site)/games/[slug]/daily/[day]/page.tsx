import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withWords } from "@/components/i18n/PageWords";
import { DailyDayPage } from "@/components/puzzles/DailyDayPage";
import { puzzleFor } from "@/lib/gomoku/slugs";
import { puzzleForAddress } from "@/lib/catalogue/settingAddress";
import { DAILY_WORDS_EPOCH, dayKeyOf, isDayKey } from "@/lib/puzzles/dailyWords/dailyDay";
import { dailyLanguageOf } from "@/lib/puzzles/dailyWords/dailyPools";
import { loadDailyPoolsFromModule } from "@/lib/puzzles/dailyWords/dailyPoolsModule";
import { gameCopyOf } from "@/lib/catalogue/gameKeys";
import { currentTranslations } from "@/lib/i18n/currentLocale";

// Which day is today is a question for the moment of asking, and the times are read then too.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/games/[slug]/daily/[day]">): Promise<Metadata> {
  const { slug, day } = await params;
  const kind = puzzleFor(slug);
  const say = await currentTranslations();
  if (kind === null || dailyLanguageOf(kind) === null) return { title: say("gamepages.titleDailyWords") };
  return { title: say.joined([gameCopyOf(kind, say.locale)?.label ?? "", day]) };
}

/**
 * /games/<slug>/daily/<day> — one day's words and the fastest at each
 * (`DailyDayPage`). A day before the first daily word, a day to come, or
 * something that is not a date answers 404: a day to come has no page, so no
 * address can be tried to see whether tomorrow's word is out.
 */
async function DailyDayRoute({ params, searchParams }: PageProps<"/games/[slug]/daily/[day]">) {
  const { slug, day } = await params;
  const kind = puzzleForAddress(slug, await searchParams);
  if (kind === null || dailyLanguageOf(kind) === null) notFound();
  const today = dayKeyOf(new Date());
  if (!isDayKey(day) || day < DAILY_WORDS_EPOCH || day > today) notFound();
  await loadDailyPoolsFromModule(kind);
  return <DailyDayPage kind={kind} day={day} today={today} />;
}

export default withWords("games/[slug]/daily/[day]", DailyDayRoute);

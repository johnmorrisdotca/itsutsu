"use client";

import { useEffect, useMemo, useState } from "react";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { progressOf, solidProgressOf, type SolvedLevels } from "@/lib/puzzles/meikyuu/completion";
import { everyMeikyuuLevelLoaded, loadEveryMeikyuuLevels } from "@/lib/puzzles/meikyuu/levels";
import { MEIKYUU_COLOSSAL_SIZES, MEIKYUU_SIZES, MEIKYUU_SOLID_DICE, MEIKYUU_SOLID_SHAPES, MEIKYUU_ARROW_SIZES, MEIKYUU_EVERY_SIZE, MEIKYUU_TALL_SIZES, meikyuuSizeLabel } from "@/lib/puzzles/meikyuu/sizes";
import { useHydrated } from "@/lib/ui/hydrated";

import { meikyuuWords } from "./mazeWords";
import { hasKeptSolves, keptSolvedLevels } from "./meikyuuKept";
import { MeikyuuProgress } from "./MeikyuuProgress";

/**
 * HOW FAR THROUGH EACH SIZE A READER IS, on Meikyuu's front door: one row for each of the four sizes, each of the six
 * tall ones, each of the two colossal ones and each of the eighteen solids (its five sizes together, the dice and then the shapes) (`MeikyuuProgress`), "12 of 256" and a mark where one is whole. The account's solves are handed in by the page
 * (one read, `MeikyuuFrontProgress`); this browser's are added once it has hydrated, and the levels are fetched to say which
 * mazes they were only if this browser has kept any. A stranger, or a reader who has solved nothing, sees the rows at nought:
 * an empty table is data, and it shows what there is to finish.
 */
export function MeikyuuProgressLine({ account = null }: { account?: SolvedLevels | null }) {
  const say = usePageTranslations();
  const words = meikyuuWords(say.locale);
  const sizeLabel = (size: number) => meikyuuSizeLabel(size, say);
  const hydrated = useHydrated();
  const [, setArrived] = useState(0);
  useEffect(() => {
    if (!hydrated || everyMeikyuuLevelLoaded() || !hasKeptSolves()) return;
    let live = true;
    void loadEveryMeikyuuLevels().then(() => live && setArrived((count) => count + 1));
    return () => {
      live = false;
    };
  }, [hydrated]);
  const device = hydrated && everyMeikyuuLevelLoaded() ? keptSolvedLevels(MEIKYUU_EVERY_SIZE) : null;
  const squares = useMemo(() => progressOf(MEIKYUU_SIZES, account, device), [account, device]);
  const tall = useMemo(() => progressOf(MEIKYUU_TALL_SIZES, account, device), [account, device]);
  const colossal = useMemo(() => progressOf(MEIKYUU_COLOSSAL_SIZES, account, device), [account, device]);
  const dice = useMemo(() => solidProgressOf(MEIKYUU_SOLID_DICE, account, device), [account, device]);
  const arrows = useMemo(() => progressOf(MEIKYUU_ARROW_SIZES, account, device), [account, device]);
  const shapes = useMemo(() => solidProgressOf(MEIKYUU_SOLID_SHAPES, account, device), [account, device]);
  return (
    <section className="flex flex-col gap-2" aria-label={words.progress.yours} data-testid="meikyuu-front-progress">
      <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{words.progress.yours}</h3>
      <MeikyuuProgress rows={squares} label={sizeLabel} className="max-w-sm" />
      <p className="pt-1 text-xs text-muted">{say("pmaze.meikyuu.shelfTall")}</p>
      <MeikyuuProgress rows={tall} label={sizeLabel} className="max-w-sm" />
      <p className="pt-1 text-xs text-muted">{say("pmaze.meikyuu.shelfColossal")}</p>
      <MeikyuuProgress rows={colossal} label={sizeLabel} className="max-w-sm" />
      <p className="pt-1 text-xs text-muted">{say("pmaze.meikyuu.shelfSolid")}</p>
      <MeikyuuProgress rows={dice} label={sizeLabel} className="max-w-sm" />
      <p className="pt-1 text-xs text-muted">{say("pmaze.meikyuu.arrowSets")}</p>
      <MeikyuuProgress rows={arrows} label={sizeLabel} className="max-w-sm" />
      <p className="pt-1 text-xs text-muted">{say("pmaze.meikyuu.shelfShapes")}</p>
      <MeikyuuProgress rows={shapes} label={sizeLabel} className="max-w-sm" />
    </section>
  );
}

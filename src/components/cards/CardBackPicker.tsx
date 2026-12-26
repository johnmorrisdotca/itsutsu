"use client";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { partyTable } from "@/lib/i18n/partyTables";

import { CARD_BACK_CHOICES, CARD_BACK_WORDS, CARD_BOX } from "./Cards.constants";
import { useCardBackChoice } from "./cardBackChoice";
import { CardBackOf } from "./ChosenCardBack";

/**
 * THE BACK OF THE CARDS, CHOSEN BY LOOKING: a row of small cards, one of each
 * back, the chosen one ringed, as the felt's patches sit beside it
 * (`FeltPatches`). No words on the page: each says its name to a screen
 * reader and on hover. A card is a card's shape, never a square: a square
 * patch is a board's.
 */
export function CardBackPicker() {
  const say = usePageTranslations();
  const { back, choose } = useCardBackChoice();
  const words = partyTable(CARD_BACK_WORDS, "cardBacks", say.locale);
  const backName = (each: (typeof CARD_BACK_CHOICES)[number]) => words[each];
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label={say("ctable.back.aria")} data-testid="card-back-picker">
      {CARD_BACK_CHOICES.map((each) => {
        const chosen = back === each;
        return (
          <button
            key={each}
            type="button"
            role="radio"
            aria-checked={chosen}
            aria-label={say("ctable.back.label", { name: backName(each) })}
            title={say("ctable.back.label", { name: backName(each) })}
            onClick={() => choose(each)}
            data-testid={`card-back-${each}`}
            className={`surface-light block h-7 w-5 cursor-pointer rounded-[3px] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-moss ${
              chosen ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : "hover:ring-1 hover:ring-rule-strong hover:ring-offset-1 hover:ring-offset-paper"
            }`}
          >
            <svg viewBox={`0 0 ${CARD_BOX.width} ${CARD_BOX.height}`} className="block h-full w-full" aria-hidden="true">
              <CardBackOf back={each} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { MOVE_FORMAT_CHOICES, MOVE_FORMAT_DISPLAY, moveFormatLabel } from "@/lib/record/moveFormats";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";

import { ViewTabs } from "@/components/ui/ViewTabs";

import { useMoveFormat } from "./MoveFormatContext";

/**
 * HOW THE MOVES ARE WRITTEN, a quiet control over a record: ours, or two a line
 * as ItsYourTurn and GoldToken print them, kept on the account
 * (`MoveFormatContext`). It is one control, over the record of a game being
 * played (`MoveHistory`) and of a finished one (`GameReplay`), and the two cannot
 * offer different choices.
 */
export function MoveFormatPicker() {
  const say = usePageTranslations();
  const { format, setFormat } = useMoveFormat();
  // A choice of how the record reads: tabs, as every such choice is (`ViewTabs`).
  return (
    <ViewTabs
      label={say("gamescreen.moveFormats")}
      testId="move-format"
      items={MOVE_FORMAT_CHOICES.map((choice) => ({
        key: choice,
        onClick: () => setFormat(choice),
        current: format === choice,
        title: MOVE_FORMAT_DISPLAY[choice].example,
        testId: `move-format-${choice}`,
        label: moveFormatLabel(say, choice),
      }))}
    />
  );
}

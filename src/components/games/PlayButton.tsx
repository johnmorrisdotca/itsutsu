"use client";

import Link from "@/components/ui/Link";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";

import { PLAY_BUTTON } from "@/components/ui/ui.constants";

/**
 * THE ONE PLAY BUTTON on a game's page and on its rules page: very large,
 * straight under the game's picture, leading to the set-up screen.
 *
 * One word, one place, one size, on every page that is about one game. Whether
 * to play alone, a friend or the computer is chosen on the set-up screen, not
 * here.
 */
export function PlayButton({ href, testId = "game-set-up", label }: { href: string; testId?: string; /** Said in the reader's language where the page is translated. */ label?: string }) {
  const say: Translator = useTranslations();
  return (
    <Link href={href} className={PLAY_BUTTON} data-testid={testId}>
      {label ?? say("gamepages.playButton")}
    </Link>
  );
}

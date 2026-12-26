"use client";

import { GameName } from "@/components/games/GameName";
import { PartyTableCard } from "@/components/party/PartyTableCard";

import { passAndPlayPath } from "@/lib/gomoku/slugs";
import { pawnsHome } from "@/lib/party/pachisi/pachisi";
import { PARTY_KINDS } from "@/lib/party/party.constants";

import { MarbleChip } from "../MarbleChip";
import { useKeptPachisiGame } from "./pachisiStore";
import { pachisiWords, partyScreenWords } from "@/components/party/partyWords";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { seatedName } from "@/lib/party/partyNames";

/**
 * A GAME OF PACHISI, WAITING IN MY GAMES. "Anything a person plays is kept
 * until it is finished, and waits in My games" (AGENTS.md): it is kept in this
 * browser, so it is listed from this browser, on the Pass and play tab beside
 * the other tables' games. Only while it is not finished.
 */
export function PachisiCard() {
  const say = usePageTranslations();
  const PACHISI_COPY = pachisiWords(say.locale);
  const PARTY_COPY = partyScreenWords(say.locale);
  const [game] = useKeptPachisiGame();
  if (game === undefined || game === null || game.phase === "finished") return null;
  const variant = PARTY_KINDS.pachisi;
  return (
    <PartyTableCard thumb={variant} heading={PARTY_COPY.card} href={passAndPlayPath(variant)} resume={PARTY_COPY.resume} dataVariant={variant}>
      <GameName variant={variant} /> · {PACHISI_COPY.home4(pawnsHome(game, game.toPlay))} ·
      <MarbleChip player={game.toPlay} />
      {say("party.toPlay", { name: seatedName(game, game.toPlay, say) })}
    </PartyTableCard>
  );
}

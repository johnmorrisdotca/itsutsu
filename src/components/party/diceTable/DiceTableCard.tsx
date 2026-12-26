"use client";
import { countValues } from "@/lib/i18n/formats";
import { GameName } from "@/components/games/GameName";
import { PartyTableCard } from "@/components/party/PartyTableCard";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";

import { passAndPlayPath } from "@/lib/gomoku/slugs";
import type { DiceTableKind } from "@/lib/party/diceTable/diceTable.constants";
import { seatedName } from "@/lib/party/partyNames";

import { MarbleChip } from "../MarbleChip";
import { partyScreenWords } from "../partyWords";
import { DICE_TABLE_STORES } from "./diceTableStores";

/**
 * A DICE GAME, WAITING IN MY GAMES. "Anything a person plays is kept until it is
 * finished, and waits in My games" (AGENTS.md): it is kept in this browser, so it
 * is listed from this browser, on the Pass and play tab beside the other tables'.
 */
export function DiceTableCard({ kind }: { kind: DiceTableKind }) {
  const say = usePageTranslations();
  const PARTY_COPY = partyScreenWords(say.locale);
  const [game] = DICE_TABLE_STORES[kind].useKept();
  if (game === undefined || game === null || game.phase === "over") return null;
  return (
    <PartyTableCard thumb={kind} heading={PARTY_COPY.card} href={passAndPlayPath(kind)} resume={PARTY_COPY.resume} dataVariant={kind}>
      <GameName variant={kind} /> · {say("count.player", { ...countValues(say.locale, game.players.length) })} · <MarbleChip player={game.toPlay} />
      {say("party.toPlay", { name: seatedName(game, game.toPlay, say) })}
    </PartyTableCard>
  );
}

"use client";
import { countValues } from "@/lib/i18n/formats";
import { GameName } from "@/components/games/GameName";
import { PartyTableCard } from "@/components/party/PartyTableCard";

import { passAndPlayPath } from "@/lib/gomoku/slugs";
import { PARTY_KINDS } from "@/lib/party/party.constants";
import { TENKA_PHASES, TENKA_WORLD_ROUNDS } from "@/lib/party/tenka/tenka.constants";

import { MarbleChip } from "../MarbleChip";
import { useKeptTenkaGame } from "./tenkaStore";
import { partyScreenWords } from "@/components/party/partyWords";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { tenkaRoundLine } from "./tenkaWords";
import { partyPlayerName } from "@/lib/party/partyNames";

/**
 * A GAME OF TENKA, WAITING IN MY GAMES. "Anything a person plays is kept
 * until it is finished, and waits in My games" (AGENTS.md): it is kept in
 * this browser, so it is listed from this browser, on the Pass and play tab
 * beside the other tables' games — a row like theirs. Only while it is going;
 * a finished one has nothing left to come back to.
 */
export function TenkaCard() {
  const say = usePageTranslations();
  const PARTY_COPY = partyScreenWords(say.locale);
  const [game] = useKeptTenkaGame();
  if (game === undefined || game === null || game.phase === TENKA_PHASES.over) return null;
  const variant = PARTY_KINDS.tenka;
  return (
    <PartyTableCard thumb={variant} heading={PARTY_COPY.card} href={passAndPlayPath(variant)} resume={PARTY_COPY.resume} dataVariant={variant}>
      <GameName variant={variant} /> · {say("count.player", { ...countValues(say.locale, game.players.length) })} · {tenkaRoundLine(say, game.round, game.rounds, TENKA_WORLD_ROUNDS)} ·
      <MarbleChip player={game.toPlay} />
      {say("party.toPlay", { name: partyPlayerName(game, game.toPlay, say) })}
    </PartyTableCard>
  );
}

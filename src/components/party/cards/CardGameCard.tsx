"use client";
import { countValues } from "@/lib/i18n/formats";
import { GameName } from "@/components/games/GameName";
import { PartyTableCard } from "@/components/party/PartyTableCard";

import type { CardGameKind } from "@/lib/cardGames/cardGames.constants";
import { passAndPlayPath } from "@/lib/gomoku/slugs";

import { MarbleChip } from "../MarbleChip";
import { CARD_ADAPTERS, seatName } from "./cardAdapters";
import { CARD_TABLE_STORES } from "./cardTableStores";
import { cardTableWords, partyScreenWords } from "@/components/party/partyWords";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";

/**
 * A CARD GAME, WAITING IN MY GAMES. "Anything a person plays is kept until it
 * is finished, and waits in My games" (AGENTS.md): it is kept in this browser,
 * so it is listed from this browser, on the Pass and play tab beside the other
 * tables' games — a row like theirs. Only while it is going.
 */
export function CardGameCard({ kind }: { kind: CardGameKind }) {
  const say = usePageTranslations();
  const CARD_TABLE_COPY = cardTableWords(say.locale);
  const PARTY_COPY = partyScreenWords(say.locale);
  const [game] = CARD_TABLE_STORES[kind].useKept();
  if (game === undefined || game === null) return null;
  const rules = CARD_ADAPTERS[kind].rules;
  if (rules.over(game)) return null;
  const { players, computers } = rules.seats(game);
  const toPlay = rules.toPlay(game);
  return (
    <PartyTableCard thumb={kind} heading={CARD_TABLE_COPY.card} href={passAndPlayPath(kind)} resume={PARTY_COPY.resume} dataVariant={kind}>
      <GameName variant={kind} /> · {say("count.player", { ...countValues(say.locale, players.length) })}
      {toPlay === null ? null : (
        <>
          {" "}
          · <MarbleChip player={toPlay} />
          {say("party.toPlay", { name: seatName(players, computers, toPlay, say) })}
        </>
      )}
    </PartyTableCard>
  );
}

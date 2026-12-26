"use client";
import type { Say } from "@/lib/i18n/messages.types";
import type { CardGameKind } from "@/lib/cardGames/cardGames.constants";

import { seatedName } from "@/lib/party/partyNames";

import type { CardAdapter } from "./cardTable.types";
import { BIG_TWO_ADAPTER, PRESIDENT_ADAPTER } from "./climbAdapters";
import { CRAZY_EIGHTS_ADAPTER } from "./crazyEightsAdapter";
import { CRIBBAGE_ADAPTER } from "./cribbageAdapter";
import { EUCHRE_ADAPTER } from "./euchreAdapter";
import { OH_HELL_ADAPTER } from "./ohHellAdapter";
import { GIN_RUMMY_ADAPTER } from "./ginRummyAdapter";
import { GO_FISH_ADAPTER } from "./goFishAdapter";
import { HEARTS_ADAPTER } from "./heartsAdapter";
import { SPADES_ADAPTER } from "./spadesAdapter";
import { STACK_UP_ADAPTER } from "./stackUpAdapter";
import { WAR_ADAPTER } from "./warAdapter";

/**
 * EACH CARD GAME'S WAY OF BEING PLAYED AT THE TABLE, by kind. The table
 * (`CardPlay`) is one component for every one; what differs is here. Held as
 * unknown games and moves, because the table never looks inside either: it
 * hands them back to the game's own adapter and rules.
 */
export const CARD_ADAPTERS: Record<CardGameKind, CardAdapter<unknown, unknown>> = {
  hearts: HEARTS_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  bigTwo: BIG_TWO_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  president: PRESIDENT_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  goFish: GO_FISH_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  crazyEights: CRAZY_EIGHTS_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  spades: SPADES_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  ginRummy: GIN_RUMMY_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  euchre: EUCHRE_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  cribbage: CRIBBAGE_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  ohHell: OH_HELL_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  war: WAR_ADAPTER as unknown as CardAdapter<unknown, unknown>,
  stackUp: STACK_UP_ADAPTER as unknown as CardAdapter<unknown, unknown>,
};

/** A seat's name as the table says it: the one typed, or "Computer 3" or "Player 2", or コンピュータ3 and 対局者2. */
export function seatName(players: readonly string[], computers: readonly boolean[], seat: number, say: Say): string {
  return seatedName({ players, computers }, seat, say);
}

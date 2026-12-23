import type { Refusal, Ticket } from "@johnmorrisdotca/sumilabu-client";
import { describe, expect, it } from "vitest";

import { KEY_MAX } from "../backlog/backlog.constants";
import { keyFromTitle, neighbourKey } from "../backlog/backlogKey";

import { itemFromTicket, refusalWords } from "./boardTickets";

const ticket = (over: Partial<Ticket> = {}): Ticket =>
  ({
    id: "cmf1",
    projectKey: "itsutsu-dev",
    key: "its-xp-history",
    title: "Show a player's XP history",
    detail: null,
    area: null,
    kind: "feature",
    status: "open",
    priority: null,
    effort: null,
    askedBy: null,
    claimedBy: null,
    claimedAt: null,
    heldNow: false,
    releasedIn: null,
    releasedEntry: null,
    releasedAt: null,
    createdAt: "2026-09-14T10:00:00.000Z",
    movedAt: "2026-09-14T10:00:00.000Z",
    ...over,
  }) as Ticket;

const refusal = (over: Partial<Refusal>): Refusal => ({ ok: false, reason: "invalid", problems: ["Said by the board."], heldBy: null, ticket: null, ...over });

describe("the board's rows in Itsutsu's words", () => {
  it("reads nulls as the empty strings a BacklogItem carries, and a keyless ticket by its id", () => {
    expect(itemFromTicket(ticket())).toMatchObject({ key: "its-xp-history", detail: "", askedBy: "", status: "open", kind: "feature" });
    expect(itemFromTicket(ticket({ key: null })).key).toBe("cmf1");
  });

  it("reads a word the contract does not have as open, a feature and ungraded", () => {
    const odd = { status: "shipped", kind: "bug", priority: "urgent", effort: "huge" } as unknown as Partial<Ticket>;
    expect(itemFromTicket(ticket(odd))).toMatchObject({ status: "open", kind: "feature", priority: null, effort: null });
  });

  it("makes keys Sumilabu accepts, and a numbered neighbour inside the cap", () => {
    expect(keyFromTitle("Show a player's XP history!")).toBe("show-a-player-s-xp-history");
    expect(neighbourKey("its-xp-history", 2)).toBe("its-xp-history-2");
    const long = neighbourKey("k".repeat(KEY_MAX), 12);
    expect(long).toHaveLength(KEY_MAX);
    expect(long).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("says a refusal in words a person can act on", () => {
    expect(refusalWords(refusal({ reason: "missing" }))).toBe("No such row on the board.");
    expect(refusalWords(refusal({ reason: "held", heldBy: "its-builder" }))).toBe("Held by its-builder. Ask them to release it.");
    expect(refusalWords(refusal({ reason: "illegal", ticket: ticket({ status: "dropped" }) as Refusal["ticket"] }))).toMatch(/dropped now/);
    expect(refusalWords(refusal({ reason: "illegal" }))).toMatch(/somewhere else now/);
    expect(refusalWords(refusal({ reason: "done" }))).toMatch(/words it shipped under/);
    expect(refusalWords(refusal({}))).toBe("Said by the board.");
  });
});

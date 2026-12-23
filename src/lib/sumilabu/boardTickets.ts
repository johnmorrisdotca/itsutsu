import type { Refusal, Ticket } from "@johnmorrisdotca/sumilabu-client";

import { BACKLOG_EFFORTS, BACKLOG_KINDS, BACKLOG_PRIORITIES, BACKLOG_STATUSES } from "../backlog/backlog.constants.ts";
import type { BacklogItem } from "../backlog/backlog.types.ts";

/**
 * A board ticket and a board refusal in Itsutsu's words, for the /backlog page
 * and `release:take`. Plain imports that name their files, because Node runs
 * `release:take` by stripping types.
 */

function wordIn<T extends string>(values: Record<string, T>, value: unknown): T | null {
  return typeof value === "string" && (Object.values(values) as string[]).includes(value) ? (value as T) : null;
}

/**
 * A board ticket as the `BacklogItem` every page and script here already
 * reads. A ticket filed with no key is cited by its id. A word the contract
 * does not have reads the way `statusFrom` always read one: open, a feature,
 * ungraded — a row nobody can account for is a row somebody should look at,
 * not one to hide.
 */
export function itemFromTicket(view: Ticket): BacklogItem {
  return {
    id: view.id,
    key: view.key ?? view.id,
    title: view.title,
    detail: view.detail ?? "",
    kind: wordIn(BACKLOG_KINDS, view.kind) ?? BACKLOG_KINDS.feature,
    status: wordIn(BACKLOG_STATUSES, view.status) ?? BACKLOG_STATUSES.open,
    priority: wordIn(BACKLOG_PRIORITIES, view.priority),
    effort: wordIn(BACKLOG_EFFORTS, view.effort),
    askedBy: view.askedBy ?? "",
    claimedBy: view.claimedBy,
    claimedAt: view.claimedAt,
    createdAt: view.createdAt,
    movedAt: view.movedAt,
    releasedIn: view.releasedIn,
    releasedAt: view.releasedAt,
  };
}

/** A refused write, in words a person can act on. */
export function refusalWords({ reason, problems, heldBy, ticket }: Refusal): string {
  if (reason === "missing") return "No such row on the board.";
  if (reason === "held") return `Held by ${heldBy ?? ticket?.claimedBy ?? "somebody"}. Ask them to release it.`;
  if (reason === "illegal") {
    const where = ticket === null ? "somewhere else now" : `${ticket.status} now`;
    return `It is ${where}, and that is not a move the board makes from there.`;
  }
  if (reason === "done") return "A done row keeps the words it shipped under. File a new row that cites it.";
  return problems.join(" ");
}

import "server-only";

import { createBoard, type TicketChange, type TicketMoveTarget } from "@johnmorrisdotca/sumilabu-client";

import { itemFromTicket, refusalWords } from "@/lib/sumilabu/boardTickets";
import { sumilabuTarget } from "@/lib/sumilabu/sumilabuProject";

import { changeProblems, draftProblems, moveProblems, normalizeDraft } from "./backlog";
import { BACKLOG_STATUSES, BOARD_SCOPES } from "./backlog.constants";
import { neighbourKey } from "./backlogKey";
import type { BacklogChange, BacklogDraft, BoardActionOutcome, BoardRead, BoardScope } from "./backlog.types";
import { boardQuery } from "./boardScope";

/**
 * The half of the board that talks to where it is kept, which is Sumilabu.
 *
 * The page's reads and its two writes come through here; `pnpm task` and
 * `release:take` ask the same board for themselves. The rules asked here are the
 * pure ones in `backlog.ts`, asked before a call so the operator hears a
 * refusal in the board's own words without a round trip, and Sumilabu asks its
 * own again — the service is the lock, this is the courtesy.
 *
 * Which project is `sumilabuTarget("board")`'s decision: the live one on the
 * deployed site, itsutsu-dev everywhere else.
 *
 * NOTHING HERE ANSWERS "EMPTY" FOR "UNREADABLE". A read that fails is a
 * `BoardRead` that says so, and the page draws an alert; a write that fails
 * is a sentence beside the control. The `BacklogItem` table this file used to
 * write is still in the schema and read by nothing.
 */

function why(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** How many numbered neighbours a taken key is tried with before an add gives up. */
const KEY_ATTEMPTS = 99;

/** What arrived from a browser, as text: a Server Function's arguments are whatever was sent. */
function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * One scope of the board, or why it could not be read.
 *
 * The unfinished rows unless a view asks for more: the page read every row
 * Sumilabu held on every load — 767 KB and about 8 ms of Sumilabu's CPU on the
 * live board at four hundred tickets — to show the forty that still want
 * something. Done rows, dropped rows and everything are read only for the view
 * that shows them (`boardScope.ts`). The answer says which scope it is, so a
 * page never counts rows it did not read.
 */
export async function readBoard(scope: BoardScope = BOARD_SCOPES.unfinished): Promise<BoardRead> {
  try {
    const target = sumilabuTarget("board");
    const board = createBoard({ project: target.projectKey, token: target.token, url: target.url });
    const { unfinished, statuses } = boardQuery(scope);
    return { ok: true, scope, items: (await board.list({ unfinished, status: statuses })).map(itemFromTicket) };
  } catch (error) {
    console.error(`The board could not be read: ${why(error)}`);
    return { ok: false, problem: why(error) };
  }
}

/** Files a request, refusing anything the board's own rules call unusable before asking Sumilabu. */
export async function addItem(input: BacklogDraft, actor: string): Promise<BoardActionOutcome> {
  const draft: BacklogDraft = { title: text(input.title), detail: text(input.detail), kind: input.kind, askedBy: text(input.askedBy) };
  const problems = draftProblems(draft);
  if (problems.length > 0) return { ok: false, problem: problems[0]! };
  try {
    const target = sumilabuTarget("board");
    const board = createBoard({ project: target.projectKey, token: target.token, url: target.url });
    const { key, title, detail, kind, askedBy } = normalizeDraft(draft);
    // Two people can ask for the same thing on the same day, so a taken key gets a numbered neighbour.
    for (let attempt = 1; attempt <= KEY_ATTEMPTS; attempt += 1) {
      const added = await board.create(
        { key: attempt === 1 ? key : neighbourKey(key, attempt), title, detail: detail || null, kind, askedBy: askedBy || null },
        actor,
      );
      if (added.ok) return { ok: true };
      if (added.reason !== "keyTaken") return { ok: false, problem: refusalWords(added) };
    }
    return { ok: false, problem: `Every key from ${key} to ${neighbourKey(key, KEY_ATTEMPTS)} is taken.` };
  } catch (error) {
    console.error(`A request could not be filed: ${why(error)}`);
    return { ok: false, problem: `The board could not be reached: ${why(error)}` };
  }
}

/**
 * A move, a revision of the title or detail, or a grade, as one PATCH.
 *
 * The row is read first, so a move its current status does not allow is
 * refused in `moveProblems`' words. Two things are refused outright: `done`,
 * which only the release tool writes, and a change to a row's kind or who
 * asked, which Sumilabu's board keeps as the row was filed.
 */
export async function changeItem(id: string, change: BacklogChange, actor: string): Promise<BoardActionOutcome> {
  if (text(id) === "") return { ok: false, problem: "Which row?" };
  const nothing = changeProblems(change);
  if (nothing.length > 0) return { ok: false, problem: nothing[0]! };
  if (change.status === BACKLOG_STATUSES.done) return { ok: false, problem: "Only the release tool may mark a row done." };
  if (change.kind !== undefined || change.askedBy !== undefined) {
    return { ok: false, problem: "The board revises a row's title and detail; its kind and who asked stay as it was filed." };
  }
  try {
    const target = sumilabuTarget("board");
    const board = createBoard({ project: target.projectKey, token: target.token, url: target.url });
    const ticket = await board.get(id);
    if (ticket === null) return { ok: false, problem: "No such row on the board." };
    const item = itemFromTicket(ticket);
    const refused = change.status === undefined ? [] : moveProblems(item.status, change.status);
    if (refused.length > 0) return { ok: false, problem: refused[0]! };

    const body: TicketChange = {
      ...(change.status === undefined ? {} : { status: change.status as TicketMoveTarget }),
      ...(change.title === undefined ? {} : { title: text(change.title) }),
      ...(change.detail === undefined ? {} : { detail: text(change.detail) }),
      ...(change.priority === undefined ? {} : { priority: change.priority }),
      ...(change.effort === undefined ? {} : { effort: change.effort }),
    };
    const changed = await board.update(id, body, actor);
    return changed.ok ? { ok: true } : { ok: false, problem: refusalWords(changed) };
  } catch (error) {
    console.error(`A row could not be changed: ${why(error)}`);
    return { ok: false, problem: `The board could not be reached: ${why(error)}` };
  }
}

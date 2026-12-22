import { NextResponse } from "next/server";
import { reliefAllowed } from "@/lib/suiteServer";
import { english } from "./refusal";

/**
 * Request rate limiting, in the shape UmaKuma uses.
 *
 * The store is an in-process Map, which means each serverless instance counts
 * its own traffic and a burst spread across instances gets a proportionally
 * higher allowance. That is a real limitation and a deliberate trade: it needs
 * no Redis, no network call on the hot path, and it still turns "anyone can
 * write to the database as fast as they can loop" into a bounded nuisance.
 * Move it to a shared store if the limits ever need to be exact.
 */
type RateLimitConfig = {
  windowMs: number;
  maxRequests: number;
  /**
   * A limit that exists to stop an attack rather than to bound a cost, and so
   * is never relieved outside production. See `RELIEF`.
   */
  strict?: boolean;
};

/**
 * How much more room the cost limits get, where an environment asks for it.
 *
 * The end-to-end suite drives the whole site from one address, sequentially,
 * and creates a game in most of its three hundred tests — so it trips a limit
 * meant for one household and fails a dozen of them with 429s that say
 * nothing about the code. Three sessions have now lost time triaging those.
 *
 * Asked for rather than assumed. An earlier version of this relieved every
 * environment that was not production, which changed the numbers under six
 * tests that had every right to expect the ones written down; a limiter whose
 * behaviour depends on something nobody set is a limiter nobody can reason
 * about. `RATE_LIMIT_RELIEF` is set in .env, for the dev server the suite
 * drives, and nowhere else.
 *
 * Two things it can never do. It is ignored outright in production, so a
 * variable that escaped into the deployment would do nothing. And it never
 * touches a `strict` limit — the ones that exist to stop somebody guessing
 * rather than to bound a cost — because a suite that cannot exhaust the
 * guessing path cannot prove it closes, and gate.spec.ts proves exactly that
 * by guessing eight codes and expecting to be stopped at five.
 */
function allowanceFor(config: RateLimitConfig): number {
  if (config.strict === true) return config.maxRequests;
  // Never on the live site; outside production, or on the suite's own production build (`suiteServer.ts`).
  if (!reliefAllowed()) return config.maxRequests;

  const relief = Number(process.env.RATE_LIMIT_RELIEF ?? "1");
  if (!Number.isFinite(relief) || relief < 1) return config.maxRequests;
  return config.maxRequests * Math.floor(relief);
}

type RateLimitRecord = {
  count: number;
  resetTime: number;
};

const rateLimitStore = new Map<string, RateLimitRecord>();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupStaleEntries(now: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, record] of rateLimitStore.entries()) {
    if (now >= record.resetTime) rateLimitStore.delete(key);
  }
}

/** The caller's address, as far as the proxy in front of us reports it. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
};

export function checkRateLimit(
  key: string,
  config: RateLimitConfig = { windowMs: 60_000, maxRequests: 120 },
): RateLimitResult {
  const now = Date.now();
  cleanupStaleEntries(now);

  // The number actually enforced here, which outside production is more
  // generous than the number written down — see RELIEF.
  const allowance = allowanceFor(config);
  const existing = rateLimitStore.get(key);

  if (!existing || now >= existing.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + config.windowMs });
    return {
      allowed: true,
      limit: allowance,
      remaining: allowance - 1,
      resetSeconds: Math.ceil(config.windowMs / 1000),
    };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= allowance,
    limit: allowance,
    remaining: Math.max(0, allowance - existing.count),
    resetSeconds: Math.max(1, Math.ceil((existing.resetTime - now) / 1000)),
  };
}

export function applyRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult,
): NextResponse {
  response.headers.set("X-RateLimit-Limit", String(result.limit));
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  response.headers.set("X-RateLimit-Reset", String(result.resetSeconds));
  return response;
}

export function createRateLimitResponse(result: RateLimitResult): NextResponse {
  /* `error` stays the protocol's own words; `message` is the sentence, and `code` and `values` are what a page says in its own language (ENJA-13). */
  const values = { seconds: result.resetSeconds };
  const response = NextResponse.json(
    {
      error: english("err.tooMany"),
      message: english("err.rateLimited", values),
      code: "err.rateLimited",
      values,
    },
    { status: 429 },
  );
  response.headers.set("Retry-After", String(result.resetSeconds));
  return applyRateLimitHeaders(response, result);
}

/** Only for tests: forget every counter. */
export function resetRateLimits(): void {
  rateLimitStore.clear();
}

/**
 * The whole check, as one line at the top of a handler: the 429 to return, or
 * null to carry on.
 *
 * Every route that guards itself does the same three things — read the
 * caller's address, count them under a name of its own, answer 429 if they
 * are over — and three lines repeated across two dozen files is three lines
 * that can be got subtly wrong in one of them, or left out of the next one
 * somebody writes. Said once here.
 *
 * `scope` names the counter, so a member spending their allowance on one
 * route still has the others: `applause:1.2.3.4` and `resign:1.2.3.4` are
 * counted apart.
 */
export function overLimit(
  request: Request,
  scope: string,
  config: RateLimitConfig = RATE_LIMITS.write,
): NextResponse | null {
  const result = checkRateLimit(`${scope}:${getClientIp(request)}`, config);
  return result.allowed ? null : createRateLimitResponse(result);
}

/**
 * The limits, gathered so they can be read at a glance rather than hunted for
 * across route files. Writes are far tighter than reads because a write costs
 * a database row and a read does not.
 */
export const RATE_LIMITS = {
  /** Recording a finished game. */
  recordGame: { windowMs: 60_000, maxRequests: 20 },
  /** Handing in a solved puzzle: a cost limit, since each one is a ledger write. A 4×4 takes a minute. */
  puzzleSolved: { windowMs: 60_000, maxRequests: 12 },
  /** Handing in a won Houseki level or Daily: the server plays the game again, so it is a cost limit too. */
  housekiWin: { windowMs: 60_000, maxRequests: 12 },
  /** Keeping an unfinished puzzle: one write when it is paused or its page is left, never while it is being solved. */
  puzzleRun: { windowMs: 60_000, maxRequests: 20 },
  /** Filing a game played on one device: when it starts, ends or is put away, and when its page is left — never a write a move. */
  keptGame: { windowMs: 60_000, maxRequests: 30 },
  /** Starting a shared game. */
  createGame: { windowMs: 60_000, maxRequests: 30 },
  /** Playing a stone in a shared game — generous, it is the hot path. */
  playMove: { windowMs: 60_000, maxRequests: 120 },
  /** Redeeming an invite code. Deliberately mean: this is the guessing path. */
  redeemCode: { windowMs: 60_000, maxRequests: 5, strict: true },
  /** Signing in as the operator. Meaner still. */
  adminSignIn: { windowMs: 60_000, maxRequests: 5, strict: true },
  /**
   * Offering a member's four words to prove who they are — claiming a seat with
   * them, or signing in with them.
   *
   * THE GUESSING PATH, and it is what makes the phrase safe at all. Four words
   * from EFF's short list is about thirty-six bits: far past what anybody
   * guesses five times a minute, and nowhere near enough to survive an
   * unlimited attempt rate. `strict`, so the end-to-end suite's relief never
   * loosens it — a suite that cannot exhaust this path cannot prove it closes.
   */
  phraseEntry: { windowMs: 60_000, maxRequests: 5, strict: true },
  /**
   * Asking the picker for four more words.
   *
   * NOT A SECURITY LIMIT, and it must not be mistaken for one. Rerolling costs
   * nothing in strength — an attacker never learns which words were offered, or
   * how many times somebody looked, so the search space is the whole list
   * however long they took choosing. A child should be able to tap "show me
   * four more" until she recognises a word, which is the entire reason the short
   * list was safe to choose.
   *
   * So this bounds a COST and not an attack: each reroll is a serverless
   * invocation, and a stuck client in a loop is a bill. Two a second is faster
   * than anybody taps.
   */
  phraseDraw: { windowMs: 60_000, maxRequests: 120 },
  /**
   * A visitor asking for an invitation from /join. Three an hour from one
   * address: a person who mistyped their email twice still gets through, and a
   * script gets nowhere.
   *
   * NOT `strict`, because it bounds a COST — email, and the owner's inbox — rather
   * than a guess: nothing is learned by asking again. So it takes the suite's
   * relief like the other cost limits, and in production, where relief is
   * refused, it is three. The caps behind it in the mail counter
   * (`inviteRequestLimits`) are what hold across server instances and cannot be
   * relieved at all; this is the cheap first no.
   */
  inviteRequest: { windowMs: 60 * 60_000, maxRequests: 3 },
  /**
   * Writing to another member. Sixty an hour is a conversation at a brisk
   * pace; past it is somebody filling another person's inbox. A cost limit,
   * so the suite's relief applies.
   */
  directMessage: { windowMs: 60 * 60_000, maxRequests: 60 },
  /**
   * A player's end positions, which brings back up to a hundred and twenty
   * games with their moves in one answer — the heaviest read a member can ask
   * for, and only ever asked for by a press. Twenty a minute is somebody
   * trying every game and every outcome; past it is not a person. A cost
   * limit, so the suite's relief applies.
   */
  endings: { windowMs: 60_000, maxRequests: 20 },
  /**
   * "Report a problem": five from one address in ten minutes, the number
   * Sumilabu holds each reporter to. Every send is a function call of ours and
   * a call of Sumilabu's, and a person with five problems in ten minutes has
   * said what they needed to. A cost limit, so the suite's relief applies.
   */
  report: { windowMs: 600_000, maxRequests: 5 },
  /** Reads, including autocomplete on every keystroke. */
  read: { windowMs: 60_000, maxRequests: 240 },
  /**
   * The ordinary write: sitting down, resigning, applauding, changing a
   * setting, keeping a buddy. One a second sustained, which no person does
   * and no honest client needs, and which still turns a stuck loop into a
   * bounded nuisance rather than a bill.
   */
  write: { windowMs: 60_000, maxRequests: 60 },
  /**
   * A board asking whether the other side has moved: the one read a page
   * makes on a timer. One watching tab spends four of these a minute
   * (`POLL_MS`), twenty while the player it waits on is on the site
   * (`POLL_FAST_MS`), and none once hidden or idle, so the allowance is sixty
   * watching tabs from one address, or twelve hurrying ones — a household on
   * one connection, the burst of boards waking together, and the suite's
   * relief — and still a ceiling on a script.
   */
  pollGame: { windowMs: 60_000, maxRequests: 240 },
} as const satisfies Record<string, RateLimitConfig>;

import Link from "@/components/ui/Link";

import { BuddyButton } from "@/components/mine/BuddyButton";
import { messagesPath } from "@/lib/messages/messages.constants";
import { ChallengeButton } from "@/components/mine/ChallengeButton";
import { IgnoreButton } from "@/components/mine/IgnoreButton";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { shownName } from "@/lib/rating/shownName";

import { RowMore } from "./RowMore";

/**
 * What you can do about somebody, on the page about them.
 *
 * The directory has offered all three for a long time and the page a
 * directory row leads to offered none of them — so the way to challenge
 * somebody was to go back to the list you had just left, find them again, and
 * press the button there. The elder sites all put these on the profile
 * itself, and they were right to.
 *
 * The same three components the directory uses rather than three new ones, so
 * the words cannot drift apart: whatever a buddy is called, it is called that
 * in both places.
 *
 * Not everybody gets all three. A kept record is nobody with an account — Chibi
 * never signed in — so there is nobody to challenge or to hear from, and it is
 * offered the star alone. A computer player is offered a game and the star;
 * ignoring a program is not a thing anybody means. Every member can be kept as a
 * buddy — the owner, 2026-10-01: "ALL members should be addable" — where the star had
 * been for people only. And nobody is offered any of it about themselves.
 */
export async function PlayerActions({
  memberId,
  person,
  isBuddy,
  ignoring,
  isComputer,
  isYou,
  canAsk,
  reachable = true,
  compact = false,
  testId = "player-actions",
  name,
}: {
  /** Whose actions these are, for the ⋯ button's accessible name in a row. */
  name?: string;
  /** Their member id; undefined for a name with no member behind it. */
  memberId?: string;
  /**
   * A person with an account — `listable`: not a program, not a kept record.
   *
   * It was their ADDRESS being there, which said the same thing about programs
   * and kept records and something false about every member who came in with an
   * invite code: they have no address and are people like anybody else.
   */
  person: boolean;
  isBuddy: boolean;
  ignoring: boolean;
  isComputer: boolean;
  /** Decided by member id: the reader's own row, where there is nothing to offer. */
  isYou: boolean;
  /**
   * Whether the READER has an account to ask with — `Reader.hasAccount`.
   *
   * Every route behind these three buttons — the challenge, the buddy list, the
   * ignore list — keys on the reader's member id, so they are offered wherever
   * there is one, and nowhere a session has no member behind it.
   */
  canAsk: boolean;
  /**
   * False for a member under 13 whose own buddy list does not hold the reader:
   * no game is offered and no message box, and a line says why. The routes
   * refuse the same (`mayReachMember`, PRIV-03); this only stops offering what
   * would be refused.
   */
  reachable?: boolean;
  /**
   * For a row rather than a page heading.
   *
   * The same three components and the same rules — only the challenge is
   * worded shorter, because "Ask for a game 対局を申し込む" beside every line of
   * a ten-row list is the offer shouting over the record it is attached to.
   * Anything more than the wording would be a second version of this to keep
   * in step, which is what the component exists to prevent.
   */
  compact?: boolean;
  /**
   * A name of its own where these are not the page's own actions.
   *
   * The heading's offer and a row's offer are different objects in different
   * places, and a page carrying eleven of one name is a page nothing can point
   * at — a test asking for "the actions" got all eleven and could no longer
   * say which it meant.
   */
  testId?: string;
}) {
  if (isYou || !canAsk || memberId === undefined) return null;
  const say = await currentTranslations();
  const message = say.pair(say("players.message"), "手紙");
  const rowName = shownName(name ?? "");
  if (isComputer || !person) {
    // A program is offered a game; a kept record plays none. Either may be starred.
    const challenge = isComputer ? <ChallengeButton memberId={memberId} strong={!compact} /> : null;
    return compact ? (
      <div className="flex items-center justify-end gap-1" data-testid={testId}>
        {challenge}
        <RowMore memberId={memberId} name={rowName} isBuddy={isBuddy} ignoring={false} ignorable={false} />
      </div>
    ) : (
      <div className="flex flex-wrap items-center gap-2" data-testid={testId}>
        {challenge}
        <BuddyButton memberId={memberId} isBuddy={isBuddy} />
      </div>
    );
  }

  /*
   * IN A ROW, THE OFFER OF A GAME AND "⋯" FOR THE REST. Play, Buddy and Ignore at
   * the end of a standings row ran past the table's edge at 768 and 400 — see
   * `RowMore`. The page heading keeps all three in full, where there is room.
   */
  if (compact) {
    return (
      <div className="flex items-center justify-end gap-1" data-testid={testId}>
        {reachable ? <ChallengeButton memberId={memberId} /> : null}
        <RowMore memberId={memberId} name={rowName} isBuddy={isBuddy} ignoring={ignoring} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid={testId}>
      {/* A game is offered by member id, and so is everything beside it. */}
      {reachable ? <ChallengeButton memberId={memberId} strong /> : null}
      {!reachable ? (
        <span className="text-xs text-muted" data-testid="child-closed">
          {say("players.childClosed")}
        </span>
      ) : null}
      {/* Off the board: a conversation, the ignore list applied in full — see `messages.ts`. */}
      {!ignoring && reachable ? (
        <Link
          href={messagesPath(memberId)}
          className="inline-flex min-h-11 items-center rounded-lg border border-rule-strong/80 bg-ivory/80 px-3 py-1.5 text-sm font-medium text-ink hover:bg-rule/60 sm:min-h-0"
          data-testid="message-link"
        >
          {message.text}
          {message.kanji === null ? null : ` ${message.kanji}`}
        </Link>
      ) : null}
      <BuddyButton memberId={memberId} isBuddy={isBuddy} />
      <IgnoreButton memberId={memberId} ignoring={ignoring} />
    </div>
  );
}

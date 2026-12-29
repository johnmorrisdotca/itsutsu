import { translatorFor } from "@/lib/i18n/translations";
import "server-only";

import type { Locale } from "@/lib/i18n/i18n.types";
import { languageFrom } from "@/lib/i18n/languagePreference";
import { preferencesFrom } from "@/lib/preferences/preferences";
import { prisma } from "@/lib/prisma";
import { RECENCY_MINUTES } from "@/lib/social/presence";

import { gameBookOnce } from "./gameOverSummary";
import { gameEmailsOn } from "@/lib/site/gameEmails";

import { SITE_ORIGIN } from "./mail.constants";
import type { AddressBook, NoticeDeps, NoticeEvent, NoticeOutcome } from "./mail.types";
import { MAIL_KINDS, STOP_API_PATH, signStopToken, stopPagePath, type StopKind } from "./mailStop";
import { noticeMail } from "./noticeMail";
import { sendMail } from "./sendMail";

/**
 * THE ONE DOOR A GAME NOTICE CAN LEAVE BY, and it opens onto `sendMail`.
 *
 * This replaces `lib/notify/email.ts`, which was a second sender: it answered
 * "not sent" for everything, read an `EMAIL_PROVIDER` variable set nowhere,
 * and had a refusal vocabulary of its own. Nothing was wrong with what it did
 * — it did nothing — but it was the wrong SHAPE. Every notification ticket on
 * the board routes through here, and the smaller diff for each of them was
 * always to give this file a transport of its own, which is a second way out
 * of the site that the caps in `mailCounter.ts` never see. Resend then stops
 * the account at a hundred and the invitations people actually clicked for
 * stop with it.
 *
 * So there is no transport here and there never will be one:
 * `oneSender.coverage.test.ts` fails the build if a second module reaches for
 * `resendTransport` or posts to a provider itself.
 *
 * In order:
 *
 *   1. Are game emails switched on? The operator's switch on Admin's site
 *      panel (`gameEmailsOn`), off until turned on, off while this deployment
 *      cannot send email at all, and off when the setting cannot be read.
 *      Nothing is read and nothing is counted while it is off.
 *   2. Is there an address, and does this member want to hear? No row, no
 *      address, `emailNotify` off, this kind of email off (`mail.<kind>`, at
 *      its default until chosen), or its rule holding it back (a your-turn
 *      email to somebody on the site) is "no-address": nobody to write to now.
 *   3. Its way out (`mailStop.ts`): a signed link in the footer and the
 *      headers a mail program offers in its own menu. An email that cannot be
 *      given one does not go ("no-stop-link") — every email says how to stop
 *      getting it, or it is not sent.
 *   4. For a game that has finished, the game itself (`gameOverSummary.ts`):
 *      read only now, when an email is really going, so an ending nobody is
 *      told about costs nothing. Unreadable, it is left out and the email
 *      says what the event knows.
 *      The notice is written in the language the member saved (`AddressBook.languageOf`), English where they
 *      never chose one: the subject, the body and the footer are phrases (`noticeMail.ts`).
 *   5. `sendMail`, which is where the caps are. The member a notice is FOR is
 *      the member it is counted against, so the five-a-day limit protects the
 *      person receiving it rather than some notion of a system sender.
 */
export async function sendNotice(event: NoticeEvent, deps: NoticeDeps = {}): Promise<NoticeOutcome> {
  if (!(await (deps.switchedOn ?? gameEmailsOn)())) return { sent: false, refusal: "notices-off" };

  const to = await (deps.addresses ?? memberAddresses).addressOf(event.memberId, event.kind);
  if (to === null) return { sent: false, refusal: "no-address" };

  const token = await signStopToken(event.memberId, event.kind);
  if (token === null) return { sent: false, refusal: "no-stop-link" };

  const summary = event.kind === "game-over" ? await (deps.games ?? gameBookOnce()).gameOverOf(event.gameId) : null;
  // In the language the recipient saved on their account, English where they never chose one (ENJA-12).
  const locale = (await (deps.addresses ?? memberAddresses).languageOf?.(event.memberId)) ?? null;
  const mail = noticeMail(event, to, summary, `${SITE_ORIGIN}${stopPagePath(token)}`, translatorFor(locale ?? "en"));
  return sendMail({ ...mail, headers: stopHeaders(token) }, { memberId: event.memberId, notice: event.kind }, deps);
}

/**
 * The headers Gmail and Apple Mail read to offer their own "unsubscribe": the
 * address to post to, and that one post is enough (RFC 8058), so it takes one
 * click there and no page at all.
 */
export function stopHeaders(token: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${SITE_ORIGIN}${STOP_API_PATH}?token=${token}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/**
 * The address book: a member's own address, and only where they have not
 * asked to be left alone. A member who cannot be read is not written to —
 * silence is the safe answer when the question cannot be settled.
 */
export const memberAddresses: AddressBook = {
  async addressOf(memberId: string, kind: StopKind): Promise<string | null> {
    try {
      const member = await prisma.member.findUnique({
        where: { id: memberId },
        select: { email: true, emailNotify: true, preferences: true, lastSeenAt: true },
      });
      if (member === null || !member.emailNotify) return null;
      // This kind as chosen, or at its default where nobody has (`MAIL_KINDS`).
      if (preferencesFrom(member.preferences)[MAIL_KINDS[kind].preference] === "off") return null;
      // Its rule: a kind held back while the member is on the site, where they can see it for themselves.
      if (MAIL_KINDS[kind].notWhileHere && Date.now() - member.lastSeenAt.getTime() < RECENCY_MINUTES.now * 60_000) return null;
      return member.email;
    } catch (error) {
      console.error("[mail] a member's address could not be read", error);
      return null;
    }
  },

  /**
   * The language the member chose on their account (`languageFrom`, the one reading the site's pages use), or null
   * where they never chose one or it cannot be read: English then. Asked only once a notice is going to be sent, so
   * it costs one primary-key read for an email already worth sending. A language the site cannot read is never a
   * reason to send nothing.
   */
  async languageOf(memberId: string): Promise<Locale | null> {
    try {
      const member = await prisma.member.findUnique({ where: { id: memberId }, select: { preferences: true } });
      return member === null ? null : languageFrom(member.preferences);
    } catch (error) {
      console.error("[mail] a member's language could not be read", error);
      return null;
    }
  },
};

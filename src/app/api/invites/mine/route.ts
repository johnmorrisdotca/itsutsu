import { NextResponse } from "next/server";
import { z } from "zod";

import { badRequest, NO_STORE, readJson, refuse, serverError } from "@/lib/api/apiResponse";
import { RATE_LIMITS, overLimit } from "@/lib/api/rateLimit";
import { currentEmail, currentMemberRow } from "@/lib/auth/currentSession";
import { mintInviteCode } from "@/lib/invite/inviteStore";
import { inviteMail } from "@/lib/mail/inviteMail";
import { SITE_ORIGIN } from "@/lib/mail/mail.constants";
import { mailRefusalText } from "@/lib/mail/mailWords";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { sendMail } from "@/lib/mail/sendMail";
import { ageBandOf } from "@/lib/auth/ageBandStore";
import { mayEmailInvites } from "@/lib/social/childRules";

/** How long a friend has to use an invitation, and how many may. */
const INVITE_DAYS = 30;
const INVITE_USES = 1;

/**
 * Optionally, the friend's address, for the site to email the invitation to.
 * Used for that one email and then forgotten: it is not stored, not logged and
 * not echoed back.
 */
const inviteSchema = z.object({
  sendTo: z.string().trim().max(254).email().optional(),
});

/**
 * An invitation from a member to a friend: one code, one use, a month to
 * take it. The code is tied to the member who issued it, so the operator can
 * see who let whom in.
 *
 * ANY MEMBER, and a member who came in with an invite code is one — somebody
 * the owner let in can bring a friend the same way they were brought. `createdBy`
 * says who: the address where there is one, as it always has, and `member:<id>`
 * where there is not, which reads as what it is rather than passing an id off as
 * an address.
 *
 * WITH `sendTo`, the site emails it too — the first email the site sends, and
 * it is this one because it is the one a person asks for with a click, to one
 * address, with a link in it that is useless to anybody else. The code is made
 * either way, so when the email is refused (a cap, no key) the member is told
 * why and still has the link to send themselves.
 */
export async function POST(request: Request) {
  try {
    const tooMany = overLimit(request, "invite", RATE_LIMITS.createGame);
    if (tooMany !== null) return tooMany;

    const [row, email] = await Promise.all([currentMemberRow(), currentEmail()]);
    if (row === null) {
      return refuse(401, "err.invite.signIn", undefined, { headers: NO_STORE });
    }

    const body = await readJson(request);
    const parsed = inviteSchema.safeParse(body ?? {});
    if (!parsed.success) return badRequest("err.invite.notEmail");
    const sendTo = parsed.data.sendTo;
    // A member under 13 may hand a link over in person, but the site sends no email on their behalf (childRules.ts, PRIV-03).
    if (sendTo !== undefined && !mayEmailInvites((await ageBandOf(row.id)).band)) {
      return refuse(403, "err.invite.child", undefined, { reason: "child", headers: NO_STORE });
    }

    const invite = await mintInviteCode(email ?? `member:${row.id}`, {
      note: `from ${row.name || email || row.id}`,
      maxUses: INVITE_USES,
      expiresInDays: INVITE_DAYS,
    });
    if (sendTo === undefined) {
      return NextResponse.json({ code: invite.code }, { status: 201, headers: NO_STORE });
    }

    // The friend has no account to read a language from: the email is English, and the inviter's own language too
    // where it is another (`inviteMail.ts`).
    const say = await currentTranslations();
    const outcome = await sendMail(
      inviteMail({
        locale: say.locale,
        to: sendTo,
        // The name they go by here, never their address: this goes to somebody else.
        inviterName: row.name,
        joinUrl: `${SITE_ORIGIN}/join?code=${encodeURIComponent(invite.code)}`,
        days: INVITE_DAYS,
      }),
      { memberId: row.id },
    );
    return NextResponse.json(
      {
        code: invite.code,
        emailed: outcome.sent,
        notice: outcome.sent ? null : mailRefusalText(say, outcome.refusal),
      },
      { status: 201, headers: NO_STORE },
    );
  } catch (error) {
    console.error(error);
    return serverError("err.invite.createFailed");
  }
}

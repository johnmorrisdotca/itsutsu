import { NextResponse } from "next/server";
import { z } from "zod";

import { badRequest, readJson, refuse, serverError } from "@/lib/api/apiResponse";
import { RATE_LIMITS, overLimit } from "@/lib/api/rateLimit";
import { currentMemberId } from "@/lib/auth/currentSession";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { sendMessage } from "@/lib/messages/messages";
import { MESSAGE_REFUSALS, MESSAGE_TEXT_MAX } from "@/lib/messages/messages.constants";

const NO_STORE = { "Cache-Control": "no-store" };

const bodySchema = z.object({
  to: z.string().min(3).max(64),
  text: z.string().min(1).max(MESSAGE_TEXT_MAX * 2),
});

/**
 * Sends a message to another member. Signed in, by member id; the rules —
 * who may write to whom, the ignore list in full — are `sendMessage`'s.
 */
export async function POST(request: Request) {
  try {
    const tooMany = overLimit(request, "message", RATE_LIMITS.directMessage);
    if (tooMany !== null) return tooMany;
    const me = await currentMemberId();
    if (me === null) return refuse(401, "err.message.signIn", undefined, { headers: NO_STORE });

    const body = await readJson(request);
    if (body === undefined) return badRequest("err.badJson");
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return badRequest("err.message.shape");

    const sent = await sendMessage(me, parsed.data.to, parsed.data.text);
    if (!sent.ok) {
      const status = sent.reason === "no-such-member" ? 404 : sent.reason === "not-taking-messages" || sent.reason === "child-buddies-only" ? 403 : 422;
      return NextResponse.json({ error: (await currentTranslations())(MESSAGE_REFUSALS[sent.reason]), reason: sent.reason }, { status, headers: NO_STORE });
    }
    return NextResponse.json({ ok: true }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error(error);
    return serverError("err.sendFailed");
  }
}

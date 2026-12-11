import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { badRequest, NO_STORE, readJson, refuse, serverError } from "@/lib/api/apiResponse";
import { overLimit } from "@/lib/api/rateLimit";
import { currentMemberRow, currentSession } from "@/lib/auth/currentSession";
import { hasFreshGoogleSignIn } from "@/lib/auth/google";
import { clearGoogleCookies } from "@/lib/auth/googleCookies";
import { removalConfirmed } from "@/lib/auth/removeAccountRules";
import { removeMember } from "@/lib/auth/removeMember";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session";

const bodySchema = z.object({
  confirm: z.string().max(200),
  blankSeats: z.boolean(),
});

/**
 * A member removes their own account (PRIV-04): the name typed, the choice
 * about the name on old games, and for a Google account a sign-in within the
 * last few minutes. Then `removeMember`, and the session cookie goes with it,
 * so the next page is a stranger's. The games stay for the other players;
 * what goes is said on the Profile tab before the press and on the privacy
 * page.
 */
export async function POST(request: NextRequest) {
  try {
    const tooMany = overLimit(request, "write");
    if (tooMany !== null) return tooMany;

    const session = await currentSession();
    const row = await currentMemberRow();
    if (session === null || row === null) {
      return refuse(401, "err.remove.signIn", undefined, { headers: NO_STORE });
    }
    const body = bodySchema.safeParse(await readJson(request));
    if (!body.success) return badRequest("err.remove.shape");

    if (!removalConfirmed(body.data.confirm, row.name)) {
      return refuse(422, "err.remove.notConfirmed", undefined, { reason: "not-confirmed", headers: NO_STORE });
    }
    if (row.email && !(await hasFreshGoogleSignIn(row.email, request.headers))) {
      return refuse(409, "err.remove.signInAgain", undefined, { reason: "sign-in-again", headers: NO_STORE });
    }

    const removal = await removeMember(row.id, { blankSeats: body.data.blankSeats });
    const response = NextResponse.json({ removed: removal !== null }, { headers: NO_STORE });
    response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(0), maxAge: 0 });
    clearGoogleCookies(request, response);
    return response;
  } catch (error) {
    console.error(error);
    return serverError("err.remove.failed");
  }
}

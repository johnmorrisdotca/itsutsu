import { NextResponse } from "next/server";
import { z } from "zod";

import { ageBandGate, ageBandOf, recordAgeBand } from "@/lib/auth/ageBandStore";
import { asksWithheld, CHILD_PROFILE_REFUSAL, isChild } from "@/lib/social/childRules";
import { AGE_BAND_LIST, AGE_BAND_PROBLEMS, CONSENT_LIMITS } from "@/lib/social/ageBand.constants";

import { badRequest, NO_STORE, readJson, refuse, serverError } from "@/lib/api/apiResponse";
import { currentMemberId, currentSession } from "@/lib/auth/currentSession";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import { fetchProfile, renameMember, updateProfile, type ProfileUpdate } from "@/lib/auth/members";
import { AWAY_DAYS_A_YEAR, setAway } from "@/lib/social/vacation";
import { PLAYER_SESSION_DAYS, SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth/session";
import { PLAYER_NAME_MAX } from "@/lib/history/gameHistory.constants";
import { isKeepFinishedDays } from "@/lib/history/retention";
import { cleanDaysOff } from "@/lib/social/daysOff";
import { cleanAppearance } from "@/components/board/appearance";
import { cleanGameDefaults } from "@/components/game/gameDefaults";
import { overLimit } from "@/lib/api/rateLimit";
import { writePreferences } from "@/lib/preferences/memberPreferences";
import { acceptPreferences } from "@/lib/preferences/preferences";
import { awardNameSet, awardProfileXp } from "@/lib/xp/xpProfile";
import { zoneWrite } from "@/lib/auth/zoneGuess";
import { ZONE_SOURCE } from "@/lib/auth/zoneSource.constants";
import { issueCode } from "@/lib/api/refusal";
import { sendWelcome, welcomePending } from "@/lib/mail/sendWelcome";

const nameSchema = z.object({
  /*
   * THE AGE BAND, AND THE CONSENT THAT MAY HAVE TO COME WITH IT. A band is one
   * of AGE_BAND_LIST; under 13 is refused unless a parent's or guardian's
   * consent arrives in the same request or is already held (ageBandStore.ts),
   * so a row can never be under 13 without one. Consent without a band is a
   * mistake, and is refused as one.
   */
  ageBand: z.enum(AGE_BAND_LIST).optional(),
  consent: z
    .object({ name: z.string().max(CONSENT_LIMITS.name * 2), relationship: z.string().max(16), agreed: z.boolean() })
    .optional(),
  name: z
    .string()
    .trim()
    .min(2, "err.name.short")
    .max(PLAYER_NAME_MAX)
    .regex(/^[^\s<>\/\\]+(?: [^\s<>\/\\]+)*$/, "err.name.letters")
    .optional(),
  city: z.string().trim().max(60).optional(),
  country: z.string().trim().max(60).optional(),
  timeZone: z.string().trim().max(60).optional(),
  /**
   * Sent only by `DeviceTimeZone`, beside the zone its browser reports. A zone
   * without it is the member's own choice. See `zoneWrite` for what each records
   * and when a device is refused.
   */
  timeZoneFrom: z.literal(ZONE_SOURCE.device).optional(),
  bio: z.string().trim().max(500).optional(),
  showOnline: z.boolean().optional(),
  emailNotify: z.boolean().optional(),
  /** How long a finished game stays in their own list; only the offered windows. */
  keepFinishedDays: z
    .number()
    .int()
    .refine(isKeepFinishedDays, { message: "err.me.keepLength" })
    .optional(),
  /**
   * The days of the week they do not play. Cleaned rather than refused: an
   * unknown number is dropped, and all seven reads as none, because taking
   * every day off is a game that could never end rather than a preference.
   */
  daysOff: z.array(z.number().int()).max(7).optional(),
  /**
   * How they like a board dressed. Taken as anything and cleaned rather than
   * described twice: cleanAppearance already knows exactly which themes,
   * stone sets and grids exist, and a second list here would drift from it.
   */
  appearance: z.unknown().optional(),
  /** Where a new game starts for them. Cleaned here rather than described twice. */
  gameDefaults: z.unknown().optional(),
  /**
   * Standing choices kept in the registry (lib/preferences): how the players
   * page was last narrowed, and whatever comes next. Taken as anything and
   * checked there rather than described twice — but unlike the two columns
   * above, what the registry does not know is REFUSED, not dropped. A write
   * is somebody asking, and no is an answer they should hear.
   */
  preferences: z.unknown().optional(),
  /** ISO dates; both blank clears the range. */
  awayFrom: z.string().max(40).nullable().optional(),
  awayUntil: z.string().max(40).nullable().optional(),
});

/** A time zone the platform knows, or blank. Anything else is refused rather than stored. */
function knownTimeZone(zone: string): boolean {
  if (zone === "") return true;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Changes the signed-in member's display name and profile. The name is what
 * other players see and what the record is kept under, so it must be theirs
 * alone. The session cookie is minted again so the header shows the new name at
 * once.
 *
 * BY MEMBER ID, every write. It was by address, so a member who came in with an
 * invite code — no address — was told "No profile yet: sign in with Google
 * first" when they tried to choose the name the welcome asks them for.
 */
export async function PATCH(request: Request) {
  try {
    const tooMany = overLimit(request, "profile");
    if (tooMany !== null) return tooMany;

    const [me, mine] = await Promise.all([currentSession(), currentMemberId()]);
    if (me === null || mine === null) {
      return refuse(401, "err.signIn", undefined, { headers: NO_STORE });
    }

    const say = await currentTranslations();
    const body = await readJson(request);
    if (body === undefined) return badRequest("err.badJson");
    const parsed = nameSchema.safeParse(body);
    if (!parsed.success) return badRequest(issueCode(parsed.error.issues, "err.name.wontDo"));

    const member = await fetchProfile(mine);
    if (member === null) {
      return refuse(404, "err.me.noAccount", undefined, { headers: NO_STORE });
    }
    const { name, awayFrom, awayUntil, preferences, timeZoneFrom, ageBand, consent, ...rest } = parsed.data;
    if (consent !== undefined && ageBand === undefined) return NextResponse.json({ error: say(AGE_BAND_PROBLEMS.consentAlone) }, { status: 400 });
    if (ageBand !== undefined) {
      const decision = await ageBandGate(mine, ageBand, consent ?? null);
      if (!decision.ok) {
        return NextResponse.json({ error: say(decision.problem), needsParent: decision.needsParent }, { status: 422, headers: NO_STORE });
      }
      await recordAgeBand(mine, ageBand, decision.consent);
    }
    /*
     * Checked before anything is written, so a change the registry refuses
     * refuses the whole request, by name, with nothing else in the body
     * half-applied by the time it does.
     */
    const kept = preferences === undefined ? null : acceptPreferences(preferences);
    if (kept !== null && !kept.ok) return NextResponse.json({ error: kept.problem }, { status: 400 });
    // Cleaned once, here, so nothing unusable ever reaches the column.
    const { appearance, gameDefaults, daysOff, ...plain } = rest;
    const profile: ProfileUpdate = {
      ...plain,
      ...(daysOff === undefined ? {} : { daysOff: cleanDaysOff(daysOff) }),
      ...(appearance === undefined ? {} : { appearance: cleanAppearance(appearance) }),
      ...(gameDefaults === undefined ? {} : { gameDefaults: cleanGameDefaults(gameDefaults) }),
    };
    /*
     * A MEMBER UNDER 13 KEEPS NO CITY, COUNTRY OR BIO (childRules.ts, PRIV-03):
     * refused whole, before anything below is written. The band is the one this
     * request leaves, so setting under 13 and a city in one request is refused
     * too. An empty value is a clearing, and allowed.
     */
    const bandNow = ageBand ?? (await ageBandOf(mine)).band;
    if (isChild(bandNow) && asksWithheld(profile)) {
      return NextResponse.json({ error: say(CHILD_PROFILE_REFUSAL), reason: "child-withheld" }, { status: 422, headers: NO_STORE });
    }
    /*
     * The zone, and where it came from, both decided before anything is written:
     * a device writing over a zone the member chose is refused here, whole.
     */
    if (profile.timeZone !== undefined && !knownTimeZone(profile.timeZone)) return badRequest("err.me.timeZone");
    const zone = zoneWrite({ asked: profile.timeZone, from: timeZoneFrom, preferences: kept?.ok ? kept.patch : null, row: member });
    if (!zone.ok) return NextResponse.json({ error: zone.problem }, { status: zone.status, headers: NO_STORE });
    if (awayFrom !== undefined || awayUntil !== undefined) {
      const from = awayFrom ? new Date(awayFrom) : null;
      const until = awayUntil ? new Date(awayUntil) : null;
      if ((from !== null && Number.isNaN(from.getTime())) || (until !== null && Number.isNaN(until.getTime()))) return badRequest("err.me.notDates");
      const away = await setAway(mine, from, until);
      if (!away.ok) {
        return away.reason === "allowance"
          ? refuse(409, "err.me.awayAllowance", { days: AWAY_DAYS_A_YEAR, used: away.used }, { headers: NO_STORE })
          : refuse(409, "err.me.awayRange", undefined, { headers: NO_STORE });
      }
    }
    if (Object.keys(profile).length > 0) await updateProfile(mine, profile);
    /*
     * XP for a page that now says something about somebody, decided from the
     * values as they NOW STAND rather than from the patch: asking for a country
     * and sending an empty one is clearing it, not setting it. Only when the save
     * was about one of the two fields, so changing the wood your board is drawn
     * on — same row, same route — costs nothing at all. See `xpProfile.ts`, which
     * also says why this rides the route rather than `updateProfile`.
     */
    const touched = plain.country !== undefined || plain.bio !== undefined;
    const saved = { country: plain.country ?? member.country, bio: plain.bio ?? member.bio };
    await awardProfileXp({ memberId: mine, row: saved, touched });
    // Laid over what the row already holds — read once above, not again here.
    // The zone's source rides the same write as the registry change beside it.
    const remembered = { ...(kept?.ok ? kept.patch : {}), ...zone.patch };
    if (Object.keys(remembered).length > 0) await writePreferences(mine, member.preferences, remembered);

    let shown = member.name;
    const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
    if (name !== undefined) {
      const renamed = await renameMember(mine, name);
      if (renamed === null) {
        return refuse(409, "err.name.notFree", undefined, { headers: NO_STORE });
      }
      shown = renamed.name;
      // A name they chose, once ever. Only on the rename that was allowed: the
      // three refusals above return before this.
      await awardNameSet(renamed.id);
      if (welcomePending(member.preferences)) {
        await sendWelcome(mine).catch((error) => console.error("[mail] could not send the welcome", error));
      }
      const token = await signSession({ ...me, name: renamed.name });
      if (token !== null) response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(PLAYER_SESSION_DAYS));
    }
    return NextResponse.json({ ok: true, name: shown }, { headers: response.headers });
  } catch (error) {
    console.error(error);
    return serverError("err.name.failed");
  }
}

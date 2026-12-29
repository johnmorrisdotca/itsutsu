import "server-only";

import { fetchMyGames } from "@/lib/history/myGames";
import { languageFrom } from "@/lib/i18n/languagePreference";
import { preferencesFrom } from "@/lib/preferences/preferences";
import { prisma } from "@/lib/prisma";
import { gameEmailsOn } from "@/lib/site/gameEmails";
import { isChild } from "@/lib/social/childRules";

import { mailKindsFrom } from "./mailStop";
import { sendNotice } from "./sendNotice";

/** The invitation sets this marker. The preference registry never accepts it from a client. */
export function welcomePending(preferences: unknown): boolean {
  return typeof preferences === "object" && preferences !== null &&
    "welcomePending" in preferences && preferences.welcomePending === true;
}

/**
 * Take the welcome at the first successful name save, after the email choices.
 * Two saves can race. Only the one that removes the marker gets a row back.
 * Consume it even when mail is off or delivery fails. A later rename must
 * never send a second welcome.
 */
export async function sendWelcome(memberId: string): Promise<void> {
  const [member] = await prisma.$queryRaw<{
    email: string | null;
    emailNotify: boolean;
    preferences: unknown;
    ageBand: string;
  }[]>`
    UPDATE "Member" SET "preferences" = "preferences" - 'welcomePending'
    WHERE "id" = ${memberId} AND "preferences"->'welcomePending' = 'true'::jsonb
      AND "ageBand" IS NOT NULL AND "bannedAt" IS NULL
    RETURNING "email", "emailNotify", "preferences", "ageBand"`;
  if (!member?.email || !member.emailNotify || isChild(member.ageBand)) return;
  const choices = mailKindsFrom(preferencesFrom(member.preferences));
  if (!choices.welcome || !(await gameEmailsOn())) return;

  const { groups } = await fetchMyGames(new Map(), memberId);
  const waiting = [
    ...groups.offered,
    ...groups.yourMove,
    ...groups.unstarted.filter(({ seat, toPlay }) => seat === toPlay),
  ].map(({ game }) => ({ id: game.id, variant: game.variant }));
  await sendNotice({ kind: "welcome", memberId, choices, waiting }, {
    addresses: {
      addressOf: async () => member.email,
      languageOf: async () => languageFrom(member.preferences),
    },
  });
}

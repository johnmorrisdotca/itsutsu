import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/prisma";
import { sendMail } from "./sendMail";
import { sendWelcome } from "./sendWelcome";

vi.mock("@/lib/site/gameEmails", () => ({ gameEmailsOn: async () => true }));
vi.mock("@/lib/history/myGames", () => ({
  fetchMyGames: async () => ({ groups: { offered: [], yourMove: [], unstarted: [] } }),
}));
vi.mock("./sendMail", () => ({ sendMail: vi.fn() }));

describe.runIf(process.env.MAIL_WELCOME_DB === "1")("taking the welcome on a real database", () => {
  it("sends once for concurrent saves and keeps the other preferences", async () => {
    const host = new URL(process.env.DATABASE_URL ?? "postgresql://missing").hostname;
    if (host !== "localhost" && host !== "127.0.0.1") throw new Error("Use a private local database.");

    const id = randomUUID();
    vi.stubEnv("AUTH_SECRET", "a-test-secret-of-some-length");
    try {
      await prisma.member.create({
        data: { id, email: `${id}@example.test`, ageBand: "18_plus", preferences: { welcomePending: true, "mail.offer": "off" } },
      });
      await Promise.all([sendWelcome(id), sendWelcome(id)]);
      expect(sendMail).toHaveBeenCalledTimes(1);
      const row = await prisma.member.findUniqueOrThrow({ where: { id }, select: { preferences: true } });
      expect(row.preferences).toEqual({ "mail.offer": "off" });
    } finally {
      vi.unstubAllEnvs();
      await prisma.member.deleteMany({ where: { id } });
      await prisma.$disconnect();
    }
  });
});

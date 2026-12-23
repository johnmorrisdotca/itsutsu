import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Setting, checking and clearing a member's phrase.
 *
 * THE ONE THING THESE TESTS EXIST FOR is that gaining a credential is PURELY
 * ADDITIVE. The bug fixed in 0.132.0 orphaned five games and a rating because a
 * record was found by NAME and the person renamed herself; the half-migration
 * before it did the same thing. So the cases below do not only check that a
 * phrase can be set — they check that setting one writes TWO COLUMNS on ONE ROW
 * found BY ID, creates nothing, and touches nothing else. A passing "it works"
 * over a `create` would be the same fault a third time.
 */

type Row = {
  id: string;
  email: string | null;
  name: string;
  phraseHash: string | null;
  phraseSetAt: Date | null;
  bannedAt: Date | null;
  unclaimableBecause: string | null;
  botTier: string | null;
};

let rows: Row[] = [];
/** Every write the store made, so a test can say what it did and did not touch. */
let writes: { where: unknown; data: Record<string, unknown> }[] = [];

function member(overrides: Partial<Row> & { id: string; name: string }): Row {
  return {
    email: null,
    phraseHash: null,
    phraseSetAt: null,
    bannedAt: null,
    unclaimableBecause: null,
    botTier: null,
    ...overrides,
  };
}

const create = vi.fn(async () => {
  throw new Error("The store must never create a member.");
});

vi.mock("@/lib/prisma", () => ({
  prisma: {
    member: {
      create,
      findUnique: async ({ where }: { where: { id?: string; email?: string } }) =>
        rows.find((row) => (where.id !== undefined ? row.id === where.id : row.email === where.email)) ?? null,
      /*
       * Every row whose name folds to the asked one, capped as the store caps
       * it. A LIST rather than the first match, on purpose: a mock that could
       * only hand back one row could not show the store refusing two, which is
       * the case that matters most here. And `take` is honoured, because the
       * store asks for exactly two rows to learn a name means more than one
       * person — a mock that ignored it would pass over code that fetched the
       * lot. (Two sides of a merge each added this mock; this is the one copy.)
       */
      findMany: async ({ where, take }: { where: { name?: { equals?: string } }; take?: number }) => {
        const wanted = (where.name?.equals ?? "").trim().toLowerCase();
        const found = rows.filter((row) => row.name.trim().toLowerCase() === wanted);
        return take === undefined ? found : found.slice(0, take);
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        writes.push({ where, data });
        const row = rows.find((one) => one.id === where.id);
        if (row === undefined) throw new Error("No such member.");
        Object.assign(row, data);
        return row;
      },
    },
  },
}));

const { claimOrVerifyPhraseFor, clearPhrase, phraseStatus, setPhrase, verifyPhraseFor } = await import("./phraseStore");

/** Sakura: an account that already exists and has already played. */
const SAKURA = "h4n4k0jdxxxxxxxx";
const WORDS = ["acid", "zebra", "mango", "flock"];

beforeEach(() => {
  rows = [
    member({ id: SAKURA, name: "Sakura S.", email: null }),
    member({ id: "j0hnjdxxxxxxxxxx", name: "John", email: "john@spxis.com" }),
  ];
  writes = [];
  create.mockClear();
});

describe("setPhrase", () => {
  it("sets a phrase on an account that already exists", async () => {
    expect(await setPhrase(SAKURA, WORDS)).toEqual({ ok: true });
    expect(rows[0].phraseHash).not.toBeNull();
    expect(rows[0].phraseSetAt).toBeInstanceOf(Date);
  });

  it("finds the member BY ID, never by name or address", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(writes).toHaveLength(1);
    expect(writes[0].where).toEqual({ id: SAKURA });
  });

  it("writes the two phrase columns and nothing else", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(Object.keys(writes[0].data).sort()).toEqual(["phraseHash", "phraseSetAt"]);
  });

  it("never creates a member", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(create).not.toHaveBeenCalled();
  });

  it("leaves the id, the name and the address exactly as they were", async () => {
    const before = { ...rows[0] };
    await setPhrase(SAKURA, WORDS);
    expect(rows[0].id).toBe(before.id);
    expect(rows[0].name).toBe(before.name);
    expect(rows[0].email).toBe(before.email);
  });

  it("stores a hash and not the words", async () => {
    await setPhrase(SAKURA, WORDS);
    const stored = rows[0].phraseHash ?? "";
    for (const word of WORDS) expect(stored).not.toContain(word);
  });

  it("refuses words that are not a phrase, and writes nothing", async () => {
    expect(await setPhrase(SAKURA, ["acid", "zebra"])).toEqual({ ok: false, reason: "not-a-phrase" });
    expect(await setPhrase(SAKURA, ["acid", "zebra", "mango", "xyzzy"])).toEqual({
      ok: false,
      reason: "not-a-phrase",
    });
    expect(writes).toHaveLength(0);
  });

  it("refuses a member who is not there, rather than creating one", async () => {
    expect(await setPhrase("nobodyatallxxxxx", WORDS)).toEqual({ ok: false, reason: "no-member" });
    expect(create).not.toHaveBeenCalled();
    expect(writes).toHaveLength(0);
  });

  it("rerolls: setting a second phrase replaces the first and keeps the row", async () => {
    await setPhrase(SAKURA, WORDS);
    const first = rows[0].phraseHash;
    expect(await setPhrase(SAKURA, ["acorn", "brick", "cloud", "dress"])).toEqual({ ok: true });
    expect(rows[0].phraseHash).not.toBe(first);
    expect(rows[0].id).toBe(SAKURA);
    expect(await verifyPhraseFor("Sakura S.", WORDS)).toBeNull();
    expect(await verifyPhraseFor("Sakura S.", ["acorn", "brick", "cloud", "dress"])).toBe(SAKURA);
  });
});

describe("verifyPhraseFor", () => {
  it("names the member whose phrase it is", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await verifyPhraseFor("Sakura S.", WORDS)).toBe(SAKURA);
  });

  /*
   * The property the owner asked for, at the level that decides a seat: set in one
   * order, entered in another, and it is her.
   */
  it("accepts the same four words in any order", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await verifyPhraseFor("Sakura S.", ["flock", "mango", "zebra", "acid"])).toBe(SAKURA);
  });

  it("accepts the name however it was capitalised", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await verifyPhraseFor("sakura s.", WORDS)).toBe(SAKURA);
    expect(await verifyPhraseFor("  Sakura S.  ", WORDS)).toBe(SAKURA);
  });

  it("refuses the wrong words", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await verifyPhraseFor("Sakura S.", ["acid", "zebra", "mango", "acorn"])).toBeNull();
  });

  it("refuses a member who has not set a phrase", async () => {
    expect(await verifyPhraseFor("John", WORDS)).toBeNull();
  });

  it("refuses a name nobody here goes by", async () => {
    expect(await verifyPhraseFor("Nobody", WORDS)).toBeNull();
  });

  it("refuses a banned member, whatever they type", async () => {
    await setPhrase(SAKURA, WORDS);
    rows[0].bannedAt = new Date();
    expect(await verifyPhraseFor("Sakura S.", WORDS)).toBeNull();
  });

  it("refuses a row that may never be claimed by a login — a kept record or a seed", async () => {
    await setPhrase(SAKURA, WORDS);
    rows[0].unclaimableBecause = "kept-record";
    expect(await verifyPhraseFor("Sakura S.", WORDS)).toBeNull();
  });

  it("refuses a computer player", async () => {
    await setPhrase(SAKURA, WORDS);
    rows[0].botTier = "shodan";
    expect(await verifyPhraseFor("Sakura S.", WORDS)).toBeNull();
  });

  it("refuses a blank name without going near the database", async () => {
    expect(await verifyPhraseFor("", WORDS)).toBeNull();
    expect(await verifyPhraseFor("   ", WORDS)).toBeNull();
  });

  it("refuses words that are not a phrase at all", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await verifyPhraseFor("Sakura S.", ["acid"])).toBeNull();
    expect(await verifyPhraseFor("Sakura S.", [])).toBeNull();
  });

  /*
   * A DISPLAY NAME IS NOT UNIQUE, and these four are the whole reason the lookup
   * asks for two rows.
   *
   * `Member.name` has no unique constraint — only `email` has one — so two
   * people may both go by the same name, and the development database has
   * exactly that pair today. The old lookup was a `findFirst`, which answers
   * "which of these two?" with whichever row the database happened to hand back:
   * her own words would have signed her in as him about half the time.
   */
  describe("when two members share a name", () => {
    const ONE = "tw1nsjdxxxxxxxxx";
    const TWO = "tw1nsjdyyyyyyyyy";

    beforeEach(() => {
      rows.push(
        member({ id: ONE, name: "John Morris", email: "one@example.com" }),
        member({ id: TWO, name: "John Morris", email: "two@example.com" }),
      );
    });

    it("refuses both of them rather than picking one", async () => {
      await setPhrase(ONE, WORDS);
      expect(await verifyPhraseFor("John Morris", WORDS)).toBeNull();
    });

    /*
     * The impersonation itself, which is the case worth spelling out.
     *
     * Two people sharing a name may also share four words — a parent setting
     * both children up is likelier to reuse a memorable set than a stranger is
     * to guess one. Then a name and those words match BOTH rows, and the old
     * lookup handed back whichever it read first: the second one taps her own
     * words, they are correct, and she is signed in as the first. Refusing is
     * the only honest answer to "which of these two is you".
     */
    it("refuses even when the words are right for both of them", async () => {
      await setPhrase(ONE, WORDS);
      await setPhrase(TWO, WORDS);
      expect(await verifyPhraseFor("John Morris", WORDS)).toBeNull();
    });

    /* Refusing an ambiguous name must not have broken the unambiguous one. */
    it("still signs in a name only one member goes by", async () => {
      await setPhrase(SAKURA, WORDS);
      expect(await verifyPhraseFor("Sakura S.", WORDS)).toBe(SAKURA);
    });

    /*
     * The refusal is the same null as every other, so a caller cannot learn
     * from it that two people here share a name.
     */
    it("says no more than any other refusal does", async () => {
      await setPhrase(ONE, WORDS);
      expect(await verifyPhraseFor("John Morris", WORDS)).toBe(
        await verifyPhraseFor("Nobody At All", WORDS),
      );
    });
  });
});

describe("phraseStatus", () => {
  it("says a phrase is set and when, and never what it is", async () => {
    await setPhrase(SAKURA, WORDS);
    const status = await phraseStatus(SAKURA);
    expect(status).not.toBeNull();
    expect(status?.set).toBe(true);
    expect(status?.setAt).toBeInstanceOf(Date);
    expect(JSON.stringify(status)).not.toContain("scrypt");
    for (const word of WORDS) expect(JSON.stringify(status)).not.toContain(word);
  });

  it("says plainly when there is none", async () => {
    const status = await phraseStatus(SAKURA);
    expect(status?.set).toBe(false);
    expect(status?.setAt).toBeNull();
  });

  it("says whether the phrase could be removed — an account keeps one way in", async () => {
    await setPhrase(SAKURA, WORDS);
    // Sakura has no address, so her words are the only way in.
    expect((await phraseStatus(SAKURA))?.mayRemovePhrase).toBe(false);
    rows[0].email = "sakura@example.com";
    expect((await phraseStatus(SAKURA))?.mayRemovePhrase).toBe(true);
  });

  it("is null for a member who is not there, rather than a hopeful default", async () => {
    expect(await phraseStatus("nobodyatallxxxxx")).toBeNull();
  });
});

describe("clearPhrase", () => {
  it("refuses to remove the only way into an account", async () => {
    await setPhrase(SAKURA, WORDS);
    expect(await clearPhrase(SAKURA)).toEqual({ ok: false, reason: "last-credential" });
    expect(rows[0].phraseHash).not.toBeNull();
  });

  it("removes it when an address is still there", async () => {
    rows[0].email = "sakura@example.com";
    await setPhrase(SAKURA, WORDS);
    expect(await clearPhrase(SAKURA)).toEqual({ ok: true });
    expect(rows[0].phraseHash).toBeNull();
    expect(rows[0].phraseSetAt).toBeNull();
  });

  it("refuses when there is no phrase to remove", async () => {
    rows[0].email = "sakura@example.com";
    expect(await clearPhrase(SAKURA)).toEqual({ ok: false, reason: "last-credential" });
  });

  it("clears by id, and touches only the two columns", async () => {
    rows[0].email = "sakura@example.com";
    await setPhrase(SAKURA, WORDS);
    writes = [];
    await clearPhrase(SAKURA);
    expect(writes).toHaveLength(1);
    expect(writes[0].where).toEqual({ id: SAKURA });
    expect(Object.keys(writes[0].data).sort()).toEqual(["phraseHash", "phraseSetAt"]);
  });

  it("is null-safe about a member who is not there", async () => {
    expect(await clearPhrase("nobodyatallxxxxx")).toEqual({ ok: false, reason: "no-member" });
  });
});

describe("four words given at a seat", () => {
  /*
   * The half that was missing, and the whole point of the feature. The owner: "We
   * don't sign in. She is signed in. We are providing the words to be
   * associated with my account. That's the point." Verification alone could
   * only serve somebody who had already set words from a device signed in as
   * them — which is the one thing this exists to avoid needing.
   *
   * WHO IS TAPPED, NOT TYPED, so every case here claims by member id — the shape
   * the seat actually sends, off the list in `seatPick.ts`. The name shape is
   * exercised at the bottom, where what is being tested is its refusal.
   */
  it("binds the words to an account that has none, and says it did", async () => {
    rows = [member({ id: SAKURA, name: "Sakura S." })];

    const claim = await claimOrVerifyPhraseFor({ memberId: SAKURA }, WORDS);

    expect(claim.ok).toBe(true);
    if (!claim.ok) return;
    expect(claim.memberId).toBe(SAKURA);
    expect(claim.bound, "the screen has to be able to say these are your words now").toBe(true);
    expect(rows[0].phraseHash, "the words were not written").not.toBeNull();
  });

  it("hands back the name ON THE ROW, which is what the seat is stamped with", async () => {
    rows = [member({ id: SAKURA, name: "Sakura S." })];

    const claim = await claimOrVerifyPhraseFor({ memberId: SAKURA }, WORDS);

    expect(claim.ok).toBe(true);
    if (!claim.ok) return;
    // The rating is filed against the seat's name, so it must be the member's
    // own and not a spelling that arrived with the request.
    expect(claim.name).toBe("Sakura S.");
  });

  it("lets those same words back in afterwards, which is what makes them a login", async () => {
    rows = [member({ id: SAKURA, name: "Sakura S." })];
    await claimOrVerifyPhraseFor({ memberId: SAKURA }, WORDS);

    const again = await claimOrVerifyPhraseFor({ memberId: SAKURA }, WORDS);

    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.bound, "the second time is a sign-in, not a claim").toBe(false);
  });

  it("refuses different words once an account has some — first words win, and only once", async () => {
    rows = [member({ id: SAKURA, name: "Sakura S." })];
    await claimOrVerifyPhraseFor({ memberId: SAKURA }, WORDS);

    const other = await claimOrVerifyPhraseFor({ memberId: SAKURA }, ["stove", "punch", "vivid", "cargo"]);

    expect(other.ok, "an account with words is not up for grabs").toBe(false);
  });

  it("NEVER binds words to the operator, whose account is the one where low risk stops being true", async () => {
    process.env.ADMIN_EMAILS = "boss@example.test";
    rows = [member({ id: "operator1xxxxxxx", name: "The Operator", email: "boss@example.test" })];

    const claim = await claimOrVerifyPhraseFor({ memberId: "operator1xxxxxxx" }, WORDS);

    expect(claim.ok).toBe(false);
    expect(rows[0].phraseHash, "the operator's account took words from a seat").toBeNull();
  });

  /*
   * The rows `seatPick.ts` leaves off the list. Both halves are checked because
   * they are one rule read from two ends: a name that can never work must not be
   * offered, AND must be refused if it arrives anyway — a list is a screen, and a
   * screen is not a lock.
   */
  it("binds nothing to a banned member, a kept record, or a computer player", async () => {
    rows = [
      member({ id: "banned0xxxxxxxxx", name: "Gone", bannedAt: new Date() }),
      member({ id: "kept000xxxxxxxxx", name: "Kept", unclaimableBecause: "a record from elsewhere" }),
      member({ id: "program0xxxxxxxx", name: "Kyu", botTier: "kyu" }),
    ];

    for (const row of rows) {
      expect((await claimOrVerifyPhraseFor({ memberId: row.id }, WORDS)).ok, `${row.name} was claimable`).toBe(false);
    }
    for (const row of rows) expect(row.phraseHash).toBeNull();
  });

  it("says nothing different for a member id nobody here holds", async () => {
    rows = [member({ id: SAKURA, name: "Sakura S." })];

    expect((await claimOrVerifyPhraseFor({ memberId: "nobodyatallxxxxx" }, WORDS)).ok).toBe(false);
    expect((await claimOrVerifyPhraseFor({ memberId: "" }, WORDS)).ok).toBe(false);
  });

  /*
   * THE REASON THE SEAT PICKS BY ID AT ALL, and the case that cannot be got
   * right any other way. Display names here are not unique, are not indexed, and
   * — since a name is advice about how you appear to others rather than an
   * identifier — never will be. Two members called the same thing are two rows a
   * person chooses between; the id says which, and nothing has to guess.
   */
  describe("two members with the same name", () => {
    const OTHER = "j0hn2ndjdxxxxxxx";

    beforeEach(() => {
      rows = [
        member({ id: "j0hn1stjdxxxxxxx", name: "John Morris" }),
        member({ id: OTHER, name: "john morris" }),
      ];
    });

    it("reaches the one whose id was tapped, and binds words to that row alone", async () => {
      const claim = await claimOrVerifyPhraseFor({ memberId: OTHER }, WORDS);

      expect(claim.ok).toBe(true);
      if (!claim.ok) return;
      expect(claim.memberId).toBe(OTHER);
      expect(rows[1].phraseHash, "the tapped row got no words").not.toBeNull();
      expect(rows[0].phraseHash, "somebody else's account was written to").toBeNull();
    });

    it("REFUSES the name, rather than picking whichever row came back first", async () => {
      // Not a stopgap for a constraint that is coming: no constraint is coming,
      // and this is the only thing standing between an ambiguous name and an
      // authentication path guessing. It must not be removed as redundant.
      expect((await claimOrVerifyPhraseFor({ name: "John Morris" }, WORDS)).ok).toBe(false);
      expect(await verifyPhraseFor("John Morris", WORDS)).toBeNull();
      for (const row of rows) expect(row.phraseHash, "an ambiguous name bound words").toBeNull();
    });

    it("still answers a name that means exactly one person", async () => {
      rows = [member({ id: SAKURA, name: "Sakura S." })];

      const claim = await claimOrVerifyPhraseFor({ name: "sakura s." }, WORDS);

      expect(claim.ok, "an unambiguous name is still answerable").toBe(true);
    });
  });

  /*
   * AN AMBIGUOUS NAME MATTERS MORE HERE THAN IT DOES FOR A SIGN-IN, because this
   * does not only read the row it picks — it WRITES a password onto it, once and
   * for ever. `Member.name` has no unique constraint and the development database
   * holds two members of one name today.
   *
   * Get it wrong and there is no retry: the words become the other person's
   * password, the person they were meant for still has none and can never bind
   * any by this route again — their name now resolves to a row that HAS a phrase,
   * so their next attempt is checked against somebody else's hash — and nothing
   * anywhere says it happened.
   */
  describe("when two members share a name", () => {
    const ONE = "tw1nsjdxxxxxxxxx";
    const TWO = "tw1nsjdyyyyyyyyy";

    beforeEach(() => {
      rows = [
        member({ id: ONE, name: "John Morris", email: "one@example.com" }),
        member({ id: TWO, name: "John Morris", email: "two@example.com" }),
      ];
    });

    it("binds words to NEITHER of them", async () => {
      const claim = await claimOrVerifyPhraseFor({ name: "John Morris" }, WORDS);

      expect(claim.ok).toBe(false);
      expect(rows[0].phraseHash, "one of them took words meant for the other").toBeNull();
      expect(rows[1].phraseHash, "one of them took words meant for the other").toBeNull();
    });

    it("writes nothing at all, rather than writing and refusing", async () => {
      await claimOrVerifyPhraseFor({ name: "John Morris" }, WORDS);
      expect(writes).toHaveLength(0);
    });

    /* And refusing the ambiguous case has not stopped the ordinary one working. */
    it("still binds words for a name only one member goes by", async () => {
      rows.push(member({ id: SAKURA, name: "Sakura S." }));

      const claim = await claimOrVerifyPhraseFor({ name: "Sakura S." }, WORDS);

      expect(claim.ok).toBe(true);
      if (!claim.ok) return;
      expect(claim.memberId).toBe(SAKURA);
      expect(claim.bound).toBe(true);
    });
  });
});

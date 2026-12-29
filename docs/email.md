# Email at itsutsu.com

How the site receives and sends email, what it costs (nothing), and what the owner
has to do to switch sending on. Written 2026-09-15 for the board rows
`email-the-site-can-send-and-receive` and
`say-that-we-will-bring-your-record-over`.

## Receiving: already works, no code

Namecheap hosts the DNS and forwards itsutsu.com mail for free: the domain's
MX records are Namecheap's `eforward1`–`eforward5.registrar-servers.com`, and
its SPF record includes `spf.efwd.registrar-servers.com`.

- **hello@itsutsu.com** is the one public address. Namecheap forwards it to
  the owner's own mailbox. The About page names it as a `mailto:` link, open to
  signed-out readers.
- There is no inbound code: no webhook, no mailbox password, and nothing on the
  site reads mail.

## Sending: Resend's free plan, from noreply@itsutsu.com

Resend's **Free plan**, as read from resend.com/pricing on **2026-09-15**:
**3,000 emails a month, 100 a day, 3 domains, no card.** Anything beyond that
needs a paid Resend plan, and the site must never need one. Nothing on the site may cost
extra money.

So the site's own caps sit well under the plan (`src/lib/mail/mail.constants.ts`,
each with its reason beside it):

| Cap | Site | Resend Free | Why that number |
| --- | --- | --- | --- |
| Whole site, per UTC day | **50** | 100 | Half. The plan is per Resend *account*, which may send for another of the owner's domains. And if Resend's day doesn't start at midnight UTC, fifty on each side of its boundary still comes to a hundred. |
| Whole site, per UTC month | **1,000** | 3,000 | A third. Two of our months overlapping one of Resend's still stay under it, with room left for other domains. |
| One member, per UTC day | **5** | — | Nobody inviting friends by hand needs more, and one person must not use up everybody's day. |
| Invite requests, whole site, per UTC day | **5** | — | A form any visitor can reach is one a script can fill. Counted BEFORE the site's day, so a flood can take at most five of its fifty — and a hundred and fifty of its month. |
| Invite requests, per visitor address / per email typed, per UTC day | **2** / **1** | — | A household shares an address; the same email asking twice is one request. Both are stored only as keyed hashes. |

`sendMail.test.ts` fails the build if a cap goes over the plan, or if twice a
cap goes over it.

### How the caps are kept

- **In the database, not in memory.** A counter that resets on every
  serverless cold start isn't a cap. The table is `EmailSendCount`, one row per
  counter per period (`site:day:2026-09-15`, `site:month:2026-09`,
  `member:<id>:day:2026-09-15`), holding a key and a count and nothing else: no
  address, no name.
- **One atomic increment per counter.** Each send runs
  `INSERT … ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < cap RETURNING count`
  for each of the three counters, inside one transaction. It sends only when all
  three moved. Two sends at the last place can't both get it: the second waits
  on the row lock, then finds the counter full.
  `mailCounter.play.test.ts` proves that against a real Postgres.
- **Past a cap, nothing is sent.** The refusal is logged, and the person is told
  plainly the email wasn't sent today (or this month). They still get the
  invitation link to send themselves.
- **A transport error keeps its count.** Resend may have accepted the email,
  so an error can make the site stop sooner but never later.
- **Migration:** `prisma/migrations/20260915180000_email_send_counts`. It is
  additive: one new table, and no existing row or column touched. Before it
  reaches production it needs, as AGENTS.md says, a Neon branch, the touched rows saved,
  and the owner's word.

### What language an email is in (ENJA-12)

Email text lives in `messages/<language>/mail.json`. The review files in
`messages/review/<language>/mail.json` give a literal English translation.

- **A game notice** is written in the language the member saved on their account (`AddressBook.languageOf`, the
  same `languageFrom` the pages use), and in English where they never chose one. The subject, the body and the
  footer are all in it, and so is the page the footer's link opens: `/stop/<token>` reads the language of the member
  the link's token names, whoever is holding it.
- **An invitation to somebody with no account** has no saved language to read. It is English, and English first
  with the inviter's own language under it where the inviter reads another (the subject is both, joined with a
  slash). This is a decision for review: it is recorded in `docs/plans/en-ja-everywhere/ENJA-12-emails.md`.
- **What a person is told when an email was not sent** (`mailRefusalText`) is said in the language of the request.
- **The one email that stays English** is the request the operator receives when a visitor asks for an invite
  (`inviteRequestOperatorMail.ts`): it goes to one person, like Admin.
- `mailLanguages.coverage.test.ts` renders every email in both languages, from each side of each ending, and fails
  for a missing phrase or for English left in a Japanese render. Nothing there sends: the test builds strings.

### What sends, and what doesn't

- **Invitations.** A member's "Email an invitation" under
  *Me → People → Invite a friend*: one click sends one email to one address
  they typed, with a fresh one-use join link; the address isn't stored or
  logged. And a visitor's **"No invite? Ask for one"** on `/join` (0.249.0):
  one email to `hello@itsutsu.com` with Reply-To set to the visitor, so the owner
  answers by pressing Reply. It has its own caps (above), a hidden field and a
  signed three-second stamp that tell a script from a person without asking
  the person anything, and it is offered only while sign-up is invite-only.
  Nothing about a request is stored (`lib/mail/inviteRequest.ts`).
- **Member notices.** The game email switch starts off. With it on, members
  can choose emails for offers, finished games and turns. The first name save
  after joining by invitation can send one welcome email with the member's
  choices and waiting games. An offer email links to the board for either
  answer. For a fork it also links to the exact position in the earlier game.
  For a match it says how many games the answer covers. An offer is skipped
  for an hour after mail to the member. Turn
  reminders are off by default and limited to one an hour while away.
  Each notice has a signed stop link. Nothing sends on a timer, poll or batch.
- **One HTTP call per action:** a single `POST https://api.resend.com/emails`
  with a 10-second timeout and no retry. There is no SDK, no queue service, no
  webhook endpoint and no held connection.
- **It fails closed.** Outside production (development, tests, Vercel previews)
  nothing is sent, whatever is set. In production with no `RESEND_API_KEY`,
  nothing is sent, the reason is logged, and the invite panel doesn't offer the
  email form at all. Tests can only send through a fake transport they hand in.

## DNS records at Namecheap — what was actually added

**Resend changed its setup, and this section was rewritten on 2026-09-16 after
doing it for real.** It previously described an MX on `send`, two separate SPF
TXT records, and a long warning about switching Mail Settings to Custom MX and
possibly breaking the forwarding that delivers hello@itsutsu.com. Resend does
not issue those records any more, and following the old text would send somebody
hunting for an MX that should not exist and editing a root SPF record for no
reason. Keeping it would have been the dangerous kind of out of date.

Resend now hands over **CNAMEs**, which touch nothing at the root:

| # | Type | Host | Value | Notes |
| --- | --- | --- | --- | --- |
| 1 | TXT | `resend._domainkey` | `p=MIGfMA0GCSqGSIb3…` from Resend | DKIM: what makes the mail provably ours. |
| 2 | CNAME | `send` | `send.forge.rmta.net.` | Resend's return path. |
| 3 | CNAME | `rsend` | `rsend.forge.rmta.net.` | Resend's second return-path host. |
| 4 | TXT | `_dmarc` | `v=DMARC1; p=none;` | Watching only, to start. Tighten to `p=quarantine` once reports show only our own mail passing. |

Four records, and **that is the whole of it**.

### Receiving was never at risk, and that is the point of the change

The old hazard was that sending and receiving fought over one Namecheap
setting. They do not any more. Because every Resend record above is a CNAME on
its own host, **Mail Settings stays on Email Forwarding** and the root is
untouched. Verified against live DNS after the records went in:

- root `MX` — all five of `eforward1`–`eforward5.registrar-servers.com`, unchanged
- root `TXT` — `v=spf1 include:spf.efwd.registrar-servers.com ~all`, unchanged

So there is no second SPF record to collide with the first, no Custom MX to
switch to, and nothing to write down before saving. If a future Resend guide
asks for an MX on `send` again, re-read this section before believing it: the
thing to protect is the root, and the test is that a message to
hello@itsutsu.com still arrives.

In Resend's **Add domain** screen: leave the Custom Return-Path as `send`
(these records assume it), leave the Tracking Subdomain empty, and turn **click
tracking OFF**. The one thing this site sends is an invitation carrying a
one-use join link; rewriting that link to run through a tracking domain makes a
note from a friend look like spam, needs a fifth DNS record, and tells us
nothing we do not learn when the person joins.

## The owner's steps, in order

**Steps 1 to 3 were done on 2026-09-16.** The account is the existing `spxis`
one, which already sends for wazadb.com — so the Free plan's **3,000 a month and
100 a day are shared between the two sites**, which is exactly why this site's
own caps are half of them. Free allows three domains; itsutsu.com is the second.

1. ~~Create the Resend account~~ — done. The `spxis` account, the owner's address.
2. ~~Add the domain~~ — done. Region us-east-1, return path `send`, tracking
   subdomain empty, click tracking off.
3. ~~Add the DNS records~~ — done, and verified against live DNS: all four
   resolve, and the root MX and SPF are untouched, so forwarding is unharmed.
4. ~~Create an API key and put it in Vercel~~ — done 2026-09-16. Sending access
   only, `itsutsu.com` only, and in Vercel as `RESEND_API_KEY` on **Production**
   alone, stored as a **Secret** so the value cannot be read back.

   **It is deliberately NOT in any `.env`.** It was put in the local one for a
   few minutes and taken out again, and the reason is worth keeping: the site
   fails closed outside production, so a key in a checkout cannot send anything
   — it is a live credential sitting where it has no use, in a file that gets
   copied to a second machine, into worktrees and into fresh clones. `.env.example`
   carries the reasoning and a commented-out line, never a value.

   Marked Secret for a second reason too: `vercel env pull` writes the literal
   string `[SENSITIVE]` rather than the value, so a pull can never drag the real
   key back onto a laptop. AGENTS.md records the evening that behaviour once cost
   two people, when it read as a permissions problem instead.
5. **Land the migration** `20260915180000_email_send_counts`: Neon branch
   first, the touched rows saved, the owner's word. **Redeploy.** A new environment variable reaches
   the site only on the next deployment.
6. **Try it once:** Me → People → Invite a friend → Email an invitation, to an
   address of the owner's own. The email should come from noreply@itsutsu.com, and
   replying to it should reach hello@itsutsu.com.

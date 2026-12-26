"use client";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { Paired } from "@/components/i18n/Paired";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Button, RowActions } from "@/components/ui/Controls";
import { PANEL_CLASS, SECTION_TITLE } from "@/components/ui/ui.constants";
import type { MemberSummary } from "@/lib/auth/memberRoster";
import { MEMBER_KINDS } from "@/lib/auth/memberKind";

import { ageBandLabel } from "@/lib/social/ageBand";
import { PlayerName } from "@/components/players/PlayerName";
import { ADMIN_AGE_COPY, ADMIN_CLAIM_COPY, ADMIN_REMOVE_COPY, ADMIN_WORDS_COPY } from "./admin.constants";
import { MemberAgeControl } from "./MemberAgeControl";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";
import { MemberClaimModal } from "./MemberClaimModal";
import { MemberRemoveModal } from "./MemberRemoveModal";
import { MemberWordsModal } from "./MemberWordsModal";
import type { ClaimSubject, WordsSubject } from "./admin.types";

const MEMBERS_KEY = ["/api/members"] as const;

const json = async (signal: AbortSignal) => {
  const response = await fetch(MEMBERS_KEY[0], { signal });
  if (!response.ok) throw new Error("not the operator");
  return response.json();
};

/** A day, written the same on the server and in the browser. */
function day(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * The members, and what the operator may do about one.
 *
 * Shutting an account stops it on its next request and revokes the invite it
 * came in by. Nothing is deleted: the games they played are the other
 * player's games too, and a rating is a fact about both of them.
 *
 * PEOPLE ONLY. The computer players used to be listed here among them, badged
 * as robots, and they are seven rows the operator never does anything to — so
 * they have a tab of their own (`AdminBots`) showing what an operator actually
 * wants to know about a program. The split is `memberKind`'s, which is the
 * site's one answer to what a member IS: their rows carry both `botTier` and
 * `unclaimableBecause: "computer"` and agree either way.
 *
 * THE KEPT RECORDS STAY HERE. They are people — a record of somebody's games
 * from before this site — and the controls on this list are the ones you point
 * at a person. Two rows do not make a tab, and the badge already says which
 * they are.
 *
 * WORDS 合言葉 is the third way a member's four words can be set: the member's
 * own tab, sitting in at a game, and the operator here. The link is a LINK —
 * the list asks the server for nothing per row, and the modal draws its first
 * four candidates only once it is open. What the row knows already is the DATE
 * words were last set, which came down with the list.
 */
export function AdminMembers() {
  const say = usePageTranslations();
  const queryClient = useQueryClient();
  const { data } = useQuery<{
    items: MemberSummary[];
    total?: number;
    people?: number;
    robots?: number;
    shown?: number;
  }>({ queryKey: MEMBERS_KEY, queryFn: ({ signal }) => json(signal) });
  const invalidateMembers = () => queryClient.invalidateQueries({ queryKey: MEMBERS_KEY, exact: true });
  const { mutateAsync: patchMember } = useMutation({
    mutationFn: (body: Record<string, unknown>) => fetch(MEMBERS_KEY[0], {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** The member whose Words modal is open, or null. One at a time. */
  const [words, setWords] = useState<WordsSubject | null>(null);
  /** The member whose Attach-a-record modal is open, or null. One at a time. */
  const [claim, setClaim] = useState<ClaimSubject | null>(null);
  /** The member whose Remove modal is open, or null. One at a time. */
  const [removing, setRemoving] = useState<ClaimSubject | null>(null);

  async function change(body: Record<string, unknown>, email: string) {
    setBusy(email);
    setError(null);
    const response = await patchMember(body);
    setBusy(null);
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "That did not go through.");
      return;
    }
    await invalidateMembers();
  }

  /*
   * The people. A program is a member row like any other and is counted as one
   * everywhere else on the site; this list is the operator's view of WHO IS
   * HERE, and the Bots tab is the view of what plays for the site.
   */
  const members = (data?.items ?? []).filter((member) => member.kind !== MEMBER_KINDS.robot);
  /*
   * The number of members, not the number of rows on screen. The heading used
   * to print the length of the list it had been given, which is capped — so a
   * site with nine hundred members reported two hundred, in the one place
   * somebody goes to find out how many there are.
   *
   * `people` rather than `total` now that the programs are shown elsewhere:
   * counting them in a heading over a list they are not in is the same fault
   * one category along. The route works it out from the list it already has.
   */
  const total = data?.people ?? data?.total ?? members.length;
  const capped = total > members.length;

  return (
    <section className="flex flex-col gap-3" data-testid="admin-members" {...readyMark(useHydrated())}>
      <h2 className={`flex items-baseline gap-2 ${SECTION_TITLE}`}>
        <Paired en="Members" kanji="会員" kanjiClassName="text-[0.8rem] font-normal tracking-normal" />
        <span className="font-normal tracking-normal" data-testid="member-total">
          {total}
        </span>
      </h2>
      <p className="text-xs text-muted">
        {capped ? (
          <span data-testid="member-capped">
            The {members.length} seen most recently, of {total}.{" "}
          </span>
        ) : null}
        Shutting an account ends its session on the next request and revokes the invite it came in by. The games and the
        rating stay: the other player played those games too.
      </p>
      {error !== null ? <p className="text-xs text-shu">{error}</p> : null}
      <ul className="flex flex-col gap-1.5">
        {members.map((member) => {
          // A kept record is not an account, and the operator's controls all act
          // on one — reached by MEMBER ID, since a member who came in with an
          // invite code has no address. `mayHavePhrase` is `canBeClaimed`, the
          // same server-side answer to "is there an account here". Narrowed once
          // so the three below are talking about the same member.
          const account = member.mayHavePhrase ? member.id : null;
          return (
          <li
            key={member.id}
            className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm ${
              member.bannedAt === null ? "border-rule" : "border-shu/40 bg-shu-soft"
            }`}
            data-testid="admin-member"
            data-email={member.email}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              {/*
                A row is a row whatever is in it, and a badge is exactly the
                kind of thing that would make one taller than its neighbours.
                The name line keeps a badge's height whether or not one is
                drawn into it — the same construction RowActions uses for the
                controls, for the same reason.
              */}
              <span className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                <span className="truncate">
                  {member.name.trim() === "" ? (
                    <span className="text-muted">No name yet</span>
                  ) : (
                    // What they are, drawn by the name: see `PlayerName`. Somebody can be a shut operator.
                    <PlayerName name={member.name} memberId={member.id} fallback="" whole kind={member.kind} />
                  )}
                </span>
                {member.bannedAt === null ? null : (
                  <span className="shrink-0 rounded-full border border-shu/40 px-2 py-0.5 text-[0.65rem] font-semibold text-shu">
                    Suspended 停止
                  </span>
                )}
              </span>
              <span className="truncate text-xs text-muted">
                {member.email} · joined {day(member.createdAt)} · seen {day(member.lastSeenAt)}
                {/*
                  Whether there are four words on this account, and since when.
                  The DATE is the only thing that can be said about a phrase —
                  it is hashed and cannot be shown again to anybody — and it is
                  what the operator weighs before replacing one. Said on rows
                  that could have words at all: a kept record or a computer
                  player has nobody to hand them to, and "No words" against one
                  of those would read as something missing.
                */}
                {member.mayHavePhrase ? (
                  <span data-testid="member-words-state">
                    {" · "}
                    {member.phraseSetAt === null
                      ? ADMIN_WORDS_COPY.rowUnset
                      : ADMIN_WORDS_COPY.rowSet(day(member.phraseSetAt))}
                  </span>
                ) : null}
                {/* The age band as a fact on the row, and whether a parent is on file. Never the parent's name here. */}
                {member.kind === MEMBER_KINDS.robot ? null : (
                  <span data-testid="member-age">
                    {" · "}
                    {ageBandLabel(member.ageBand) === null ? ADMIN_AGE_COPY.rowUnsaid : ADMIN_AGE_COPY.row(say(ageBandLabel(member.ageBand)!.label))}
                    {member.consent === null ? "" : ` · ${ADMIN_AGE_COPY.rowConsented}`}
                  </span>
                )}
                {member.bannedNote === "" ? "" : ` · ${member.bannedNote}`}
              </span>
            </span>
            {/* Six controls a row: on a phone they wrap under the name rather than run off the page. */}
            <RowActions wrap>
            {/* AGE 年齢. The band, set from the row; under 13 asks who consented. See MemberAgeControl. */}
            {member.mayHavePhrase ? (
              <MemberAgeControl
                member={{ id: member.id, ageBand: member.ageBand, consent: member.consent }}
                busy={busy === member.email}
                onSet={(body) => change(body, member.email ?? member.id)}
              />
            ) : null}
            {/*
              WORDS 合言葉. Setting a credential is the one thing here that
              gives somebody a way IN rather than taking one away, so it is
              offered only where there is an account to get into —
              `mayHavePhrase` is `canBeClaimed`, answered on the server.
              Pressing it opens the member's own picker in a modal; nothing is
              asked of the server until it is open.
            */}
            {member.mayHavePhrase ? (
              <Button
                onClick={() => setWords({ id: member.id, name: member.name, phraseSetAt: member.phraseSetAt })}
                title={ADMIN_WORDS_COPY.linkTitle}
                data-testid="member-words"
              >
                <Paired
                  en={ADMIN_WORDS_COPY.link}
                  kanji={ADMIN_WORDS_COPY.linkKanji}
                  kanjiClassName="font-mincho text-xs opacity-70"
                />
              </Button>
            ) : null}
            {/*
              ATTACH A RECORD 引継. Offered where the operator's other controls
              are — an account, with a name — because a kept record, a seeded row
              or a program takes nothing on, and a claimed rating is shown under
              the member's name. The server refuses both anyway.
            */}
            {account === null || member.name.trim() === "" ? null : (
              <Button
                onClick={() => setClaim({ id: account, name: member.name })}
                title={ADMIN_CLAIM_COPY.linkTitle}
                data-testid="member-claim"
              >
                <Paired
                  en={ADMIN_CLAIM_COPY.link}
                  kanji={ADMIN_CLAIM_COPY.linkKanji}
                  kanjiClassName="font-mincho text-xs opacity-70"
                />
              </Button>
            )}
            {/*
              REMOVE 削除. On request, for somebody who wrote in or a parent —
              the member can do it themselves from their Profile tab. Offered
              wherever there is an account, named or not; the modal asks the
              name typed back (or the word, for an account with none).
            */}
            {account === null ? null : (
              <Button
                onClick={() => setRemoving({ id: account, name: member.name })}
                title={ADMIN_REMOVE_COPY.linkTitle}
                data-testid="member-remove"
              >
                <Paired en={ADMIN_REMOVE_COPY.link} kanji={ADMIN_REMOVE_COPY.linkKanji} kanjiClassName="font-mincho text-xs opacity-70" />
              </Button>
            )}
            {account === null || member.name.trim() === "" ? null : (
              <ConfirmButton
                label="Remove name"
                question={`Take ${member.name.trim()}'s name off? They keep the account, the games and the rating; only the name goes, and they are asked for a new one.`}
                confirm="Remove it"
                onConfirm={() => void change({ id: account, name: "" }, account)}
                disabled={busy === member.id}
                testId="take-name-off"
              />
            )}
            {/*
              Opening an account again asks nothing: it undoes something and
              takes nothing away. Shutting one does both, so it asks.
            */}
            {account === null ? (
              /* A kept record is not an account: there is nothing to shut. */
              <span className="text-xs text-muted">No account</span>
            ) : member.isYou ? (
              /*
               * Your own row. This used to offer to shut it, answer 200, and
               * do nothing at all, because the operator check never read the
               * ban. It reads it now — which is exactly why this cannot be
               * offered: the ban is checked on every request and the only
               * control that would undo it is behind the door it just shut.
               * An operator is named in the deployment and unnamed there.
               */
              <span className="text-xs text-muted" data-testid="cannot-shut-yourself">
                This is you
              </span>
            ) : member.bannedAt === null ? (
              <ConfirmButton
                label="Suspend account"
                question={`Shut ${member.name.trim() || member.email}'s account? It stops working on their next request and the invite they came in by is revoked. Their games and their rating stay exactly as they are.`}
                confirm="Suspend"
                onConfirm={() => void change({ id: account, banned: true }, account)}
                disabled={busy === member.id}
                strong
                testId="ban-member"
              />
            ) : (
              <Button
                onClick={() => void change({ id: account, banned: false }, account)}
                disabled={busy === member.id}
                data-testid="ban-member"
              >
                Reactivate
              </Button>
            )}
            </RowActions>
          </li>
          );
        })}
      </ul>
      {members.length === 0 ? <p className={`${PANEL_CLASS} text-sm text-muted`}>Nobody has joined yet.</p> : null}
      {/*
        One modal for whichever row asked for it, mounted only while it is open
        — so the list holds no picker, makes no draw, and has nothing of
        anybody's words in it until the operator opens one.
      */}
      {words === null ? null : (
        <MemberWordsModal
          member={words}
          onClose={() => setWords(null)}
          /*
            Read the list again rather than patching the row: the date is the
            server's to state, and one request after a save is the same thing
            every other control on this list already does.
          */
          onSaved={() => void invalidateMembers()}
        />
      )}
      {removing === null ? null : (
        <MemberRemoveModal member={removing} onClose={() => setRemoving(null)} onRemoved={() => void invalidateMembers()} />
      )}
      {claim === null ? null : (
        <MemberClaimModal member={claim} onClose={() => setClaim(null)} onAttached={() => void invalidateMembers()} />
      )}
    </section>
  );
}

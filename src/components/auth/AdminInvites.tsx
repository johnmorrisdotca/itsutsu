"use client";

import { useId, useState } from "react";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, SectionTitle } from "@/components/ui/Controls";
import { INPUT_CLASS, TONE_CLASS } from "@/components/ui/ui.constants";
import type { InviteSummary } from "@/lib/invite/inviteStore";

/** How many codes the list shows before it folds. */
const RECENT_INVITES = 5;

import { sessionQuery } from "./sessionQuery";

const INVITES_KEY = ["/api/invites"] as const;

const json = async (signal: AbortSignal): Promise<{ items: InviteSummary[] }> => {
  const response = await fetch(INVITES_KEY[0], { signal });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
};

/**
 * Minting invitations, from the game page.
 *
 * Only rendered for the operator, and the endpoints behind it check that again
 * on the server — this component going missing is a convenience, not the
 * control. A minted code is shown once, large and copyable, because it is
 * about to be read aloud or texted to somebody.
 */
export function AdminInvites() {
  const { data: session } = useQuery(sessionQuery);
  const isAdmin = session?.admin === true;

  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: INVITES_KEY,
    queryFn: ({ signal }) => json(signal),
    enabled: isAdmin,
  });
  const { mutateAsync: createInvite } = useMutation({
    mutationFn: (body: { note: string; maxUses: number }) => fetch(INVITES_KEY[0], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const { mutateAsync: revokeInvite } = useMutation({
    mutationFn: (code: string) => fetch(`${INVITES_KEY[0]}/${encodeURIComponent(code)}`, { method: "DELETE" }),
  });

  const [note, setNote] = useState("");
  /*
   * A code is good forever and for anyone by default, which is right for a
   * link handed to a household. One person, once, is the other thing an
   * invitation often means, and the store has always understood it.
   */
  const [onceOnly, setOnceOnly] = useState(false);
  const [minted, setMinted] = useState<InviteSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const onceId = useId();
  const onceHintId = useId();
  const noteId = useId();

  if (!isAdmin) return null;

  async function mint() {
    setBusy(true);
    try {
      const response = await createInvite({ note, maxUses: onceOnly ? 1 : 0 });
      if (response.ok) {
        setMinted((await response.json()) as InviteSummary);
        setNote("");
        setOnceOnly(false);
        setCopied(false);
        await queryClient.invalidateQueries({ queryKey: INVITES_KEY, exact: true });
      }
    } finally {
      setBusy(false);
    }
  }

  async function revoke(code: string) {
    await revokeInvite(code);
    if (minted?.code === code) setMinted(null);
    await queryClient.invalidateQueries({ queryKey: INVITES_KEY, exact: true });
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The code is on screen regardless.
    }
  }

  const active = (data?.items ?? []).filter((invite) => invite.active);
  /*
   * A few at a time. Every code ever minted stays valid, and on a site that
   * has been running a while that is a long list; the newest are the ones
   * being handed out, so those are shown and the rest fold away.
   */
  const shown = showAll ? active : active.slice(0, RECENT_INVITES);

  return (
    <section className="flex flex-col gap-3" data-testid="admin-invites">
      <SectionTitle kanji="招待状">Invite codes</SectionTitle>
      <p className="text-xs text-muted">
        Signed in as {session?.email}. A code lets one person through the door.
      </p>

      {/*
        A LABEL, NOT ONLY A PLACEHOLDER. The question used to be the box's
        placeholder and nothing else: gone the moment somebody typed, and the
        box's name only because Chromium falls back to a placeholder when
        nothing names a box. The label points at the box by id rather than
        wrapping it, so the button stays beside the box and not inside the
        name; the placeholder is now an example of what to write.
      */}
      <div className="flex flex-col gap-1">
        <label htmlFor={noteId} className="text-sm text-ink-soft">
          Who it is for
        </label>
        <div className="flex gap-2">
          <input
            id={noteId}
            className={INPUT_CLASS}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Mum and Dad"
            maxLength={120}
            data-testid="invite-note"
          />
          <Button onClick={mint} disabled={busy} strong data-testid="mint-invite">
            {busy ? "…" : "New code"}
          </Button>
        </div>
      </div>
      {/*
        NAMED "One person only", DESCRIBED by the rest. The whole sentence used
        to sit inside the label, which made all of it the box's name — the
        fault `Field` in Controls.tsx describes. The label points at the box
        by id rather than wrapping it: wrapping would make the name and the
        note two flex items that wrap separately, and this way the sentence is
        still one run of text beside the box, exactly where it was.
      */}
      <div className="flex items-center gap-2 text-xs text-muted">
        <input
          id={onceId}
          type="checkbox"
          checked={onceOnly}
          onChange={(event) => setOnceOnly(event.target.checked)}
          aria-describedby={onceHintId}
          data-testid="invite-once"
        />
        <span>
          <label htmlFor={onceId}>One person only</label>
          {" — "}
          <span id={onceHintId}>
            the code is spent as soon as it is used. Otherwise it stays good for anyone who has it.
          </span>
        </span>
      </div>

      {minted !== null ? (
        <div
          className={`flex flex-col gap-2 rounded-xl border px-3 py-3 ${TONE_CLASS.good}`}
          data-testid="minted-code"
        >
          <p className="font-mono text-xl font-semibold tracking-wide">
            {minted.code}
          </p>
          <p className="text-xs opacity-85">
            Three words. Read it out, or send it — they enter it at /join.
          </p>
          <Button onClick={() => copy(minted.code)}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      ) : null}

      {active.length > 0 ? (
        <ul className="flex flex-col gap-1 text-sm" data-testid="active-invites">
          {shown.map((invite) => (
            <li
              key={invite.code}
              // Wraps on a phone: the code, its note, the count and Revoke — and Revoke's question, which takes a line of its own.
              className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-rule px-2.5 py-1.5"
              data-testid="active-invite"
            >
              <span className="font-mono text-xs break-all">{invite.code}</span>
              {invite.note ? (
                <span className="min-w-0 truncate text-xs text-muted">{invite.note}</span>
              ) : null}
              <span className="ml-auto text-xs text-muted tabular-nums">
                {invite.maxUses > 0 ? `${invite.uses} of ${invite.maxUses} used` : `${invite.uses} used`}
              </span>
              <ConfirmButton
                label="Revoke"
                question={`Revoke ${invite.code}? It stops working immediately and cannot be brought back; anybody holding it will need a new one.`}
                confirm="Revoke it"
                onConfirm={() => void revoke(invite.code)}
                className="text-xs text-shu underline underline-offset-4"
                testId={`revoke-${invite.code}`}
              />
            </li>
          ))}
          {active.length > RECENT_INVITES ? (
            <li>
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="text-xs text-muted underline underline-offset-4"
                data-testid="toggle-all-invites"
              >
                {showAll ? "Show the newest only" : `Show all ${active.length}`}
              </button>
            </li>
          ) : null}
        </ul>
      ) : (
        <p className="text-xs text-muted">No codes in circulation.</p>
      )}
    </section>
  );
}

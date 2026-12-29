"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Translator } from "@/lib/i18n/messages.types";
import { MAIL_KINDS, type MailKindsWanted, type StopKind } from "@/lib/mail/mailStop";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";

import { MailChoices } from "./MailChoices";
import { NameForm } from "./NameForm";

/**
 * THE EMAIL CHOICE, ASKED AS SOMEBODY JOINS. The welcome asks one question — a name
 * — so this sits under it rather than in its way, already set to the defaults, and
 * each switch is kept the moment it is pressed: one write a press, nothing to save
 * and nothing lost by going straight to a game.
 *
 * Only for a member with an address. An account made by an invite code has
 * none to write to, and a child is never emailed (childRules.ts); the page
 * leaves this out for both.
 */
export function WelcomeMail({ all: initialAll, kinds: initialKinds, sending, name, next }: {
  all: boolean;
  kinds: MailKindsWanted;
  sending: boolean;
  name: string;
  next: string | null;
}) {
  const say: Translator = useTranslations();
  const [all, setAll] = useState(initialAll);
  const [kinds, setKinds] = useState(initialKinds);
  const [saving, setSaving] = useState(false);

  // A quick press of Save must not overtake an earlier opt-out.
  const pending = useRef(Promise.resolve(true));
  function keep(body: Record<string, unknown>) {
    pending.current = pending.current.then(async (saved) => {
      const response = await fetch("/api/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return saved && response.ok;
    }).catch(() => false);
  }

  return (
    <div className="flex max-w-[29rem] flex-col gap-2" data-testid="welcome-mail" {...readyMark(useHydrated())}>
      <p className="text-sm text-ink-soft">{say("mine.welcomeMail")}</p>
      <MailChoices
        joining
        disabled={saving}
        all={all}
        kinds={kinds}
        sending={sending}
        onAll={(next) => {
          setAll(next);
          keep({ emailNotify: next });
        }}
        onKind={(kind: StopKind, next) => {
          setKinds((current) => ({ ...current, [kind]: next }));
          keep({ preferences: { [MAIL_KINDS[kind].preference]: next ? "on" : "off" } });
        }}
      />
      <NameForm initial={name} next={next} beforeSave={() => pending.current} onSavingChange={setSaving} />
    </div>
  );
}

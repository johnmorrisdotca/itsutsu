import { notFound } from "next/navigation";

import Link from "@/components/ui/Link";

import { AdminBoardCard } from "@/components/backlog/AdminBoardCard";
import { BacklogBoard } from "@/components/backlog/BacklogBoard";
import { BoardUnreadable } from "@/components/backlog/BoardUnreadable";
import { AdminEmbeds } from "@/components/auth/AdminEmbeds";
import { AdminInvites } from "@/components/auth/AdminInvites";
import { AdminBots } from "@/components/auth/AdminBots";
import { AdminMembers } from "@/components/auth/AdminMembers";
import { AdminOperatorLog } from "@/components/auth/AdminOperatorLog";
import { AdminSite } from "@/components/auth/AdminSite";
import { PageTitle, SectionHeading } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Tabs } from "@/components/ui/Tabs";
import { AdminReports } from "@/components/reports/AdminReports";
import { PANEL_CLASS } from "@/components/ui/ui.constants";
import { currentSession } from "@/lib/auth/currentSession";
import { readBoard } from "@/lib/backlog/backlogStore";
import { scopeOf, statusFromAddress } from "@/lib/backlog/boardScope";
import { isAdminRequest } from "@/lib/auth/requireAdmin";
import { openTabOf, type Tab } from "@/lib/ui/tabs";
import { TestModeControl } from "@/components/admin/TestModeControl";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

// The board is read on every request that opens its tab, and on no other: it is a call to Sumilabu.
export const dynamic = "force-dynamic";

/*
 * Five things the operator does here, so the page shows one at a time: who
 * gets in, how the site decides that, who is in, what plays for the site, and
 * what is being built. They were three headings on one page and the whole
 * features board sat inside the third, which made it long however short the
 * headings were.
 *
 * BOTS IS ITS OWN TAB RATHER THAN A SECTION OF MEMBERS. The computer players
 * were in that list among the people, and to an operator they are a different
 * kind of row: nothing to shut, no name to take off, nobody to write to, and
 * four facts the members list does not carry. The owner: "A Bots tab is good to
 * split up Members from Bots." It sits beside the members rather than after
 * the work, because it answers the same question one category along.
 */
/*
 * Short, plain names (the owner, 2026-09-26: "more concise or tech friendly tab
 * titles. Some are weird.") — and the addresses say the same ("You should make
 * the URLs match though"): /admin/settings, /admin/tickets. No redirect from
 * the old ones, as this site keeps none. Access is the codes and tokens,
 * Tickets the board and the releases; not "Board", which here means a game's.
 */
const TABS: Tab[] = [
  { key: "access", label: "Access", kanji: "門" },
  /*
   * Beside the door rather than first, and not first on purpose: `tabHref`
   * makes the first tab the bare /admin address, so promoting this would
   * change where /admin lands. The door is the mechanisms — codes and tokens;
   * this is the policy they operate under, which is why it sits next to them
   * rather than under "the work".
   */
  { key: "settings", label: "Settings", kanji: "設定" },
  { key: "members", label: "Members", kanji: "会員" },
  { key: "bots", label: "Bots", kanji: "コンピュータ" },
  { key: "tickets", label: "Tickets", kanji: "課題" },
  /*
   * What members have reported from "Report a problem", beside the work
   * because a report is where a ticket often starts: one press files it there.
   */
  { key: "reports", label: "Reports", kanji: "報告" },
  /*
   * What the operator has done to members' accounts, kept: shut, opened again,
   * four words set, a pick opened. Last, so `/admin` still lands where it did,
   * and its own tab rather than a section of Members, because it is a record
   * of acts rather than a list of people.
   */
  { key: "log", label: "Log", kanji: "記録" },
];

/**
 * The operator's page: invite codes, embed tokens, the members and the board.
 * Anyone else gets a 404 rather than a refusal, so the page gives nothing
 * away about existing. The panels check the session again on every request
 * they make.
 */
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  if (!(await isAdminRequest())) notFound();
  const [me, asked] = await Promise.all([currentSession(), searchParams]);
  const who = me?.name ?? me?.email ?? "";
  const open = openTabOf(TABS, asked);
  if (open === null) notFound();
  // The board's own view, in `?show=` beside the tab: the unfinished rows unless it asks for more (`boardScope.ts`).
  const status = statusFromAddress(asked.show);
  const board = open === "tickets" ? await readBoard(scopeOf(status)) : null;
  return (
    <Page>
      <SiteHeader />
      <PageTitle title="Admin" kanji="管理" />

      <Tabs tabs={TABS} active={open} base="/admin" label="What the operator does here" />

      {open === "access" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" data-testid="admin-door">
          {/* One column on a phone that never grows past it (`grid-cols-1` is minmax(0, 1fr)): a long invite code wraps in its row rather than widening the page. */}
          <div className={PANEL_CLASS}>
            <AdminInvites />
          </div>
          <div className={PANEL_CLASS}>
            <AdminEmbeds />
          </div>
        </div>
      ) : null}

      {open === "settings" ? (
        <div data-testid="admin-site-tab">
          <AdminSite modes={<TestModeControl />} />
        </div>
      ) : null}

      {open === "members" ? (
        <div className={PANEL_CLASS} data-testid="admin-people">
          <AdminMembers />
        </div>
      ) : null}

      {open === "log" ? (
        <div className={PANEL_CLASS} data-testid="admin-log">
          <AdminOperatorLog />
        </div>
      ) : null}

      {open === "reports" ? (
        <div className={PANEL_CLASS}>
          <AdminReports />
        </div>
      ) : null}

      {open === "bots" ? (
        <div className={PANEL_CLASS} data-testid="admin-machines">
          <AdminBots />
        </div>
      ) : null}

      {open === "tickets" && board !== null ? (
        <>
          <div className={PANEL_CLASS}>
            <AdminBoardCard board={board} />
          </div>
          {/*
           * The board itself, not only a card pointing at it. The operator
           * reads it here more often than anywhere else, and a summary that
           * has to be clicked through is a summary of work rather than the
           * work.
           */}
          <section className={`${PANEL_CLASS} flex flex-col gap-4`} data-testid="admin-backlog">
            <SectionHeading title="Backlog" kanji="積み残し">
              <Link href="/backlog" className="ml-auto text-xs font-normal text-muted underline underline-offset-4">
                On its own page
              </Link>
            </SectionHeading>
            {board.ok ? (
              <BacklogBoard key={`${board.scope}:${status}`} items={board.items} scope={board.scope} initial={status} base="/admin/tickets" who={who} />
            ) : (
              <BoardUnreadable problem={board.problem} />
            )}
          </section>
        </>
      ) : null}
    </Page>
  );
}

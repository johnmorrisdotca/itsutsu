import type { Say, CountKey } from "@/lib/i18n/messages.types";
import { countValues } from "@/lib/i18n/formats";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";

import type { PhraseKey } from "@/lib/i18n/i18n.constants";
import type { RichTagsFunction } from "next-intl";
import { ASK_FOR_INVITE_PATH } from "@/components/auth/askForInvite.constants";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { gamePath } from "@/lib/gomoku/slugs";

/**
 * The three kinds of link the About page uses.
 *
 * They were written out by hand in both halves of the page, with the same
 * class string copied a dozen times and `Out` defined twice, so a change to
 * how a link looks had to be made in two files and every occurrence found by
 * eye. One module holds them now: prose says which kind of link it means and
 * nothing about how it is drawn.
 */
const LINK = "font-medium text-ink underline underline-offset-4";

/**
 * A game’s name, linking to that game’s own page.
 *
 * The standing rule is that a game’s name is a link wherever it is written,
 * so a reader who meets Pente or Connect6 in a sentence can go and play it.
 * Used for games this site actually offers — a name in someone else’s
 * catalogue is their shelf, not ours, and is left as plain words.
 */
export function Game({ variant, children }: { variant: string; children: ReactNode }) {
  return (
    <Link href={gamePath(variant)} className={LINK}>
      {children}
    </Link>
  );
}

/** Somewhere else on this site. */
export function Inside({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={LINK}>
      {children}
    </Link>
  );
}

/** An address to write to, opened in the reader's own mail program. The address is the link's text, so it can be copied. */
export function MailTo({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className={LINK}>
      {address}
    </a>
  );
}

/** An outside site, opened in its own tab. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children}
    </a>
  );
}

/**
 * The tags a paragraph's phrase may carry (`markup`): a game, a page of this site, another site, italics, and the
 * mincho face a Japanese word sits in. A phrase says which kind of link it means and nothing about how it is drawn.
 */
const RENDERERS: Record<string, RichTagsFunction> = {
  "game_reversi": (content) => <Game variant="reversi">{content}</Game>,
  "game_freestyle": (content) => <Game variant="freestyle">{content}</Game>,
  "game_ninuki": (content) => <Game variant="ninuki">{content}</Game>,
  "out_www-itsyourturn-com": (content) => <Out href="https://www.itsyourturn.com/">{content}</Out>,
  "out_www-goldtoken-com": (content) => <Out href="https://www.goldtoken.com/">{content}</Out>,
  "out_www-littlegolem-net": (content) => <Out href="https://www.littlegolem.net/">{content}</Out>,
  "game_renju": (content) => <Game variant="renju">{content}</Game>,
  "game_connect6": (content) => <Game variant="connect6">{content}</Game>,
  "game_tictactoe": (content) => <Game variant="tictactoe">{content}</Game>,
  "game_dropFour": (content) => <Game variant="dropFour">{content}</Game>,
  "game_classicReversi": (content) => <Game variant="classicReversi">{content}</Game>,
  "game_antiReversi": (content) => <Game variant="antiReversi">{content}</Game>,
  "game_miniReversi": (content) => <Game variant="miniReversi">{content}</Game>,
  "game_grandReversi": (content) => <Game variant="grandReversi">{content}</Game>,
  "game_honeycomb": (content) => <Game variant="honeycomb">{content}</Game>,
  "in_history": (content) => <Inside href="/history">{content}</Inside>,
  "in_players-ladder": (content) => <Inside href="/players/ladder">{content}</Inside>,
  "game_go": (content) => <Game variant="go">{content}</Game>,
  "game_hex": (content) => <Game variant="hex">{content}</Game>,
  "in_releases": (content) => <Inside href="/releases">{content}</Inside>,
  "out_www-red-bean-com-sgf": (content) => <Out href="https://www.red-bean.com/sgf/">{content}</Out>,
  "in_xp": (content) => <Inside href="/xp">{content}</Inside>,
  "in_players-bots": (content) => <Inside href="/players/bots">{content}</Inside>,
  "in_games": (content) => <Inside href="/games">{content}</Inside>,
  "out_www-pente-org": (content) => <Out href="https://www.pente.org/">{content}</Out>,
  "in_learn-renju": (content) => <Inside href="/learn/renju">{content}</Inside>,
  "out_pente-org": (content) => <Out href="https://pente.org/">{content}</Out>,
  "out_www-playok-com": (content) => <Out href="https://www.playok.com/">{content}</Out>,
  "in_join": (content) => <Inside href="/join">{content}</Inside>,
  "in_learn": (content) => <Inside href="/learn">{content}</Inside>,
  "out_www-puzzlemadness-co-uk": (content) => <Out href="https://www.puzzlemadness.co.uk/">{content}</Out>,
  "out_www-vint-ee": (content) => <Out href="https://www.vint.ee/">{content}</Out>,
  "in_famous": (content) => <Inside href="/famous">{content}</Inside>,
  "in_players": (content) => <Inside href="/players">{content}</Inside>,
  ask: (content) => <Inside href={ASK_FOR_INVITE_PATH}>{content}</Inside>,
  em: (content) => <em>{content}</em>,
  jp: (content) => <span className="font-mincho">{content}</span>,
  mono: (content) => <span className="font-mono">{content}</span>,
};

/** One paragraph of the About page: the reader's phrase, its tags drawn as links and italics, its `{names}` filled. */
export function rich(
  say: Say,
  key: PhraseKey,
  vars: Readonly<Record<string, string | number>> = {},
  parts: Readonly<Record<string, ReactNode>> = {},
): ReactNode {
  return say.rich(key, { ...RENDERERS, ...vars, site: SITE_NAME, ...Object.fromEntries(Object.entries(parts).map(([name, node]) => [name, () => node])) });
}

/** The same, for a paragraph whose wording follows a count (`say.count`): one phrase for one, another for the rest. */
export function richCount(
  say: Say,
  key: CountKey,
  count: number,
  vars: Readonly<Record<string, string | number>> = {},
  parts: Readonly<Record<string, ReactNode>> = {},
): ReactNode {
  return rich(say, key, { ...vars, ...countValues(say.locale, count) }, parts);
}

/**
 * THE TWO QUESTIONS ASKED BEFORE A MEMBER REMOVES THEIR OWN ACCOUNT, pure so
 * the route and its tests read the same rule (PRIV-04).
 *
 * Removal cannot be taken back, so it is not one press. The member types
 * their own name, or the word below when they have none, and a Google account
 * signs in again first: a phone left signed in on a shared table is not the
 * member asking.
 */

/** Typed instead of a name, for an account that has none. */
export const REMOVE_CONFIRM_WORD = "remove";

/** How recent a Google sign-in has to be for it to count as the member asking now. */
export const FRESH_SIGN_IN_MINUTES = 10;

/** What the member must type: their name, or the word when the account has none. */
export function removalPhrase(name: string): string {
  const trimmed = name.trim();
  return trimmed === "" ? REMOVE_CONFIRM_WORD : trimmed;
}

/** Whether what was typed is that phrase — spaces round it and letter case forgiven, nothing else. */
export function removalConfirmed(typed: string, name: string): boolean {
  return typed.trim().toLowerCase() === removalPhrase(name).toLowerCase();
}

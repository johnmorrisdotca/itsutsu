import type { MessageTree } from "./messages.types";

/**
 * Combine topics without silently overwriting a message or a group of messages. The same words under the same name may
 * come twice: a page that shows another page inside itself (/games/cards shows /games) adds both pages' messages.
 */
export function mergeInto(into: MessageTree, more: MessageTree): MessageTree {
  for (const [name, value] of Object.entries(more)) {
    const held = into[name];
    if (typeof value === "string") {
      if (held !== undefined && held !== value) throw new Error(`Two messages are named ${name}`);
      into[name] = value;
    } else {
      if (typeof held === "string") throw new Error(`${name} is both a message and a group`);
      mergeInto((into[name] ??= {}) as MessageTree, value);
    }
  }
  return into;
}

/** Every message by its dotted key. */
export function flatMessages(tree: MessageTree, prefix = ""): [string, string][] {
  return Object.entries(tree).flatMap(([name, value]) => (typeof value === "string" ? [[prefix + name, value] as [string, string]] : flatMessages(value, `${prefix}${name}.`)));
}

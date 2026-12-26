import { createTranslator } from "next-intl";

import "@/lib/i18n/jaText.server";
import { withFormats } from "./formats";
import type { Locale } from "./i18n.types";
import { messagesFor } from "./messageRegistry";
import type { Messages, MessageTree, Say } from "./messages.types";

const translators = new WeakMap<MessageTree, Say>();

/** For synchronous readers such as emails, exports and game helpers outside a component. */
export function translatorFor(locale: Locale): Say {
  const messages = messagesFor(locale);
  let t = translators.get(messages);
  if (!t) {
    t = withFormats(createTranslator({ locale, messages: messages as Messages }), locale);
    translators.set(messages, t);
  }
  return t;
}

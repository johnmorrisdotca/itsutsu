import { notFound } from "next/navigation";

import { strangerPageFor } from "@/app/(site)/stranger/[[...path]]/strangerPages";
import { PREFIXED_LOCALES } from "@/lib/i18n/addresses";

/**
 * THE OPEN PAGES IN THE OTHER LANGUAGES, KEPT FOR A READER WITH NO SESSION.
 *
 * The twin of `app/(site)/stranger`, which keeps the English ones and says why
 * each line below is here: reached only by the gate's rewrite
 * (`openPageAnswer.ts`), drawn when first asked for and again at most once an
 * hour, and never at build.
 */
export const dynamic = "force-static";
export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

/** The page a kept address draws, or null for a language or a page there is none of. */
function drawnFor(lang: string, path: readonly string[]) {
  return (PREFIXED_LOCALES as readonly string[]).includes(lang) ? strangerPageFor(path) : null;
}

export async function generateMetadata({ params }: PageProps<"/in/[lang]/[[...path]]">) {
  const { lang, path = [] } = await params;
  return (await drawnFor(lang, path)?.metadata?.()) ?? {};
}

export default async function KeptPage({ params }: PageProps<"/in/[lang]/[[...path]]">) {
  const { lang, path = [] } = await params;
  const drawn = drawnFor(lang, path);
  if (drawn === null) notFound();
  return drawn.page();
}

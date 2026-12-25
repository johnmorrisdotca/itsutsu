/*
 * The root layout of the kept copies in every language but English: the site's
 * own, under a segment that names the language. A kept page has no request to
 * read, so the language has to be part of its route (`next/root-params`, read
 * by `currentLocale`), and that takes a second root layout.
 */
export { default, generateMetadata, viewport } from "@/app/(site)/layout";

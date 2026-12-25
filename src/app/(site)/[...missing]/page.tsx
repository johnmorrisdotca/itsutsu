import { notFound } from "next/navigation";

/*
 * Every address no other route has. With two root layouts there is none for an
 * unmatched address to be drawn in, so without this it would get the
 * framework's bare page instead of `not-found.tsx` in the site's own.
 */
export default function Missing(): never {
  notFound();
}

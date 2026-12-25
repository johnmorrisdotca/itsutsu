import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return <PageWords section="about">{children}</PageWords>;
}

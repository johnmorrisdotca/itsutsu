import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function ChampionsLayout({ children }: { children: ReactNode }) {
  return <PageWords section="champions">{children}</PageWords>;
}

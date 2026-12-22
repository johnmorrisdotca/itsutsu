import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function XpLayout({ children }: { children: ReactNode }) {
  return <PageWords section="xp">{children}</PageWords>;
}

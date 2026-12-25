import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function HistoryLayout({ children }: { children: ReactNode }) {
  return <PageWords section="history">{children}</PageWords>;
}

import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function BacklogLayout({ children }: { children: ReactNode }) {
  return <PageWords section="backlog">{children}</PageWords>;
}

import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function InboxLayout({ children }: { children: ReactNode }) {
  return <PageWords section="inbox">{children}</PageWords>;
}

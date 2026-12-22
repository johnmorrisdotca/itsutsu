import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function MessagesLayout({ children }: { children: ReactNode }) {
  return <PageWords section="messages">{children}</PageWords>;
}

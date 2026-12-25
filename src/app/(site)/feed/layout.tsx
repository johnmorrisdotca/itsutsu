import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function FeedLayout({ children }: { children: ReactNode }) {
  return <PageWords section="feed">{children}</PageWords>;
}

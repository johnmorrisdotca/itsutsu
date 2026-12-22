import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function LearnLayout({ children }: { children: ReactNode }) {
  return <PageWords section="learn">{children}</PageWords>;
}

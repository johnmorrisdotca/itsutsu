import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function JoinLayout({ children }: { children: ReactNode }) {
  return <PageWords section="join">{children}</PageWords>;
}

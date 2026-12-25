import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function MeLayout({ children }: { children: ReactNode }) {
  return <PageWords section="me">{children}</PageWords>;
}

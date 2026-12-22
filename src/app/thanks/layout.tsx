import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function ThanksLayout({ children }: { children: ReactNode }) {
  return <PageWords section="thanks">{children}</PageWords>;
}

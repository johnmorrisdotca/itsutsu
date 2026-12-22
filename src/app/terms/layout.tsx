import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function TermsLayout({ children }: { children: ReactNode }) {
  return <PageWords section="terms">{children}</PageWords>;
}

import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function PrivacyLayout({ children }: { children: ReactNode }) {
  return <PageWords section="privacy">{children}</PageWords>;
}

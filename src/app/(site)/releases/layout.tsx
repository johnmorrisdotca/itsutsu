import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function ReleasesLayout({ children }: { children: ReactNode }) {
  return <PageWords section="releases">{children}</PageWords>;
}

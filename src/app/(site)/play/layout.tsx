import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return <PageWords section="play">{children}</PageWords>;
}

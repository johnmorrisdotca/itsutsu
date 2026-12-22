import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function StopLayout({ children }: { children: ReactNode }) {
  return <PageWords section="stop">{children}</PageWords>;
}

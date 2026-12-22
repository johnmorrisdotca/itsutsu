import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function EmbedLayout({ children }: { children: ReactNode }) {
  return <PageWords section="embed">{children}</PageWords>;
}

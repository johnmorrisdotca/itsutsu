import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function PlayersLayout({ children }: { children: ReactNode }) {
  return <PageWords section="players">{children}</PageWords>;
}

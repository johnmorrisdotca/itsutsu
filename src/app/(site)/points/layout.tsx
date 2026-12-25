import type { ReactNode } from "react";

import { PageWords } from "@/components/i18n/PageWords";

export default function PointsLayout({ children }: { children: ReactNode }) {
  return <PageWords section="points">{children}</PageWords>;
}

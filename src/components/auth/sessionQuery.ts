import { queryOptions } from "@tanstack/react-query";

import type { Who } from "./accountMenu.types";

export const sessionQuery = queryOptions({
  queryKey: ["/api/session"],
  queryFn: async ({ signal }): Promise<Who | null> => {
    const response = await fetch("/api/session", { signal });
    return response.ok ? response.json() : null;
  },
});

"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Small helper so pages can read `?new=1` (quick-create) and `?filter=expired`
 * style params without each module re-implementing URL state.
 */
export function useQueryParam(key: string) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const value = params?.get(key) ?? null;

  const setValue = useCallback(
    (next: string | null) => {
      const search = new URLSearchParams(params?.toString() ?? "");
      if (next === null) search.delete(key);
      else search.set(key, next);
      const query = search.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [key, params, pathname, router],
  );

  return [value, setValue] as const;
}

export function useCreateFlag() {
  const [value, setValue] = useQueryParam("new");
  return [value === "1", useCallback((open: boolean) => setValue(open ? "1" : null), [setValue])] as const;
}

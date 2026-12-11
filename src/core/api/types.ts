/** Response envelope used by every health-backend endpoint. */
export type ApiEnvelope<T> = {
  success: true;
  message?: string;
  data: T;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

/** Message-only success response (logout, password change, …). */
export type ApiMessage = { success: true; message: string };

/** Backend list endpoints are not consistent about `pages` vs `totalPages`; normalise them. */
export function toPagination(raw: Partial<Pagination> & { pages?: number } | undefined, fallbackLimit = 20): Pagination {
  const limit = raw?.limit ?? fallbackLimit;
  const total = raw?.total ?? 0;
  return {
    page: raw?.page ?? 1,
    limit,
    total,
    totalPages: raw?.totalPages ?? raw?.pages ?? Math.max(1, Math.ceil(total / limit)),
  };
}

/** Removes undefined / empty-string params so they never reach the query string. */
export function cleanParams<T extends Record<string, unknown>>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  ) as Partial<T>;
}

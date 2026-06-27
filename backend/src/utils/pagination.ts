export interface Pagination {
  page: number;
  limit: number;
  offset: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// page/limit são saneados (inteiros, com limites) → seguros para LIMIT/OFFSET.
export function getPagination(query: { page?: unknown; limit?: unknown }): Pagination {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  return { page, limit, offset: (page - 1) * limit };
}

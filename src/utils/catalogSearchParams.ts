/** Build catalog query string: `page` always present; `search` only when non-empty. */
export function buildCatalogSearch(page: number, search: string): string {
  const params = new URLSearchParams();
  params.set('page', String(page));
  const trimmed = search.trim();
  if (trimmed) {
    params.set('search', trimmed);
  }
  return params.toString();
}

export function parsePageParam(value: string | null): number {
  const page = Number(value ?? '1');
  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }
  return Math.floor(page);
}

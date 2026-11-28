export type Nullable<T> = T | null;

export interface PaginatedPage<T> {
  items: T[];
  nextCursor: string | null;
}

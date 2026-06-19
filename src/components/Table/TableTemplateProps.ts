import type { Column } from './TableProps.ts';

export interface TableTemplateProps {
  columns: Column[];
  items: Record<string, unknown>[];
  loading: boolean;
  emptyMessage: string;
  sortField: string;
  sortDir: string;
  toggleSort: (field: string) => void;
  searchQuery: string;
}

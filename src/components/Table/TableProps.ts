export interface Column {
  field: string;
  header: string;
  sortable?: boolean;
}

export interface TableProps {
  columns: Column[];
  items?: Record<string, unknown>[];
  loading?: boolean;
  emptyMessage?: string;
}

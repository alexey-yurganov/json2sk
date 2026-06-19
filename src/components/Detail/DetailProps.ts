export interface DetailField {
  field: string;
  label: string;
  type?: string;
}

export interface DetailProps {
  item: Record<string, unknown> | null;
  fields: DetailField[];
}

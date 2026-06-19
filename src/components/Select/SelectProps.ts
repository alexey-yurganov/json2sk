import type { FieldDef } from '../types.ts';

export interface SelectProps {
  field: FieldDef;
  value?: unknown;
  error?: string;
}

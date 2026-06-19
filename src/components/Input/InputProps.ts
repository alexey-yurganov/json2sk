import type { FieldDef } from '../types.ts';

export interface InputProps {
  field: FieldDef;
  value?: unknown;
  error?: string;
}

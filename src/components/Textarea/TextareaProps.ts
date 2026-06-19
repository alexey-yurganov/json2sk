import type { FieldDef } from '../types.ts';

export interface TextareaProps {
  field: FieldDef;
  value?: unknown;
  error?: string;
}

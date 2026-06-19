import type { FieldDef } from '../types.ts';

export interface CheckboxProps {
  field: FieldDef;
  checked?: boolean;
  error?: string;
}

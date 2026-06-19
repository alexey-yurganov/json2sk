import type { FieldDef } from '../types.ts';

export interface FormProps {
  fields: FieldDef[];
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  initialData?: Record<string, unknown>;
}

import type { FieldDef } from '../types.ts';

export interface FormTemplateProps {
  fields: FieldDef[];
  formData: Record<string, unknown>;
  errors: Record<string, string>;
  submitting: boolean;
  onsubmit: (e: Event) => void;
}

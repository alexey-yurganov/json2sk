import type { FieldDef } from '../types.ts';

export interface WizardStep {
  title: string;
  fields: FieldDef[];
}

export interface WizardProps {
  steps: WizardStep[];
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
}

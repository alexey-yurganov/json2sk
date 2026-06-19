export interface AppConfig {
  appName: string;
  theme?: ThemeConfig;
  pages: PageConfig[];
}

export interface ThemeConfig {
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
}

export interface PageConfig {
  path: string;
  title: string;
  components: ComponentConfig[];
}

export type ComponentConfig =
  | FormComponent
  | ButtonComponent
  | WizardComponent
  | ListComponent
  | TableComponent
  | DetailComponent;

export interface WizardComponent {
  type: 'wizard';
  endpointOperationId: string;
  steps: WizardStep[];
}

export interface WizardStep {
  title: string;
  fields: FormField[];
}

export interface ButtonComponent {
  type: 'button';
  label: string;
  endpointOperationId: string;
}

export interface FormComponent {
  type: 'form';
  fields: FormField[];
  endpointOperationId: string;
  method?: 'create' | 'update';
}

export interface FormField {
  type: 'text' | 'textarea' | 'number' | 'email' | 'select' | 'checkbox';
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
}

export interface ListComponent {
  type: 'list';
  endpointOperationId: string;
  searchField?: string;
  itemClickPage?: string;
}

export interface TableComponent {
  type: 'table';
  endpointOperationId: string;
  columns: { field: string; header: string; sortable?: boolean }[];
  searchField?: string;
  itemClickPage?: string;
}

export interface DetailComponent {
  type: 'detail';
  endpointOperationId: string;
  paramField: string;
  fields: { field: string; label: string; type?: 'text' | 'image' | 'date' }[];
}

export interface ParsedEndpoint {
  operationId: string;
  method: string;
  path: string;
  parameters: ParsedParameter[];
  requestBody?: ParsedRequestBody;
  successResponseSchema: any;
  description?: string;
}

export interface ParsedParameter {
  name: string;
  in: 'path' | 'query';
  type: string;
  required: boolean;
}

export interface ParsedRequestBody {
  schema: any;
  required: boolean;
  contentType: string;
}

export interface GeneratedType {
  name: string;
  code: string;
}

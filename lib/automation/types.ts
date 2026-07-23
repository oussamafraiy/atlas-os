export interface NodePort {
  id: string;
  label: string;
  type: string;
}

export interface NodeDef {
  type: string;
  category: string;
  label: string;
  color: string;
  icon: string;
  description: string;
  inputs: NodePort[];
  outputs: NodePort[];
  configFields: ConfigField[];
  defaultConfig: Record<string, string>;
}

export interface ConfigField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'select' | 'toggle' | 'textarea' | 'code';
  placeholder?: string;
  options?: { label: string; value: string }[];
  required?: boolean;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'running' | 'success' | 'error';
  startedAt: string;
  completedAt?: string;
  error?: string;
  nodeResults: Record<string, { status: string; output?: string; error?: string }>;
}

export interface Credential {
  id: string;
  type: string;
  name: string;
  config: Record<string, string>;
  createdAt: string;
}

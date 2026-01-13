export interface ShaderSettings {
  fontSize: number;
  inputsEnabled: string[];
  paused: boolean;
}

export interface ShaderMeta {
  isExample: boolean;
  exampleId?: string;
}

export interface Shader {
  id: string;
  name: string;
  code: string;
  createdAt: number;
  updatedAt: number;
  settings: ShaderSettings;
  meta: ShaderMeta;
}

export interface ShaderIndex {
  shaders: Array<{
    id: string;
    name: string;
    updatedAt: number;
  }>;
  currentShaderId?: string;
}

export interface InputDefinition {
  key: string;
  name: string;
  description: string;
  uniformCode: string;
  supported: boolean;
  requiresPermission: boolean;
}

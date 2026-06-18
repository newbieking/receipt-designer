import type { Component } from 'vue';
import type { FieldValueData, LayoutItem } from './index';

export interface ScenarioFieldRegistration {
  type: string;
  label: string;
  defaultProps: Record<string, any>;
  configSchema: any[];
  toInlineHTML: (props: Record<string, any>, data?: FieldValueData) => string;
}

export interface BusinessFieldDef {
  key: string;
  label: string;
  type: string;
  group: string;
  defaultProps: Record<string, any>;
}

export interface BusinessFieldGroup {
  label: string;
  fields: BusinessFieldDef[];
}

export interface ScenarioProvider {
  name: string;
  fieldTypes: ScenarioFieldRegistration[];
  businessFieldGroups: BusinessFieldGroup[];
  mockDataSources: Record<string, string>;
  defaultMockItems: any[];
  rendererMap: Record<string, Component>;
  editorMap: Record<string, Component>;
  createDefaultLayout: () => LayoutItem[];
}

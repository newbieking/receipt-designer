import type { Component } from 'vue';
import type { FieldValueData, LayoutItem } from '../typings';
import type { BusinessFieldGroup, ScenarioFieldRegistration, ScenarioProvider } from '../typings/scenario';
import { inject, provide } from 'vue';

export const SCENARIO_KEY = Symbol('scenario');

// Module-level singleton for use outside Vue component context (utils, print, etc.)
let activeScenario: ScenarioProvider | null = null;

export function registerScenario(scenario: ScenarioProvider): void {
  activeScenario = scenario;
}

export function getActiveScenario(): ScenarioProvider | null {
  return activeScenario;
}

// Vue provide/inject for component tree
export function provideScenario(scenario: ScenarioProvider): void {
  activeScenario = scenario;
  provide(SCENARIO_KEY, scenario);
}

export function useScenario(): ScenarioProvider {
  const scenario = inject<ScenarioProvider>(SCENARIO_KEY);
  if (!scenario) {
    throw new Error('No ScenarioProvider found. Ensure provideScenario() is called in a parent component.');
  }
  return scenario;
}

export function useScenarioOptional(): ScenarioProvider | undefined {
  return inject<ScenarioProvider>(SCENARIO_KEY);
}

// Aggregated helpers
export function getScenarioFieldTypes(): ScenarioFieldRegistration[] {
  return useScenario().fieldTypes;
}

export function getScenarioFieldGroups(): BusinessFieldGroup[] {
  return useScenario().businessFieldGroups;
}

export function getScenarioMockDataSources(): Record<string, string> {
  return useScenario().mockDataSources;
}

export function getScenarioMockItems(): any[] {
  return useScenario().defaultMockItems;
}

export function getScenarioRendererMap(): Record<string, Component> {
  return useScenario().rendererMap;
}

export function getScenarioEditorMap(): Record<string, Component> {
  return useScenario().editorMap;
}

export function createScenarioDefaultLayout(): LayoutItem[] {
  return useScenario().createDefaultLayout();
}

// Value resolution using active scenario
export function resolveFieldValue(valueKey: string, data?: FieldValueData): string {
  if (data && data[valueKey] !== undefined) {
    return String(data[valueKey]);
  }
  if (activeScenario && activeScenario.mockDataSources[valueKey]) {
    return activeScenario.mockDataSources[valueKey];
  }
  return valueKey || '***';
}

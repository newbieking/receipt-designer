import type { StorageData } from '@designer/types'

const STORAGE_KEY = 'receipt-designer-data'
const CURRENT_VERSION = 1

export function loadFromStorage(): StorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return createEmptyStorage()
    }
    const data = JSON.parse(raw) as StorageData
    return migrateStorage(data)
  } catch {
    return createEmptyStorage()
  }
}

export function saveToStorage(data: StorageData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save to localStorage:', e)
  }
}

function createEmptyStorage(): StorageData {
  return {
    version: CURRENT_VERSION,
    templates: [],
    activeTemplateId: null,
  }
}

function migrateStorage(data: StorageData): StorageData {
  if (!data.version || data.version < CURRENT_VERSION) {
    data.version = CURRENT_VERSION
  }
  if (!Array.isArray(data.templates)) {
    data.templates = []
  }
  // Migrate printSettings
  for (const template of data.templates) {
    if (!template.printSettings) continue
    const ps = template.printSettings

    // Migrate old PaperType enum values to new 'receipt' | 'standard'
    if (ps.paperType && ps.paperType !== 'receipt' && ps.paperType !== 'standard') {
      ps.paperType = 'standard'
      ps.lodopName = 'CreateCustomPage'
    }
    if (!ps.paperType) ps.paperType = 'receipt'
    if (!ps.lodopName) ps.lodopName = 'CreateCustomPage'
    if (!ps.orientation || ps.orientation === 0) ps.orientation = 1
  }
  return data
}

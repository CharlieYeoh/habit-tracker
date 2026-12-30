import { app, dialog } from 'electron'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { parseHabitStore } from '../core/schema'
import type { HabitStore } from '../core/types'

const EMPTY_STORE: HabitStore = {
  version: 1,
  habits: []
}

function getStorePath(): string {
  return join(app.getPath('userData'), 'habit-store.json')
}

async function writeAtomic(filePath: string, data: HabitStore): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.tmp`
  await writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8')
  await rename(tmpPath, filePath)
}

export async function loadHabitStore(): Promise<HabitStore> {
  const filePath = getStorePath()
  try {
    const rawText = await readFile(filePath, 'utf-8')
    const rawJson: unknown = JSON.parse(rawText)
    const parsed = parseHabitStore(rawJson)
    if (!parsed.success) {
      return EMPTY_STORE
    }
    return parsed.data
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return EMPTY_STORE
    }
    throw err
  }
}

export async function saveHabitStore(store: HabitStore): Promise<HabitStore> {
  const parsed = parseHabitStore(store)
  if (!parsed.success) {
    throw new Error(`Invalid habit store: ${parsed.error.message}`)
  }
  await writeAtomic(getStorePath(), parsed.data)
  return parsed.data
}

export async function exportHabitStore(store: HabitStore): Promise<boolean> {
  const result = await dialog.showSaveDialog({
    title: 'Export Habits',
    defaultPath: 'habits-backup.json',
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  if (result.canceled || !result.filePath) {
    return false
  }
  const parsed = parseHabitStore(store)
  if (!parsed.success) {
    throw new Error(`Cannot export invalid habit store: ${parsed.error.message}`)
  }
  await writeAtomic(result.filePath, parsed.data)
  return true
}

export async function importHabitStore(): Promise<
  | { readonly ok: true; readonly store: HabitStore }
  | { readonly ok: false; readonly reason: 'canceled' | 'invalid'; readonly message?: string }
> {
  const result = await dialog.showOpenDialog({
    title: 'Import Habits',
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  const filePath = result.filePaths[0]
  if (result.canceled || !filePath) {
    return { ok: false, reason: 'canceled' }
  }
  try {
    const rawText = await readFile(filePath, 'utf-8')
    const rawJson: unknown = JSON.parse(rawText)
    const parsed = parseHabitStore(rawJson)
    if (!parsed.success) {
      return { ok: false, reason: 'invalid', message: parsed.error.message }
    }
    await writeAtomic(getStorePath(), parsed.data)
    return { ok: true, store: parsed.data }
  } catch (err) {
    return {
      ok: false,
      reason: 'invalid',
      message: err instanceof Error ? err.message : 'Failed to parse JSON'
    }
  }
}
import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { HabitStore } from '../core/types'

export type ImportResult =
  | { readonly ok: true; readonly store: HabitStore }
  | { readonly ok: false; readonly reason: 'canceled' | 'invalid'; readonly message?: string }

export interface HabitApi {
  readonly load: () => Promise<HabitStore>
  readonly save: (store: HabitStore) => Promise<HabitStore>
  readonly exportJson: (store: HabitStore) => Promise<boolean>
  readonly importJson: () => Promise<ImportResult>
}

const habitApi: HabitApi = {
  load: (): Promise<HabitStore> => ipcRenderer.invoke('habits:load'),
  save: (store: HabitStore): Promise<HabitStore> => ipcRenderer.invoke('habits:save', store),
  exportJson: (store: HabitStore): Promise<boolean> => ipcRenderer.invoke('habits:export', store),
  importJson: (): Promise<ImportResult> => ipcRenderer.invoke('habits:import')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('habitApi', habitApi)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.habitApi = habitApi
}
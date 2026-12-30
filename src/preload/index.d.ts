import { ElectronAPI } from '@electron-toolkit/preload'
import type { HabitApi } from './index'

declare global {
  interface Window {
    electron: ElectronAPI
    habitApi: HabitApi
  }
}
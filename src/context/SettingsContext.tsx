import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface TableView {
  id: string
  name: string
  columns: string[]
}

export interface Settings {
  theme: 'dark' | 'light'
  inventoryColumns: string[]
  tableViews: TableView[]
}

const defaultSettings: Settings = {
  theme: 'dark',
  inventoryColumns: ['name', 'sku', 'quantity', 'price', 'status'],
  tableViews: [],
}

interface SettingsContextType {
  settings: Settings
  updateTheme: (theme: 'dark' | 'light') => void
  updateInventoryColumns: (columns: string[]) => void
  addTableView: (tableView: TableView) => void
  removeTableView: (id: string) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

// eslint-disable-next-line react-refresh/only-export-components
export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('logiflex_settings')
    return saved ? JSON.parse(saved) : defaultSettings
  })

  useEffect(() => {
    localStorage.setItem('logiflex_settings', JSON.stringify(settings))
    document.documentElement.setAttribute('data-theme', settings.theme)
  }, [settings])

  const updateTheme = (theme: 'dark' | 'light') => {
    setSettings((prev) => ({ ...prev, theme }))
  }

  const updateInventoryColumns = (columns: string[]) => {
    setSettings((prev) => ({ ...prev, inventoryColumns: columns }))
  }

  const addTableView = (tableView: TableView) => {
    setSettings((prev) => ({
      ...prev,
      tableViews: [...prev.tableViews, tableView],
    }))
  }

  const removeTableView = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      tableViews: prev.tableViews.filter((tv) => tv.id !== id),
    }))
  }

  return (
    <SettingsContext.Provider
      value={{ settings, updateTheme, updateInventoryColumns, addTableView, removeTableView }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => {
  // eslint-disable-next-line react-refresh/only-export-components
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error('useSettings must be used within SettingsProvider')
  }
  return context
}

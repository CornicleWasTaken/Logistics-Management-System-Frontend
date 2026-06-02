import React, { useState } from 'react'
import { useSettings } from '../context/SettingsContext'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

const availableColumns = {
  name: { key: 'name', label: 'Product Name' },
  sku: { key: 'sku', label: 'SKU' },
  quantity: { key: 'quantity', label: 'Quantity' },
  price: { key: 'unit_price', label: 'Unit Price' },
  status: { key: 'status', label: 'Status' },
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateTheme, updateInventoryColumns } = useSettings()
  const [activeTab, setActiveTab] = useState<'appearance' | 'inventory' | 'tables'>(
    'appearance',
  )

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleColumnToggle = (columnKey: string) => {
    const newColumns = settings.inventoryColumns.includes(columnKey)
      ? settings.inventoryColumns.filter((c) => c !== columnKey)
      : [...settings.inventoryColumns, columnKey]
    updateInventoryColumns(newColumns)
  }

  return (
    <div className="settings-overlay" onClick={handleOverlayClick}>
      <div className="settings-modal">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        <div className="settings-tabs">
          <button
            className={`settings-tab ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            ⚙️ Appearance
          </button>
          <button
            className={`settings-tab ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            📊 Inventory
          </button>
          <button
            className={`settings-tab ${activeTab === 'tables' ? 'active' : ''}`}
            onClick={() => setActiveTab('tables')}
          >
            ➕ Data Tables
          </button>
        </div>

        <div className="settings-panel">
          {activeTab === 'appearance' && (
            <div>
              <div style={{ marginBottom: '1rem' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>
                    {settings.theme === 'dark' ? '🌙' : '☀️'}
                  </span>
                  <span>
                    Currently using {settings.theme === 'dark' ? 'Dark' : 'Light'} theme
                  </span>
                </label>
              </div>
              <button
                onClick={() =>
                  updateTheme(settings.theme === 'dark' ? 'light' : 'dark')
                }
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'} Theme
              </button>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div>
              <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                Toggle columns to show or hide them in the inventory table:
              </p>
              <div className="column-toggle-list">
                {Object.entries(availableColumns).map(([key, { label }]) => (
                  <div key={key} className="column-toggle-item">
                    <input
                      type="checkbox"
                      id={`column-${key}`}
                      checked={settings.inventoryColumns.includes(key)}
                      onChange={() => handleColumnToggle(key)}
                    />
                    <label htmlFor={`column-${key}`}>{label}</label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="construction-notice">
              <span className="icon">🚧</span>
              <h3>Under Construction</h3>
              <p>Custom data tables feature is coming soon!</p>
              <p style={{ marginTop: '1rem' }}>You'll be able to:</p>
              <ul>
                <li>Create custom data tables</li>
                <li>Configure columns</li>
                <li>Set data sources</li>
              </ul>
              <p
                style={{
                  marginTop: '1rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-tertiary)',
                }}
              >
                Check back in the next update!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

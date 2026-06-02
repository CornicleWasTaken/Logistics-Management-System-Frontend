import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSettings } from '../context/SettingsContext'
import api from '../api/client'

async function fetchInventory() {
  const res = await api.get('/api/inventory')
  // Map the backend's 'inventories' array, or fallback to empty array
  return res.data.inventories || []
}

const availableColumns = {
  itemName: { key: 'itemName', label: 'Item Name', dataKey: 'itemName' },
  category: { key: 'category', label: 'Category', dataKey: 'category' },
  quantity: { key: 'quantity', label: 'Quantity', dataKey: 'quantity' },
  warehouse: { key: 'warehouse', label: 'Warehouse', dataKey: 'warehouse' },
  price: { key: 'price', label: 'Price', dataKey: 'price' },
}

export default function InventoryPage() {
  const queryClient = useQueryClient()
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ['inventory'],
    queryFn: fetchInventory,
  })
  const { settings } = useSettings()

  // Map settings columns, filter out old invalid keys like 'sku'
  const visibleColumns = settings.inventoryColumns
    .filter((col) => availableColumns[col as keyof typeof availableColumns])
    .map((col) => availableColumns[col as keyof typeof availableColumns])
  
  // Fallback to all columns if settings are mismatched
  const columnsToShow = visibleColumns.length > 0 ? visibleColumns : Object.values(availableColumns)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editItem, setEditItem] = useState<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deleteItem, setDeleteItem] = useState<any>(null)

  const [formData, setFormData] = useState({
    itemName: '',
    category: '',
    quantity: 0,
    warehouse: '',
    price: 0,
  })

  const handleOpenCreate = () => {
    setFormData({ itemName: '', category: '', quantity: 0, warehouse: '', price: 0 })
    setIsCreateOpen(true)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleOpenEdit = (item: any) => {
    setFormData({
      itemName: item.itemName || '',
      category: item.category || '',
      quantity: item.quantity || 0,
      warehouse: item.warehouse || '',
      price: item.price || 0,
    })
    setEditItem(item)
  }

  const closeDialogs = () => {
    setIsCreateOpen(false)
    setEditItem(null)
    setDeleteItem(null)
  }

  const createMutation = useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: (newItem: any) => api.post('/api/inventory', newItem),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      closeDialogs()
    }
  })

  const updateMutation = useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: (updatedItem: { id: string, data: any }) => api.put(`/api/inventory/${updatedItem.id}`, updatedItem.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      closeDialogs()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      closeDialogs()
    }
  })

  const handleSave = () => {
    if (!formData.itemName || formData.quantity === undefined) {
      alert("Item Name and Quantity are required.")
      return
    }
    if (editItem) {
      updateMutation.mutate({ id: editItem._id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCellValue = (item: any, columnKey: string) => {
    if (columnKey === 'price') return `$${item.price?.toFixed(2) || '0.00'}`
    if (columnKey === 'quantity') return item.quantity
    return item[columnKey]
  }

  return (
    <div>
      <style>{`
        .mui-dialog-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background-color: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(2px);
          display: flex; align-items: center; justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.2s ease-out forwards;
        }
        
        .mui-dialog-box {
          background-color: var(--bg-secondary, #1a1a1a);
          padding: 2.5rem;
          border-radius: 12px;
          min-width: 400px;
          max-width: 500px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          color: var(--text-primary, #ffffff);
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          border: 1px solid var(--border-color, #333);
          animation: slideUp 0.3s ease-out forwards;
        }
        
        .mui-dialog-header {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0;
          color: var(--text-primary, #fff);
        }

        .mui-input-group {
          position: relative;
          margin-top: 1rem;
        }

        .mui-input {
          width: 100%;
          padding: 10px 0 5px 0;
          background: transparent;
          border: none;
          border-bottom: 2px solid var(--border-color, #555);
          color: var(--text-primary, #fff);
          font-size: 1rem;
          outline: none;
          transition: border-color 0.3s ease;
        }

        .mui-input:focus {
          border-bottom-color: #3b82f6;
        }

        .mui-label {
          position: absolute;
          top: 10px;
          left: 0;
          font-size: 1rem;
          color: #aaa;
          pointer-events: none;
          transition: all 0.3s ease;
        }

        /* Float the label when input is focused or not empty (via placeholder-shown hack) */
        .mui-input:focus ~ .mui-label,
        .mui-input:not(:placeholder-shown) ~ .mui-label {
          top: -12px;
          font-size: 0.8rem;
          color: #3b82f6;
        }
        
        .mui-input:not(:focus):not(:placeholder-shown) ~ .mui-label {
          color: #aaa;
        }

        .mui-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .mui-btn {
          padding: 0.6rem 1.5rem;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-size: 0.9rem;
        }

        .mui-btn:active:not(:disabled) {
          transform: translateY(2px);
          box-shadow: 0 1px 2px rgba(0,0,0,0.2);
        }

        .mui-btn:hover:not(:disabled) {
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
          filter: brightness(1.1);
        }

        .mui-btn-accept {
          background-color: #22c55e;
          color: white;
        }
        
        .mui-btn-accept:disabled {
          background-color: #166534;
          color: #888;
          cursor: not-allowed;
          box-shadow: none;
        }

        .mui-btn-decline {
          background-color: #ef4444;
          color: black;
        }

        .fab-button {
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          font-size: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(59,130,246,0.3);
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .fab-button:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 14px rgba(59,130,246,0.5);
        }
        
        .fab-button:active {
          transform: scale(0.95);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Inventory</h1>
          <p>Manage your product inventory and stock levels</p>
        </div>
        <button onClick={handleOpenCreate} className="fab-button" title="Create New Item">
          +
        </button>
      </div>



      {isLoading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading inventory...</p>
        </div>
      ) : error ? (
        <div style={{ background: 'rgba(255, 68, 68, 0.1)', color: '#ff4444', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          Error loading inventory. Please try again.
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {columnsToShow.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data.map((item: any) => (
                  <tr key={item._id || item.id}>
                    {columnsToShow.map((col) => (
                      <td key={col.key}>{renderCellValue(item, col.key)}</td>
                    ))}
                    <td>
                      <button onClick={() => handleOpenEdit(item)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', marginRight: '0.5rem' }} title="Edit">✏️</button>
                      <button onClick={() => setDeleteItem(item)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }} title="Delete">🗑️</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columnsToShow.length + 1} style={{ textAlign: 'center', padding: '2rem' }}>
                    No inventory items found. Add one to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Dialog (Create/Edit) */}
      {(isCreateOpen || editItem) && (
        <div className="mui-dialog-overlay">
          <div className="mui-dialog-box">
            <h2 className="mui-dialog-header">{editItem ? 'Edit Item' : 'Create New Item'}</h2>
            
            <div className="mui-input-group">
              <input className="mui-input" type="text" placeholder=" " value={formData.itemName} onChange={(e) => setFormData({...formData, itemName: e.target.value})} />
              <label className="mui-label">Item Name *</label>
            </div>

            <div className="mui-input-group">
              <input className="mui-input" type="text" placeholder=" " value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
              <label className="mui-label">Category</label>
            </div>

            <div className="mui-input-group">
              <input className="mui-input" type="number" placeholder=" " value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: Number(e.target.value)})} />
              <label className="mui-label">Quantity *</label>
            </div>

            <div className="mui-input-group">
              <input className="mui-input" type="text" placeholder=" " value={formData.warehouse} onChange={(e) => setFormData({...formData, warehouse: e.target.value})} />
              <label className="mui-label">Warehouse</label>
            </div>

            <div className="mui-input-group">
              <input className="mui-input" type="number" step="0.01" placeholder=" " value={formData.price} onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} />
              <label className="mui-label">Price</label>
            </div>

            <div className="mui-actions">
              <button onClick={closeDialogs} className="mui-btn mui-btn-decline">Decline</button>
              <button onClick={handleSave} className="mui-btn mui-btn-accept" disabled={createMutation.isPending || updateMutation.isPending}>
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      {deleteItem && (
        <div className="mui-dialog-overlay">
          <div className="mui-dialog-box" style={{ maxWidth: '400px' }}>
            <h2 className="mui-dialog-header">Delete Item</h2>
            <p style={{ color: '#ef4444', margin: '0', fontSize: '1rem', fontWeight: '500' }}>
              Are you sure you want to delete? This action is permanent.
            </p>
            
            <div style={{ background: 'var(--bg-primary, rgba(0,0,0,0.2))', border: '1px solid var(--border-color, #333)', padding: '1.2rem', borderRadius: '8px', lineHeight: '1.6' }}>
              <div><span style={{color: '#aaa'}}>Name:</span> <strong style={{marginLeft: '0.5rem'}}>{deleteItem.itemName}</strong></div>
              <div><span style={{color: '#aaa'}}>Quantity:</span> <strong style={{marginLeft: '0.5rem'}}>{deleteItem.quantity}</strong></div>
              <div><span style={{color: '#aaa'}}>Price:</span> <strong style={{marginLeft: '0.5rem'}}>${deleteItem.price?.toFixed(2) || '0.00'}</strong></div>
            </div>

            <div className="mui-actions">
              <button onClick={closeDialogs} className="mui-btn mui-btn-decline">Decline</button>
              <button onClick={() => deleteMutation.mutate(deleteItem._id)} className="mui-btn mui-btn-accept" disabled={deleteMutation.isPending}>
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

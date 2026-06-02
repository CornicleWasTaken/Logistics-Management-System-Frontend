import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../api/client'

async function fetchOrders(params = {}) {
  const res = await api.get('/api/orders', { params })
  return res.data
}

export default function OrdersPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [keyword, setKeyword] = useState('')

  const { data = { items: [], total: 0 }, isLoading, refetch } = useQuery({
    queryKey: ['orders', page, limit, keyword],
    queryFn: () => fetchOrders({ page, limit, keyword }),
  })

  const statusBadgeClass = (status: string) => {
    if (status === 'delivered') return 'badge-success'
    if (status === 'shipped') return 'badge-info'
    if (status === 'pending') return 'badge-warning'
    return 'badge-error'
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>Orders</h1>
        <p>Track and manage all customer orders</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div>
          <label style={{ fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
            Search Orders
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value)
              setPage(1)
            }}
            placeholder="Order ID, customer..."
            className="form-input"
          />
        </div>

        <div>
          <label style={{ fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
            Page Size
          </label>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value))
              setPage(1)
            }}
            className="form-input"
          >
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={30}>30 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button
            onClick={() => refetch()}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading orders...</p>
        </div>
      ) : data && data.items && data.items.length > 0 ? (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((o: any) => (
                  <tr key={o.id}>
                    <td><code style={{ background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{o.id}</code></td>
                    <td>{o.customer}</td>
                    <td>{o.itemName}</td>
                    <td>{o.quantity}</td>
                    <td><span className={`badge ${statusBadgeClass(o.status)}`}>{o.status}</span></td>
                    <td>{new Date(o.created_at || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.5rem',
            padding: '1rem',
            background: 'var(--bg-secondary)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Page <strong>{page}</strong> • {data.items.length} results
              {data.total && <> of {data.total} total</>}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ← Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={data.items.length < limit}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                Next →
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <h3>No orders found</h3>
          <p>No orders match your search criteria</p>
        </div>
      )}
    </div>
  )
}

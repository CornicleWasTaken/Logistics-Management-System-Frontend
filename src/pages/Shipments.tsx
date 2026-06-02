import { useQuery } from '@tanstack/react-query'
import api from '../api/client'

async function fetchShipments() {
  const res = await api.get('/api/shipments')
  return res.data
}

export default function ShipmentsPage() {
  const { data = [], isLoading, refetch } = useQuery({
    queryKey: ['shipments'],
    queryFn: fetchShipments,
  })

  const statusBadgeClass = (status: string) => {
    if (status === 'delivered') return 'badge-success'
    if (status === 'in_transit') return 'badge-info'
    if (status === 'pending') return 'badge-warning'
    return 'badge-error'
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>Shipments</h1>
        <p>Track shipments and delivery status</p>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <button
          onClick={() => refetch()}
          className="btn btn-primary"
          style={{ width: 'auto', padding: '0.75rem 1.5rem' }}
        >
          🔄 Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading shipments...</p>
        </div>
      ) : data && data.length > 0 ? (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Order ID</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Est. Delivery</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s: any) => (
                <tr key={s.id}>
                  <td><code style={{ background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{s.trackingId}</code></td>
                  <td><code style={{ background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{s.orderId}</code></td>
                  <td>{s.destination || 'N/A'}</td>
                  <td><span className={`badge ${statusBadgeClass(s.status)}`}>{s.status}</span></td>
                  <td>{s.estimatedDelivery ? new Date(s.estimatedDelivery).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <h3>No shipments</h3>
          <p>No active shipments at the moment</p>
        </div>
      )}
    </div>
  )
}

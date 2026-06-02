import { useQuery } from '@tanstack/react-query'
import api from '../api/client'

async function fetchStats() {
  const res = await api.get('/api/dashboard/stats')
  return res.data
}

export default function AdminStatsPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
  })

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading admin statistics...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>📊 Admin Statistics</h1>
        <p>System-wide analytics and insights</p>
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

      {data ? (
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '1.5rem',
          fontFamily: 'monospace',
          fontSize: '0.875rem',
          overflow: 'auto',
          maxHeight: '600px',
        }}>
          <pre style={{
            margin: 0,
            color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
          }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="empty-state">
          <h3>No data available</h3>
          <p>Statistics could not be loaded</p>
        </div>
      )}
    </div>
  )
}

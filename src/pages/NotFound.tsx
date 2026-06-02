import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="auth-container" style={{ minHeight: '100vh' }}>
      <div className="auth-card" style={{ maxWidth: '500px', textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚫</div>
        <h1>Page Not Found</h1>
        <p className="subtitle">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div style={{ marginTop: '2rem' }}>
          <Link to="/dashboard" className="btn btn-primary" style={{ display: 'inline-block' }}>
            ← Back to Dashboard
          </Link>
        </div>

        <div style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          Error Code: 404
        </div>
      </div>
    </div>
  )
}

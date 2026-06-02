export default function DashboardPage() {
  const stats = [
    { label: 'Total Inventory', value: '1,234', change: '+12%', icon: '📦' },
    { label: 'Active Orders', value: '456', change: '+8%', icon: '🛒' },
    { label: 'Pending Shipments', value: '89', change: '-3%', icon: '🚚' },
    { label: 'Low Stock Items', value: '23', change: '+5%', icon: '⚠️' },
  ]

  return (
    <div>
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your logistics overview.</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{stat.icon}</div>
            <div className="label">{stat.label}</div>
            <div className="value">{stat.value}</div>
            <div className={stat.change.startsWith('-') ? 'change negative' : 'change'}>
              {stat.change} from last month
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '2rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>SKU</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Widget A</td>
                <td>SKU-001</td>
                <td>450</td>
                <td><span className="badge badge-success">In Stock</span></td>
              </tr>
              <tr>
                <td>Widget B</td>
                <td>SKU-002</td>
                <td>12</td>
                <td><span className="badge badge-warning">Low Stock</span></td>
              </tr>
              <tr>
                <td>Widget C</td>
                <td>SKU-003</td>
                <td>0</td>
                <td><span className="badge badge-error">Out of Stock</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

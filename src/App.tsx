import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import { ThemeProvider } from './context/ThemeContext'
import Shell from './components/Shell'
import { AuthProvider } from './auth/AuthContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from './pages/Login'
import RegisterPage from './pages/Register'
import DashboardPage from './pages/Dashboard'
import InventoryPage from './pages/Inventory'
import OrdersPage from './pages/Orders'
import ShipmentsPage from './pages/Shipments'
import AdminStatsPage from './pages/AdminStats'
import NotFound from './pages/NotFound'
import './App.css'

const qc = new QueryClient()

function App() {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <QueryClientProvider client={qc}>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<Shell />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/shipments" element={<ShipmentsPage />} />
                  <Route path="/admin/stats" element={<AdminStatsPage />} />
                  <Route index element={<Navigate to="/dashboard" replace />} />
                </Route>

                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SettingsProvider>
  )
}

export default App

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Orders from './pages/Orders'
import Users from './pages/Users'
import Messages from './pages/Messages'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!isAdmin) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-2xl font-display mb-3">Access Denied</p>
        <p className="text-gray-500 text-sm">This account does not have admin privileges.</p>
        <button onClick={() => { localStorage.clear(); window.location.href = '/login' }}
          className="mt-6 btn-primary btn">Back to Login</button>
      </div>
    </div>
  )
  return <>{children}</>
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="orders" element={<Orders />} />
            <Route path="messages" element={<Messages />} />
            <Route path="users" element={<Users />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App

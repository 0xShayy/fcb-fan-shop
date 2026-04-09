import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Bestsellers from './pages/Bestsellers'
import Favorites from './pages/Favorites'
import Layout from './components/layout/Layout'
import Home from "./pages/Home"
import ProtectedRoute from './components/routes/ProtectedRoute'
import PublicRoute from './components/routes/PublicRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home/></Layout>}/>
        <Route path="/collections/bestsellers" element={<Layout><Bestsellers /></Layout>} />
        <Route path="/favorites" element={
          <ProtectedRoute>
            <Layout><Favorites /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/login" element={
          <PublicRoute>
             <Login />
          </PublicRoute>
          } />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

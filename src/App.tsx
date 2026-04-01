import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import Encrypt from './pages/Encrypt'
import Decrypt from './pages/Decrypt'
import History from './pages/History'
import Types from './pages/Types'
import Tools from './pages/Tools'
import Quiz from './pages/Quiz'
import QA from './pages/QA'
import Contact from './pages/Contact'
import EvenjoHome from './themes/evenjo/EvenjoHome'

interface RequireAuthProps {
  children: React.ReactElement
}

function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation()

  let isLoggedIn = false
  try {
    const raw = localStorage.getItem('crypto-image-user')
    if (raw) {
      const parsed = JSON.parse(raw) as { loggedIn?: boolean }
      isLoggedIn = !!parsed?.loggedIn
    }
  } catch {
    isLoggedIn = false
  }

  if (!isLoggedIn && location.pathname !== '/login' && location.pathname !== '/signup') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

function AppRoutes() {
  const location = useLocation()
  return (
    <Routes location={location} key={location.pathname}>
      <Route
        path="/"
        element={
          <RequireAuth>
            <Home />
          </RequireAuth>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        }
      />
      <Route
        path="/encrypt"
        element={
          <RequireAuth>
            <Encrypt />
          </RequireAuth>
        }
      />
      <Route
        path="/decrypt"
        element={
          <RequireAuth>
            <Decrypt />
          </RequireAuth>
        }
      />
      <Route
        path="/history"
        element={
          <RequireAuth>
            <History />
          </RequireAuth>
        }
      />
      <Route
        path="/learn/history"
        element={
          <RequireAuth>
            <History />
          </RequireAuth>
        }
      />
      <Route
        path="/learn/types"
        element={
          <RequireAuth>
            <Types />
          </RequireAuth>
        }
      />
      <Route
        path="/learn/tools"
        element={
          <RequireAuth>
            <Tools />
          </RequireAuth>
        }
      />
      <Route
        path="/quiz"
        element={
          <RequireAuth>
            <Quiz />
          </RequireAuth>
        }
      />
      <Route
        path="/qa"
        element={
          <RequireAuth>
            <QA />
          </RequireAuth>
        }
      />
      <Route
        path="/contact"
        element={
          <RequireAuth>
            <Contact />
          </RequireAuth>
        }
      />
      <Route
        path="/theme/evenjo"
        element={
          <RequireAuth>
            <EvenjoHome />
          </RequireAuth>
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AppRoutes />
      </Layout>
    </BrowserRouter>
  )
}

export default App

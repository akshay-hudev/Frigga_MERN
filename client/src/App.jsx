import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import { useAuth } from './context/AuthContext.jsx';

// The dashboard pulls in the chart library; loading it separately keeps the sign-in pages light.
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const loading = <p className="grid min-h-screen place-items-center text-muted-foreground">Loading…</p>;

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Suspense fallback={loading}>
              <Dashboard />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

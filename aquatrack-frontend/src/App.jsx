import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout
import AppLayout from './components/layout/AppLayout';

// Auth
import LoginPage from './pages/auth/LoginPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PropertiesPage from './pages/admin/PropertiesPage';
import OwnersPage from './pages/admin/OwnersPage';
import ReadingsPage from './pages/admin/ReadingsPage';
import BillsPage from './pages/admin/BillsPage';
import RatesPage from './pages/admin/RatesPage';

// Owner pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerBillsPage from './pages/owner/OwnerBillsPage';
import OwnerReadingsPage from './pages/owner/OwnerReadingsPage';

function RequireAuth({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={
        user ? <Navigate to={user.role === 'Admin' ? '/admin' : '/owner'} replace /> : <LoginPage />
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <RequireAuth role="Admin"><AppLayout /></RequireAuth>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="properties" element={<PropertiesPage />} />
        <Route path="owners" element={<OwnersPage />} />
        <Route path="readings" element={<ReadingsPage />} />
        <Route path="bills" element={<BillsPage />} />
        <Route path="rates" element={<RatesPage />} />
      </Route>

      {/* Owner routes */}
      <Route path="/owner" element={
        <RequireAuth role="Owner"><AppLayout /></RequireAuth>
      }>
        <Route index element={<OwnerDashboard />} />
        <Route path="bills" element={<OwnerBillsPage />} />
        <Route path="readings" element={<OwnerReadingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={
        user
          ? <Navigate to={user.role === 'Admin' ? '/admin' : '/owner'} replace />
          : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}

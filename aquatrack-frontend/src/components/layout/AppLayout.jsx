import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{
        marginLeft: 'var(--sidebar-width)',
        flex: 1, minHeight: '100vh',
        padding: '2rem',
        background: 'var(--slate-50)'
      }}>
        <Outlet />
      </main>
    </div>
  );
}

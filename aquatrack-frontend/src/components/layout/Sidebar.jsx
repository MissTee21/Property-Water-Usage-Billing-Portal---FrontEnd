import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Building2, Users, Droplets,
  Receipt, Settings, LogOut, Gauge
} from 'lucide-react';

const adminNav = [
  { to: '/admin',            icon: LayoutDashboard, label: 'Dashboard',      end: true },
  { to: '/admin/properties', icon: Building2,       label: 'Properties'              },
  { to: '/admin/owners',     icon: Users,           label: 'Owners'                  },
  { to: '/admin/readings',   icon: Droplets,        label: 'Water Readings'          },
  { to: '/admin/bills',      icon: Receipt,         label: 'Billing'                 },
  { to: '/admin/rates',      icon: Settings,        label: 'Rates & Config'          },
];

const ownerNav = [
  { to: '/owner',          icon: LayoutDashboard, label: 'Dashboard',    end: true },
  { to: '/owner/bills',    icon: Receipt,         label: 'My Bills'               },
  { to: '/owner/readings', icon: Droplets,        label: 'Usage History'          },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const nav = isAdmin ? adminNav : ownerNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      position: 'fixed',
      left: 0, top: 0,
      background: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      borderRight: '1px solid var(--water-200)',
      boxShadow: '2px 0 12px rgba(14,165,233,0.07)',
    }}>

      {/* Logo */}
      <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid var(--water-100)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(14,165,233,0.30)',
          }}>
            <Gauge size={18} color="white" />
          </div>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 16,
              fontWeight: 700, color: '#0369a1', lineHeight: 1,
            }}>
              AquaTrack
            </div>
            <div style={{ fontSize: 11, color: 'var(--water-400)', marginTop: 2 }}>
              {isAdmin ? 'Admin Portal' : 'Owner Portal'}
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0.75rem', overflowY: 'auto' }}>
        {nav.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 'var(--radius-md)',
              marginBottom: 2, fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? '#0284c7' : '#64748b',
              background: isActive ? 'var(--water-100)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--water-500)' : '3px solid transparent',
              transition: 'all 0.15s',
            })}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid var(--water-100)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 12px', marginBottom: 6,
          background: 'var(--water-50)', borderRadius: 'var(--radius-md)',
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 600, color: 'white',
          }}>
            {user?.fullName?.[0]?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{
              fontSize: 13, fontWeight: 500, color: '#0369a1',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {user?.fullName}
            </div>
            <div style={{ fontSize: 11, color: 'var(--water-400)' }}>
              {user?.role}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, width: '100%',
            padding: '8px 12px', borderRadius: 'var(--radius-md)',
            fontSize: 13, color: '#94a3b8', transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--water-100)';
            e.currentTarget.style.color = '#0284c7';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#94a3b8';
          }}
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </aside>
  );
}
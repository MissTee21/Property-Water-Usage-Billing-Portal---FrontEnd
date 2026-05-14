import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getOwnerDashboard } from '../../utils/api';
import { LoadingSpinner, StatusBadge } from '../../components/ui';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Building2, Receipt, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.ownerId) {
      getOwnerDashboard(user.ownerId).then(r => setData(r.data)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) return <LoadingSpinner />;

  if (!user?.ownerId) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <div style={{ fontSize: 48, marginBottom: '1rem' }}>
          <Building2 size={52} color="var(--slate-300)" style={{ margin: '0 auto' }} />
        </div>
        <h2 style={{ fontSize: 20, marginBottom: '0.5rem', color: 'var(--slate-600)' }}>No Properties Linked</h2>
        <p style={{ fontSize: 14, color: 'var(--slate-400)' }}>Your account has not been linked to any properties yet. Please contact your administrator.</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--font-display)' }}>Welcome, {data.ownerName}</h1>
        <p style={{ fontSize: 14, color: 'var(--slate-500)', marginTop: 2 }}>Here's an overview of your water usage and billing</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="stat-card-label">Properties</span>
            <Building2 size={18} color="var(--green-600)" />
          </div>
          <div className="stat-card-value">{data.totalProperties}</div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="stat-card-label">Outstanding</span>
            <AlertCircle size={18} color="#d97706" />
          </div>
          <div className="stat-card-value" style={{ fontSize: 20, color: data.totalOutstanding > 0 ? '#d97706' : 'var(--slate-900)' }}>
            R {data.totalOutstanding.toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="stat-card-label">Total Paid</span>
            <CheckCircle size={18} color="var(--green-600)" />
          </div>
          <div className="stat-card-value" style={{ fontSize: 20, color: 'var(--green-700)' }}>
            R {data.totalPaid.toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="stat-card-label">Recent Bills</span>
            <Receipt size={18} color="var(--slate-500)" />
          </div>
          <div className="stat-card-value">{data.recentBills.length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {/* Property summaries */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: '1rem', color: 'var(--slate-700)' }}>My Properties</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.properties.map(p => (
              <div key={p.propertyId} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 14px', background: 'var(--slate-50)', borderRadius: 10,
                border: '1px solid var(--slate-100)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--green-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={16} color="var(--green-700)" />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--slate-800)' }}>{p.propertyName}</div>
                    <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>Last reading: {p.lastUsage.toFixed(2)} kL</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: p.outstandingAmount > 0 ? '#d97706' : 'var(--green-700)' }}>
                    R {p.outstandingAmount.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--slate-400)' }}>outstanding</div>
                </div>
              </div>
            ))}
            {data.properties.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--slate-400)', textAlign: 'center', padding: '1rem' }}>No properties assigned.</p>
            )}
          </div>
        </div>

        {/* Recent bills */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: '1rem', color: 'var(--slate-700)' }}>Recent Bills</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.recentBills.map(b => (
              <div key={b.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 9, border: '1px solid var(--slate-100)'
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--slate-800)' }}>{b.propertyName}</div>
                  <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>Due {format(new Date(b.dueDate), 'dd MMM yyyy')}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>R {b.amount.toFixed(2)}</span>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
            {data.recentBills.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--slate-400)', textAlign: 'center', padding: '1rem' }}>No bills yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { getAdminDashboard } from '../../utils/api';
import { LoadingSpinner, StatusBadge } from '../../components/ui';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Building2, Users, Droplets, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  const stats = [
    { label: 'Total Properties', value: data.totalProperties, icon: Building2, color: 'var(--green-700)', bg: 'var(--green-50)' },
    { label: 'Registered Owners', value: data.totalOwners, icon: Users, color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Readings This Month', value: data.totalReadingsThisMonth, icon: Droplets, color: '#0284c7', bg: '#f0f9ff' },
    { label: 'Outstanding (R)', value: `R ${data.totalOutstandingAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`, icon: AlertCircle, color: '#d97706', bg: '#fffbeb' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--font-display)', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ fontSize: 14, color: 'var(--slate-500)' }}>Overview of your water management system</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="stat-card-label">{label}</span>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
            </div>
            <div className="stat-card-value" style={{ fontSize: 22 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Second row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {/* Usage chart */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: '1.25rem', color: 'var(--slate-700)' }}>Monthly Usage & Billing (kL / R)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.monthlyUsage}>
              <defs>
                <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--green-500)" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="var(--green-500)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--slate-100)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--slate-500)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--slate-500)' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--slate-200)', fontSize: 13 }} />
              <Area type="monotone" dataKey="totalUsage" stroke="var(--green-600)" strokeWidth={2} fill="url(#colorUsage)" name="Usage (kL)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bill status summary */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: '1.25rem', color: 'var(--slate-700)' }}>Bill Status</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ fontSize: 14, color: 'var(--slate-600)' }}>Unpaid</span>
              </div>
              <span style={{ fontWeight: 600, fontSize: 18, fontFamily: 'var(--font-display)' }}>{data.unpaidBills}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
                <span style={{ fontSize: 14, color: 'var(--slate-600)' }}>Overdue</span>
              </div>
              <span style={{ fontWeight: 600, fontSize: 18, fontFamily: 'var(--font-display)' }}>{data.overdueBills}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--slate-100)', paddingTop: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--slate-500)', marginBottom: 4 }}>Collected this month</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--green-700)' }}>
                R {data.totalCollectedThisMonth.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent bills */}
      <div className="card">
        <h3 style={{ fontSize: 15, marginBottom: '1rem', color: 'var(--slate-700)' }}>Recent Bills</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Bill #</th>
              <th>Property</th>
              <th>Amount</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.recentBills.map(b => (
              <tr key={b.id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--slate-500)', fontSize: 12 }}>#{String(b.id).padStart(6, '0')}</td>
                <td style={{ fontWeight: 500, color: 'var(--slate-800)' }}>{b.propertyName}</td>
                <td>R {b.amount.toFixed(2)}</td>
                <td style={{ color: 'var(--slate-500)' }}>{format(new Date(b.dueDate), 'dd MMM yyyy')}</td>
                <td><StatusBadge status={b.status} /></td>
              </tr>
            ))}
            {data.recentBills.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--slate-400)', padding: '2rem' }}>No bills yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

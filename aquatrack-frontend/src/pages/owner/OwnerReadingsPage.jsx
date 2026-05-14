import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getOwnerByUser, getReadings } from '../../utils/api';
import { LoadingSpinner, EmptyState } from '../../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Droplets } from 'lucide-react';
import { format } from 'date-fns';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function OwnerReadingsPage() {
  const { user } = useAuth();
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const [selectedProp, setSelectedProp] = useState('');

  useEffect(() => {
    if (!user?.ownerId) { setLoading(false); return; }

    getOwnerByUser(user.userId).then(r => {
      const props = r.data.properties || [];
      setProperties(props);
      if (props.length > 0) {
        setSelectedProp(props[0].id.toString());
      }
    }).catch(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!selectedProp) return;
    setLoading(true);
    getReadings({ propertyId: selectedProp })
      .then(r => setReadings(r.data))
      .finally(() => setLoading(false));
  }, [selectedProp]);

  const chartData = readings.slice(0, 12).reverse().map(r => ({
    name: `${MONTHS[r.month - 1].slice(0, 3)} ${r.year}`,
    usage: parseFloat(r.usage.toFixed(2))
  }));

  const avgUsage = readings.length ? (readings.reduce((s, r) => s + r.usage, 0) / readings.length).toFixed(2) : 0;
  const maxUsage = readings.length ? Math.max(...readings.map(r => r.usage)).toFixed(2) : 0;

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Usage History</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>Monthly water consumption records</p>
        </div>
      </div>

      {properties.length > 1 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <select className="form-input" style={{ maxWidth: 280 }} value={selectedProp}
            onChange={e => setSelectedProp(e.target.value)}>
            {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      )}

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: '1.5rem', maxWidth: 600 }}>
        <div className="stat-card">
          <div className="stat-card-label">Total Readings</div>
          <div className="stat-card-value">{readings.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Avg Usage</div>
          <div className="stat-card-value" style={{ fontSize: 20 }}>{avgUsage} <span style={{ fontSize: 13, fontWeight: 400 }}>kL</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Highest Usage</div>
          <div className="stat-card-value" style={{ fontSize: 20 }}>{maxUsage} <span style={{ fontSize: 13, fontWeight: 400 }}>kL</span></div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: 15, marginBottom: '1.25rem', color: 'var(--slate-700)' }}>Monthly Consumption (kL)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--slate-100)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--slate-500)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--slate-500)' }} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid var(--slate-200)', fontSize: 13 }}
                formatter={v => [`${v} kL`, 'Usage']}
              />
              <Bar dataKey="usage" fill="var(--green-600)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Period</th>
              <th>Previous Reading (kL)</th>
              <th>Current Reading (kL)</th>
              <th>Usage (kL)</th>
              <th>Reading Date</th>
              <th>Billed</th>
            </tr>
          </thead>
          <tbody>
            {readings.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{MONTHS[r.month - 1]} {r.year}</td>
                <td>{r.previousReading.toFixed(2)}</td>
                <td>{r.currentReading.toFixed(2)}</td>
                <td>
                  <span style={{ fontWeight: 600, color: r.usage > 50 ? 'var(--red-500)' : 'var(--green-700)' }}>
                    {r.usage.toFixed(2)}
                  </span>
                </td>
                <td style={{ fontSize: 13, color: 'var(--slate-500)' }}>{format(new Date(r.readingDate), 'dd MMM yyyy')}</td>
                <td>
                  <span className={`badge ${r.hasBill ? 'badge-green' : 'badge-slate'}`}>
                    {r.hasBill ? 'Yes' : 'No'}
                  </span>
                </td>
              </tr>
            ))}
            {readings.length === 0 && (
              <tr><td colSpan={6}><EmptyState icon={Droplets} message="No usage readings found for this property." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

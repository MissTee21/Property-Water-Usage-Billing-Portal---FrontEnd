import { useEffect, useState } from 'react';
import { getRates, createRate } from '../../utils/api';
import { Modal, LoadingSpinner } from '../../components/ui';
import toast from 'react-hot-toast';
import { Plus, Settings, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function RatesPage() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    ratePerUnit: '', baseCharge: '', tier: 'Standard',
    effectiveFrom: format(new Date(), 'yyyy-MM-dd')
  });

  const load = () => getRates().then(r => setRates(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await createRate({
        ratePerUnit: parseFloat(form.ratePerUnit),
        baseCharge: parseFloat(form.baseCharge),
        tier: form.tier,
        effectiveFrom: form.effectiveFrom
      });
      toast.success('New rate created — previous rates deactivated');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create rate');
    } finally { setSaving(false); }
  };

  const active = rates.find(r => r.isActive);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rates & Configuration</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>Manage water tariff rates</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> New Rate</button>
      </div>

      {/* Active rate highlight */}
      {active && (
        <div style={{
          background: 'linear-gradient(135deg, var(--green-900), var(--green-700))',
          borderRadius: 'var(--radius-lg)', padding: '1.5rem 2rem',
          marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap'
        }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--green-300)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Current Active Rate</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'white' }}>
              R {active.ratePerUnit.toFixed(2)} <span style={{ fontSize: 16, fontWeight: 400, color: 'var(--green-200)' }}>per kL</span>
            </div>
          </div>
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '2rem' }}>
            <div style={{ fontSize: 12, color: 'var(--green-300)', marginBottom: 4 }}>Base / Service Charge</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'white' }}>R {active.baseCharge.toFixed(2)}</div>
          </div>
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '2rem' }}>
            <div style={{ fontSize: 12, color: 'var(--green-300)', marginBottom: 4 }}>Tier</div>
            <div style={{ fontSize: 16, color: 'white' }}>{active.tier}</div>
          </div>
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '2rem' }}>
            <div style={{ fontSize: 12, color: 'var(--green-300)', marginBottom: 4 }}>Effective From</div>
            <div style={{ fontSize: 16, color: 'white' }}>{format(new Date(active.effectiveFrom), 'dd MMM yyyy')}</div>
          </div>
        </div>
      )}

      {/* Rate history */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--slate-100)' }}>
          <h3 style={{ fontSize: 14, color: 'var(--slate-700)' }}>Rate History</h3>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Tier</th>
              <th>Rate per kL (R)</th>
              <th>Base Charge (R)</th>
              <th>Effective From</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rates.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{r.tier}</td>
                <td style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>R {r.ratePerUnit.toFixed(2)}</td>
                <td>R {r.baseCharge.toFixed(2)}</td>
                <td style={{ fontSize: 13, color: 'var(--slate-500)' }}>{format(new Date(r.effectiveFrom), 'dd MMM yyyy')}</td>
                <td>
                  {r.isActive
                    ? <span className="badge badge-green" style={{ display: 'inline-flex', gap: 5 }}><CheckCircle size={11} /> Active</span>
                    : <span className="badge badge-slate">Inactive</span>
                  }
                </td>
              </tr>
            ))}
            {rates.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--slate-400)', padding: '2rem' }}>No rates configured yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* New Rate Modal */}
      {showForm && (
        <Modal title="Add New Water Rate" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" form="rate-form" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Create Rate'}
            </button>
          </>}>
          <div style={{ padding: '0.75rem 1rem', background: 'var(--amber-100)', borderRadius: 8, marginBottom: '1rem', fontSize: 13, color: '#92400e' }}>
            Creating a new rate will deactivate the current active rate.
          </div>
          <form id="rate-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Rate per kL (R) *</label>
                <input className="form-input" type="number" step="0.01" value={form.ratePerUnit}
                  onChange={e => setForm(p => ({ ...p, ratePerUnit: e.target.value }))} required placeholder="12.50" />
              </div>
              <div className="form-group">
                <label className="form-label">Base Charge (R) *</label>
                <input className="form-input" type="number" step="0.01" value={form.baseCharge}
                  onChange={e => setForm(p => ({ ...p, baseCharge: e.target.value }))} required placeholder="85.00" />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Tier</label>
                <select className="form-input" value={form.tier} onChange={e => setForm(p => ({ ...p, tier: e.target.value }))}>
                  <option>Standard</option>
                  <option>Low Income</option>
                  <option>Commercial</option>
                  <option>Industrial</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Effective From *</label>
                <input className="form-input" type="date" value={form.effectiveFrom}
                  onChange={e => setForm(p => ({ ...p, effectiveFrom: e.target.value }))} required />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

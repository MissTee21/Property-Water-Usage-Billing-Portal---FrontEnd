import { useEffect, useState } from 'react';
import { getReadings, createReading, deleteReading, getProperties } from '../../utils/api';
import { Modal, LoadingSpinner, ConfirmDialog, EmptyState } from '../../components/ui';
import toast from 'react-hot-toast';
import { Plus, Trash2, Droplets } from 'lucide-react';
import { format } from 'date-fns';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i);

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filterProp, setFilterProp] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [form, setForm] = useState({
    propertyId: '', previousReading: '', currentReading: '',
    readingDate: format(new Date(), 'yyyy-MM-dd'),
    month: new Date().getMonth() + 1, year: currentYear, notes: ''
  });

  const load = async () => {
    const params = {};
    if (filterProp) params.propertyId = filterProp;
    if (filterYear) params.year = filterYear;
    const [rRes, pRes] = await Promise.all([getReadings(params), getProperties()]);
    setReadings(rRes.data);
    setProperties(pRes.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filterProp, filterYear]);

  const usage = form.currentReading && form.previousReading
    ? (parseFloat(form.currentReading) - parseFloat(form.previousReading)).toFixed(2)
    : null;

  const handleSave = async e => {
    e.preventDefault();
    if (parseFloat(form.currentReading) < parseFloat(form.previousReading)) {
      toast.error('Current reading cannot be less than previous reading');
      return;
    }
    setSaving(true);
    try {
      await createReading({
        propertyId: parseInt(form.propertyId),
        previousReading: parseFloat(form.previousReading),
        currentReading: parseFloat(form.currentReading),
        readingDate: form.readingDate,
        month: parseInt(form.month),
        year: parseInt(form.year),
        notes: form.notes || null
      });
      toast.success('Reading captured');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save reading');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteReading(confirmDelete.id);
      toast.success('Reading deleted');
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete — may have a linked bill');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Water Readings</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>{readings.length} readings recorded</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Capture Reading</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <select className="form-input" style={{ width: 220 }} value={filterProp} onChange={e => setFilterProp(e.target.value)}>
          <option value="">All Properties</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="form-input" style={{ width: 140 }} value={filterYear} onChange={e => setFilterYear(e.target.value)}>
          <option value="">All Years</option>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Meter</th>
              <th>Period</th>
              <th>Previous (kL)</th>
              <th>Current (kL)</th>
              <th>Usage (kL)</th>
              <th>Date</th>
              <th>Bill</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {readings.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500, color: 'var(--slate-800)' }}>{r.propertyName}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.meterNumber}</td>
                <td style={{ color: 'var(--slate-500)', fontSize: 13 }}>{MONTHS[r.month - 1]} {r.year}</td>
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
                    {r.hasBill ? 'Billed' : 'Unbilled'}
                  </span>
                </td>
                <td>
                  {!r.hasBill && (
                    <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => setConfirmDelete(r)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {readings.length === 0 && (
              <tr><td colSpan={9}><EmptyState icon={Droplets} message="No readings found for the selected filters." /></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Capture Reading Modal */}
      {showForm && (
        <Modal title="Capture Water Reading" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" form="reading-form" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Reading'}
            </button>
          </>}>
          <form id="reading-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Property *</label>
              <select className="form-input" value={form.propertyId}
                onChange={e => setForm(p => ({ ...p, propertyId: e.target.value }))} required>
                <option value="">-- Select property --</option>
                {properties.filter(p => p.isActive).map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.meterNumber})</option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Month *</label>
                <select className="form-input" value={form.month}
                  onChange={e => setForm(p => ({ ...p, month: e.target.value }))}>
                  {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year *</label>
                <select className="form-input" value={form.year}
                  onChange={e => setForm(p => ({ ...p, year: e.target.value }))}>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Previous Reading (kL) *</label>
                <input className="form-input" type="number" step="0.01" value={form.previousReading}
                  onChange={e => setForm(p => ({ ...p, previousReading: e.target.value }))} required placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label">Current Reading (kL) *</label>
                <input className="form-input" type="number" step="0.01" value={form.currentReading}
                  onChange={e => setForm(p => ({ ...p, currentReading: e.target.value }))} required placeholder="0.00" />
              </div>
            </div>

            {usage !== null && (
              <div style={{ padding: '0.75rem 1rem', background: 'var(--green-50)', borderRadius: 8, border: '1px solid var(--green-200)' }}>
                <span style={{ fontSize: 13, color: 'var(--green-800)' }}>
                  Calculated usage: <strong>{usage} kL</strong>
                </span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Reading Date *</label>
              <input className="form-input" type="date" value={form.readingDate}
                onChange={e => setForm(p => ({ ...p, readingDate: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="form-label">Notes</label>
              <input className="form-input" value={form.notes}
                onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Optional notes..." />
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Delete reading for ${confirmDelete.propertyName} — ${MONTHS[confirmDelete.month - 1]} ${confirmDelete.year}?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

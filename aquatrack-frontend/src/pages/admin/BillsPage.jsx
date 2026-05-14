import { useEffect, useState } from 'react';
import { getBills, createBill, updateBillStatus, downloadBillPdf, getReadings, getActiveRate } from '../../utils/api';
import { Modal, StatusBadge, LoadingSpinner, EmptyState } from '../../components/ui';
import toast from 'react-hot-toast';
import { Plus, Download, CheckCircle, AlertCircle, Receipt } from 'lucide-react';
import { format } from 'date-fns';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STATUS_OPTIONS = ['Unpaid', 'Paid', 'Overdue'];

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [unbilledReadings, setUnbilledReadings] = useState([]);
  const [activeRate, setActiveRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showGenerate, setShowGenerate] = useState(false);
  const [showStatus, setShowStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [genForm, setGenForm] = useState({ waterReadingId: '', ratePerUnit: '', baseCharge: '' });
  const [statusForm, setStatusForm] = useState({ status: '', paidDate: '' });

  const load = async () => {
    const params = {};
    if (filterStatus) params.status = filterStatus;
    const [bRes, rRes] = await Promise.all([getBills(params), getReadings()]);
    setBills(bRes.data);
    setUnbilledReadings(rRes.data.filter(r => !r.hasBill));
    setLoading(false);
  };

  useEffect(() => { load(); }, [filterStatus]);

  useEffect(() => {
    getActiveRate().then(r => {
      setActiveRate(r.data);
      setGenForm(p => ({ ...p, ratePerUnit: r.data.ratePerUnit, baseCharge: r.data.baseCharge }));
    }).catch(() => {});
  }, []);

  const totalOutstanding = bills.filter(b => b.status !== 'Paid').reduce((s, b) => s + b.totalAmount, 0);
  const totalPaid = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.totalAmount, 0);

  const handleGenerate = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await createBill({
        waterReadingId: parseInt(genForm.waterReadingId),
        ratePerUnit: parseFloat(genForm.ratePerUnit),
        baseCharge: parseFloat(genForm.baseCharge)
      });
      toast.success('Bill generated');
      setShowGenerate(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate bill');
    } finally { setSaving(false); }
  };

  const handleUpdateStatus = async e => {
    e.preventDefault();
    try {
      await updateBillStatus(showStatus.id, {
        status: statusForm.status,
        paidDate: statusForm.status === 'Paid' ? statusForm.paidDate || new Date().toISOString() : null
      });
      toast.success('Bill status updated');
      setShowStatus(null);
      load();
    } catch { toast.error('Update failed'); }
  };

  const handleDownloadPdf = async (bill) => {
    try {
      const res = await downloadBillPdf(bill.id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `Invoice_${String(bill.id).padStart(6, '0')}.pdf`;
      a.click(); URL.revokeObjectURL(url);
    } catch { toast.error('Failed to download PDF'); }
  };

  const selectedReading = unbilledReadings.find(r => r.id === parseInt(genForm.waterReadingId));
  const estimatedTotal = selectedReading && genForm.ratePerUnit && genForm.baseCharge
    ? (selectedReading.usage * parseFloat(genForm.ratePerUnit) + parseFloat(genForm.baseCharge)).toFixed(2)
    : null;

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>{bills.length} bills total</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowGenerate(true)}><Plus size={16} /> Generate Bill</button>
      </div>

      {/* Summary cards */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-card-label">Outstanding</div>
          <div className="stat-card-value" style={{ fontSize: 20, color: 'var(--amber-500)' }}>
            R {totalOutstanding.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Collected</div>
          <div className="stat-card-value" style={{ fontSize: 20, color: 'var(--green-700)' }}>
            R {totalPaid.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Unbilled Readings</div>
          <div className="stat-card-value" style={{ fontSize: 20 }}>{unbilledReadings.length}</div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['', ...STATUS_OPTIONS].map(s => (
            <button key={s} className={`btn ${filterStatus === s ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '6px 16px', fontSize: 13 }}
              onClick={() => setFilterStatus(s)}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Property</th>
              <th>Owner</th>
              <th>Period</th>
              <th>Usage</th>
              <th>Total (R)</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(b => (
              <tr key={b.id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--slate-500)', fontSize: 12 }}>
                  #{String(b.id).padStart(6, '0')}
                </td>
                <td style={{ fontWeight: 500, color: 'var(--slate-800)' }}>{b.propertyName}</td>
                <td style={{ fontSize: 13, color: 'var(--slate-500)' }}>{b.ownerName}</td>
                <td style={{ fontSize: 13, color: 'var(--slate-500)' }}>{MONTHS[b.month - 1]} {b.year}</td>
                <td>{b.usageAmount.toFixed(2)} kL</td>
                <td style={{ fontWeight: 600 }}>R {b.totalAmount.toFixed(2)}</td>
                <td style={{ fontSize: 13 }}>{format(new Date(b.dueDate), 'dd MMM yyyy')}</td>
                <td><StatusBadge status={b.status} /></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline" style={{ padding: '5px 10px' }} title="Update status"
                      onClick={() => { setShowStatus(b); setStatusForm({ status: b.status, paidDate: b.paidDate ? format(new Date(b.paidDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd') }); }}>
                      <CheckCircle size={14} />
                    </button>
                    <button className="btn btn-outline" style={{ padding: '5px 10px' }} title="Download PDF"
                      onClick={() => handleDownloadPdf(b)}>
                      <Download size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {bills.length === 0 && (
              <tr><td colSpan={9}><EmptyState icon={Receipt} message="No bills found." /></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Generate Bill Modal */}
      {showGenerate && (
        <Modal title="Generate Bill" onClose={() => setShowGenerate(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowGenerate(false)}>Cancel</button>
            <button className="btn btn-primary" form="bill-form" type="submit" disabled={saving}>
              {saving ? 'Generating...' : 'Generate Bill'}
            </button>
          </>}>
          <form id="bill-form" onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Select Unbilled Reading *</label>
              <select className="form-input" value={genForm.waterReadingId}
                onChange={e => setGenForm(p => ({ ...p, waterReadingId: e.target.value }))} required>
                <option value="">-- Select reading --</option>
                {unbilledReadings.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.propertyName} — {MONTHS[r.month - 1]} {r.year} ({r.usage.toFixed(2)} kL)
                  </option>
                ))}
              </select>
              {unbilledReadings.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--slate-500)', marginTop: 4 }}>All readings have been billed.</p>
              )}
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Rate per kL (R) *</label>
                <input className="form-input" type="number" step="0.01" value={genForm.ratePerUnit}
                  onChange={e => setGenForm(p => ({ ...p, ratePerUnit: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Base Charge (R) *</label>
                <input className="form-input" type="number" step="0.01" value={genForm.baseCharge}
                  onChange={e => setGenForm(p => ({ ...p, baseCharge: e.target.value }))} required />
              </div>
            </div>
            {estimatedTotal && (
              <div style={{ padding: '0.75rem 1rem', background: 'var(--green-50)', borderRadius: 8, border: '1px solid var(--green-200)' }}>
                <span style={{ fontSize: 13, color: 'var(--green-800)' }}>
                  Estimated total: <strong>R {estimatedTotal}</strong>
                  {' '}({selectedReading.usage.toFixed(2)} kL &times; R{genForm.ratePerUnit} + R{genForm.baseCharge} base)
                </span>
              </div>
            )}
          </form>
        </Modal>
      )}

      {/* Update Status Modal */}
      {showStatus && (
        <Modal title={`Update Bill #${String(showStatus.id).padStart(6, '0')}`} onClose={() => setShowStatus(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowStatus(null)}>Cancel</button>
            <button className="btn btn-primary" form="status-form" type="submit">Update Status</button>
          </>}>
          <form id="status-form" onSubmit={handleUpdateStatus} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={statusForm.status}
                onChange={e => setStatusForm(p => ({ ...p, status: e.target.value }))}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {statusForm.status === 'Paid' && (
              <div className="form-group">
                <label className="form-label">Payment Date</label>
                <input className="form-input" type="date" value={statusForm.paidDate}
                  onChange={e => setStatusForm(p => ({ ...p, paidDate: e.target.value }))} />
              </div>
            )}
          </form>
        </Modal>
      )}
    </div>
  );
}

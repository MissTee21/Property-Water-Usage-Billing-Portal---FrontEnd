import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getBillsByOwner, downloadBillPdf } from '../../utils/api';
import { LoadingSpinner, StatusBadge, EmptyState } from '../../components/ui';
import toast from 'react-hot-toast';
import { Download, Receipt } from 'lucide-react';
import { format } from 'date-fns';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function OwnerBillsPage() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    if (user?.ownerId) {
      getBillsByOwner(user.ownerId).then(r => setBills(r.data)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleDownload = async bill => {
    try {
      const res = await downloadBillPdf(bill.id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice_${String(bill.id).padStart(6, '0')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Failed to download invoice'); }
  };

  const filtered = filterStatus ? bills.filter(b => b.status === filterStatus) : bills;

  const outstanding = bills.filter(b => b.status !== 'Paid').reduce((s, b) => s + b.totalAmount, 0);
  const paid = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.totalAmount, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bills</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>{bills.length} invoices total</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid-2" style={{ marginBottom: '1.5rem', maxWidth: 500 }}>
        <div className="stat-card">
          <div className="stat-card-label">Outstanding</div>
          <div className="stat-card-value" style={{ fontSize: 20, color: outstanding > 0 ? '#d97706' : 'var(--slate-900)' }}>
            R {outstanding.toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Paid</div>
          <div className="stat-card-value" style={{ fontSize: 20, color: 'var(--green-700)' }}>
            R {paid.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
        {['', 'Unpaid', 'Paid', 'Overdue'].map(s => (
          <button key={s} className={`btn ${filterStatus === s ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '6px 16px', fontSize: 13 }}
            onClick={() => setFilterStatus(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Property</th>
              <th>Period</th>
              <th>Usage (kL)</th>
              <th>Amount (R)</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Invoice</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--slate-500)' }}>
                  #{String(b.id).padStart(6, '0')}
                </td>
                <td style={{ fontWeight: 500, color: 'var(--slate-800)' }}>{b.propertyName}</td>
                <td style={{ fontSize: 13, color: 'var(--slate-500)' }}>{MONTHS[b.month - 1]} {b.year}</td>
                <td>{b.usageAmount.toFixed(2)}</td>
                <td style={{ fontWeight: 600 }}>R {b.totalAmount.toFixed(2)}</td>
                <td style={{ fontSize: 13 }}>{format(new Date(b.dueDate), 'dd MMM yyyy')}</td>
                <td><StatusBadge status={b.status} /></td>
                <td>
                  <button className="btn btn-outline" style={{ padding: '5px 10px' }}
                    title="Download PDF" onClick={() => handleDownload(b)}>
                    <Download size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8}><EmptyState icon={Receipt} message="No bills found." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

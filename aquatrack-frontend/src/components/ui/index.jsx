import { X } from 'lucide-react';

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h3 className="modal-title" style={{ margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ color: 'var(--slate-400)', padding: 4, borderRadius: 6 }}>
            <X size={18} />
          </button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Paid: 'badge-green',
    Unpaid: 'badge-amber',
    Overdue: 'badge-red',
    Active: 'badge-green',
    Inactive: 'badge-slate',
  };
  return <span className={`badge ${map[status] || 'badge-slate'}`}>{status}</span>;
}

export function LoadingSpinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem' }}>
      <div style={{
        width: 36, height: 36, border: '3px solid var(--slate-200)',
        borderTopColor: 'var(--green-600)', borderRadius: '50%',
        animation: 'spin 0.7s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 380 }}>
        <h3 style={{ fontSize: 17, marginBottom: '0.75rem' }}>Confirm Action</h3>
        <p style={{ fontSize: 14, color: 'var(--slate-600)', marginBottom: '1.5rem' }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

export function FormGrid({ children, cols = 2 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: '1rem'
    }}>
      {children}
    </div>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div className="page-header">
      <h1 className="page-title">{title}</h1>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, message, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={40} style={{ marginBottom: '1rem', color: 'var(--slate-300)' }} />}
      <p>{message}</p>
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}

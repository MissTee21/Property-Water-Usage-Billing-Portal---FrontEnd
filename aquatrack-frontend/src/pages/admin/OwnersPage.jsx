import { useEffect, useState } from 'react';
import { getOwners, createOwner, updateOwner, deleteOwner } from '../../utils/api';
import { Modal, LoadingSpinner, ConfirmDialog, EmptyState } from '../../components/ui';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Users, ChevronDown, ChevronUp } from 'lucide-react';

const EMPTY = { fullName: '', email: '', password: '', phone: '', address: '', idNumber: '' };

export default function OwnersPage() {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => getOwners().then(r => setOwners(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = o => {
    setEditing(o);
    setForm({ fullName: o.fullName, email: o.email, password: '', phone: o.phone, address: o.address, idNumber: o.idNumber });
    setShowForm(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateOwner(editing.id, { fullName: form.fullName, phone: form.phone, address: form.address, idNumber: form.idNumber });
        toast.success('Owner updated');
      } else {
        await createOwner(form);
        toast.success('Owner created');
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteOwner(confirmDelete.id);
      toast.success('Owner deactivated');
      setConfirmDelete(null);
      load();
    } catch { toast.error('Delete failed'); }
  };

  const filtered = owners.filter(o =>
    o.fullName.toLowerCase().includes(search.toLowerCase()) ||
    o.email.toLowerCase().includes(search.toLowerCase()) ||
    o.phone.includes(search)
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Owners</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>{owners.length} registered owners</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Owner</button>
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <input className="form-input" placeholder="Search by name, email or phone..."
          value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 380 }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 && (
          <div className="card"><EmptyState icon={Users} message="No owners found." /></div>
        )}
        {filtered.map(o => (
          <div key={o.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '1rem 1.25rem', gap: 14 }}>
              {/* Avatar */}
              <div style={{
                width: 42, height: 42, borderRadius: '50%', background: 'var(--green-700)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 600, color: 'white', flexShrink: 0
              }}>
                {o.fullName[0].toUpperCase()}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: 15, color: 'var(--slate-900)' }}>{o.fullName}</div>
                <div style={{ fontSize: 13, color: 'var(--slate-500)' }}>{o.email} &bull; {o.phone}</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 8 }}>
                <span className="badge badge-slate">
                  {o.properties?.length || 0} {o.properties?.length === 1 ? 'property' : 'properties'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-outline" style={{ padding: '5px 10px' }} onClick={() => openEdit(o)}><Pencil size={14} /></button>
                <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => setConfirmDelete(o)}><Trash2 size={14} /></button>
                <button className="btn btn-outline" style={{ padding: '5px 10px' }}
                  onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                  {expanded === o.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>

            {/* Expanded details */}
            {expanded === o.id && (
              <div style={{ borderTop: '1px solid var(--slate-100)', padding: '1rem 1.25rem 1.25rem', background: 'var(--slate-50)' }}>
                <div className="grid-2" style={{ gap: '1.5rem', marginBottom: o.properties?.length ? '1rem' : 0 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Address</div>
                    <div style={{ fontSize: 13, color: 'var(--slate-700)' }}>{o.address || '—'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>ID Number</div>
                    <div style={{ fontSize: 13, color: 'var(--slate-700)', fontFamily: 'monospace' }}>{o.idNumber || '—'}</div>
                  </div>
                </div>

                {o.properties?.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Assigned Properties</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {o.properties.map(p => (
                        <div key={p.id} style={{
                          padding: '4px 12px', borderRadius: 20,
                          background: 'var(--green-50)', border: '1px solid var(--green-200)',
                          fontSize: 12, color: 'var(--green-700)', fontWeight: 500
                        }}>
                          {p.name} &bull; <span style={{ fontFamily: 'monospace' }}>{p.meterNumber}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <Modal title={editing ? 'Edit Owner' : 'Add Owner'} onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" form="owner-form" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Owner'}
            </button>
          </>}>
          <form id="owner-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} required placeholder="John Doe" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required
                  disabled={!!editing} placeholder="john@email.com" />
              </div>
              {!editing && (
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required placeholder="Min 6 chars" />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required placeholder="0123456789" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="123 Main St, City" />
            </div>
            <div className="form-group">
              <label className="form-label">ID Number</label>
              <input className="form-input" value={form.idNumber} onChange={e => setForm(p => ({ ...p, idNumber: e.target.value }))} placeholder="9001015009087" />
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Deactivate owner "${confirmDelete.fullName}"? Their account will be disabled.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

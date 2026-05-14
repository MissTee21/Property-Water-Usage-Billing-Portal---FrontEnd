import { useEffect, useState } from 'react';
import {
  getProperties, createProperty, updateProperty,
  deleteProperty, assignProperty, getOwners
} from '../../utils/api';
import { Modal, StatusBadge, LoadingSpinner, ConfirmDialog, EmptyState } from '../../components/ui';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, UserCheck, Building2, History } from 'lucide-react';
import { format } from 'date-fns';

const EMPTY_FORM = { name: '', location: '', meterNumber: '', propertyType: 'Residential' };

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [assignForm, setAssignForm] = useState({ ownerId: '', startDate: format(new Date(), 'yyyy-MM-dd') });
  const [search, setSearch] = useState('');

  const load = async () => {
    const [pRes, oRes] = await Promise.all([getProperties(), getOwners()]);
    setProperties(pRes.data);
    setOwners(oRes.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = p => {
    setEditing(p);
    setForm({ name: p.name, location: p.location, meterNumber: p.meterNumber, propertyType: p.propertyType, isActive: p.isActive });
    setShowForm(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateProperty(editing.id, { ...form, isActive: form.isActive ?? true });
        toast.success('Property updated');
      } else {
        await createProperty(form);
        toast.success('Property created');
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteProperty(confirmDelete.id);
      toast.success('Property deactivated');
      setConfirmDelete(null);
      load();
    } catch { toast.error('Delete failed'); }
  };

  const handleAssign = async e => {
    e.preventDefault();
    try {
      await assignProperty(assignModal.id, { ownerId: parseInt(assignForm.ownerId), startDate: assignForm.startDate });
      toast.success('Property assigned');
      setAssignModal(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Assign failed'); }
  };

  const filtered = properties.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.meterNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.location.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties</h1>
          <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 2 }}>{properties.length} properties registered</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Property</button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1.25rem' }}>
        <input className="form-input" placeholder="Search by name, meter number or location..."
          value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 380 }} />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Meter No.</th>
              <th>Location</th>
              <th>Type</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500, color: 'var(--slate-800)' }}>{p.name}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{p.meterNumber}</td>
                <td style={{ color: 'var(--slate-500)' }}>{p.location}</td>
                <td>
                  <span className="badge badge-slate">{p.propertyType}</span>
                </td>
                <td style={{ color: p.currentOwnerName ? 'var(--slate-700)' : 'var(--slate-400)', fontSize: 13 }}>
                  {p.currentOwnerName || 'Unassigned'}
                </td>
                <td><StatusBadge status={p.isActive ? 'Active' : 'Inactive'} /></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline" style={{ padding: '5px 10px' }} title="Edit" onClick={() => openEdit(p)}>
                      <Pencil size={14} />
                    </button>
                    <button className="btn btn-outline" style={{ padding: '5px 10px' }} title="Assign owner"
                      onClick={() => { setAssignModal(p); setAssignForm({ ownerId: '', startDate: format(new Date(), 'yyyy-MM-dd') }); }}>
                      <UserCheck size={14} />
                    </button>
                    <button className="btn btn-danger" style={{ padding: '5px 10px' }} title="Deactivate"
                      onClick={() => setConfirmDelete(p)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7}>
                <EmptyState icon={Building2} message="No properties found." />
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <Modal title={editing ? 'Edit Property' : 'Add Property'} onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" form="prop-form" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Property'}
            </button>
          </>}>
          <form id="prop-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Property Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="e.g. Unit 12A" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Meter Number *</label>
                <input className="form-input" value={form.meterNumber} onChange={e => setForm(p => ({ ...p, meterNumber: e.target.value }))} required placeholder="MTR-0001" />
              </div>
              <div className="form-group">
                <label className="form-label">Property Type</label>
                <select className="form-input" value={form.propertyType} onChange={e => setForm(p => ({ ...p, propertyType: e.target.value }))}>
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Industrial</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Location / Address *</label>
              <input className="form-input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} required placeholder="123 Main Street, Mbombela" />
            </div>
            {editing && (
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" value={form.isActive ? 'true' : 'false'} onChange={e => setForm(p => ({ ...p, isActive: e.target.value === 'true' }))}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            )}
          </form>
        </Modal>
      )}

      {/* Assign Owner Modal */}
      {assignModal && (
        <Modal title={`Assign Owner — ${assignModal.name}`} onClose={() => setAssignModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setAssignModal(null)}>Cancel</button>
            <button className="btn btn-primary" form="assign-form" type="submit">Assign</button>
          </>}>
          <form id="assign-form" onSubmit={handleAssign} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Select Owner *</label>
              <select className="form-input" value={assignForm.ownerId}
                onChange={e => setAssignForm(p => ({ ...p, ownerId: e.target.value }))} required>
                <option value="">-- Select an owner --</option>
                {owners.map(o => <option key={o.id} value={o.id}>{o.fullName} ({o.email})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ownership Start Date *</label>
              <input className="form-input" type="date" value={assignForm.startDate}
                onChange={e => setAssignForm(p => ({ ...p, startDate: e.target.value }))} required />
            </div>
            {assignModal.currentOwnerName && (
              <div style={{ padding: '0.75rem 1rem', background: 'var(--amber-100)', borderRadius: 8, fontSize: 13, color: '#92400e' }}>
                Currently assigned to <strong>{assignModal.currentOwnerName}</strong>. Assigning a new owner will end their ownership.
              </div>
            )}
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Deactivate "${confirmDelete.name}"? It will no longer appear as active.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

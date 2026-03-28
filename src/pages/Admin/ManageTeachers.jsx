import React, { useState } from 'react';
import { Mail, Plus, Trash2, Shield, Loader, UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';

export default function ManageTeachers() {
  const { getTeachers, removeUser } = useDatabase();
  const { addUserToRegistry } = useAuth();
  const teachers = getTeachers();
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', department: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.email || !newTeacher.department) {
      return toast.error("Please fill all fields");
    }

    setSubmitting(true);
    try {
      await addUserToRegistry({
        name: newTeacher.name,
        email: newTeacher.email,
        role: 'teacher',
        department: newTeacher.department,
      });
      setNewTeacher({ name: '', email: '', department: '' });
      toast.success('Teacher registered! They can now login with Google.');
    } catch (err) {
      toast.error(err.message || 'Failed to register teacher');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (uid) => {
    if (!window.confirm("Are you sure you want to remove this teacher?")) return;
    try {
      await removeUser(uid);
      toast.success('Teacher removed from the system.');
    } catch (err) {
      toast.error('Failed to remove teacher');
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield size={32} color="var(--primary)" />
          <h2 style={{ margin: 0 }}>Faculty Management</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Register faculty members here. Authenticated teachers login via Google SSO.</p>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Register Faculty</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <div className="input-group">
                <label>Full Name</label>
                <input type="text" placeholder="Dr. Jane Smith" className="input-field" value={newTeacher.name} onChange={e => setNewTeacher({...newTeacher, name: e.target.value})} required />
            </div>
            <div className="input-group">
                <label>Official Email</label>
                <input type="email" placeholder="jane.smith@edu.com" className="input-field" value={newTeacher.email} onChange={e => setNewTeacher({...newTeacher, email: e.target.value})} required />
            </div>
            <div className="input-group">
                <label>Department</label>
                <input type="text" placeholder="Dept. of Engineering" className="input-field" value={newTeacher.department} onChange={e => setNewTeacher({...newTeacher, department: e.target.value})} required />
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><Loader size={18} className="spin" /> Registering...</> : <><UserPlus size={18} /> Add to Registry</>}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Faculty Registry ({teachers.length})</h3>
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
            {teachers.map(t => (
              <div key={t.uid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {t.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h4 style={{ margin: 0 }}>{t.name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}><Mail size={12} style={{ display: 'inline', marginRight: '4px' }}/>{t.email} • {t.department}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleDelete(t.uid)} className="icon-btn" style={{ color: 'var(--danger)', padding: '8px' }} title="Remove Teacher"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
            {teachers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 0', border: '1px dashed var(--border)', borderRadius: '10px' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>No faculty registered yet.</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

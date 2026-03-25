import React, { useState } from 'react';
import { Mail, Plus, Trash2, Shield } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDatabase } from '../../context/DatabaseContext';

export default function ManageTeachers() {
  const { getTeachers, addUser, removeUser } = useDatabase();
  const teachers = getTeachers();
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', department: '', password: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.email || !newTeacher.password) return;
    
    addUser({ ...newTeacher, role: 'teacher' });
    setNewTeacher({ name: '', email: '', department: '', password: '' });
    toast.success("Teacher account created and assigned 'teacher' role!");
  };

  const handleDelete = (uid) => {
    removeUser(uid);
    toast.error("Teacher removed from the system.");
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Manage Teachers</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Add new faculty members to the ERP system.</p>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Add New Teacher</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <input type="text" placeholder="Full Name" className="input-field" value={newTeacher.name} onChange={e => setNewTeacher({...newTeacher, name: e.target.value})} required />
            <input type="email" placeholder="Email Address" className="input-field" value={newTeacher.email} onChange={e => setNewTeacher({...newTeacher, email: e.target.value})} required />
            <input type="text" placeholder="Department" className="input-field" value={newTeacher.department} onChange={e => setNewTeacher({...newTeacher, department: e.target.value})} required />
            <input type="password" placeholder="Set Initial Password" className="input-field" value={newTeacher.password} onChange={e => setNewTeacher({...newTeacher, password: e.target.value})} required />
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Add Teacher</button>
          </form>
        </div>

        <div className="card">
          <h3>Active Faculty</h3>
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {teachers.map(t => (
              <div key={t.uid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{ margin: 0 }}>{t.name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}><Mail size={12} style={{ display: 'inline', marginRight: '4px' }}/>{t.email} • {t.department}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ padding: '6px 12px', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}><Shield size={14} /> Teacher</span>
                  <button onClick={() => handleDelete(t.uid)} className="icon-btn" style={{ color: 'var(--danger)' }}><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
            {teachers.length === 0 && <p>No teachers found.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

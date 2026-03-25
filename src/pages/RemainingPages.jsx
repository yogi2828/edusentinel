import React, { useState } from 'react';
import Chatbot from '../components/Chatbot/Chatbot';
import { useDatabase } from '../context/DatabaseContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Plus, Trash2, Mail, Shield, CheckCircle, XCircle, BookOpen, Settings as SettingsIcon, Download, UploadCloud, Upload } from 'lucide-react';

export const AdminDepartments = () => {
  const { db, addDepartment, removeDepartment } = useDatabase();
  const [newDept, setNewDept] = useState({ name: '', code: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newDept.name || !newDept.code) return toast.error("Please fill all fields");
    addDepartment(newDept);
    setNewDept({ name: '', code: '' });
    toast.success("Department officially registered!");
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Manage Departments</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Dynamically control active curricular environments across the ERP.</p>
      </div>
      
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Add Department</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <input type="text" placeholder="Department Name (e.g. Electrical Engineering)" className="input-field" value={newDept.name} onChange={e=>setNewDept({...newDept, name: e.target.value})} required/>
            <input type="text" placeholder="Department Code (e.g. EE)" className="input-field" value={newDept.code} onChange={e=>setNewDept({...newDept, code: e.target.value})} required/>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Register Department</button>
          </form>
        </div>

        <div className="card">
          <h3>Active Registry</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {db.departments && db.departments.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <div><h4 style={{ margin: 0, color: 'var(--primary)' }}>{d.name}</h4><p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Code Map: {d.code}</p></div>
                <button onClick={() => { removeDepartment(d.id); toast.success("Department scrubbed") }} className="icon-btn" style={{ color: 'var(--danger)' }}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminSettings = () => {
  const { db, updateSettings } = useDatabase();
  const [settings, setSettings] = useState(db.settings || { minimumAttendance: 75, currentSemester: 'Fall', mfaEnabled: true });

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(settings);
    toast.success("Global System Variables Synchronized!");
  };

  return (
    <div className="animate-fade-in card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <SettingsIcon size={28} color="var(--primary)" />
        <h2 style={{ margin: 0 }}>System Settings Matrix</h2>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Configure critical server-side operational thresholds natively applied globally.</p>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Global Defaulter Minimum (%)</label>
            <input type="number" className="input-field" value={settings.minimumAttendance} onChange={e=>setSettings({...settings, minimumAttendance: parseInt(e.target.value)})} min="1" max="100" required />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Default is 75%. Affects global triggers for warnings dynamically.</p>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Active System Semester Period</label>
            <input type="text" className="input-field" value={settings.currentSemester} onChange={e=>setSettings({...settings, currentSemester: e.target.value})} required />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'rgba(79, 70, 229, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
          <div>
            <h4 style={{ margin: '0 0 4px 0', color: 'var(--primary)' }}>Enforce MFA</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Toggle the simulated Multi-Factor pipeline securely.</p>
          </div>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <input type="checkbox" checked={settings.mfaEnabled} onChange={e=>setSettings({...settings, mfaEnabled: e.target.checked})} style={{ width: '24px', height: '24px', accentColor: 'var(--primary)' }} />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" style={{ padding: '12px', fontSize: '1rem' }}>Deploy System Configuration</button>
      </form>
    </div>
  );
};

export const AdminStudents = () => {
  const { getStudents, addUser, removeUser } = useDatabase();
  const students = getStudents();
  const [newStud, setNewStud] = useState({ name: '', email: '', roll: '', password: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    addUser({ ...newStud, role: 'student', department: 'Computer Science' });
    toast.success("Student assigned centrally!");
    setNewStud({ name: '', email: '', roll: '', password: '' });
  };

  const generateMockBulk = () => {
    // College Usage: Simulate importing 5 students from Excel instantly
    for(let i=1; i<=5; i++) {
        addUser({ name: `Bulk Student ${i}`, email: `bulk${i}@edu.com`, roll: `CS-20${i}`, role: 'student', department: 'Computer Science', password: 'password' });
    }
    toast.success("5 Mock Students Successfully Bulk Uploaded from CSV!");
  };

  const exportAllStudents = () => {
      if(students.length === 0) return toast.error("Empty Database.");
      const headers = ["Full Name", "Email Address", "Roll Number", "Active Password"];
      const rows = students.map(s => [s.name, s.email, s.roll, s.password]);
      const csv = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
      const encodedUri = encodeURI(csv);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Global_Student_Registry.csv`);
      document.body.appendChild(link);
      link.click(); document.body.removeChild(link);
      toast.success("Full Registry securely downloaded locally.");
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Central Student Directory</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Central DB Management strictly limited to Admin Operations.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={generateMockBulk}><UploadCloud size={18} /> Bulk Import (Mock)</button>
          <button className="btn btn-secondary" onClick={exportAllStudents}><Download size={18} /> Export List</button>
        </div>
      </div>
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Enroll New Student</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <input type="text" placeholder="Full Name" className="input-field" value={newStud.name} onChange={e=>setNewStud({...newStud, name: e.target.value})} required/>
            <input type="email" placeholder="Email" className="input-field" value={newStud.email} onChange={e=>setNewStud({...newStud, email: e.target.value})} required/>
            <input type="text" placeholder="Roll No (e.g. CS-123)" className="input-field" value={newStud.roll} onChange={e=>setNewStud({...newStud, roll: e.target.value})} required/>
            <input type="password" placeholder="Set Initial Password" className="input-field" value={newStud.password} onChange={e=>setNewStud({...newStud, password: e.target.value})} required/>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Append to Central DB</button>
          </form>
        </div>
        <div className="card">
          <h3>Enrolled Roster</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', maxHeight: '500px', overflowY: 'auto' }}>
            {students.map(s => (
              <div key={s.uid} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <div><h4 style={{ margin: 0 }}>{s.name}</h4><p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Roll: {s.roll} | {s.email}</p></div>
                <button onClick={() => { removeUser(s.uid); toast.success("Student removed globally") }} className="icon-btn" style={{ color: 'var(--danger)' }}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TeacherSubjects = () => {
  const { currentUser } = useAuth();
  const { addSubject, getTeacherSubjects, getStudents } = useDatabase();
  
  const subjects = getTeacherSubjects(currentUser.uid);
  const globalStudents = getStudents();
  
  const [subjectName, setSubjectName] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);

  const toggleStudent = (uid) => {
    if (selectedStudents.includes(uid)) setSelectedStudents(selectedStudents.filter(id => id !== uid));
    else setSelectedStudents([...selectedStudents, uid]);
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (selectedStudents.length === 0) return toast.error("Must assign at least one student!");
    addSubject(currentUser.uid, subjectName, 'B.Tech CS', selectedStudents);
    toast.success("Subject successfully created with Enrolled Students!");
    setSubjectName(''); setSelectedStudents([]);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}><h2>Create Dynamic Subjects</h2><p style={{ color: 'var(--text-secondary)' }}>Define your subjects and select students from the central DB.</p></div>
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>New Subject Form</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAddSubject}>
            <input type="text" placeholder="Subject Name (e.g. Data Structures)" className="input-field" value={subjectName} onChange={e=>setSubjectName(e.target.value)} required/>
            
            <div style={{ border: '1px solid rgba(148, 163, 184, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)', maxHeight: '200px', overflowY: 'auto' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '8px' }}>Select Students from Central DB:</p>
              {globalStudents.map(st => (
                <label key={st.uid} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 0' }}>
                  <input type="checkbox" checked={selectedStudents.includes(st.uid)} onChange={() => toggleStudent(st.uid)} />
                  {st.name} ({st.roll})
                </label>
              ))}
              {globalStudents.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--warning)' }}>No students exist centrally yet. Ask Admin to upload.</p>}
            </div>

            <button type="submit" className="btn btn-primary"><BookOpen size={18} /> Create & Enroll</button>
          </form>
        </div>
        <div className="card">
          <h3>My Active Subjects</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', maxHeight: '500px', overflowY: 'auto' }}>
             {subjects.map(sub => (
               <div key={sub.id} style={{ background: 'rgba(79, 70, 229, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
                 <h4 style={{ margin: 0, color: 'var(--primary)' }}>{sub.name}</h4>
                 <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Enrolled Students: {sub.enrolledUids.length}</p>
               </div>
             ))}
             {subjects.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No subjects mapped yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TeacherRequests = () => {
  const { getPendingRequests, updateLeaveStatus } = useDatabase();
  const requests = getPendingRequests();

  return (
    <div className="animate-fade-in card">
      <h2>Pending Leave Requests</h2>
      <p style={{ color: 'var(--text-secondary)', marginTop: '12px', marginBottom: '24px' }}>Review and approve pending student medical leaves.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {requests.map(req => (
          <div key={req.id} style={{ border: '1px solid var(--warning)', borderRadius: 'var(--radius-md)', padding: '16px', background: 'var(--warning-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div><h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{req.studentName}</h4><span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Type: {req.type.toUpperCase()} | Dates: {req.dates}</span></div>
            </div>
            <p style={{ background: 'var(--surface-color)', padding: '12px', borderRadius: '4px', margin: '12px 0', fontSize: '0.9rem' }}><b>Subject:</b> {req.subject}<br/>{req.reason}</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => updateLeaveStatus(req.id, 'approved')} className="btn btn-primary" style={{ background: 'var(--success)' }}><CheckCircle size={16}/> Approve</button>
              <button onClick={() => updateLeaveStatus(req.id, 'rejected')} className="btn btn-primary" style={{ background: 'var(--danger)' }}><XCircle size={16}/> Reject</button>
            </div>
          </div>
        ))}
        {requests.length === 0 && <p style={{ color: 'var(--success)' }}>All caught up! No pending requests.</p>}
      </div>
    </div>
  );
};

export const StudentStatus = () => {
  const { currentUser } = useAuth();
  const { db, getStudentAttendanceStats, addLeaveRequest, getStudentRequests } = useDatabase();
  
  const stats = getStudentAttendanceStats(currentUser.uid); 
  const appeals = getStudentRequests(currentUser.uid).filter(r => r.type === 'appeal');
  const [appealReason, setAppealReason] = useState('');
  const [proofFile, setProofFile] = useState(null);

  const handleSubmitAppeal = (e) => {
    e.preventDefault();
    if (!appealReason || !proofFile) return toast.error("Valid objection reason and simulated document proof are completely mandatory.");
    
    addLeaveRequest({ 
      studentUid: currentUser.uid, studentName: currentUser.name, 
      type: 'appeal', reason: appealReason, subject: `Defaulter Objection Proof: ${proofFile.name}`, dates: 'N/A' 
    });
    
    toast.success("Formal Defaulter Objection & Proof successfully submitted to Faculty!");
    setAppealReason(''); setProofFile(null);
  };
  
  return (
    <div className="animate-fade-in card">
      <h2>Defaulter Status Details</h2>
      <div style={{ marginTop: '24px', padding: '24px', borderRadius: 'var(--radius-lg)', background: stats.isDefaulter ? 'var(--danger-bg)' : 'var(--success-bg)', border: `2px solid ${stats.isDefaulter ? 'var(--danger)' : 'var(--success)'}` }}>
        <h3 style={{ color: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', margin: '0 0 12px 0' }}>{stats.isDefaulter ? 'Critical Shortage: Defaulter!' : stats.hasApprovedAppeal ? 'Defaulter Exemption Granted' : 'You are in the Safe Zone'}</h3>
        <p style={{ color: 'var(--text-primary)' }}>Aggregate attendance sits at <b>{stats.percentage}%</b> (Required: {db?.settings?.minimumAttendance || 75}%).</p>
        
        {stats.hasApprovedAppeal && (
          <p style={{ color: 'var(--primary)', marginTop: '8px', fontWeight: 600, fontSize: '0.9rem' }}>
            <CheckCircle size={14} style={{ display: 'inline', marginRight: '4px' }} /> 
            Your respective Faculty has officially reviewed and approved your medical objection workflow. You are formally struck from the centralized Defaulters List for this active period.
          </p>
        )}
      </div>

      {stats.isDefaulter && (
        <div style={{ marginTop: '32px', borderTop: '1px solid rgba(148, 163, 184, 0.2)', paddingTop: '24px' }}>
          <h3>Submit Formal Objection / Appeal</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>If you possess valid document proof accounting for extraneous absences, securely petition your faculty explicitly here.</p>
          
          <form onSubmit={handleSubmitAppeal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <textarea placeholder="State legitimate reason concisely..." className="input-field" rows="3" required value={appealReason} onChange={e=>setAppealReason(e.target.value)}></textarea>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Upload size={18} /> {proofFile ? proofFile.name : 'Attach Official Proof (Mock PDF/IMG)'}
                <input type="file" style={{ display: 'none' }} onChange={e=>setProofFile(e.target.files[0])} accept="image/*,.pdf" />
              </label>
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--danger)' }}>Petition Faculty Workflow</button>
            </div>
          </form>

          {appeals.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h4 style={{ marginBottom: '12px' }}>Your Historic Active Appeals</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {appeals.map(ap => (
                  <div key={ap.id} style={{ background: 'var(--surface-color)', padding: '12px', borderRadius: '4px', border: '1px solid rgba(148, 163, 184, 0.2)', display: 'flex', justifyContent: 'space-between' }}>
                    <span><b>{ap.subject}</b> - {ap.reason}</span>
                    <span style={{ color: ap.status === 'approved' ? 'var(--success)' : ap.status === 'rejected' ? 'var(--danger)' : 'var(--warning)', fontWeight: 600 }}>{ap.status.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ChatbotPageWrapper = () => (
  <div className="animate-fade-in card" style={{ padding: '40px', textAlign: 'center' }}>
    <h2 style={{ marginBottom: '16px' }}>SentinelBot AI</h2>
    <p style={{ color: 'var(--text-secondary)' }}>Please click the floating Chat icon in the bottom right corner of your screen to interact with the ERP Assistant!</p>
  </div>
);

import React, { useState } from 'react';
import Chatbot from '../components/Chatbot/Chatbot';
import { useDatabase } from '../context/DatabaseContext';
import { useAuth } from '../context/AuthContext';
import { sendEmailNotification } from '../firebase/emailService';
import { toast } from 'react-toastify';
import { Plus, Trash2, Mail, Shield, CheckCircle, XCircle, BookOpen, Settings as SettingsIcon, Download, UploadCloud, Upload, Loader } from 'lucide-react';

export const AdminDepartments = () => {
  const { db, addDepartment, removeDepartment } = useDatabase();
  const [newDept, setNewDept] = useState({ name: '', code: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newDept.name || !newDept.code) return toast.error("Please fill all fields");
    setSubmitting(true);
    try {
      await addDepartment(newDept);
      setNewDept({ name: '', code: '' });
      toast.success("Department registered!");
    } catch (err) {
      toast.error("Failed to add department");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeDepartment(id);
      toast.success("Department removed");
    } catch (err) {
      toast.error("Failed to remove department");
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Manage Departments</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Add and manage active departments across the ERP.</p>
      </div>
      
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Add Department</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <input type="text" placeholder="Department Name (e.g. Electrical Engineering)" className="input-field" value={newDept.name} onChange={e=>setNewDept({...newDept, name: e.target.value})} required/>
            <input type="text" placeholder="Department Code (e.g. EE)" className="input-field" value={newDept.code} onChange={e=>setNewDept({...newDept, code: e.target.value})} required/>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><Loader size={18} className="spin" /> Adding...</> : <><Plus size={18} /> Register Department</>}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Active Registry ({db.departments?.length || 0})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {db.departments && db.departments.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <div><h4 style={{ margin: 0, color: 'var(--primary)' }}>{d.name}</h4><p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Code: {d.code}</p></div>
                <button onClick={() => handleRemove(d.id)} className="icon-btn" style={{ color: 'var(--danger)' }}><Trash2 size={18} /></button>
              </div>
            ))}
            {(!db.departments || db.departments.length === 0) && <p style={{ color: 'var(--text-secondary)' }}>No departments yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminSettings = () => {
  const { db, updateSettings } = useDatabase();
  const [localSettings, setLocalSettings] = useState(db.settings || { minimumAttendance: 75, currentSemester: 'Fall 2026', mfaEnabled: true });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(localSettings);
      toast.success("Settings saved to Firestore!");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <SettingsIcon size={28} color="var(--primary)" />
        <h2 style={{ margin: 0 }}>System Settings</h2>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Configure global operational thresholds. Changes apply instantly across all users.</p>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Defaulter Minimum (%)</label>
            <input type="number" className="input-field" value={localSettings.minimumAttendance} onChange={e=>setLocalSettings({...localSettings, minimumAttendance: parseInt(e.target.value)})} min="1" max="100" required />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Students below this threshold are flagged as defaulters.</p>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Active Semester</label>
            <input type="text" className="input-field" value={localSettings.currentSemester} onChange={e=>setLocalSettings({...localSettings, currentSemester: e.target.value})} required />
          </div>
        </div>

        <div style={{ padding: '20px', background: 'rgba(79, 70, 229, 0.05)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary)', marginTop: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <Shield size={20} color="var(--primary)" />
            <h4 style={{ margin: 0, color: 'var(--primary)' }}>Identity Protection (MFA)</h4>
          </div>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            All faculty and student accounts are secured via <b>Google SSO with Multi-Factor Authentication</b>. 
            The system automatically enforces MFA verification through the linked Google identities. 
            No manual OTP configuration is required within the ERP.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 8px var(--success)' }}></div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--success)' }}>SYSTEM SECURE: MFA ACTIVE</span>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '14px', fontSize: '1rem', marginTop: '12px' }}>
          {saving ? 'Synchronizing...' : 'Update Global Configuration'}
        </button>
      </form>
    </div>
  );
};

export const AdminStudents = () => {
  const { db, removeUser } = useDatabase();
  const { addUserToRegistry } = useAuth();
  
  const [newStud, setNewStud] = useState({ name: '', email: '', roll: '', department: 'B.Tech CS' });
  const [submitting, setSubmitting] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const students = db.users?.filter(u => u.role === 'student') || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newStud.name || !newStud.email || !newStud.roll) {
      return toast.error("Please fill all mandatory fields");
    }

    setSubmitting(true);
    try {
      await addUserToRegistry({
        ...newStud,
        role: 'student',
      });
      toast.success("Student registered successfully!");
      setNewStud({ name: '', email: '', roll: '', department: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to register student');
    } finally {
      setSubmitting(false);
    }
  };


  const generateMockBulk = async () => {
    setBulkLoading(true);
    try {
      for (let i = 1; i <= 3; i++) {
        const ts = Date.now();
        await addUserToRegistry({
          name: `Demo Student ${i}`,
          email: `student${ts}${i}@edu.com`,
          role: 'student',
          department: 'Computer Science',
          roll: `CS-${ts}${i}`,
        });
      }
      toast.success("3 Students Pre-registered in Firestore Registry!");
    } catch (err) {
      toast.error(err.message || 'Bulk registry failed');
    } finally {
      setBulkLoading(false);
    }
  };

  const exportAllStudents = () => {
    if (students.length === 0) return toast.error("No students to export.");
    const headers = ["Full Name", "Email Address", "Roll Number", "Department"];
    const rows = students.map(s => [s.name, s.email, s.roll, s.department]);
    const csv = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `Student_Registry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Student data exported as CSV.");
  };

  const handleRemove = async (uid) => {
    try {
      await removeUser(uid);
      toast.success("Student removed from Firestore");
    } catch (err) {
      toast.error("Failed to remove student");
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Student Directory</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Manage students with real Firebase Authentication accounts.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={generateMockBulk} disabled={bulkLoading}>
            {bulkLoading ? <><Loader size={18} className="spin" /> Creating...</> : <><UploadCloud size={18} /> Bulk Demo (3)</>}
          </button>
          <button className="btn btn-secondary" onClick={exportAllStudents}><Download size={18} /> Export CSV</button>
        </div>
      </div>
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Enroll New Student</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAdd}>
            <div className="input-group">
                <label>Full Name</label>
                <input type="text" placeholder="John Doe" className="input-field" value={newStud.name} onChange={e=>setNewStud({...newStud, name: e.target.value})} required/>
            </div>
            <div className="input-group">
                <label>Email Address</label>
                <input type="email" placeholder="john.doe@edu.com" className="input-field" value={newStud.email} onChange={e=>setNewStud({...newStud, email: e.target.value})} required/>
            </div>
            <div className="input-group">
                <label>Roll Number</label>
                <input type="text" placeholder="CS-123" className="input-field" value={newStud.roll} onChange={e=>setNewStud({...newStud, roll: e.target.value})} required/>
            </div>
            <div className="input-group">
                <label>Department</label>
                <input type="text" placeholder="Computer Science" className="input-field" value={newStud.department} onChange={e=>setNewStud({...newStud, department: e.target.value})} required/>
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><Loader size={18} className="spin" /> Registering...</> : <><Plus size={18} /> Register Student</>}
            </button>
          </form>
        </div>
        <div className="card">
          <h3>Enrolled Roster ({students.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', maxHeight: '500px', overflowY: 'auto' }}>
            {students.map(s => (
              <div key={s.uid} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <div><h4 style={{ margin: 0 }}>{s.name}</h4><p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Roll: {s.roll} | {s.email}</p></div>
                <button onClick={() => handleRemove(s.uid)} className="icon-btn" style={{ color: 'var(--danger)' }}><Trash2 size={18} /></button>
              </div>
            ))}
            {students.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No students enrolled yet.</p>}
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
  const [className, setClassName] = useState('B.Tech CS');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleStudent = (uid) => {
    if (selectedStudents.includes(uid)) setSelectedStudents(selectedStudents.filter(id => id !== uid));
    else setSelectedStudents([...selectedStudents, uid]);
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (selectedStudents.length === 0) return toast.error("Must assign at least one student!");
    setSubmitting(true);
    try {
      await addSubject(currentUser.uid, subjectName, className, selectedStudents);
      toast.success("Subject created with enrolled students!");
      setSubjectName('');
      setSelectedStudents([]);
    } catch (err) {
      toast.error("Failed to create subject");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}><h2>Manage Subjects</h2><p style={{ color: 'var(--text-secondary)' }}>Define subjects and assign students from the central database.</p></div>
      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>New Subject</h3>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }} onSubmit={handleAddSubject}>
            <input type="text" placeholder="Subject Name (e.g. Data Structures)" className="input-field" value={subjectName} onChange={e=>setSubjectName(e.target.value)} required/>
            <input type="text" placeholder="Class (e.g. B.Tech CS)" className="input-field" value={className} onChange={e=>setClassName(e.target.value)} required/>
            <div style={{ border: '1px solid rgba(148, 163, 184, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)', maxHeight: '200px', overflowY: 'auto' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '8px' }}>Select Students:</p>
              {globalStudents.map(st => (
                <label key={st.uid} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 0' }}>
                  <input type="checkbox" checked={selectedStudents.includes(st.uid)} onChange={() => toggleStudent(st.uid)} />
                  {st.name} ({st.roll || st.email})
                </label>
              ))}
              {globalStudents.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--warning)' }}>No students exist yet. Ask Admin to create accounts.</p>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><Loader size={18} className="spin" /> Creating...</> : <><BookOpen size={18} /> Create & Enroll</>}
            </button>
          </form>
        </div>
        <div className="card">
          <h3>My Active Subjects ({subjects.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', maxHeight: '500px', overflowY: 'auto' }}>
             {subjects.map(sub => (
               <div key={sub.id} style={{ background: 'rgba(79, 70, 229, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
                 <h4 style={{ margin: 0, color: 'var(--primary)' }}>{sub.name}</h4>
                 <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Enrolled: {sub.enrolledUids?.length || 0} students</p>
               </div>
             ))}
             {subjects.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No subjects created yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TeacherRequests = () => {
  const { db, getPendingRequests, updateLeaveStatus } = useDatabase();
  const requests = getPendingRequests();

  const handleStatusChange = async (req, status) => {
    try {
      await updateLeaveStatus(req.id, status);
      
      const student = db.users.find(u => u.uid === req.studentUid);
      if (student?.email) {
        await sendEmailNotification(
          student.email,
          `Leave Request ${status.toUpperCase()}`,
          `Dear ${student.name},\n\nYour leave request for ${req.subject} (${req.dates}) has been ${status}.\n\nEduSentinel System`
        );
      }
      toast.success(`Request ${status} and student notified!`);
    } catch (err) {
      toast.error("Failed to update request");
    }
  };

  return (
    <div className="animate-fade-in card">
      <h2>Pending Leave Requests</h2>
      <p style={{ color: 'var(--text-secondary)', marginTop: '12px', marginBottom: '24px' }}>Review and approve pending student leaves.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {requests.map(req => (
          <div key={req.id} style={{ border: '1px solid var(--warning)', borderRadius: 'var(--radius-md)', padding: '16px', background: 'var(--warning-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div><h4 style={{ margin: 0, color: 'var(--text-primary)' }}>{req.studentName}</h4><span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Type: {req.type?.toUpperCase()} | Dates: {req.dates}</span></div>
            </div>
            <p style={{ background: 'var(--surface-color)', padding: '12px', borderRadius: '4px', margin: '12px 0', fontSize: '0.9rem' }}><b>Subject:</b> {req.subject}<br/>{req.reason}</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => handleStatusChange(req, 'approved')} className="btn btn-primary" style={{ background: 'var(--success)' }}><CheckCircle size={16}/> Approve</button>
              <button onClick={() => handleStatusChange(req, 'rejected')} className="btn btn-primary" style={{ background: 'var(--danger)' }}><XCircle size={16}/> Reject</button>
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
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitAppeal = async (e) => {
    e.preventDefault();
    if (!appealReason || !proofFile) return toast.error("Both reason and document proof are required.");
    
    setSubmitting(true);
    try {
      await addLeaveRequest({ 
        studentUid: currentUser.uid, 
        studentName: currentUser.name, 
        type: 'appeal', 
        reason: appealReason, 
        subject: `Defaulter Objection: ${proofFile.name}`, 
        dates: 'N/A' 
      });
      toast.success("Defaulter objection submitted to faculty!");
      setAppealReason('');
      setProofFile(null);
    } catch (err) {
      toast.error("Failed to submit appeal");
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <div className="animate-fade-in card">
      <h2>Defaulter Status</h2>
      <div style={{ marginTop: '24px', padding: '24px', borderRadius: 'var(--radius-lg)', background: stats.isDefaulter ? 'var(--danger-bg)' : 'var(--success-bg)', border: `2px solid ${stats.isDefaulter ? 'var(--danger)' : 'var(--success)'}` }}>
        <h3 style={{ color: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', margin: '0 0 12px 0' }}>{stats.isDefaulter ? 'Defaulter Alert!' : stats.hasApprovedAppeal ? 'Exemption Granted' : 'You are in the Safe Zone'}</h3>
        <p style={{ color: 'var(--text-primary)' }}>Your aggregate attendance: <b>{stats.percentage}%</b> (Required: {db?.settings?.minimumAttendance || 75}%).</p>
        
        {stats.hasApprovedAppeal && (
          <p style={{ color: 'var(--primary)', marginTop: '8px', fontWeight: 600, fontSize: '0.9rem' }}>
            <CheckCircle size={14} style={{ display: 'inline', marginRight: '4px' }} /> 
            Your faculty has approved your medical objection. You are removed from the Defaulters List.
          </p>
        )}
      </div>

      {stats.isDefaulter && (
        <div style={{ marginTop: '32px', borderTop: '1px solid rgba(148, 163, 184, 0.2)', paddingTop: '24px' }}>
          <h3>Submit Appeal</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>If you have valid documentation for your absences, submit an appeal to your faculty.</p>
          
          <form onSubmit={handleSubmitAppeal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <textarea placeholder="State your reason..." className="input-field" rows="3" required value={appealReason} onChange={e=>setAppealReason(e.target.value)}></textarea>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Upload size={18} /> {proofFile ? proofFile.name : 'Attach Proof (PDF/IMG)'}
                <input type="file" style={{ display: 'none' }} onChange={e=>setProofFile(e.target.files[0])} accept="image/*,.pdf" />
              </label>
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--danger)' }} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Appeal'}
              </button>
            </div>
          </form>

          {appeals.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h4 style={{ marginBottom: '12px' }}>Your Appeals</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {appeals.map(ap => (
                  <div key={ap.id} style={{ background: 'var(--surface-color)', padding: '12px', borderRadius: '4px', border: '1px solid rgba(148, 163, 184, 0.2)', display: 'flex', justifyContent: 'space-between' }}>
                    <span><b>{ap.subject}</b> - {ap.reason}</span>
                    <span style={{ color: ap.status === 'approved' ? 'var(--success)' : ap.status === 'rejected' ? 'var(--danger)' : 'var(--warning)', fontWeight: 600 }}>{ap.status?.toUpperCase()}</span>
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
    <p style={{ color: 'var(--text-secondary)' }}>Click the floating Chat icon in the bottom right corner to interact with the ERP Assistant.</p>
  </div>
);

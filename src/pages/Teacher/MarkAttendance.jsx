import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { CheckCircle, XCircle, Save, Loader } from 'lucide-react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { sendEmailNotification } from '../../firebase/emailService';

export default function MarkAttendance() {
  const { currentUser } = useAuth();
  const { getTeacherSubjects, getStudentsForSubject, saveAttendance } = useDatabase();
  
  const subjects = getTeacherSubjects(currentUser.uid);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subjects.length > 0 && !selectedSubjectId) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  useEffect(() => {
    if (selectedSubjectId) {
      const subs = getStudentsForSubject(selectedSubjectId);
      setStudents(subs);
      const initial = {};
      subs.forEach(s => initial[s.uid] = 'present');
      setAttendance(initial);
    }
  }, [selectedSubjectId, getStudentsForSubject]);

  const toggleStatus = (uid) => {
    setAttendance(prev => ({
      ...prev,
      [uid]: prev[uid] === 'present' ? 'absent' : 'present'
    }));
  };

  const markAll = (status) => {
    const next = {};
    students.forEach(s => next[s.uid] = status);
    setAttendance(next);
  };

  const handleSave = async () => {
    if (!selectedSubjectId) return toast.error("Select a subject first!");
    
    setSaving(true);
    try {
      await saveAttendance(date, selectedSubjectId, attendance);
      
      const subject = subjects.find(s => s.id === selectedSubjectId);
      
      for (const student of students) {
        if (attendance[student.uid] === 'absent' && student.email) {
          await sendEmailNotification(
            student.email,
            'Absence Notice',
            `Dear ${student.name},\n\nYou were marked absent for ${subject?.name || 'class'} on ${date}.\n\nEduSentinel System`
          );
        }
      }
      
      toast.success("Attendance saved to Firestore & notifications sent!");
    } catch (err) {
      toast.error("Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Mark Attendance</h2>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
            <input type="date" className="input-field" value={date} onChange={e=>setDate(e.target.value)} style={{ padding: '8px', maxWidth: '150px' }}/>
            <select className="input-field" value={selectedSubjectId} onChange={e=>setSelectedSubjectId(e.target.value)} style={{ padding: '8px', maxWidth: '300px' }}>
              <option value="" disabled>Select Subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving || !selectedSubjectId}>
          {saving ? <><Loader size={18} className="spin" /> Saving...</> : <><Save size={18} /> Save Attendance</>}
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid rgba(148, 163, 184, 0.2)', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Student Roster</span>
            <span style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
              {students.length} students
            </span>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary btn" onClick={() => markAll('present')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Mark All Present</button>
            <button className="btn-secondary btn" onClick={() => markAll('absent')} style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Mark All Absent</button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {students.map((student) => {
            const isPresent = attendance[student.uid] === 'present';
            return (
              <div key={student.uid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: 'var(--radius-md)', background: isPresent ? 'var(--success-bg)' : 'var(--danger-bg)', border: `1px solid ${isPresent ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`, transition: 'all var(--transition-fast)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                    {student.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, color: isPresent ? 'var(--success)' : 'var(--danger)' }}>{student.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Roll: {student.roll}</span>
                  </div>
                </div>
                <button onClick={() => toggleStatus(student.uid)} style={{ background: isPresent ? 'var(--success)' : 'var(--danger)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  {isPresent ? <><CheckCircle size={18} /> Present</> : <><XCircle size={18} /> Absent</>}
                </button>
              </div>
            );
          })}
          {students.length === 0 && <p style={{ color: 'var(--warning)', fontWeight: 600 }}>Create a subject and assign students via 'Manage Subjects' before marking attendance.</p>}
        </div>
      </div>
    </div>
  );
}

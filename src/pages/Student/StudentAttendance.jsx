import React from 'react';
import { Calendar as CalendarIcon, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';

export default function StudentAttendance() {
  const { currentUser } = useAuth();
  const { getStudentAttendanceHistory, getStudentAttendanceStats } = useDatabase();
  
  const history = getStudentAttendanceHistory(currentUser.uid);
  const stats = getStudentAttendanceStats(currentUser.uid);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>My Attendance History</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Chronological overview of your classes and attendance record.</p>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <CalendarIcon size={20} color="var(--primary)" />
            <h3 style={{ margin: 0 }}>Recent Classes</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {history.length > 0 ? history.map((entry, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg-color)', border: '1px solid rgba(148, 163, 184, 0.1)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <h4 style={{ margin: 0 }}>{entry.subject || entry.subjectName}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{entry.date}</p>
                </div>
                <div>
                  {entry.status === 'present' ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--success-bg)', color: 'var(--success)', padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
                      <CheckCircle size={16} /> Attended
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--danger-bg)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
                      <XCircle size={16} /> Missed
                    </span>
                  )}
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-secondary)' }}>No classes tracked yet.</p>}
          </div>
        </div>

        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '16px' }}>Quick Stats</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Attendance</p>
              <h4 style={{ margin: 0, color: stats.percentage < 75 ? 'var(--danger)' : 'var(--primary)', fontSize: '1.5rem' }}>{stats.percentage}%</h4>
              <div style={{ height: '8px', background: 'rgba(148, 163, 184, 0.1)', borderRadius: '4px', overflow: 'hidden', marginTop: '8px' }}>
                <div style={{ height: '100%', width: `${stats.percentage}%`, background: stats.isDefaulter ? 'var(--danger)' : 'var(--primary)' }}></div>
              </div>
              <p style={{ fontSize: '0.75rem', marginTop: '4px', color: 'var(--text-secondary)' }}>Classes: {stats.total} | Attended: {stats.present}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

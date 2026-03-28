import React from 'react';
import { AlertTriangle, Mail, CheckCircle, Download } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { sendEmailNotification } from '../../firebase/emailService';

export default function DefaultersList() {
  const { currentUser } = useAuth();
  const { getActiveDefaultersList, sendNotification } = useDatabase();
  
  const defaulters = getActiveDefaultersList(currentUser.role === 'teacher' ? currentUser.uid : null);

  const handleWarning = async () => {
    if (defaulters.length === 0) return toast.error("No defaulters to warn.");
    
    try {
      for (const d of defaulters) {
        await sendNotification(d.uid, 'Defaulter Alert', `You are on the Defaulters List for ${d.subjectName}. Attendance: ${d.percentage}%.`);
        if (d.email) {
          await sendEmailNotification(
            d.email,
            'Urgent: Defaulter Alert',
            `Dear ${d.name},\n\nYou are on the Defaulters List for ${d.subjectName} (attendance: ${d.percentage}%).\nPlease contact your faculty.\n\nEduSentinel System`
          );
        }
      }
      toast.success(`Warnings sent to ${defaulters.length} students!`);
    } catch (err) {
      toast.error("Failed to send some warnings");
    }
  };

  const exportToCSV = () => {
    if (defaulters.length === 0) return toast.error("No data to export.");
    
    const headers = ["Student Name", "Roll Number", "Subject", "Total Classes", "Attended", "Percentage"];
    const rows = defaulters.map(d => [d.name, d.roll, d.subjectName, d.total, d.present, `${d.percentage}%`]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Defaulter_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report exported.");
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Defaulters Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Students below the attendance threshold, computed in real-time from Firestore.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={exportToCSV}><Download size={18} /> Export CSV</button>
          <button className="btn btn-secondary" onClick={handleWarning}><Mail size={18} /> Send Warnings</button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {defaulters.length > 0 ? defaulters.map((student, idx) => {
            const isSevere = student.percentage < 60;
            return (
              <div key={`${student.uid}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: isSevere ? 'var(--danger-bg)' : 'var(--warning-bg)', borderRadius: 'var(--radius-md)', border: `1px solid ${isSevere ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                    {student.percentage}%
                  </div>
                  <div>
                    <h4 style={{ margin: 0, color: isSevere ? 'var(--danger)' : 'var(--warning)' }}>{student.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Roll: {student.roll} • Subject: <b>{student.subjectName}</b> • {student.present}/{student.total}</span>
                  </div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '0.85rem', color: isSevere ? 'var(--danger)' : 'var(--warning)' }}>
                  <AlertTriangle size={16} /> {isSevere ? 'Critical' : 'At Risk'}
                </span>
              </div>
            );
          }) : (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
              <CheckCircle size={40} style={{ margin: '0 auto 12px auto' }} />
              <p>No active defaulters. All students are above the threshold.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

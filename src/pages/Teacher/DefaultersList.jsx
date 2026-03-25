import React from 'react';
import { AlertTriangle, Mail, CheckCircle, Download } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';

export default function DefaultersList() {
  const { currentUser } = useAuth();
  const { getActiveDefaultersList, sendNotification } = useDatabase();
  
  const defaulters = getActiveDefaultersList(currentUser.role === 'teacher' ? currentUser.uid : null);

  const handleWarning = () => {
    if (defaulters.length === 0) return toast.error("Empty list. Nobody to warn.");
    
    // Natively broadcast secure push notifications strictly directly to the failed mapped user contexts!
    defaulters.forEach(d => {
      sendNotification(d.uid, 'Defaulter Alert Warning', `You have been added to the Official Defaulters List for ${d.subjectName}. Your verified attendance is definitively locked at ${d.percentage}%.`);
    });
    toast.success(`Warning Push Notifications successfully triggered directly to ${defaulters.length} students' dashboards!`);
  };

  const exportToCSV = () => {
    if (defaulters.length === 0) return toast.error("No valid data to export.");
    
    // College Usage: Generate native CSV for Excel reports
    const headers = ["Student Name", "Roll Number", "Subject", "Total Classes", "Attended", "Percentage"];
    const rows = defaulters.map(d => [d.name, d.roll, d.subjectName, d.total, d.present, `${d.percentage}%`]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Defaulter_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV Report efficiently generated for printing.");
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Defaulters Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Dynamically computed list of students securely grouped below the threshold.</p>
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
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Roll: {student.roll} • Subject: <b>{student.subjectName}</b> • Presences: {student.present}/{student.total}</span>
                  </div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '0.85rem', color: isSevere ? 'var(--danger)' : 'var(--warning)' }}>
                  <AlertTriangle size={16} /> {isSevere ? 'Critical Status' : 'At Risk Status'}
                </span>
              </div>
            );
          }) : (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
              <CheckCircle size={40} style={{ margin: '0 auto 12px auto' }} />
              <p>Excellent! Nobody is actively registered as a valid percentage defaulter right now.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

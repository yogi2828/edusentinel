import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Send, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';
import { sendEmailNotification } from '../../firebase/emailService';

export default function StudentRequest() {
  const { currentUser } = useAuth();
  const { addLeaveRequest, getStudentRequests } = useDatabase();
  const myRequests = getStudentRequests(currentUser.uid);

  const [formData, setFormData] = useState({ subject: '', reason: '', type: 'medical', dates: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addLeaveRequest({
        studentUid: currentUser.uid,
        studentName: currentUser.name,
        ...formData
      });
      
      await sendEmailNotification(
        'faculty@edusentinel.edu',
        `New Leave Request: ${currentUser.name}`,
        `A new ${formData.type} leave request from ${currentUser.name} for dates: ${formData.dates}.\n\nSubject: ${formData.subject}\nReason: ${formData.reason}`
      );

      toast.success("Leave request submitted!");
      setFormData({ subject: '', reason: '', type: 'medical', dates: '' });
    } catch (err) {
      toast.error("Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2>Submit Leave Request</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Apply for medical leave, events, or special consideration.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Request Type</label>
              <select className="input-field" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                <option value="medical">Medical Leave</option>
                <option value="event">Event Participation</option>
                <option value="special">Special Consideration</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Dates Requested</label>
              <input type="text" placeholder="e.g. 12 Oct to 15 Oct" className="input-field" required value={formData.dates} onChange={e => setFormData({...formData, dates: e.target.value})} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Subject</label>
            <input type="text" placeholder="Brief subject" className="input-field" required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Detailed Reason</label>
            <textarea placeholder="Explain your reason..." className="input-field" rows="4" required value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}></textarea>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ padding: '14px', fontSize: '1rem' }}>
            {submitting ? <><Loader size={18} className="spin" /> Submitting...</> : <><Send size={18} /> Submit Request</>}
          </button>
        </form>
      </div>

      <div style={{ marginTop: '32px' }}>
        <h3>My Request History</h3>
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {myRequests.map((req) => (
            <div key={req.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: 0 }}>{req.subject} ({req.type})</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Dates: {req.dates}</p>
              </div>
              <div style={{ 
                background: req.status === 'approved' ? 'var(--success-bg)' : req.status === 'rejected' ? 'var(--danger-bg)' : 'var(--warning-bg)', 
                color: req.status === 'approved' ? 'var(--success)' : req.status === 'rejected' ? 'var(--danger)' : 'var(--warning)', 
                padding: '6px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' 
              }}>
                {req.status === 'approved' && <CheckCircle size={16} />}
                {req.status === 'rejected' && <XCircle size={16} />}
                {req.status === 'pending' && <Clock size={16} />} 
                {req.status?.toUpperCase()}
              </div>
            </div>
          ))}
          {myRequests.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No leave requests submitted yet.</p>}
        </div>
      </div>
    </div>
  );
}

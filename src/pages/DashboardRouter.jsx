import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useDatabase } from '../context/DatabaseContext';
import { Users, BookOpen, AlertCircle, Calendar, Shield, Activity, GraduationCap } from 'lucide-react';

const StatCard = ({ title, value, icon, color }) => (
  <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>{title}</p>
      <h3 style={{ fontSize: '1.8rem', marginTop: '4px' }}>{value}</h3>
    </div>
    <div style={{ background: `var(${color})`, color: 'white', padding: '14px', borderRadius: 'var(--radius-lg)' }}>
      {icon}
    </div>
  </div>
);

const AdminDashboard = () => {
  const { getStudents, getTeachers } = useDatabase();
  const students = getStudents();
  const teachers = getTeachers();

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>System Overview</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Central administration panel and real-time system metrics.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Total Students" value={students.length} icon={<Users size={24} />} color="--primary" />
        <StatCard title="Active Faculty" value={teachers.length} icon={<BookOpen size={24} />} color="--success" />
        <StatCard title="Departments" value={3} icon={<Shield size={24} />} color="--warning" />
        <StatCard title="System Alerts" value={0} icon={<Activity size={24} />} color="--danger" />
      </div>
    </div>
  );
};

const TeacherDashboard = () => {
  const { getStudents, getPendingRequests, getActiveDefaultersList } = useDatabase();
  const students = getStudents();
  const requests = getPendingRequests();
  const defaulters = getActiveDefaultersList();

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Faculty Portal</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your classes, track attendance, and monitor leaves.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Total Students" value={students.length} icon={<Users size={24} />} color="--primary" />
        <StatCard title="Classes Today" value={1} icon={<Calendar size={24} />} color="--success" />
        <StatCard title="Pending Leaves" value={requests.length} icon={<BookOpen size={24} />} color="--warning" />
        <StatCard title="Defaulters (Below 75%)" value={defaulters.length} icon={<AlertCircle size={24} />} color="--danger" />
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const { getStudentAttendanceStats } = useDatabase();
  const stats = getStudentAttendanceStats(currentUser.uid);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Student Profile</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Track your academic progress and attendance status.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Overall Attendance" value={`${stats.percentage}%`} icon={<Activity size={24} />} color="--success" />
        <StatCard title="Classes Missed" value={stats.total - stats.present} icon={<AlertCircle size={24} />} color="--danger" />
        <StatCard title="Classes Attended" value={stats.present} icon={<Calendar size={24} />} color="--warning" />
        <StatCard title="Current Semester" value="5th Sem" icon={<GraduationCap size={24} />} color="--primary" />
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Defaulter Status</h3>
          <span style={{ background: stats.isDefaulter ? 'var(--danger-bg)' : 'var(--success-bg)', color: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', padding: '4px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
            {stats.isDefaulter ? 'Defaulter' : 'Safe Zone'}
          </span>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>
          Your attendance is currently {stats.isDefaulter ? 'BELOW' : 'ABOVE'} the 75% minimum threshold. Maintain 75% to avoid penalties.
        </p>
        
        <div style={{ marginTop: '24px', background: 'rgba(148, 163, 184, 0.1)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ width: `${stats.percentage}%`, height: '100%', background: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', borderRadius: '6px' }}></div>
        </div>
      </div>
    </div>
  );
};

export default function DashboardRouter() {
  const { currentUser } = useAuth();
  
  if (currentUser?.role === 'admin') return <AdminDashboard />;
  if (currentUser?.role === 'teacher') return <TeacherDashboard />;
  if (currentUser?.role === 'student') return <StudentDashboard />;
  
  return <div className="card">Loading Profile...</div>;
}

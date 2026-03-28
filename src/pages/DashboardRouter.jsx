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
  const { db, getStudents, getTeachers, getActiveDefaultersList, getPendingRequests } = useDatabase();
  const students = getStudents();
  const teachers = getTeachers();
  const defaulters = getActiveDefaultersList();
  const pendingReqs = getPendingRequests();

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>System Overview</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Central administration panel with real-time Firestore metrics.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Total Students" value={students.length} icon={<Users size={24} />} color="--primary" />
        <StatCard title="Active Faculty" value={teachers.length} icon={<BookOpen size={24} />} color="--success" />
        <StatCard title="Departments" value={db.departments?.length || 0} icon={<Shield size={24} />} color="--warning" />
        <StatCard title="Active Defaulters" value={defaulters.length} icon={<AlertCircle size={24} />} color="--danger" />
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Quick Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Active Subjects</span>
              <span style={{ fontWeight: 600 }}>{db.subjects?.length || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Pending Leave Requests</span>
              <span style={{ fontWeight: 600, color: 'var(--warning)' }}>{pendingReqs.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Attendance Records</span>
              <span style={{ fontWeight: 600 }}>{db.attendanceList?.length || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Current Semester</span>
              <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{db.settings?.currentSemester || 'N/A'}</span>
            </div>
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>System Health</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--success-bg)', borderRadius: 'var(--radius-md)' }}>
              <span>Firebase Auth</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>● Active</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--success-bg)', borderRadius: 'var(--radius-md)' }}>
              <span>Firestore DB</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>● Connected</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--success-bg)', borderRadius: 'var(--radius-md)' }}>
              <span>Email Service</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>● Ready</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
              <span>Min. Attendance</span>
              <span style={{ fontWeight: 600, color: 'var(--warning)' }}>{db.settings?.minimumAttendance || 75}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeacherDashboard = () => {
  const { currentUser } = useAuth();
  const { getStudents, getPendingRequests, getActiveDefaultersList, getTeacherSubjects } = useDatabase();
  const students = getStudents();
  const requests = getPendingRequests();
  const mySubjects = getTeacherSubjects(currentUser.uid);
  const defaulters = getActiveDefaultersList(currentUser.uid);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Faculty Portal</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Manage classes, track attendance, and review leave requests.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Total Students" value={students.length} icon={<Users size={24} />} color="--primary" />
        <StatCard title="My Subjects" value={mySubjects.length} icon={<Calendar size={24} />} color="--success" />
        <StatCard title="Pending Leaves" value={requests.length} icon={<BookOpen size={24} />} color="--warning" />
        <StatCard title="My Defaulters" value={defaulters.length} icon={<AlertCircle size={24} />} color="--danger" />
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const { db, getStudentAttendanceStats } = useDatabase();
  const stats = getStudentAttendanceStats(currentUser.uid);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Student Profile</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Track your academic progress and attendance.</p>
      </div>
      
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <StatCard title="Attendance" value={`${stats.percentage}%`} icon={<Activity size={24} />} color="--success" />
        <StatCard title="Classes Missed" value={stats.total - stats.present} icon={<AlertCircle size={24} />} color="--danger" />
        <StatCard title="Classes Attended" value={stats.present} icon={<Calendar size={24} />} color="--warning" />
        <StatCard title="Semester" value={db.settings?.currentSemester || 'N/A'} icon={<GraduationCap size={24} />} color="--primary" />
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Defaulter Status</h3>
          <span style={{ background: stats.isDefaulter ? 'var(--danger-bg)' : 'var(--success-bg)', color: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', padding: '4px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
            {stats.isDefaulter ? 'Defaulter' : 'Safe Zone'}
          </span>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>
          Your attendance is {stats.isDefaulter ? 'BELOW' : 'ABOVE'} the {db.settings?.minimumAttendance || 75}% minimum threshold.
        </p>
        
        <div style={{ marginTop: '24px', background: 'rgba(148, 163, 184, 0.1)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ width: `${stats.percentage}%`, height: '100%', background: stats.isDefaulter ? 'var(--danger)' : 'var(--success)', borderRadius: '6px', transition: 'width 0.5s ease' }}></div>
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

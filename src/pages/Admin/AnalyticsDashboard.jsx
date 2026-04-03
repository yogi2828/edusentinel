import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { useDatabase } from '../../context/DatabaseContext';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function AnalyticsDashboard() {
  const { db, getActiveDefaultersList, getStudents, getTeachers } = useDatabase();

  // Subject-wise average attendance (grouped by name to avoid duplicates)
  const subjectGroups = {};
  db.subjects.forEach(sub => {
    const name = sub.name || 'Unknown';
    if (!subjectGroups[name]) subjectGroups[name] = { total: 0, present: 0 };
    
    db.attendanceList.filter(rec => rec.subjectId === sub.id).forEach(r => {
      if (r.records) {
        Object.values(r.records).forEach(status => {
          subjectGroups[name].total++;
          if (status === 'present') subjectGroups[name].present++;
        });
      }
    });
  });

  const subjectsData = Object.entries(subjectGroups).map(([name, stats]) => {
    const avg = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
    return { name: name.length > 15 ? name.slice(0, 15) + '..' : name, value: avg };
  }).filter(d => d.value > 0);

  // Attendance trend by date (real data from Firestore)
  const dateMap = {};
  db.attendanceList.forEach(rec => {
    if (!dateMap[rec.date]) {
      dateMap[rec.date] = { total: 0, present: 0 };
    }
    if (rec.records) {
      Object.values(rec.records).forEach(status => {
        dateMap[rec.date].total++;
        if (status === 'present') dateMap[rec.date].present++;
      });
    }
  });
  const trendData = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([date, stats]) => ({
      date: date.slice(5), // MM-DD
      attendance: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0,
    }));

  // Role distribution pie chart
  const students = getStudents();
  const teachers = getTeachers();
  const defaulters = getActiveDefaultersList();
  const roleData = [
    { name: 'Students', value: students.length },
    { name: 'Teachers', value: teachers.length },
    { name: 'Admins', value: db.users.filter(u => u.role === 'admin').length },
  ].filter(d => d.value > 0);

  // Department distribution
  const deptMap = {};
  students.forEach(s => {
    const dept = s.department || 'Unassigned';
    deptMap[dept] = (deptMap[dept] || 0) + 1;
  });
  const deptData = Object.entries(deptMap).map(([name, value]) => ({ name, value }));

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Analytics Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Live metrics computed from Firestore data in real-time.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid-cards" style={{ marginBottom: '32px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Students</p>
          <h2 style={{ color: 'var(--primary)', margin: '8px 0' }}>{students.length}</h2>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Faculty</p>
          <h2 style={{ color: 'var(--success)', margin: '8px 0' }}>{teachers.length}</h2>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Active Subjects</p>
          <h2 style={{ color: 'var(--warning)', margin: '8px 0' }}>{db.subjects.length}</h2>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Active Defaulters</p>
          <h2 style={{ color: 'var(--danger)', margin: '8px 0' }}>{defaulters.length}</h2>
        </div>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3>Subject-wise Attendance Distribution</h3>
          <div style={{ height: '300px', marginTop: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={subjectsData.length > 0 ? subjectsData : [{ name: 'No Data', value: 1 }]} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={60}
                  outerRadius={80} 
                  paddingAngle={5}
                  dataKey="value" 
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {subjectsData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Attendance Trend (Real Data)</h3>
          <div style={{ height: '300px', marginTop: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData.length > 0 ? trendData : [{ date: 'No Data', attendance: 0 }]}>
                <XAxis dataKey="date" stroke="var(--text-secondary)" />
                <YAxis domain={[0, 100]} stroke="var(--text-secondary)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'rgba(148, 163, 184, 0.2)' }} />
                <Line type="monotone" dataKey="attendance" stroke="var(--success)" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '24px' }}>
        <div className="card">
          <h3>User Role Distribution</h3>
          <div style={{ height: '280px', marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={roleData.length > 0 ? roleData : [{ name: 'No Users', value: 1 }]} cx="50%" cy="50%" outerRadius={90} fill="#8884d8" dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {roleData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Department Distribution</h3>
          <div style={{ height: '280px', marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deptData.length > 0 ? deptData : [{ name: 'No Data', value: 1 }]} cx="50%" cy="50%" outerRadius={90} fill="#8884d8" dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {deptData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

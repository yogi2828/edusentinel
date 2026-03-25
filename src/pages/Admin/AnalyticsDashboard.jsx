import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useDatabase } from '../../context/DatabaseContext';

export default function AnalyticsDashboard() {
  const { db } = useDatabase();

  // Dynamically compute ReCharts analytics
  const subjectsData = db.subjects.map(sub => {
    let totals = 0; let press = 0;
    db.attendanceList.filter(rec => rec.subjectId === sub.id).forEach(r => {
      Object.values(r.records).forEach(status => {
         totals++;
         if (status==='present') press++;
      });
    });
    const avg = totals > 0 ? Math.round((press/totals)*100) : 0;
    return { name: sub.name.slice(0, 10) + '..', value: avg };
  });

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h2>Core Analytics Engine</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Live system metrics fetched from the unified underlying storage models mapping subject percentages universally.</p>
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3>Subject-wise Aggregated Live Analytics</h3>
          <div style={{ height: '300px', marginTop: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectsData.length > 0 ? subjectsData : [{name: 'Empty', value: 0}]}>
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" domain={[0, 100]} />
                <Tooltip cursor={{fill: 'rgba(148, 163, 184, 0.1)'}} contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'rgba(148, 163, 184, 0.2)', color: 'var(--text-primary)' }} />
                <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Simulated Static Trend Analysis</h3>
          <div style={{ height: '300px', marginTop: '24px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                { month: 'Aug', attendance: 82 },
                { month: 'Sep', attendance: 85 },
                { month: 'Oct', attendance: 81 },
                { month: 'Nov', attendance: 76 }
              ]}>
                <XAxis dataKey="month" stroke="var(--text-secondary)" />
                <YAxis domain={[50, 100]} stroke="var(--text-secondary)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'rgba(148, 163, 184, 0.2)' }} />
                <Line type="monotone" dataKey="attendance" stroke="var(--success)" strokeWidth={3} dot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

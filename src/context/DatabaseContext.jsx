import React, { createContext, useContext, useState, useEffect } from 'react';

const DB_KEY = 'eduSentinel_DB';

const defaultDB = {
  users: [
    { uid: 'admin-1', role: 'admin', name: 'System Admin', email: 'admin@gmail.com', department: 'Administration', password: 'admin123' }
  ],
  subjects: [],
  attendanceList: [],
  leaveRequests: [],
  notifications: [],
  departments: [
    { id: Date.now(), name: 'Computer Science', code: 'CS' },
    { id: Date.now()+1, name: 'Mechanical Engineering', code: 'ME' }
  ],
  settings: {
    minimumAttendance: 75,
    mfaEnabled: true,
    currentSemester: 'Fall 2026'
  }
};

const DatabaseContext = createContext();

export const useDatabase = () => useContext(DatabaseContext);

export const DatabaseProvider = ({ children }) => {
  const [db, setDb] = useState(defaultDB);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) {
      setDb(JSON.parse(saved));
    } else {
      localStorage.setItem(DB_KEY, JSON.stringify(defaultDB));
    }
    setIsLoaded(true);
  }, []);

  const syncDB = (newDb) => {
    setDb(newDb);
    localStorage.setItem(DB_KEY, JSON.stringify(newDb));
  };

  // --- Users API ---
  const addUser = (userData) => {
    const newUser = { ...userData, uid: `user-${Date.now()}`, password: userData.password || 'password' };
    syncDB({ ...db, users: [...db.users, newUser] });
    return newUser;
  };
  const removeUser = (uid) => syncDB({ ...db, users: db.users.filter(u => u.uid !== uid) });
  const getTeachers = () => db.users.filter(u => u.role === 'teacher');
  const getStudents = () => db.users.filter(u => u.role === 'student');

  // --- Subjects API ---
  const addSubject = (teacherUid, name, className, enrolledUids) => {
    const newSub = { id: `sub-${Date.now()}`, teacherUid, name, class: className, enrolledUids };
    syncDB({ ...db, subjects: [...db.subjects, newSub] });
  };
  const getTeacherSubjects = (teacherUid) => db.subjects.filter(s => s.teacherUid === teacherUid);
  const getSubjectById = (subjectId) => db.subjects.find(s => s.id === subjectId);
  const getStudentsForSubject = (subjectId) => {
    const sub = getSubjectById(subjectId);
    if (!sub) return [];
    return db.users.filter(u => sub.enrolledUids.includes(u.uid));
  };

  // --- Attendance API ---
  const saveAttendance = (date, subjectId, records) => {
    const newRecord = { id: Date.now().toString(), date, subjectId, records };
    syncDB({ ...db, attendanceList: [...db.attendanceList, newRecord] });
  };

  const getStudentAttendanceStats = (studentUid, specificSubjectId = null) => {
    let relevantRecords = db.attendanceList.filter(rec => rec.records.hasOwnProperty(studentUid));
    if (specificSubjectId) {
      relevantRecords = relevantRecords.filter(rec => rec.subjectId === specificSubjectId);
    }
    
    if (relevantRecords.length === 0) return { total: 0, present: 0, percentage: 100, isDefaulter: false };

    let present = 0;
    let total = relevantRecords.length;

    relevantRecords.forEach(record => {
      if (record.records[studentUid] === 'present') present++;
    });

    const percentage = Math.round((present / total) * 100);
    const threshold = db.settings?.minimumAttendance || 75;
    const hasApprovedAppeal = (db.leaveRequests || []).some(
       r => r.studentUid === studentUid && r.type === 'appeal' && r.status === 'approved'
    );
    return { total, present, percentage, isDefaulter: (percentage < threshold) && !hasApprovedAppeal, hasApprovedAppeal };
  };

  const getStudentAttendanceHistory = (studentUid) => {
    return db.attendanceList.map(record => {
      const sub = getSubjectById(record.subjectId);
      return {
        date: record.date,
        subjectName: sub ? sub.name : 'Unknown',
        status: record.records[studentUid] || 'unknown'
      };
    }).filter(r => r.status !== 'unknown');
  };

  const getActiveDefaultersList = (teacherUid = null) => {
    // Return defaulters tailored to a teacher (only checking their subjects) 
    // or all defaulters if teacherUid is null (Admin view)
    const subjectsToCheck = teacherUid ? getTeacherSubjects(teacherUid) : db.subjects;
    let defaulters = [];

    subjectsToCheck.forEach(sub => {
      const studentsInSub = getStudentsForSubject(sub.id);
      studentsInSub.forEach(st => {
        const stats = getStudentAttendanceStats(st.uid, sub.id);
        if (stats.total > 0 && stats.isDefaulter) {
          defaulters.push({
            ...st,
            subjectId: sub.id,
            subjectName: sub.name,
            teacherUid: sub.teacherUid,
            ...stats
          });
        }
      });
    });
    return defaulters;
  };

  const addLeaveRequest = (req) => syncDB({ ...db, leaveRequests: [...db.leaveRequests, { ...req, id: Date.now().toString(), status: 'pending' }] });
  const updateLeaveStatus = (reqId, status) => syncDB({ ...db, leaveRequests: db.leaveRequests.map(r => r.id === reqId ? { ...r, status } : r) });
  const getStudentRequests = (uid) => db.leaveRequests.filter(r => r.studentUid === uid);
  const getPendingRequests = () => db.leaveRequests.filter(r => r.status === 'pending');

  const addDepartment = (dept) => syncDB({ ...db, departments: [...db.departments, { ...dept, id: Date.now() }] });
  const removeDepartment = (id) => syncDB({ ...db, departments: db.departments.filter(d => d.id !== id) });
  const updateSettings = (updates) => syncDB({ ...db, settings: { ...db.settings, ...updates } });

  const sendNotification = (userUid, title, message) => syncDB({ ...db, notifications: [...(db.notifications || []), { id: Date.now().toString(), userUid, title, message, read: false, date: new Date().toISOString() }] });
  const getStudentNotifications = (uid) => (db.notifications || []).filter(n => n.userUid === uid).sort((a,b) => new Date(b.date) - new Date(a.date));
  const markNotificationsRead = (uid) => syncDB({ ...db, notifications: (db.notifications || []).map(n => n.userUid === uid ? { ...n, read: true } : n) });

  return (
    <DatabaseContext.Provider value={{
      db, addUser, removeUser, getTeachers, getStudents,
      addSubject, getTeacherSubjects, getSubjectById, getStudentsForSubject,
      saveAttendance, getStudentAttendanceStats, getStudentAttendanceHistory, getActiveDefaultersList,
      addLeaveRequest, updateLeaveStatus, getStudentRequests, getPendingRequests,
      addDepartment, removeDepartment, updateSettings,
      sendNotification, getStudentNotifications, markNotificationsRead
    }}>
      {isLoaded && children}
    </DatabaseContext.Provider>
  );
};

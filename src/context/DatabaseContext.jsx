import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { db as firestoreDb } from '../firebase/config';
import { auth } from '../firebase/config';
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc,
  updateDoc, deleteDoc, onSnapshot, query, where, orderBy,
  serverTimestamp, writeBatch
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const DatabaseContext = createContext();

export const useDatabase = () => useContext(DatabaseContext);

const DEFAULT_SETTINGS = {
  minimumAttendance: 75,
  mfaEnabled: true,
  currentSemester: 'Fall 2026',
};

export const DatabaseProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  // Wait for auth state before connecting Firestore listeners
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthReady(!!user);
      if (!user) {
        // Clear all data on logout
        setUsers([]);
        setSubjects([]);
        setAttendanceList([]);
        setLeaveRequests([]);
        setDepartments([]);
        setSettings(DEFAULT_SETTINGS);
        setNotifications([]);
        setIsLoaded(true);
      }
    });
    return unsub;
  }, []);

  // Real-time Firestore listeners — only connect when authenticated
  useEffect(() => {
    if (!authReady) {
      setIsLoaded(true); // Let the app render login page
      return;
    }

    const unsubscribers = [];

    try {
      // Users
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'users'), (snap) => {
          setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
        }, (err) => console.warn('Users listener error:', err.message))
      );

      // Subjects
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'subjects'), (snap) => {
          setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }, (err) => console.warn('Subjects listener error:', err.message))
      );

      // Attendance
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'attendance'), (snap) => {
          setAttendanceList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }, (err) => console.warn('Attendance listener error:', err.message))
      );

      // Leave Requests
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'leaveRequests'), (snap) => {
          setLeaveRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }, (err) => console.warn('LeaveRequests listener error:', err.message))
      );

      // Departments
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'departments'), (snap) => {
          setDepartments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }, (err) => console.warn('Departments listener error:', err.message))
      );

      // Settings (single document)
      unsubscribers.push(
        onSnapshot(doc(firestoreDb, 'settings', 'global'), (snap) => {
          if (snap.exists()) {
            setSettings(snap.data());
          } else {
            setDoc(doc(firestoreDb, 'settings', 'global'), DEFAULT_SETTINGS).catch(() => {});
          }
        }, (err) => console.warn('Settings listener error:', err.message))
      );

      // Notifications
      unsubscribers.push(
        onSnapshot(collection(firestoreDb, 'notifications'), (snap) => {
          setNotifications(
            snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => {
                const da = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                const db2 = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                return db2 - da;
              })
          );
        }, (err) => console.warn('Notifications listener error:', err.message))
      );
    } catch (err) {
      console.warn('Firestore setup error:', err);
    }

    // Mark as loaded after a brief delay for listeners to populate
    const timer = setTimeout(() => setIsLoaded(true), 800);

    return () => {
      unsubscribers.forEach((unsub) => unsub());
      clearTimeout(timer);
    };
  }, [authReady]);

  // Build a convenience db object for components that read db.settings etc.
  const dbSnapshot = {
    users,
    subjects,
    attendanceList,
    leaveRequests,
    departments,
    settings,
    notifications,
  };

  // --- Users API ---
  const addUser = async (userData) => {
    const uid = userData.uid || `user-${Date.now()}`;
    await setDoc(doc(firestoreDb, 'users', uid), {
      name: userData.name || '',
      email: userData.email || '',
      role: userData.role || 'student',
      department: userData.department || '',
      roll: userData.roll || '',
      phone: userData.phone || '',
      createdAt: serverTimestamp(),
    }, { merge: true });
    return { uid, ...userData };
  };

  const removeUser = async (uid) => {
    await deleteDoc(doc(firestoreDb, 'users', uid));
  };

  const getTeachers = useCallback(
    () => users.filter((u) => u.role === 'teacher'),
    [users]
  );

  const getStudents = useCallback(
    () => users.filter((u) => u.role === 'student'),
    [users]
  );

  // --- Subjects API ---
  const addSubject = async (teacherUid, name, className, enrolledUids) => {
    await addDoc(collection(firestoreDb, 'subjects'), {
      teacherUid,
      name,
      class: className,
      enrolledUids: enrolledUids || [],
      createdAt: serverTimestamp(),
    });
  };

  const getTeacherSubjects = useCallback(
    (teacherUid) => subjects.filter((s) => s.teacherUid === teacherUid),
    [subjects]
  );

  const getSubjectById = useCallback(
    (subjectId) => subjects.find((s) => s.id === subjectId),
    [subjects]
  );

  const getStudentsForSubject = useCallback(
    (subjectId) => {
      const sub = subjects.find((s) => s.id === subjectId);
      if (!sub) return [];
      return users.filter((u) => sub.enrolledUids.includes(u.uid));
    },
    [subjects, users]
  );

  // --- Attendance API ---
  const saveAttendance = async (date, subjectId, records) => {
    await addDoc(collection(firestoreDb, 'attendance'), {
      date,
      subjectId,
      records,
      createdAt: serverTimestamp(),
    });
  };

  const getStudentAttendanceStats = useCallback(
    (studentUid, specificSubjectId = null) => {
      let relevantRecords = attendanceList.filter(
        (rec) => rec.records && rec.records.hasOwnProperty(studentUid)
      );
      if (specificSubjectId) {
        relevantRecords = relevantRecords.filter(
          (rec) => rec.subjectId === specificSubjectId
        );
      }

      if (relevantRecords.length === 0) {
        return { total: 0, present: 0, percentage: 100, isDefaulter: false };
      }

      let present = 0;
      const total = relevantRecords.length;

      relevantRecords.forEach((record) => {
        if (record.records[studentUid] === 'present') present++;
      });

      const percentage = Math.round((present / total) * 100);
      const threshold = settings?.minimumAttendance || 75;
      const hasApprovedAppeal = leaveRequests.some(
        (r) =>
          r.studentUid === studentUid &&
          r.type === 'appeal' &&
          r.status === 'approved'
      );
      return {
        total,
        present,
        percentage,
        isDefaulter: percentage < threshold && !hasApprovedAppeal,
        hasApprovedAppeal,
      };
    },
    [attendanceList, settings, leaveRequests]
  );

  const getStudentAttendanceHistory = useCallback(
    (studentUid) => {
      return attendanceList
        .map((record) => {
          const sub = subjects.find((s) => s.id === record.subjectId);
          return {
            date: record.date,
            subject: sub ? sub.name : 'Unknown',
            subjectName: sub ? sub.name : 'Unknown',
            status: record.records?.[studentUid] || 'unknown',
          };
        })
        .filter((r) => r.status !== 'unknown');
    },
    [attendanceList, subjects]
  );

  const getActiveDefaultersList = useCallback(
    (teacherUid = null) => {
      const subjectsToCheck = teacherUid
        ? subjects.filter((s) => s.teacherUid === teacherUid)
        : subjects;
      const defaulters = [];

      subjectsToCheck.forEach((sub) => {
        const studentsInSub = users.filter(
          (u) => sub.enrolledUids && sub.enrolledUids.includes(u.uid)
        );
        studentsInSub.forEach((st) => {
          let relevantRecords = attendanceList.filter(
            (rec) =>
              rec.records &&
              rec.records.hasOwnProperty(st.uid) &&
              rec.subjectId === sub.id
          );

          if (relevantRecords.length > 0) {
            let present = 0;
            const total = relevantRecords.length;
            relevantRecords.forEach((record) => {
              if (record.records[st.uid] === 'present') present++;
            });
            const percentage = Math.round((present / total) * 100);
            const threshold = settings?.minimumAttendance || 75;
            const hasApprovedAppeal = leaveRequests.some(
              (r) =>
                r.studentUid === st.uid &&
                r.type === 'appeal' &&
                r.status === 'approved'
            );
            const isDefaulter = percentage < threshold && !hasApprovedAppeal;

            if (isDefaulter) {
              defaulters.push({
                ...st,
                subjectId: sub.id,
                subjectName: sub.name,
                teacherUid: sub.teacherUid,
                total,
                present,
                percentage,
                isDefaulter: true,
                hasApprovedAppeal,
              });
            }
          }
        });
      });
      return defaulters;
    },
    [subjects, users, attendanceList, settings, leaveRequests]
  );

  // --- Leave Requests API ---
  const addLeaveRequest = async (req) => {
    await addDoc(collection(firestoreDb, 'leaveRequests'), {
      ...req,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  };

  const updateLeaveStatus = async (reqId, status) => {
    await updateDoc(doc(firestoreDb, 'leaveRequests', reqId), { status });
  };

  const getStudentRequests = useCallback(
    (uid) => leaveRequests.filter((r) => r.studentUid === uid),
    [leaveRequests]
  );

  const getPendingRequests = useCallback(
    () => leaveRequests.filter((r) => r.status === 'pending'),
    [leaveRequests]
  );

  // --- Departments API ---
  const addDepartment = async (dept) => {
    await addDoc(collection(firestoreDb, 'departments'), {
      name: dept.name,
      code: dept.code,
      createdAt: serverTimestamp(),
    });
  };

  const removeDepartment = async (id) => {
    await deleteDoc(doc(firestoreDb, 'departments', id));
  };

  // --- Settings API ---
  const updateSettings = async (updates) => {
    await setDoc(doc(firestoreDb, 'settings', 'global'), {
      ...settings,
      ...updates,
    }, { merge: true });
  };

  // --- Notifications API ---
  const sendNotification = async (userUid, title, message) => {
    await addDoc(collection(firestoreDb, 'notifications'), {
      userUid,
      title,
      message,
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const getStudentNotifications = useCallback(
    (uid) => notifications.filter((n) => n.userUid === uid),
    [notifications]
  );

  const markNotificationsRead = async (uid) => {
    const batch = writeBatch(firestoreDb);
    const unread = notifications.filter(
      (n) => n.userUid === uid && !n.read
    );
    unread.forEach((n) => {
      batch.update(doc(firestoreDb, 'notifications', n.id), { read: true });
    });
    if (unread.length > 0) {
      await batch.commit();
    }
  };

  return (
    <DatabaseContext.Provider
      value={{
        db: dbSnapshot,
        addUser,
        removeUser,
        getTeachers,
        getStudents,
        addSubject,
        getTeacherSubjects,
        getSubjectById,
        getStudentsForSubject,
        saveAttendance,
        getStudentAttendanceStats,
        getStudentAttendanceHistory,
        getActiveDefaultersList,
        addLeaveRequest,
        updateLeaveStatus,
        getStudentRequests,
        getPendingRequests,
        addDepartment,
        removeDepartment,
        updateSettings,
        sendNotification,
        getStudentNotifications,
        markNotificationsRead,
      }}
    >
      {isLoaded ? children : (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)', color: 'var(--primary)' }}>
           <div className="spin" style={{ width: '40px', height: '40px', border: '4px solid', borderRadius: '50%', borderTopColor: 'transparent', marginBottom: '20px' }}></div>
           <p style={{ fontWeight: 600 }}>Initializing EduSentinel ERP...</p>
        </div>
      )}
    </DatabaseContext.Provider>
  );
};

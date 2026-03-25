import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import DashboardRouter from './pages/DashboardRouter';
import MarkAttendance from './pages/Teacher/MarkAttendance';
import StudentRequest from './pages/Student/StudentRequest';
import ManageTeachers from './pages/Admin/ManageTeachers';
import AnalyticsDashboard from './pages/Admin/AnalyticsDashboard';
import DefaultersList from './pages/Teacher/DefaultersList';
import StudentAttendance from './pages/Student/StudentAttendance';
import { AdminDepartments, AdminSettings, AdminStudents, TeacherSubjects, TeacherRequests, StudentStatus, ChatbotPageWrapper } from './pages/RemainingPages';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardRouter />} />
          
          {/* Admin specific routes */}
          <Route path="teachers" element={<ProtectedRoute allowedRoles={['admin']}><ManageTeachers /></ProtectedRoute>} />
          <Route path="students" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudents /></ProtectedRoute>} />
          <Route path="analytics" element={<ProtectedRoute allowedRoles={['admin']}><AnalyticsDashboard /></ProtectedRoute>} />
          <Route path="departments" element={<ProtectedRoute allowedRoles={['admin']}><AdminDepartments /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />
          
          {/* Teacher specific routes */}
          <Route path="mark-attendance" element={<ProtectedRoute allowedRoles={['teacher']}><MarkAttendance /></ProtectedRoute>} />
          <Route path="defaulters" element={<ProtectedRoute allowedRoles={['teacher']}><DefaultersList /></ProtectedRoute>} />
          <Route path="subjects" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherSubjects /></ProtectedRoute>} />
          <Route path="requests" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherRequests /></ProtectedRoute>} />
          
          {/* Student specific routes */}
          <Route path="submit-request" element={<ProtectedRoute allowedRoles={['student']}><StudentRequest /></ProtectedRoute>} />
          <Route path="attendance" element={<ProtectedRoute allowedRoles={['student']}><StudentAttendance /></ProtectedRoute>} />
          <Route path="status" element={<ProtectedRoute allowedRoles={['student']}><StudentStatus /></ProtectedRoute>} />
          
          {/* Global Roles Routes */}
          <Route path="chatbot" element={<ProtectedRoute allowedRoles={['teacher', 'student']}><ChatbotPageWrapper /></ProtectedRoute>} />

          {/* Fallback 404 Error handling preventing blank screens natively */}
          <Route path="*" element={
            <div className="animate-fade-in card" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <h1 style={{ fontSize: '4rem', color: 'var(--primary)', marginBottom: '16px' }}>404</h1>
              <h2>Page Not Found</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>The ERP endpoint you are attempting to locate securely does not exist or you lack constraints.</p>
            </div>
          } />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer position="top-right" theme="colored" autoClose={3000} />
    </Router>
  );
}

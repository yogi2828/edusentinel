import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';
import { 
  LayoutDashboard, Users, UserPlus, FileText, CheckSquare, 
  Settings, LogOut, Menu, X, Sun, Moon, GraduationCap, Shield, Calendar, BookOpen, MessageSquare, Bell 
} from 'lucide-react';
import Chatbot from '../Chatbot/Chatbot';
import './Layout.css';

const SIDEBAR_CONFIG = {
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Faculty', icon: Users, path: '/teachers' },
    { label: 'Students', icon: Users, path: '/students' },
    { label: 'Departments', icon: BookOpen, path: '/departments' },
    { label: 'Analytics', icon: Shield, path: '/analytics' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ],
  teacher: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'My Subjects', icon: BookOpen, path: '/subjects' },
    { label: 'Mark Attendance', icon: Calendar, path: '/mark-attendance' },
    { label: 'Defaulters', icon: Shield, path: '/defaulters' },
    { label: 'Requests', icon: MessageSquare, path: '/requests' },
    { label: 'Chatbot', icon: MessageSquare, path: '/chatbot' },
  ],
  student: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'My Attendance', icon: Calendar, path: '/attendance' },
    { label: 'Defaulter Status', icon: Shield, path: '/status' },
    { label: 'Submit Request', icon: MessageSquare, path: '/submit-request' },
    { label: 'Chatbot', icon: MessageSquare, path: '/chatbot' },
  ]
};

export default function Layout() {
  const { currentUser, logout } = useAuth();
  const { getStudentNotifications, markNotificationsRead } = useDatabase();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [showNotifications, setShowNotifications] = useState(false);

  const role = currentUser?.role || 'student';
  const navItems = SIDEBAR_CONFIG[role] || [];
  
  const notifications = currentUser?.role === 'student' ? getStudentNotifications(currentUser.uid) : [];
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(t => t === 'light' ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) {
      markNotificationsRead(currentUser.uid);
    }
  };

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          EduSentinel
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <NavLink 
                key={idx} 
                to={item.path} 
                className={({isActive}) => isActive ? "nav-item active" : "nav-item"}
                end={item.path === '/'}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Column */}
      <div className="main-wrapper">
        <header className="top-navbar">
          <div className="navbar-left">
            {/* Can put breadcrumbs here */}
          </div>
          <div className="navbar-right">
            <button className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {currentUser?.role === 'student' && (
              <div style={{ position: 'relative' }}>
                <button className="icon-btn" onClick={handleBellClick} style={{ position: 'relative', background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: '-2px', right: '-2px', background: 'var(--danger)', color: 'white', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="animate-fade-in card" style={{ position: 'absolute', top: '40px', right: '0', width: '300px', padding: '16px', zIndex: 100, border: '1px solid rgba(148,163,184,0.2)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                    <h4 style={{ margin: '0 0 12px 0', borderBottom: '1px solid rgba(148,163,184,0.2)', paddingBottom: '8px' }}>Push Notifications</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                      {notifications.length > 0 ? notifications.map(n => (
                        <div key={n.id} style={{ padding: '8px', background: 'rgba(79, 70, 229, 0.05)', borderRadius: '4px', borderLeft: '3px solid var(--danger)' }}>
                          <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>{n.title}</p>
                          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{n.message}</p>
                        </div>
                      )) : (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No fresh alerts detected.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="profile-menu">
              <div className="avatar">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{currentUser?.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{currentUser?.role}</span>
              </div>
            </div>

            <button className="icon-btn" onClick={handleLogout} title="Logout" style={{ marginLeft: '10px' }}>
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Scrollable Main Area */}
        <main className="main-content">
          <div className="page-container">
            <Outlet />
          </div>
        </main>
      </div>
      
      {/* Floating Chatbot Tool */}
      <Chatbot />
    </div>
  );
}

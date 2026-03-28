import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Key, ShieldCheck, Lock } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { loginWithPassword, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (email !== 'admin@gmail.com' || password !== 'admin123') {
      toast.error("Invalid Admin Credentials.");
      return;
    }

    setLoading(true);
    try {
      await loginWithPassword(email, password);
      toast.success("Welcome back, Administrator!");
      navigate('/');
    } catch(err) {
      toast.error(err.message || "Admin login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success("Successfully logged in with Google!");
      navigate('/');
    } catch(err) {
      toast.error(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in">
        <div className="login-brand">
          <div className="brand-icon">
            <ShieldCheck size={40} />
          </div>
          <h1>EduSentinel</h1>
          <p>Production Grade College ERP</p>
        </div>

        <div className="login-modes">
          {!isAdminMode ? (
            <div className="student-teacher-flow">
              <p className="mode-description">
                Secure access for Students and Faculty members.
              </p>
              
              <button 
                className="btn btn-google" 
                onClick={handleGoogleLogin} 
                disabled={loading}
              >
                <ShieldCheck size={20} />
                <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
              </button>

              <div className="divider">
                <span>OR</span>
              </div>

              <button 
                className="btn btn-link" 
                onClick={() => setIsAdminMode(true)}
              >
                Access System Administration
              </button>
            </div>
          ) : (
            <div className="admin-flow">
              <h3>Administrator Login</h3>
              <form onSubmit={handleAdminLogin} className="login-form">
                <div className="input-group">
                  <label>Admin ID</label>
                  <input 
                    type="email" 
                    placeholder="admin@gmail.com" 
                    required 
                    className="input-field" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                  />
                </div>
                <div className="input-group">
                  <label>Encryption Key</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    required 
                    className="input-field" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Validating...' : 'Unlock Dashboard'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-link" 
                  onClick={() => setIsAdminMode(false)}
                >
                  Return to Member Access
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="login-footer">
          <p>Managed by Institute IT Department</p>
          <p className="v-tag">v2.0.0-PROD</p>
        </div>
      </div>
    </div>
  );
}

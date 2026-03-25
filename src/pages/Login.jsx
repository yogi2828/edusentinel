import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { ShieldAlert } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  
  const { loginWithPasswordCheck, finalizeLogin } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await loginWithPasswordCheck(email, password);
      // Initiate MFA
      setPendingUser(user);
      setStep(2);
      toast.info("Simulated 2FA MFA: Please enter the secure code (Demo use '123456')", { autoClose: 6000 });
    } catch(err) {
      toast.error(err.message || "Invalid credentials! Check your password.");
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    if (mfaCode === '123456') {
      finalizeLogin(pendingUser);
      toast.success("MFA verified successfully!");
      navigate('/');
    } else {
      toast.error("Incorrect MFA Code. Use 123456.");
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in" style={{ padding: '40px' }}>
        <div className="login-header">
          <h1>EduSentinel</h1>
          <p>Sign in to your ERP Dashboard</p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleLoginSubmit} className="login-form" style={{ marginTop: '24px' }}>
            <div className="input-group">
              <label>Email</label>
              <input type="email" placeholder="admin@gmail.com" required className="input-field" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" placeholder="admin123" required className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px', padding: '12px' }}>
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} className="login-form" style={{ marginTop: '16px' }}>
            <div style={{ textAlign: 'center', color: 'var(--warning)', margin: '16px 0' }}>
              <ShieldAlert size={48} style={{ margin: '0 auto' }} />
              <h3 style={{ marginTop: '8px', color: 'var(--text-primary)' }}>Multi-Factor Auth</h3>
            </div>
            <div className="input-group" style={{ textAlign: 'center' }}>
              <label>Enter 6-digit Secure Code</label>
              <input type="text" placeholder="1 2 3 4 5 6" required className="input-field" style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '4px' }} value={mfaCode} onChange={e => setMfaCode(e.target.value)} maxLength={6} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px', padding: '12px', background: 'var(--warning)', color: 'black' }}>
              {loading ? 'Verifying...' : 'Verify Identity'}
            </button>
          </form>
        )}

        {step === 1 && (
          <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '24px'}}>
            <p>Admin: admin@gmail.com | admin123</p>
            <p>Faculty/Students: Log in using assigned Email / Password</p>
          </div>
        )}
      </div>
    </div>
  );
}

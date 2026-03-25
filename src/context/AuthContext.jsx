import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('eduUser');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const loginWithPasswordCheck = async (email, password) => {
    const rawDb = localStorage.getItem('eduSentinel_DB');
    const dbData = rawDb ? JSON.parse(rawDb) : { users: [] };
    const user = dbData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    // Explicit condition for Admin as requested:
    // Email: admin@gmail.com, Password: admin123
    if (user && user.email === 'admin@gmail.com' && password !== 'admin123') {
      throw new Error("Invalid admin credentials");
    } else if (user && user.email !== 'admin@gmail.com' && user.password && password !== user.password) {
      throw new Error("Invalid credentials");
    } else if (user) {
      return user; // MFA will happen before setCurrentUser is called
    }
    
    throw new Error("Invalid credentials");
  };

  const finalizeLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('eduUser', JSON.stringify(user));
  };

  const logout = async () => {
    setCurrentUser(null);
    localStorage.removeItem('eduUser');
  };

  return (
    <AuthContext.Provider value={{ currentUser, loginWithPasswordCheck, finalizeLogin, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

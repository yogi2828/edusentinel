import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, firebaseConfig } from '../firebase/config';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut as signSecondaryOut,
  getAuth as getSecondaryAuth,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { initializeApp, getApp, getApps } from 'firebase/app';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync user profile from Firestore based on Auth user
  const syncProfile = async (firebaseUser) => {
    if (!firebaseUser) return null;

    try {
      const email = firebaseUser.email;
      
      // 1. Try UID based lookup first (most efficient)
      const uidRef = doc(db, 'users', firebaseUser.uid);
      const uidSnap = await getDoc(uidRef);

      if (uidSnap.exists()) {
        return { uid: firebaseUser.uid, ...uidSnap.data() };
      }

      // 2. Try Email based lookup (for pre-registered users)
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnap = await getDocs(q);

      let userData;
      if (!querySnap.empty) {
        // Adopt the first matching email doc
        const existingData = querySnap.docs[0].data();
        userData = { 
            ...existingData, 
            uid: firebaseUser.uid,
            lastLogin: serverTimestamp(),
            isNewlyMigrated: true 
        };
        // Save using real UID and link it
        await setDoc(uidRef, userData, { merge: true });
        return userData;
      }

      // 3. System Admin bootstrap
      if (email === 'admin@gmail.com') {
        userData = {
          uid: firebaseUser.uid,
          email: 'admin@gmail.com',
          name: 'System Administrator',
          role: 'admin',
          department: 'Administration',
          createdAt: serverTimestamp()
        };
        await setDoc(uidRef, userData, { merge: true });
        return userData;
      }

      // 4. Fallback for new un-registered students
      userData = {
        uid: firebaseUser.uid,
        email: email,
        name: firebaseUser.displayName || email.split('@')[0],
        role: 'student',
        createdAt: serverTimestamp()
      };
      await setDoc(uidRef, userData, { merge: true });
      return userData;

    } catch (error) {
      console.error('Critical Profile Sync Error:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      if (user) {
        syncProfile(user).then(profile => {
           setCurrentUser(profile);
           setLoading(false);
        }).catch(err => {
           console.error("Sync failed:", err);
           setCurrentUser(null);
           setLoading(false);
        });
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const loginWithPassword = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    // Hint for specific hosted domain if needed: provider.setCustomParameters({ hd: 'edu.com' });
    return signInWithPopup(auth, provider);
  };

  const logout = () => signOut(auth);

  const addUserToRegistry = async (profileData) => {
    // Determine default password based on role
    const defaultPassword = profileData.role === 'teacher' ? 'teacher123' : 'student123';

    // To create a user without signing out the current admin, we use a secondary Firebase App instance.
    const secondaryAppName = 'SecondaryAuthApp';
    let secondaryApp = getApps().find(app => app.name === secondaryAppName);
    if (!secondaryApp) {
      secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
    }
    const secondaryAuth = getSecondaryAuth(secondaryApp);

    try {
      // 1. Create the user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, profileData.email, defaultPassword);
      const newUid = userCredential.user.uid;

      // Immediately sign out from secondary auth to keep it clean
      await signSecondaryOut(secondaryAuth);

      // 2. Create the user document in Firestore with the new UID
      await setDoc(doc(db, 'users', newUid), {
        ...profileData,
        uid: newUid, // Ensure UID is explicitly stored
        registeredBy: auth.currentUser?.email,
        createdAt: serverTimestamp(),
        isPreRegistered: true,
        passwordHint: defaultPassword // For demo transparency
      }, { merge: true });

      return newUid;
    } catch (err) {
      // Handle "email already in use" by trying to update just the Firestore document if needed, 
      // but usually we want to throw or handle it as an error if they are not in the registry.
      if (err.code === 'auth/email-already-in-use') {
         // If they already exist in Auth, we might still want to add them to Firestore registry if they are missing
         await setDoc(doc(collection(db, 'users')), {
            ...profileData,
            registeredBy: auth.currentUser?.email,
            createdAt: serverTimestamp(),
            isPreRegistered: true
          });
      } else {
        throw err;
      }
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, loginWithPassword, loginWithGoogle, logout, addUserToRegistry }}>
      {children}
    </AuthContext.Provider>
  );
};

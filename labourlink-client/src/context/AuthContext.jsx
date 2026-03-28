import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { getUser } from '../firebase/firestore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(undefined); // undefined = not yet checked
  const [userDoc, setUserDoc] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser ?? null);
      if (firebaseUser) {
        try {
          const doc = await getUser(firebaseUser.uid);
          setUserDoc(doc);
        } catch (err) {
          console.error('Error fetching user doc:', err);
          setUserDoc(null);
        }
      } else {
        setUserDoc(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshUserDoc = useCallback(async () => {
    if (currentUser) {
      const doc = await getUser(currentUser.uid);
      setUserDoc(doc);
    }
  }, [currentUser?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => ({
    currentUser,
    userDoc,
    loading: currentUser === undefined,
    isWorker: userDoc?.role === 'worker',
    isContractor: userDoc?.role === 'contractor',
    isNewUser: !!currentUser && !userDoc,
    refreshUserDoc,
  }), [currentUser, userDoc, refreshUserDoc]);

  if (value.loading) return null; // Don't render until auth is resolved

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

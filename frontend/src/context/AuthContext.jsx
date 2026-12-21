import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import axiosClient from '../api/axiosClient';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('warranty_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('warranty_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      if (token) {
        try {
          const res = await axiosClient.get('/auth/profile');
          if (res.data.success) {
            setUser((prev) => {
              const merged = { ...prev, ...res.data.user };
              localStorage.setItem('warranty_user', JSON.stringify(merged));
              return merged;
            });
          }
        } catch (err) {
          console.warn('Authentication token verification failed:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    verifyAuth();
  }, [token]);

  const persistSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('warranty_token', newToken);
    localStorage.setItem('warranty_user', JSON.stringify(newUser));
  };

  const login = async (email, password) => {
    const res = await axiosClient.post('/auth/login', { email, password });
    if (res.data.success) {
      persistSession(res.data.token, res.data.user);
    }
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await axiosClient.post('/auth/register', { name, email, password });
    if (res.data.success) {
      persistSession(res.data.token, res.data.user);
    }
    return res.data;
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to frontend/.env to enable Google sign-in.'
      );
    }

    const credential = await signInWithPopup(auth, googleProvider);
    const firebaseUser = credential.user;
    const idToken = await firebaseUser.getIdToken();

    const res = await axiosClient.post('/auth/firebase', {
      idToken,
      name: firebaseUser.displayName || '',
      email: firebaseUser.email || '',
      uid: firebaseUser.uid,
      photoURL: firebaseUser.photoURL || '',
    });

    if (res.data.success) {
      const mergedUser = {
        ...res.data.user,
        photoURL: firebaseUser.photoURL || null,
        authProvider: 'firebase',
      };
      persistSession(res.data.token, mergedUser);
      return { ...res.data, user: mergedUser };
    }
    return res.data;
  };

  const sendPasswordReset = async (email) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Password reset emails require Firebase configuration in frontend/.env.'
      );
    }
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('warranty_token');
    localStorage.removeItem('warranty_user');
    if (isFirebaseConfigured && auth) {
      firebaseSignOut(auth).catch(() => {});
    }
  };

  const updateProfileData = (updatedUser) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUser };
      localStorage.setItem('warranty_user', JSON.stringify(merged));
      return merged;
    });
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogle,
        sendPasswordReset,
        firebaseEnabled: isFirebaseConfigured,
        logout,
        updateProfileData,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

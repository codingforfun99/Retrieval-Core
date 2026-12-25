import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@/types';
import { apiClient } from '@/services/api';

declare global {
  interface Window {
    firebase?: any;
  }
}

interface AuthContextType {
  user: User | null;
  idToken: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  firebaseAvailable: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Local demo user when Firebase is not configured
const LOCAL_USER: User = {
  uid: 'local-user',
  email: 'demo@retrievai.local',
  displayName: 'Local User',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const firebaseAvailable = !!window.firebase;

  useEffect(() => {
    // If Firebase is not available, auto-login as local user
    if (!window.firebase) {
      console.info('Firebase not available — using local demo user');
      setUser(LOCAL_USER);
      setIsLoading(false);
      return;
    }

    const auth = window.firebase.auth();

    auth.getRedirectResult()
      .then((result: any) => {
        if (result.user) {
          console.log('Redirect sign-in successful');
        }
      })
      .catch((err: any) => {
        console.error('Redirect error:', err);
        setError(err.message || 'Authentication failed');
        setIsLoading(false);
      });

    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser: any) => {
      try {
        if (firebaseUser) {
          const token = await firebaseUser.getIdToken();
          setIdToken(token);
          apiClient.setIdToken(token);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          });
        } else {
          setUser(null);
          setIdToken(null);
          apiClient.setIdToken(null);
        }
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Auth error');
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (_email: string, _password: string) => {
    if (!window.firebase) {
      // Local mode — just set user
      setUser(LOCAL_USER);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const auth = window.firebase.auth();
      await auth.signInWithEmailAndPassword(_email, _password);
    } catch (err: any) {
      setError(err?.message || 'Login failed');
      setIsLoading(false);
      throw err;
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!window.firebase) {
      setUser(LOCAL_USER);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const auth = window.firebase.auth();
      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await auth.signInWithPopup(provider);
      } catch (popupError: any) {
        const code = popupError?.code ?? '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          await auth.signInWithRedirect(provider);
          return;
        }
        throw popupError;
      }
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed');
      setIsLoading(false);
      throw err;
    }
  }, []);

  const signup = useCallback(async (_email: string, _password: string) => {
    if (!window.firebase) {
      setUser(LOCAL_USER);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const auth = window.firebase.auth();
      await auth.createUserWithEmailAndPassword(_email, _password);
    } catch (err: any) {
      setError(err?.message || 'Signup failed');
      setIsLoading(false);
      throw err;
    }
  }, []);

  const resetPassword = useCallback(async (_email: string) => {
    if (!window.firebase) {
      setError('Password reset requires Firebase. Running in local mode.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const auth = window.firebase.auth();
      await auth.sendPasswordResetEmail(_email);
    } catch (err: any) {
      setError(err?.message || 'Reset failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (!window.firebase) {
      // In local mode, just clear user
      setUser(null);
      return;
    }
    try {
      const auth = window.firebase.auth();
      await auth.signOut();
    } catch (err: any) {
      setError(err?.message || 'Logout failed');
      throw err;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{
      user, idToken, isLoading, error, isAuthenticated: !!user, firebaseAvailable,
      login, loginWithGoogle, signup, resetPassword, logout, clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

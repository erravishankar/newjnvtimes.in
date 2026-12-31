'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseReady } from '../lib/firebase';
import { isAdminUser } from '../lib/auth';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  modalOpen: boolean;
  openModal: (initialTab?: 'signin' | 'signup') => void;
  closeModal: () => void;
  modalTab: 'signin' | 'signup';
  setModalTab: (tab: 'signin' | 'signup') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    if (!isFirebaseReady || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setLoading(false);
        void fetch('/api/auth/session', { method: 'DELETE' }).catch(() => undefined);
        return;
      }
      try {
        const [tokenResult, idToken] = await Promise.all([
          nextUser.getIdTokenResult(),
          nextUser.getIdToken()
        ]);
        setIsAdmin(isAdminUser(nextUser, tokenResult));
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken })
        }).catch(() => undefined);
      } catch {
        setIsAdmin(isAdminUser(nextUser, null));
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const openModal = useCallback((initialTab: 'signin' | 'signup' = 'signin') => {
    setModalTab(initialTab);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAdmin,
      modalOpen,
      openModal,
      closeModal,
      modalTab,
      setModalTab
    }),
    [user, loading, isAdmin, modalOpen, openModal, closeModal, modalTab]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
